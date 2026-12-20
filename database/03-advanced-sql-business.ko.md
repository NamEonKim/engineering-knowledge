# 고급 SQL 실무: 주문·정산·재고·ERP 쿼리

[English](03-advanced-sql-business.md) · [JOIN 및 성능](04-join-and-query-performance.ko.md) · [DB별 함수](05-sql-dialect-functions.ko.md) · [MyBatis/JPA](06-mybatis-jpa-complex-sql.ko.md)

## 1. 업무 문제에서 SQL 설계로

초급은 문법, Senior는 결과 행의 단위(grain), 무결성, 실행 계획, Staff/Principal은 동시성·실패 후 재처리·운영 비용까지 설계한다. 여기서는 주문 한 건에 여러 상품과 결제가 있는 구조를 사용한다. 금액은 정수 센트로 저장하고 실제 ERP에서는 통화·소수점·세금·반올림 정책을 확정한다.

| 테이블 | 기본 키 및 업무 단위 |
|---|---|
| customer | id, 고객 한 명 |
| orders | id, 주문 한 건; customer_id FK |
| order_item | id, 주문 상세 한 건; order_id FK |
| payment | id, 결제 시도 한 건; order_id FK |
| inventory | sku, SKU의 최신 수량·version |
| inventory_stage | event_id, ERP 원천 이벤트 |
| employee | id, 조직원 한 명; manager_id self FK |
| daily_sales | day, 날짜별 확정 주문 합계 |

[실습 스키마](../hands-on-labs/sql/schema.sql)에는 샘플 데이터가 포함되어 있다. 모든 명령은 폐기 가능한 로컬 DB 기준이다. 운영에 적용하려면 대상 버전·권한·백업·동시성·실행 계획을 검증한다.

## 2. SELECT: 검색·정렬·페이징·집계

논리 처리 흐름: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → FETCH/LIMIT. 실제 옵티마이저는 동등한 결과를 위해 처리 순서를 재배치할 수 있다.

```sql
SELECT o.id,o.ordered_at,o.status,c.name
FROM orders o JOIN customer c ON c.id=o.customer_id
WHERE o.ordered_at >= '2026-01-01'
  AND o.ordered_at < '2026-02-01'
  AND o.status IN ('PAID','OPEN')
ORDER BY o.ordered_at DESC,o.id DESC;
```

월간 검색에서 시간 포함 컬럼에 BETWEEN 마지막 날짜를 사용하면 마지막 날 일부를 놓칠 수 있다. 시작 포함·종료 제외 범위를 사용한다. 실제 코드는 bind parameter를 사용하고 UTC/업무 시간대를 계약한다.

```sql
SELECT customer_id,COUNT(*) AS all_orders,
       SUM(CASE WHEN status='PAID' THEN 1 ELSE 0 END) AS paid_orders
FROM orders
GROUP BY customer_id HAVING COUNT(*)>=2
ORDER BY customer_id;
```

COUNT(*)는 행, COUNT(col)은 NULL 제외, COUNT(DISTINCT col)은 NULL 제외 고유값. SUM/AVG의 빈 입력은 보통 NULL이므로 업무상 0인 경우에만 COALESCE. HAVING은 집계 후 필터, WHERE는 집계 전 필터다.

### 복합 정산: 중복 증폭 해결

다대일과 일대다를 연결할 때 한 주문에 상품 2건과 결제 2건이면 원시 JOIN 결과 4건이다. SUM(DISTINCT amount)는 서로 다른 동일 금액을 잘못 제거하므로 해결책이 아니다. 각각 주문 단위로 먼저 집계한다.

```sql
WITH item_total AS (
 SELECT order_id,SUM(qty*unit_cents) AS billed FROM order_item GROUP BY order_id
), payment_total AS (
 SELECT order_id,SUM(amount_cents) AS settled
 FROM payment WHERE status='SETTLED' GROUP BY order_id
)
SELECT o.id,COALESCE(i.billed,0) AS billed,
       COALESCE(p.settled,0) AS settled,
       COALESCE(i.billed,0)-COALESCE(p.settled,0) AS outstanding
FROM orders o
LEFT JOIN item_total i ON i.order_id=o.id
LEFT JOIN payment_total p ON p.order_id=o.id
ORDER BY o.id;
```

