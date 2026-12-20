# 데이터 엔지니어링: 스트리밍·배치·데이터 계약

[English](README.md) · [아키텍처](../architecture/README.ko.md)

선수 지식: SQL, 트랜잭션, 이벤트 계약, 오브젝트 스토리지, 네트워크. OLTP가 원본 거래의 권위를 갖고 CDC/아웃박스를 통해 브로커와 분석용 웨어하우스/레이크로 전달한다. 분석 복제본을 원본 거래처럼 사용하지 않는다.

## 설계와 실습
이벤트에는 event_id, aggregate_id, schema_version, occurred_at, payload를 포함한다. aggregate별 순서가 중요할 때 파티션 키를 지정하되 파티션 간 전역 순서는 보장되지 않는다. 가능한 경우 결과와 중복 제거 상태를 커밋 후 ack하고 외부 부작용에는 멱등 키가 필요하다. 워터마크는 이벤트 시간과 처리 시간을 구분하며 지연 데이터 보정 정책이 필요하다. 배치는 불변 입력 manifest와 원자적 결과 공개를 사용한다.
초당 500건, 평균 2KB면 원본 약 1MB/s, 일 86.4GB다. 복제 3개라면 압축·오버헤드 전 약 259GB/일. 핫 파티션, lag, 디스크 I/O를 실제 측정한다.

## 장애 및 아키텍처 리뷰
스키마 호환성, poison message, 늦은/순서 바뀐 레코드, 크래시 재생, 중복 키, backfill을 시험한다. 재생으로 결제/메일이 재실행되어서는 안 된다. DLQ는 이유·참조를 포함하고 민감 데이터 분류를 적용한다. Kafka는 내구성 있는 재생과 파티션 순서, 단순 큐는 작업 분배, 배치는 허용 최신성이 길 때 고려한다. Spark는 shuffle, skew, spill, 재시도를 측정하고 파티션 수를 고정 만능값으로 보지 않는다.

Senior: 최신성·완전성·품질·lineage 관측. Principal: 데이터 제품 소유권, 보존 정책, 스키마 변경 게이트, 마이그레이션과 파이프라인당 비용을 정의한다. [Snowflake](../database/snowflake/github-actions-integration-guide.ko.md), [RAPIDS](../ai-engineering/nvidia/07-rapids-data-engineering.ko.md), [트랜잭션 실습](../hands-on-labs/README.ko.md)과 연결한다.


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** schema evolution으로 downstream 파손

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | schema registry·호환성·watermark·replay 정책 정의 |
| 개발/통합·운영 진단 | consumer lag·DLQ·row count·schema validation 결과 확인 |
| 장애 시 완화·복구 | 호환 producer 복귀·quarantine·멱등 backfill |
| 종료 및 검수 | 원천 대사·late event·중복·freshness 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
