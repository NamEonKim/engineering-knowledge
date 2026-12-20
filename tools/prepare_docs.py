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
        # MkDocs Unicode slugifier collapses the two spaces surrounding '+'.
        # Normalize two legacy GitHub-style anchors only in the staged copy.
        content = path.read_text(encoding="utf-8")
        if rel.as_posix() in {
            "ai-engineering/llm/ai-solution-adoption-and-llm-engineering-guide.md",
            "ai-engineering/llm/ai-solution-adoption-and-llm-engineering-guide.ko.md",
        }:
            content = content.replace("#7-illustrative-flutter--firebase-architecture", "#7-illustrative-flutter-firebase-architecture").replace("#7-flutter--firebase-예시-아키텍처", "#7-flutter-firebase-예시-아키텍처")
        target.write_text(content, encoding="utf-8")
    # Only publish explicitly selected, non-sensitive education lab sources.
    for name in (
        "hands-on-labs/sql/schema.sql",
        "hands-on-labs/sql/reconciliation.sql",
        "hands-on-labs/node/server.mjs",
        "hands-on-labs/node/server.test.mjs",
        "hands-on-labs/shell/log-summary.sh",
    ):
        target = DEST / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / name, target)
    # MkDocs may map README to index; explicit root index prevents ambiguity.
    # Let MkDocs handle README aliases in each directory.
    print(f"Staged {len(list(DEST.rglob('*.md')))} documents")

if __name__ == "__main__":
    prepare()

