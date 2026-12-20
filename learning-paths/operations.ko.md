# 운영·SRE: 학습 및 실무 진입점

[English](operations.md) · [전체 경로](README.ko.md)

## Intro / 선수 지식
서비스 토폴로지·로그·CI/CD·담당자. [기초](../foundations/README.ko.md), [시스템 연결 구조](../start-here/01-system-lifecycle.ko.md)에서 시작한다.

## 시스템과 연결
텔레메트리 → 알림 → 진단 → 완화 → 검증 → 학습.

## 단계별 목표
- Foundation: 도구 준비 및 읽기 전용 확인, 기본 개념 설명.
- Professional: 대상 기술로 작은 기능을 만들고 빌드/테스트/실행 증거 확보. 아래 문서에서 설치/구조를 찾는다.
- Senior: SLO 소모율·trace/log 상관관계·복원 증거·범위 제한 AI 조치를 활용하고 원인 은폐용 재시작을 피한다.
- Staff/Principal: 대안·장애 범위·비용·팀 소유권을 ADR로 비교하고 복구 및 호환성 시험 결과를 남긴다.
- Enterprise Architect: 업무 KPI/SLO·보안 승인·전환 전략·담당자와 투자 효과를 연결한다.

## 전체 기존 문서 (기준 커밋)
- [01. 엔터프라이즈 모니터링·관측·AI 관제 도입 가이드](../operations/01-observability-platform.ko.md)
- [02. 장애 대응: 탐지 → 판단 → 완화 → 복구 → 학습](../operations/02-incident-response.ko.md)
- [운영, 관측성, 관제 및 SRE 핸드북](../operations/README.ko.md)

다음: [테스트](../testing/README.ko.md), [실습](../hands-on-labs/README.ko.md), [표준 템플릿](../templates/README.ko.md).


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 운영 장애 원인과 증상 혼동

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | SLO·owner·runbook·독립 probe 기준 정의 |
| 개발/통합·운영 진단 | 변경 타임라인·의존성·SLI로 가설 검증 |
| 장애 시 완화·복구 | blast radius 최소화·한 번에 한 변경 |
| 종료 및 검수 | 회복 지속·데이터 정합성·사후 조치 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