샘플 결과 주문 101: billed 500, settled 500, outstanding 0; 104: 300, 200, 100. 결제 미존재 주문도 남는다. 검증: [reconciliation.sql](../hands-on-labs/sql/reconciliation.sql).

### 최신 행·순위·이전 거래·누적

```sql
WITH ranked AS (
 SELECT o.*,ROW_NUMBER() OVER (
  PARTITION BY customer_id ORDER BY ordered_at DESC,id DESC
 ) AS rn FROM orders o
)
SELECT id,customer_id FROM ranked WHERE rn=1;
SELECT id,LAG(id) OVER(PARTITION BY customer_id ORDER BY ordered_at,id) AS previous_id
FROM orders;
SELECT id,SUM(qty*unit_cents) OVER(ORDER BY id
 ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total
FROM order_item;
```

ROW_NUMBER는 고유 순서가 필요, RANK는 동점 후 순위 건너뜀, DENSE_RANK는 건너뛰지 않음. LEAD/LAG는 이전/다음, FIRST_VALUE/LAST_VALUE는 frame에 주의. ROWS와 RANGE(동점 peer 포함)의 차이를 검증한다. window 함수는 집계와 달리 행을 유지한다.

### 계층·집합·서브쿼리

```sql
-- PostgreSQL, SQLite, MySQL 8 계열; Oracle/SQL Server는 재귀 문법 차이
WITH RECURSIVE tree(id,depth) AS (
 SELECT id,0 FROM employee WHERE manager_id IS NULL
 UNION ALL
 SELECT e.id,t.depth+1 FROM employee e JOIN tree t ON e.manager_id=t.id
 WHERE t.depth<10
)
SELECT id,depth FROM tree ORDER BY id;
SELECT id FROM customer c WHERE NOT EXISTS (
 SELECT 1 FROM orders o WHERE o.customer_id=c.id
);
SELECT id FROM customer EXCEPT SELECT customer_id FROM orders;
```

UNION은 중복 제거, UNION ALL은 유지; INTERSECT는 교집합, EXCEPT는 차집합(Oracle 19c는 MINUS). 컬럼 수·타입·순서가 맞아야 한다. 상관 서브쿼리, 비상관, scalar(최대 1행)와 derived table/CTE, LATERAL/APPLY는 관계·최적화 계획이 다르다. NOT IN의 입력에 NULL이 있으면 UNKNOWN으로 탈락할 수 있어 anti-join은 NOT EXISTS로 표현한다. 재귀 depth 제한만으로 순환 탐지가 완전하지 않으므로 실제 계층은 cycle 검사 및 권한 필터가 필요하다.

## 3. INSERT / UPDATE / DELETE

```sql
INSERT INTO inventory(sku,qty,version) VALUES ('D',4,1),('E',2,1);
INSERT INTO daily_sales(day,cents)
SELECT CAST(o.ordered_at AS DATE),SUM(i.qty*i.unit_cents)
FROM orders o JOIN order_item i ON i.order_id=o.id
WHERE o.status='PAID' GROUP BY CAST(o.ordered_at AS DATE);

-- Atomic optimistic stock reservation; bind values in application
UPDATE inventory SET qty=qty-3,version=version+1
WHERE sku='A' AND version=1 AND qty>=3;
```

영향 행이 1이면 성공, 0이면 stale/missing/부족 가능성이 있으므로 구별해 재조회한다. 대량 UPDATE FROM(JOIN), 상관 UPDATE, CASE UPDATE는 조인 소스가 키당 하나인지 검증한다. DELETE는 FK·CASCADE·audit·CDC 확인 후 대상 SELECT 및 예상 건수, 트랜잭션, 제한 batch, 복원 시험이 필요하다. TRUNCATE/DROP는 DELETE와 의미·락·롤백·권한이 다르다. 운영에서 무조건 실행하지 않는다.

