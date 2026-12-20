# 장애 진단: 학습 및 실무 진입점

[English](troubleshooting.md) · [전체 경로](README.ko.md)

## Intro / 선수 지식
OS·서비스 의존성·관측. [기초](../foundations/README.ko.md), [시스템 연결 구조](../start-here/01-system-lifecycle.ko.md)에서 시작한다.

## 시스템과 연결
증상 → 증거 → 가설 → 가역적 완화 → 복구.

## 단계별 목표
- Foundation: 도구 준비 및 읽기 전용 확인, 기본 개념 설명.
- Professional: 대상 기술로 작은 기능을 만들고 빌드/테스트/실행 증거 확보. 아래 문서에서 설치/구조를 찾는다.
- Senior: 시각·배포 신원 연계, 조회 범위 제한, 증거 보존, 업무 SLI·무결성 확인.
- Staff/Principal: 대안·장애 범위·비용·팀 소유권을 ADR로 비교하고 복구 및 호환성 시험 결과를 남긴다.
- Enterprise Architect: 업무 KPI/SLO·보안 승인·전환 전략·담당자와 투자 효과를 연결한다.

## 전체 기존 문서 (기준 커밋)
- [DevOps 로그 확인 명령어 가이드](../troubleshooting/devops-log-commands.ko.md)

다음: [테스트](../testing/README.ko.md), [실습](../hands-on-labs/README.ko.md), [표준 템플릿](../templates/README.ko.md).


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 로그만 보고 성급하게 재시작

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 대상·시간·권한·복구 가능성 확인 |
| 개발/통합·운영 진단 | metric·trace·로그 교차 검증 |
| 장애 시 완화·복구 | 증거 저장·승인된 가역 조치 |
| 종료 및 검수 | 원인 가설과 회복의 관계 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)


## 추가 실무 심화 가이드

- [Linux·Unix·PowerShell·CMD 명령어](../os-engineering/01-command-reference.ko.md)
- [Shell·PowerShell·CMD 배치 프로그램](../os-engineering/02-shell-batch.ko.md)
- [Vim 편집기와 단축키](../os-engineering/03-vim.ko.md)
