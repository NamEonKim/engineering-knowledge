"""Validate paired Markdown editions, relative path links, optional baseline preservation."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
LINK = re.compile(r"!?\[[^\]\n]*\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)")

def docs():
    return sorted(p for p in ROOT.rglob("*.md") if not any(x.startswith(".") for x in p.relative_to(ROOT).parts) and p.relative_to(ROOT).parts[0] not in {"site", "node_modules"})

def validate():
    errors = []
    paths = docs()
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
    for name in git("ls-tree", "-r", "--name-only", "-z", base).decode().split("\0"):
        if not name or not name.endswith(".md"):
            continue
        old = git("show", f"{base}:{name}")
        target = ROOT / name
        if not target.exists() or old not in target.read_bytes():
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
