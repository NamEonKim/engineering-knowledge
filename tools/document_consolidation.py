"""Conservative Markdown consolidation and baseline content checks.

Only explicit same-directory, same-language routes may merge content. Prose,
tables and fenced code remain exact blocks except heading depth and local link
targets. A separate allowlist covers link-only catalog rearrangements.
"""
import json
import posixpath
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LINK = re.compile(r"\[([^\]\n]*)\]\(([^)\s]+)\)")
FENCE = re.compile(r"^\s*(`{3,}|~{3,})")
HEADING = re.compile(r"^#{1,6} (.+)$")
NAV_LINE = re.compile(r"^\s*(?:-\s+)?(?:\[[^\]\n]+\]\([^)\s]+\)(?:\s*[·|]\s*|\s*))*\s*$")

def load():
    consolidations = json.loads((ROOT / "tools/document-consolidations.json").read_text())
    moves = json.loads((ROOT / "tools/document-relocations.json").read_text())
    routes = moves | consolidations["routes"]
    return consolidations, routes

def canonical(path, routes):
    seen = set()
    while path in routes:
        if path in seen:
            raise ValueError("Circular document route: " + path)
        seen.add(path)
        path = routes[path]
    return path

def link_target(path, url, routes):
    if ":" in url.split("/")[0] or url.startswith(("#", "/")):
        return url
    target, _, anchor = url.partition("#")
    full = posixpath.normpath(posixpath.join(posixpath.dirname(path), target))
    return canonical(full, routes) + ("#" + anchor if anchor else "")

def rewrite_line(line, path, routes):
    def repl(m):
        label, url = m.groups()
        target = link_target(path, url, routes)
        if target == url or ":" in url.split("/")[0] or url.startswith(("#", "/")):
            return m.group()
        loc, sep, anchor = target.partition("#")
        if loc == canonical(path, routes) and not sep:
            return label
        return f"[{label}]({posixpath.relpath(loc, posixpath.dirname(path) or '.')}{sep}{anchor})"
    return LINK.sub(repl, line)

def blocks(text):
    buf = []
    fence = None
    for line in text.splitlines():
        m = FENCE.match(line)
        if not fence and (not line.strip() or HEADING.match(line)):
            if buf:
                yield "\n".join(buf)
                buf = []
            if HEADING.match(line):
                yield line
            continue
        buf.append(line)
        if m:
            marker = m.group(1)
            if fence is None:
                fence = marker
            elif marker[0] == fence[0] and len(marker) >= len(fence):
                fence = None
    if buf:
        yield "\n".join(buf)

def title_name(title):
    config, _ = load()
    return config.get("title_renames", {}).get(title, title)


def normalized_links(line, path, routes):
    # Compare absolute logical link targets, independent of directory moves.
    return LINK.sub(lambda m: "[" + title_name(m.group(1)) + "](" +
                    link_target(path, m.group(2), routes) + ")", line)


def normalize(block, path, routes):
    if FENCE.match(block):
        return block
    h = HEADING.match(block)
    if h:
        return title_name(h.group(1))
    return "\n".join(normalized_links(line, path, routes) for line in block.splitlines())

def targets(block, path, routes):
    return {link_target(path, m.group(2), routes) for m in LINK.finditer(block)}

def navigation_line(line):
    return bool(NAV_LINE.fullmatch(line)) and bool(LINK.search(line))

def content_units(text, path, routes, index=False):
    """Exact code/prose/table blocks; index link-only rows compared by target."""
    units = set()
    refs = set()
    for block in blocks(text):
        if FENCE.match(block):
            units.add(block)
            continue
        if index and HEADING.match(block):
            continue
        if index:
            pending = []
            for row in block.splitlines():
                if navigation_line(row):
                    refs.update(targets(row, path, routes))
                else:
                    pending.append(row)
            units.update(normalize(row, path, routes) for row in pending if row.strip())
        elif all(navigation_line(row) for row in block.splitlines()):
            refs.update(targets(block, path, routes))
        else:
            units.add(normalize(block, path, routes))
    refs.discard(canonical(path, routes))
    return units, refs

def missing_content(old, name, dest_text, dest, routes, index=False):
    old_units, old_refs = content_units(old, name, routes, index)
    new_units, _ = content_units(dest_text, dest, routes, index)
    # A navigation link may be present anywhere in dest, including inline prose.
    new_refs = targets(dest_text, dest, routes)
    # Canonical's language pair or self-link is implicit.
    new_refs.add(dest)
    return old_units - new_units, old_refs - new_refs

def retired_notice(text, source, dest, routes):
    """Recognize only the historical three-line generated compatibility notices."""
    lines = [line for line in text.splitlines() if line.strip()]
    if len(lines) != 2 or not HEADING.match(lines[0]):
        return False
    notice = lines[1]
    patterns = (
        r"Renamed: \[complete original content and professional guide\]\([^)]+\)\.",
        r"문서 이름 변경: \[전체 원문 및 전문 개발 가이드\]\([^)]+\)\.",
        r"This content is now consolidated into the \[complete practical guide\]\([^)]+\)\.",
        r"이 문서의 내용은 \[통합 실무 가이드\]\([^)]+\)로 이전되었습니다\.",
    )
    return any(re.fullmatch(p, notice) for p in patterns) and targets(notice, source, routes) == {dest}


def validate_routes(config, routes):
    errors = []
    retired = set(config.get("retired", []))
    readmes = set(config.get("readme_indexes", []))
    cross = set(config.get("cross_directory", []))
    for source, dest in config["routes"].items():
        if ((Path(source).parent != Path(dest).parent and source not in cross) or
                source.endswith(".ko.md") != dest.endswith(".ko.md") or
                not (ROOT / dest).is_file() or canonical(dest, routes) != dest):
            errors.append(f"Invalid consolidation route {source} -> {dest}")
            continue
        if source in retired:
            if (ROOT / source).exists():
                errors.append(f"Retired compatibility page still exists: {source}")
        elif source in readmes:
            p = ROOT / source
            if not p.is_file() or dest not in targets(p.read_text(), source, routes):
                errors.append(f"Folder introduction must link to guide: {source}")
        else:
            errors.append(f"Unclassified document route: {source}")
    return errors