## 4. MERGE / UPSERT: ERP 재고 동기화

```sql
MERGE INTO inventory AS t
USING (
 SELECT sku,qty,version FROM (
  SELECT sku,qty,version,ROW_NUMBER() OVER (
   PARTITION BY sku ORDER BY version DESC,event_id DESC
  ) AS rn FROM inventory_stage
 ) ranked WHERE rn=1
) AS s ON t.sku=s.sku
WHEN MATCHED AND s.version>t.version THEN
 UPDATE SET qty=s.qty,version=s.version
WHEN NOT MATCHED THEN
 INSERT (sku,qty,version) VALUES (s.sku,s.qty,s.version);
```

DuckDB 실습에서 A=14/v3, B=5/v2(오래된 이벤트 무시), C=7/v1이고 재실행 동일, rollback 확인. 동일 version에 상충하는 payload가 있으면 충돌 quarantine 정책이 추가로 필요하다. unique key와 멱등성 없이 MERGE가 중복 방지·동시성 안전을 자동 보장하지 않는다.

| DB | 표현 및 주의 |
|---|---|
| Oracle 19c | MERGE INTO t USING s ON (...) WHEN MATCHED THEN UPDATE SET ... WHERE 조건 WHEN NOT MATCHED THEN INSERT ...; 테이블 alias 앞 AS 생략, ON 컬럼 수정 제한, source unique |
| PostgreSQL 15+ | 위 MERGE 형태, 단일 unique conflict는 INSERT ... ON CONFLICT(key) DO UPDATE (EXCLUDED), 동시성 동작과 기능 버전 차이 |
| SQL Server | MERGE ... USING ... ON ... WHEN MATCHED AND ... THEN UPDATE ... WHEN NOT MATCHED THEN INSERT ... ; 끝 세미콜론 필수; 동시성 경합 시 별도 INSERT/UPDATE 비교 |
| MySQL 8.4 | INSERT ... VALUES (...) AS incoming ON DUPLICATE KEY UPDATE ...; 일반 MERGE 대신 unique-key upsert, 여러 unique key 충돌 주의 |
| MariaDB | INSERT ... ON DUPLICATE KEY UPDATE ... VALUES(col); MySQL alias 문법과 동일하다고 가정 금지 |
| Snowflake | MERGE INTO ... USING ... ON ... WHEN MATCHED ...; 중복 소스 비결정성/오류 정책 확인 |
| SQLite | INSERT ... ON CONFLICT ... DO UPDATE; MERGE 미지원 |
| DuckDB 1.4.3 | MERGE 실습 엔진, OLAP 성능을 운영 OLTP DB 보장으로 해석 금지 |

```sql
-- PostgreSQL / SQLite
INSERT INTO inventory(sku,qty,version) VALUES ('A',14,3)
ON CONFLICT(sku) DO UPDATE SET qty=excluded.qty,version=excluded.version
WHERE excluded.version>inventory.version;
-- MySQL 8.4: version assignment comes last (left-to-right dependency)
INSERT INTO inventory(sku,qty,version) VALUES ('A',14,3) AS incoming
ON DUPLICATE KEY UPDATE
 qty=IF(incoming.version>inventory.version,incoming.qty,inventory.qty),
 version=GREATEST(inventory.version,incoming.version);
-- MariaDB
INSERT INTO inventory(sku,qty,version) VALUES ('A',14,3)
ON DUPLICATE KEY UPDATE
 qty=IF(VALUES(version)>version,VALUES(qty),qty),
 version=GREATEST(version,VALUES(version));
```

MERGE는 변경 대상 행이 없다는 보장과 삽입을 원자적으로 항상 봉쇄하지 않는다. DB별 isolation/unique constraint, retry 정책, source dedupe, 동일 키 경합 테스트 필요. delete-by-source는 완전한 snapshot이 보장될 때에만 별도 승인한다.

