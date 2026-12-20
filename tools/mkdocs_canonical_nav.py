"""Keep old document URLs reachable but omit aliases from navigation/search."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ALIASES = (set(json.loads((ROOT / "tools/document-relocations.json").read_text()))
           | set(json.loads((ROOT / "tools/document-consolidations.json").read_text())["routes"]))

def on_nav(nav, config, files):
    def visible(items):
        kept = []
        for item in items:
            if item.is_page and item.file.src_uri in ALIASES:
                continue
            if item.is_section:
                item.children = visible(item.children)
                if not item.children:
                    continue
            kept.append(item)
        return kept
    nav.items = visible(nav.items)
    nav.pages = [page for page in nav.pages if page.file.src_uri not in ALIASES]
    for i, page in enumerate(nav.pages):
        page.previous_page = nav.pages[i-1] if i else None
        page.next_page = nav.pages[i+1] if i+1 < len(nav.pages) else None
    return nav

def on_page_markdown(markdown, page, config, files):
    if page.file.src_uri in ALIASES:
        page.meta.setdefault("search", {})["exclude"] = True
    return markdown
