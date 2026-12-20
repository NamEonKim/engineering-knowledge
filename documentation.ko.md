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

## 통합 문서 관리 원칙

- 동일한 언어·프레임워크·주제는 대표 페이지 한 개에서 유지한다. 실습과 심화 내용은 해당 페이지의 장으로 정리한다.
- 별도의 주제(예: Dart 언어와 Flutter UI, SQL 함수와 DB 성능)는 독립 문서를 유지한다.
- 이전 경로는 짧은 안내 페이지로 보존한다. 신규 변경은 대표 페이지에 작성한다.
- 명시적 이전 경로는 `tools/document-consolidations.json`에 기록한다. CI는 기존 일반 문서 원문을 검증하며, 통합 대상으로 지정된 경로는 문단·표·코드 블록 및 링크 목적지 보존을 검증한다. 색인은 링크 전용 행의 재배치를 허용하지만 목적지 및 일반 설명은 보존한다.
- 작업 단위마다 PR과 CI를 통과한 후 main에 병합한다. 중복을 추가하는 대신 기존 대표 문서에서 확장한다.


## 삭제된 이전 경로와 새 파일명 규칙

이전 안내 전용 문서는 삭제하며 실제 내용은 대표 문서에 보존한다. 언어별 README는 소개·링크만 유지하고 정식 문서 명칭은 `<topic>_professional_guide.md` 및 `.ko.md`로 통일한다. 삭제된 주소는 Git 기록에서 확인할 수 있으나 기존 외부 링크는 동작하지 않을 수 있다. 이 정책은 위 이전 주소 보존 규칙을 대체한다.
