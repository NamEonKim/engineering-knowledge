# 도구 실습: 학습 및 실무 진입점

[English](tutorials.md) · [전체 경로](README.ko.md)

## Intro / 선수 지식
터미널·Git·HTTP. [기초](../foundations/README.ko.md), [시스템 연결 구조](../start-here/01-system-lifecycle.ko.md)에서 시작한다.

## 시스템과 연결
API 검증 및 소스 관리 실습; 운영 비밀값 금지.

## 단계별 목표
- Foundation: 도구 준비 및 읽기 전용 확인, 기본 개념 설명.
- Professional: 대상 기술로 작은 기능을 만들고 빌드/테스트/실행 증거 확보. 아래 문서에서 설치/구조를 찾는다.
- Senior: 명령 입출력·실패 재현·리뷰 가능한 커밋을 기록하고 안전한 revert·토큰 만료를 연습한다.
- Staff/Principal: 대안·장애 범위·비용·팀 소유권을 ADR로 비교하고 복구 및 호환성 시험 결과를 남긴다.
- Enterprise Architect: 업무 KPI/SLO·보안 승인·전환 전략·담당자와 투자 효과를 연결한다.

## 전체 기존 문서 (기준 커밋)
- [Postman API 테스트 및 OAuth 토큰 자동화](../tutorials/api-testing/postman-api-testing-oauth-token-guide.ko.md)
- [Git 브랜치 워크플로 가이드](../tutorials/git-branch-workflow.ko.md)

다음: [테스트](../testing/README.ko.md), [실습](../hands-on-labs/README.ko.md), [표준 템플릿](../templates/README.ko.md).


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 샘플 명령을 운영에서 직접 실행

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | sandbox·placeholder·권한·데이터 삭제 가능 여부 확인 |
| 개발/통합·운영 진단 | 실행 전 대상·dry-run·예상 출력 검토 |
| 장애 시 완화·복구 | 실습 중단 및 sandbox 재생성, 실제 변경은 운영 승인 |
| 종료 및 검수 | 재현 가능성과 운영 자원 미변경 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
