"""Validate paired Markdown editions, relative path links, optional baseline preservation."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse
import re
import json
import hashlib
import subprocess
from document_consolidation import canonical, load, missing_content, validate_routes, retired_notice, content_units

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

def source_tokens(block, language):
    """Compare formatted Go/Dart fragments while keeping string literals intact.

    Go allows implicit statement semicolons; dart_style adjusts trailing commas.
    Other tokens (including original comments) must remain in the same order.
    """
    source = "\n".join(block.splitlines()[1:-1])
    pattern = r'''//[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`|[\w$]+|[^\s]'''
    tokens = [token.strip() for token in re.findall(pattern, source)]
    if language == "go":
        tokens = [token for token in tokens if token != ";"]
    elif language == "dart":
        tokens = [
            token for i, token in enumerate(tokens)
            if not (token == "," and i + 1 < len(tokens)
                    and tokens[i + 1] in (")", "]", "}"))
        ]
    return tokens

def annotation_preservation(old_text,name,new_text,routes,records):
    """Only explicit before/after pairs may replace an annotated code + table.
    Require both original hashes, the exact replacement code block, and every
    former explanation inside that block. Other prose/code/links remain strict.
    """
    digest=lambda v:hashlib.sha256(v.encode()).hexdigest()
    old_units,_=content_units(old_text,name,routes)
    new_units,_=content_units(new_text,name,routes)
    old_by_hash={digest(x):x for x in old_units}
    new_by_hash={digest(x):x for x in new_units}
    missing,refs=missing_content(old_text,name,new_text,name,routes)
    compact=lambda v:re.sub(r"\s+","",v.replace("&#124;","|").replace("*/","* /").replace("-->","-- >"))
    for entry in records:
        code=old_by_hash.get(entry["old_code"])
        table=old_by_hash.get(entry.get("old_table"))
        replacement=new_by_hash.get(entry["new_code"])
        if not code or not replacement:
            continue
        if entry.get("kind") in ("comment_only", "format_only"):
            # Only our explicit DOC annotation lines may be removed; every
            # original executable line (including indentation) must survive.
            stripped = "\n".join(line for line in replacement.splitlines()
                                 if not re.match(r"\s*(//|#|<!--|/\*|\{/\*) DOC:", line))
            if stripped == code or (
                entry.get("kind") == "format_only"
                and entry.get("language") in ("go", "dart")
                and source_tokens(stripped, entry["language"]) == source_tokens(code, entry["language"])
            ):
                missing.discard(code)
            continue
        if not table:
            continue
        lines=re.findall(r"^\| \d+ \| (.*?) \|$",table,re.M)
        comment_text=re.sub(r"(?m)^\s*(?://|/\*|\*|#|<!--|\{/\*)\s?","",replacement)
        if not lines or not all(compact(line) in compact(comment_text) for line in lines):continue
        missing.discard(code)
        missing.discard(table)
    return missing,refs

def preservation(base):
    def git(*args):
        return subprocess.check_output(["git", *args], cwd=ROOT)
    errors = []
    mapping_path = ROOT / "tools/document-relocations.json"
    relocations = json.loads(mapping_path.read_text()) if mapping_path.exists() else {}
    config, routes = load()
    annotation_path=ROOT / "tools/annotation-migrations.json"
    annotation_records=json.loads(annotation_path.read_text()) if annotation_path.exists() else {}
    consolidated = set(config["routes"]) | set(config["routes"].values())
    for name in git("ls-tree", "-r", "--name-only", "-z", base).decode().split("\0"):
        if not name or not name.endswith(".md"):
            continue
        old = git("show", f"{base}:{name}")
        target = ROOT / name
        if target.exists() and old in target.read_bytes():
            continue
        if name in annotation_records and target.exists():
            missing,refs=annotation_preservation(old.decode("utf-8"),name,target.read_text(),routes,annotation_records[name])
            if not missing and not refs:continue
            errors.append(f"Annotation refactor lost {len(missing)} code/prose blocks / {len(refs)} links: {name}")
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
