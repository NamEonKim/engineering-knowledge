# Documentation site and quality checks

[한국어](documentation.ko.md)

```bash
python -m venv .venv
# Linux/macOS: source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install -r requirements-docs.txt
python tools/check_docs.py
python -m unittest discover -s hands-on-labs -p 'test_*.py' -v
python tools/prepare_docs.py
python -m mkdocs build --strict
python -m mkdocs serve
```

The staging script copies Markdown without moving existing documents; output goes to .site. GitHub Actions checks relative paths, language pairs, baseline retention, labs and static build. External URLs and anchors remain out of scope. No Pages deployment or deployment permissions are configured. Direct tool versions are pinned; transitive dependency hashes/locking remain follow-up work.

Documentation standard: [20-section standard](templates/README.md).
