# JOIN 종류·실행 알고리즘·SQL 튜닝

[English](04-join-and-query-performance.md) · [실무 SQL](03-advanced-sql-business.ko.md) · [락·마이그레이션](02-query-plans-and-concurrency.ko.md)

## 1. 논리적 JOIN의 결과 차이

왼쪽 A의 키 {1,2}, 오른쪽 B의 키 {2,3}, 각 키 1행씩을 가정한다. NULL과 중복이 실제 데이터에는 존재하므로 행 수를 계약한다.

| 종류 | 예시 결과 (A,B) | 용도·함정 |
|---|---|---|
| INNER | (2,2) | 일치 행; 고아 데이터 누락 |
| LEFT OUTER | (1,NULL),(2,2) | 고객 포함 주문 유무; 오른쪽 조건을 WHERE에 두면 미일치 행 제거 가능 |
| RIGHT OUTER | (2,2),(NULL,3) | 오른쪽 기준; 테이블 교환 LEFT로 표현 가능 |
| FULL OUTER | (1,NULL),(2,2),(NULL,3) | 양측 시스템 대사; MySQL/MariaDB는 일반 FULL OUTER JOIN 미지원 |
| CROSS | (1,2),(1,3),(2,2),(2,3) | 모든 조합; 결과 크기 곱 |
| SELF | A를 두 별칭으로 결합 | 조직/이전 행; 순환·중복 주의 |
| SEMI | A의 2만 반환 | EXISTS; 일치 여러 건도 A 한 행 유지 |
| ANTI | A의 1만 반환 | NOT EXISTS; NOT IN NULL 함정 |
| NON-EQUI | 조건에 따라 | 범위/유효기간/등급 JOIN; overlapping interval 중복 |
| LATERAL/APPLY | A마다 계산 | 고객별 최신 주문 top-N; DB별 문법/버전 |
| NATURAL/USING | 동명 컬럼 / 지정 키 | NATURAL은 schema 변경 시 조인 의미 변할 위험; 명시적 ON 선호 |

```sql
SELECT c.id,COUNT(o.id) AS paid
FROM customer c LEFT JOIN orders o
ON c.id=o.customer_id AND o.status='PAID'
GROUP BY c.id ORDER BY c.id;
-- WHERE o.status='PAID'로 옮기면 주문 없는 고객 소실
SELECT c.id FROM customer c WHERE EXISTS (
 SELECT 1 FROM orders o WHERE o.customer_id=c.id
);
SELECT e.name,m.name AS manager FROM employee e LEFT JOIN employee m ON m.id=e.manager_id;
```

중복 키가 양쪽에서 m, n회 나타나면 m*n행이 된다. COUNT(*)는 left join 미일치에도 1을 센다. COUNT(o.id)로 실제 매칭을 센다. FULL OUTER JOIN 대체: 첫 LEFT JOIN UNION ALL 반대쪽 LEFT JOIN WHERE 상대쪽 non-null PK IS NULL. UNION으로 대체하면 동일 출력값의 실제 중복을 제거할 수 있다.

```sql
-- PostgreSQL LATERAL: each customer gets latest order, if any
SELECT c.id,x.id AS latest_order
FROM customer c LEFT JOIN LATERAL (
 SELECT id FROM orders o WHERE o.customer_id=c.id
 ORDER BY ordered_at DESC,id DESC LIMIT 1
) x ON TRUE;
-- Alternative portable window approach: see advanced SQL guide.
```

SQL Server OUTER APPLY와 TOP(1), Oracle OUTER APPLY와 FETCH FIRST, MySQL 8.0.14+ lateral derived table 등은 각 버전 확인. Snowflake lateral 제약은 별도 확인.

## 2. 물리 실행 알고리즘은 논리 JOIN과 별개

| 알고리즘 | 유리한 경우 | 병목 |
|---|---|---|
| Nested loop | 적은 outer 행 + 인덱스 inner lookup | 반복 lookup/랜덤 I/O, outer 추정 오류 |
| Index nested loop | 선택도 높은 join key와 index | 많은 outer rows이면 반복 탐색 비용 |
| Hash join | 대량 equi-join, 정렬 불필요 | build side 메모리 부족→spill, skew |
| Sort-merge | 양쪽 정렬 또는 기존 순서, 대량 equi/range 지원 엔진 | sort 비용·중복 그룹 |
| Broadcast/distributed hash | 작은 build side를 여러 worker에 분배 | 네트워크·worker 메모리, 큰 테이블 방송 |
| Shuffle/repartition | 양측 대량 분산 JOIN | 네트워크 shuffle, skew hot partition |

INNER JOIN이 항상 LEFT JOIN보다 빠르거나 EXISTS가 항상 IN보다 빠르지 않다. cardinality/selectivity, join order, index, memory, skew, engine이 결정한다. 옵티마이저가 semi-join 또는 decorrelation을 수행할 수 있다. 외부 조인/상관관계는 일부 재배치 제한을 가진다.

## 3. 실행 계획 읽기

