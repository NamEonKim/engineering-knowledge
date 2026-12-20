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


## Installation, development, adoption and operational failure modes

**Representative failure mode:** broken links, locale or site mismatch

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify docs dependencies, Python and branch |
| Development/integration and diagnosis | run path check, staging and strict build |
| Mitigation and recovery | correct only responsible anchor/link in new changes |
| Exit and acceptance | verify CI, page counts and paired links |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](reference-architectures/02-enterprise-adoption-delivery.md)

## Canonical document policy

- Maintain one canonical page per language, framework, or overlapping topic. Integrate implementation and advanced material as chapters in that page.
- Preserve separate subjects (for example Dart vs Flutter UI, SQL functions vs database performance).
- Keep old paths as short compatibility notices; write future updates in the canonical page.
- Record explicit routes in `tools/document-consolidations.json`. CI retains verbatim checks for ordinary pages; explicit consolidations preserve prose, table and code blocks and link destinations. Catalog-only link row rearrangements may change labels and headings but must retain destinations and explanatory content.
- Submit and verify each coherent update through a PR before merging to main. Expand the canonical topic instead of creating duplicative guides.


## Retired aliases and filename convention

Retire compatibility-only pages after verifying original content; retain actual content in canonical pages. Language folder README files contain only an introduction and links. Use `<topic>_professional_guide.md` and `.ko.md`. Old external URLs may break, but Git history retains them. This supersedes the compatibility-page rule above.
