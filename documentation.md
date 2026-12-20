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
