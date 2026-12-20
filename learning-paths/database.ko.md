# 데이터베이스: 학습 및 실무 진입점

[English](database.md) · [전체 경로](README.ko.md)

## Intro / 선수 지식
SQL·데이터 모델·저장 및 무결성. [기초](../foundations/README.ko.md), [시스템 연결 구조](../start-here/01-system-lifecycle.ko.md)에서 시작한다.

## 시스템과 연결
서비스 거래 → DB → WAL/복제 → CDC/분석.

## 단계별 목표
- Foundation: 도구 준비 및 읽기 전용 확인, 기본 개념 설명.
- Professional: 대상 기술로 작은 기능을 만들고 빌드/테스트/실행 증거 확보. 아래 문서에서 설치/구조를 찾는다.
- Senior: 실제 실행 계획·통계·경합·편향을 측정하고 격리 이상과 교착을 구분한다. 마이그레이션·시점 복원을 검증한다.
- Staff/Principal: 대안·장애 범위·비용·팀 소유권을 ADR로 비교하고 복구 및 호환성 시험 결과를 남긴다.
- Enterprise Architect: 업무 KPI/SLO·보안 승인·전환 전략·담당자와 투자 효과를 연결한다.

## 전체 기존 문서 (기준 커밋)
- [데이터베이스 실무 가이드](../database/database-practical-guide.ko.md)
- [Snowflake, GitHub, OpenAI Codex 및 GitHub Actions 연동 가이드](../database/snowflake/github-actions-integration-guide.ko.md)

다음: [테스트](../testing/README.ko.md), [실습](../hands-on-labs/README.ko.md), [표준 템플릿](../templates/README.ko.md).

## 추가 심화 가이드

- [쿼리 계획·동시성](../database/02-query-plans-and-concurrency.ko.md)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** DB 성능 개선이 데이터 정확성 저하

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | transaction invariant·schema·load baseline 정의 |
| 개발/통합·운영 진단 | plan·lock·결과 row·latency 비교 |
| 장애 시 완화·복구 | 호환 query/index 변경 rollback 혹은 roll-forward |
| 종료 및 검수 | 정확성·concurrency·복구 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)


## 추가 실무 심화 가이드

- [복잡한 업무 SQL 및 MERGE 실습](../database/03-advanced-sql-business.ko.md)
- [JOIN 종류·실행 계획·성능 최적화](../database/04-join-and-query-performance.ko.md)
- [DB별 날짜·요일·계산·집계 함수](../database/05-sql-dialect-functions.ko.md)
- [MyBatis/JPA 복잡한 SQL 구현](../database/06-mybatis-jpa-complex-sql.ko.md)
