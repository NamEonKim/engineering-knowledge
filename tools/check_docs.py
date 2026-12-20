"""Validate paired Markdown editions, relative path links, optional baseline preservation."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse
import re
import json
import subprocess
from document_consolidation import canonical, load, missing_content, validate_routes, retired_notice

ROOT = Path(__file__).resolve().parents[1]
LINK = re.compile(r"!?\[[^\]\n]*\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)")

def docs():
    return sorted(p for p in ROOT.rglob("*.md") if not any(x.startswith(".") for x in p.relative_to(ROOT).parts) and p.relative_to(ROOT).parts[0] not in {"site", "node_modules"})

def validate():
    errors = []
    paths = docs()
    config, routes = load()
    errors.extend(validate_routes(config, routes))
    for path in paths:
        peer = path.with_name(path.name[:-6]+".md") if path.name.endswith(".ko.md") else path.with_name(path.stem+".ko.md")
        if not peer.exists():
            errors.append(f"Missing language pair: {path.relative_to(ROOT)} -> {peer.name}")
        fenced = None
        for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            match = re.match(r"^\s*(`{3,}|~{3,})", line)
            if match:
                marker = match.group(1)
                if fenced is None:
                    fenced = marker
                elif marker[0] == fenced[0] and len(marker) >= len(fenced):
                    fenced = None
                continue
            if fenced:
                continue
            for link in LINK.findall(line):
                dest = urlsplit(link)
                if dest.scheme or dest.netloc or not dest.path or dest.path.startswith("/"):
                    continue
                target = (path.parent / unquote(dest.path)).resolve()
                if not target.is_relative_to(ROOT) or not target.exists():
                    errors.append(f"{path.relative_to(ROOT)}:{number}: missing local target {link}")
    return paths, errors

def preservation(base):
    def git(*args):
        return subprocess.check_output(["git", *args], cwd=ROOT)
    errors = []
    mapping_path = ROOT / "tools/document-relocations.json"
    relocations = json.loads(mapping_path.read_text()) if mapping_path.exists() else {}
    config, routes = load()
    consolidated = set(config["routes"]) | set(config["routes"].values())
    for name in git("ls-tree", "-r", "--name-only", "-z", base).decode().split("\0"):
        if not name or not name.endswith(".md"):
            continue
        old = git("show", f"{base}:{name}")
        target = ROOT / name
        if target.exists() and old in target.read_bytes():
            continue
        # Explicit rename only: the historical page remains and links to its
        # new same-language path, and every original byte must occur there.
        moved = relocations.get(name)
        if moved and target.exists():
            dest = (ROOT / moved).resolve()
            if (dest.is_relative_to(ROOT) and dest.is_file()
                    and dest.name in target.read_text()
                    and name.endswith(".ko.md") == moved.endswith(".ko.md")
                    and old in dest.read_bytes()):
                continue
        # Explicit consolidation only: compare every original content block,
        # with navigation and heading depth normalized. Catalogs may rearrange
        # link-only rows but must retain all destinations and non-link content.
        # A concise retained folder index can undergo link-only changes after
        # its former body was moved. First prove its current index content;
        # still fall back to verifying the entire older body in canonical guide.
        if name in config.get("readme_indexes", []) and target.exists():
            original = old.decode("utf-8")
            missing, refs = missing_content(original, name, target.read_text(), name, routes)
            if not missing and not refs:
                continue
        if name in consolidated or name in config["indexes"] or name in config.get("link_updates", []):
            new_name = canonical(name, routes)
            dest = ROOT / new_name
            if dest.is_file():
                if name in config.get("retired", []) or name in config.get("readme_indexes", []):
                    if retired_notice(old.decode("utf-8"), name, new_name, routes):
                        continue
                missing, refs = missing_content(
                    old.decode("utf-8"), name, dest.read_text(), new_name, routes,
                    index=name in config["indexes"],
                )
                if not missing and not refs:
                    continue
                errors.append(f"Consolidation lost {len(missing)} content blocks / {len(refs)} links: {name}")
                continue
        errors.append(f"Original not retained verbatim: {name}")
    return errors

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", help="Git baseline commit, if available")
    args = parser.parse_args()
    paths, errors = validate()
    if args.base:
        errors.extend(preservation(args.base))
    for error in errors:
        print(error)
    print(f"Checked {len(paths)} Markdown files, {len(errors)} issues (relative paths and pairs; not external URLs or anchors)")
    raise SystemExit(bool(errors))