## 5. 실습과 검수

```bash
python -m pip install -r requirements-sql-lab.txt
python -m unittest discover -s hands-on-labs -p 'test_advanced_sql.py' -v
python hands-on-labs/sql_merge_lab.py
python hands-on-labs/sql_benchmark.py
```

실제 SQLite/DuckDB에서 실행한다. Oracle, PostgreSQL, SQL Server 등 업무별 SQL은 참조 예시이며 서버별 실행을 주장하지 않는다. 운영은 [실행 계획·락](02-query-plans-and-concurrency.ko.md), [JOIN 성능](04-join-and-query-performance.ko.md), [장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) 참조.

공식 근거: [PostgreSQL MERGE](https://www.postgresql.org/docs/18/sql-merge.html), [SQL Server MERGE](https://learn.microsoft.com/en-us/sql/t-sql/statements/merge-transact-sql), [MySQL upsert](https://dev.mysql.com/doc/refman/8.4/en/insert-on-duplicate.html).

## 6. 제품별 복합 DML과 리포트 구현


```sql
-- PostgreSQL: set-based update from deduplicated source
UPDATE inventory AS t
SET qty=s.qty,version=s.version
FROM (
 SELECT sku,qty,version FROM (
  SELECT sku,qty,version,ROW_NUMBER() OVER
    (PARTITION BY sku ORDER BY version DESC,event_id DESC) rn
  FROM inventory_stage
 ) x WHERE rn=1
) s
WHERE t.sku=s.sku AND s.version>t.version;

-- Oracle 19c (source contains the latest event per SKU)
MERGE INTO inventory t
USING (
 SELECT sku,qty,version FROM (
  SELECT sku,qty,version,ROW_NUMBER() OVER
    (PARTITION BY sku ORDER BY version DESC,event_id DESC) rn
  FROM inventory_stage
 ) WHERE rn=1
) s ON (t.sku=s.sku)
WHEN MATCHED THEN UPDATE SET t.qty=s.qty,t.version=s.version
 WHERE s.version>t.version
WHEN NOT MATCHED THEN INSERT (sku,qty,version)
 VALUES (s.sku,s.qty,s.version);

-- SQL Server: serialize/retry policy must be tested under concurrent writers
;WITH ranked AS (
 SELECT sku,qty,version,ROW_NUMBER() OVER
   (PARTITION BY sku ORDER BY version DESC,event_id DESC) rn
 FROM inventory_stage
)
MERGE INTO inventory AS t
USING (SELECT sku,qty,version FROM ranked WHERE rn=1) AS s
ON t.sku=s.sku
WHEN MATCHED AND s.version>t.version THEN
 UPDATE SET qty=s.qty,version=s.version
WHEN NOT MATCHED THEN INSERT (sku,qty,version)
 VALUES(s.sku,s.qty,s.version);

-- Portable pivot: one row per region; amounts are integer cents
SELECT c.region,
 SUM(CASE WHEN o.status='PAID' THEN i.qty*i.unit_cents ELSE 0 END) AS paid_cents,
 SUM(CASE WHEN o.status='OPEN' THEN i.qty*i.unit_cents ELSE 0 END) AS open_cents
FROM orders o JOIN customer c ON c.id=o.customer_id
JOIN order_item i ON i.order_id=o.id
GROUP BY c.region;
```

위 Oracle/PostgreSQL/SQL Server 문장은 제조사별 참조 예시이며 실제 서버에서 검증하지 않았다. 동일 version 충돌 및 동시 삽입은 별도 unique constraint와 거래 재시도 정책으로 검증한다. SQL Server MERGE에 락 힌트를 무조건 적용하지 않고 해당 업무 부하에서 교착·대기·정합성을 실측한다. MySQL/MariaDB는 UPDATE JOIN을 지원하지만 소스 중복의 의미를 확인한다. SQLite 날짜 집계는 CAST(... AS DATE) 대신 date(...) 함수를 사용한다.
