# DB 실행 계획·락·마이그레이션 심화

[English](02-query-plans-and-concurrency.md) · [DB 가이드](database-practical-guide.ko.md)

선수 지식: 관계형 모델, 트랜잭션, 인덱스. 폐기 가능한 PostgreSQL DB에 tenant, created_at, status, PK 테이블을 생성하고 tenant 조건 및 시간순 쿼리에 (tenant_id, created_at) 복합 인덱스 전후를 비교한다. 승인된 환경에서 `EXPLAIN (ANALYZE, BUFFERS) SELECT ...` 실행(실제로 쿼리 실행; 쓰기 쿼리에 무분별 적용 금지). 추정/실제 행, scan 종류, 제거 행, loops, buffer hit/read, sort spill을 비교한다. 넓은 범위에서는 sequential scan이 유리할 수 있고 인덱스는 쓰기·저장·유지비를 추가한다. keyset 페이지네이션은 (created_at,id)처럼 안정적 tie-breaker를 요구하며 offset은 많은 행을 읽고 버릴 수 있다.

## 락 실험
폐기 DB의 A 세션에서 BEGIN 후 한 row를 수정하고 커밋하지 않는다. B에서 동일 row를 수정하면 대기할 수 있다. 승인 권한으로 `pg_stat_activity`, `pg_locks` 조회 후 양쪽 rollback. 락 순서와 거래 길이 단축이 교착 가능성을 낮추지만 적절한 전체 트랜잭션 재시도를 대체하지 않는다. 낙관적 동시성은 version 조건과 영향 행 수를 검증한다.

## Staff/Principal
풀 대기, 거래 시간, 락, dead tuple, 복제 지연, WAL/IO를 측정한다. 제한 백필과 하위 호환 migration으로 배포 실패를 줄인다. 복원 증적과 데이터 담당자를 지정한다. 내구성 커밋/페일오버 정책 검토 없이 복제 lag를 RPO와 동일시하지 않는다. 대표 데이터 및 성장률로 인덱스·파티션을 비교하고 조기 샤딩을 피한다. [용량 설계](../architecture/02-resilience-capacity.ko.md).
