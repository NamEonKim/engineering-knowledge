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


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 문서 링크·언어판·배포 불일치

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | requirements-docs 및 Python 버전·branch 확인 |
| 개발/통합·운영 진단 | python tools/check_docs.py, python tools/prepare_docs.py, python -m mkdocs build --strict |
| 장애 시 완화·복구 | 원문 수정 대신 원인 anchor/링크만 신규 변경에서 정정 |
| 종료 및 검수 | CI 통과·사이트 페이지 수·양언어 링크 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](reference-architectures/02-enterprise-adoption-delivery.ko.md)