| DB | 예상/실제 계획과 측정 |
|---|---|
| PostgreSQL | EXPLAIN; EXPLAIN (ANALYZE, BUFFERS) SELECT ...; rows/loops, scan, hash batches, sort |
| Oracle | EXPLAIN PLAN FOR ...; SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY); 승인된 실행 통계로 DISPLAY_CURSOR(NULL,NULL,'ALLSTATS LAST') |
| MySQL 8.4 | EXPLAIN FORMAT=JSON SELECT ...; EXPLAIN ANALYZE SELECT ...; rows filtered loops |
| MariaDB | EXPLAIN FORMAT=JSON ...; ANALYZE FORMAT=JSON SELECT ...; 버전별 실제 통계 |
| SQL Server | Estimated / Actual Execution Plan(SSMS), SET STATISTICS IO ON; SET STATISTICS TIME ON; actual rows 및 logical reads |
| Snowflake | EXPLAIN USING TEXT SELECT ...; 실행 후 Query Profile, partitions scanned, bytes, spill, warehouse |
| SQLite | EXPLAIN QUERY PLAN; SCAN/SEARCH/temporary B-tree |
| DuckDB | EXPLAIN / EXPLAIN ANALYZE; operator cardinality/time |

ANALYZE/actual plan은 실제 쿼리를 실행할 수 있다. 읽기 승인 범위와 비용을 검토하며 변경 SQL에 무분별 적용하지 않는다. Oracle cursor 통계 수집 설정·권한, SQL Server plan cache, Snowflake warehouse 비용 등 차이 확인.

예상 10행 실제 100만 행이면 먼저 stale 통계, 상관 컬럼, skew, implicit conversion, parameter-sensitive plan 가설을 검증한다. estimated cost는 엔진 내부 단위이지 ms가 아니다. 병렬 plan의 전체 시간과 노드 시간을 단순 합산하지 않는다.

## 4. 인덱스·SARGable·페이지네이션

```sql
CREATE INDEX orders_customer_time ON orders(customer_id,ordered_at DESC,id DESC);
-- Good: equality prefix then range, deterministic sort
SELECT id,ordered_at FROM orders
WHERE customer_id=1 AND ordered_at>='2026-01-01'
AND ordered_at<'2026-02-01' ORDER BY ordered_at DESC,id DESC;
-- Often poor: function on indexed column (unless matching expression index)
-- WHERE DATE(ordered_at)='2026-01-01'
-- Keyset next page (expanded portable predicate)
SELECT id,ordered_at FROM orders WHERE customer_id=1
AND (ordered_at<'2026-01-02 09:00:00'
 OR (ordered_at='2026-01-02 09:00:00' AND id<102))
ORDER BY ordered_at DESC,id DESC;
```

B-tree는 equality/range/order에 유용하며 복합 키 순서·방향·selectivity에 의존한다. covering/INCLUDE 지원은 DB마다 다르다. function-based/expression index, PostgreSQL partial index, SQL Server filtered index, bitmap/GIN/GiST 및 columnstore는 workload 맞춤. SELECT *는 네트워크·heap lookup·메모리를 높일 수 있다. LIKE 'abc%'와 '%abc%'는 일반 B-tree 활용이 다르며 collation 영향을 받는다. 문자열-숫자 implicit cast, OR, leading wildcard, 함수/산술 적용은 plan에서 확인한다. 인덱스는 write amplification, WAL/redo, disk, vacuum/maintenance 비용이 생긴다. 대량 조회에는 full scan이 나을 수 있다.

OFFSET 페이지가 커지면 읽고 버리는 비용 증가; keyset은 안정적 정렬·고유 tie-breaker 및 snapshot 요구. 실시간 변경 중에는 조회 일관성 계약이 필요하다. partition pruning과 index는 별개이며 파티션 키 접근과 skew를 확인한다. CTE inline/materialize는 엔진/버전에 따라 달라 CTE가 항상 빠르거나 느리지 않다.

## 5. 12만 행 벤치마크

```bash
python hands-on-labs/sql_benchmark.py
```

동일 결과 50행, 25회 warm 실행을 확인하며 full scan+temp sort와 composite index search를 비교한다. median·p95를 표시하되 CI 시간 통과 기준은 두지 않는다. 데이터 skew, cache cold/warm, concurrent sessions, selectivity, index build/write overhead, DB memory/IO, pool wait를 별도 측정해야 운영에 의미가 있다. 실행계획과 결과 정합성을 먼저 확인한다.

## 6. 장애·동시성과 Staff/Principal 판단

- 긴 거래·deadlock: 일정한 lock order, 짧은 transaction, 제한된 retry(전체 transaction), 비즈니스 키 idempotency. lock timeout은 원인 제거가 아니다.
- 대량 DML: chunk + checkpoint, 데이터 대사, replication lag/WAL, row count, staging 검증. 스키마 expand/contract가 rollback 가능성을 높인다.
- 느린 화면: API trace로 DB 시간/connection wait/ORM serialization/N+1 분리, source query fingerprint와 대표 바인드값(민감값 제거) 수집.
- plan regression: 동일 파라미터/환경의 이전 계획과 비교, 통계 갱신·인덱스·SQL rewrite를 각각 시험. 강제 힌트는 버전·데이터 변화 근거와 제거 계획 필요.
- 수천 건을 애플리케이션 반복 query 대신 집합 처리하되, 대량 결과를 무제한 메모리로 가져오지 않는다. batch/streaming/fetch-size와 DB 동시성 예산을 실측한다.
- 운영 검수: 업무 결과 및 ACL 동일, p95/p99·logical reads·spill·lock wait·CPU·쓰기 비용 개선/허용 범위, rollback 계획 및 owner 기록.

참조: [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html), [MySQL EXPLAIN](https://dev.mysql.com/doc/refman/8.4/en/explain.html), [SQLite EQP](https://sqlite.org/eqp.html).
