# 문서 사이트와 품질 자동화

[English](documentation.md)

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

기존 Markdown 파일을 옮기지 않고 .docs-src에 복제하며 .site에 결과를 생성한다. GitHub Actions는 PR에서 링크·한영 쌍·기존 원문 보존·실습·정적 사이트를 검사한다. 외부 URL 및 앵커 검증은 별도 과제다. 배포 권한을 부여하지 않았으며 GitHub Pages는 아직 배포하지 않는다. 도구 직접 버전은 고정했지만 전이 의존성 lock/hashes는 후속 강화 대상이다.

문서 작성 기준: [20-section standard](templates/README.ko.md).
