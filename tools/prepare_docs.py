"""Stage Markdown files for MkDocs without moving repository source files."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / ".docs-src"

def prepare():
    if DEST.exists():
        shutil.rmtree(DEST)
    for path in ROOT.rglob("*.md"):
        rel = path.relative_to(ROOT)
        if any(part.startswith(".") for part in rel.parts) or rel.parts[0] in {"site", "node_modules"}:
            continue
        target = DEST / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, target)
    # MkDocs may map README to index; explicit root index prevents ambiguity.
    # Let MkDocs handle README aliases in each directory.
    print(f"Staged {len(list(DEST.rglob('*.md')))} documents")

if __name__ == "__main__":
    prepare()
