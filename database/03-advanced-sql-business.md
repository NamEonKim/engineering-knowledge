# Advanced SQL: orders, reconciliation, inventory and ERP

[Korean](03-advanced-sql-business.ko.md) · [JOIN and performance](04-join-and-query-performance.md) · [Dialect functions](05-sql-dialect-functions.md) · [MyBatis/JPA](06-mybatis-jpa-complex-sql.md)

## 1. Business problem to SQL design

Junior engineers learn syntax; Senior engineers define result grain, integrity and plans; Staff/Principal engineers design concurrency, replay and operational costs. The example has multiple order items and payments per order. Money is represented as integer cents; real ERP designs also establish currency, decimal, tax and rounding policies.

| Table | Key and business grain |
|---|---|
| customer | id, one customer |
| orders | id, one order; customer_id FK |
| order_item | id, one line; order_id FK |
| payment | id, one payment attempt; order_id FK |
| inventory | sku, latest quantity and version |
| inventory_stage | event_id, incoming ERP event |
| employee | id, one employee; manager_id self FK |
| daily_sales | day, daily paid-order total |

The [lab schema](../hands-on-labs/sql/schema.sql) contains fixtures. Use disposable databases; validate target version, rights, recovery, concurrency and plans before production.

## 2. SELECT: filtering, ordering, paging and aggregation

Logical flow: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → FETCH/LIMIT. Optimizers may reorder equivalent operations.

```sql
SELECT o.id,o.ordered_at,o.status,c.name
FROM orders o JOIN customer c ON c.id=o.customer_id
WHERE o.ordered_at >= '2026-01-01'
  AND o.ordered_at < '2026-02-01'
  AND o.status IN ('PAID','OPEN')
ORDER BY o.ordered_at DESC,o.id DESC;
SELECT customer_id,COUNT(*) AS all_orders,
       SUM(CASE WHEN status='PAID' THEN 1 ELSE 0 END) AS paid_orders
FROM orders
GROUP BY customer_id HAVING COUNT(*)>=2
ORDER BY customer_id;
```

Use half-open time ranges and bound parameters with explicit business timezone. COUNT(*) counts rows, COUNT(col) excludes NULL, DISTINCT count excludes NULL. SUM/AVG of no rows normally return NULL; use COALESCE to zero only when that is the business meaning. WHERE filters before aggregation, HAVING after.

### Complex reconciliation: avoid join fanout

Two items and two payments create four raw joined rows per order. SUM(DISTINCT amount) incorrectly discards distinct equal-valued transactions. Preaggregate each child to order grain.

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

Order 101: billed 500, settled 500, outstanding 0; order 104: 300, 200, 100. Unpaid orders remain. See [reconciliation.sql](../hands-on-labs/sql/reconciliation.sql).

### Latest row, ranks, previous transaction, running totals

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

ROW_NUMBER needs deterministic ordering; RANK leaves gaps after ties; DENSE_RANK does not. LEAD/LAG address neighbors; FIRST_VALUE/LAST_VALUE depend on frame. Verify ROWS vs RANGE and tied peers. Window functions retain rows.

### Hierarchy, sets and subqueries

```sql
-- PostgreSQL, SQLite, MySQL 8 family; Oracle/SQL Server recursive syntax differs.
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

UNION deduplicates; UNION ALL preserves duplicates; INTERSECT gives intersection and EXCEPT difference (Oracle 19c MINUS). Align column count, types and order. Correlated/uncorrelated and scalar (at most one row) subqueries, derived tables/CTEs and LATERAL/APPLY have different semantics and plans. NOT IN containing NULL can produce UNKNOWN; NOT EXISTS expresses anti-join safely. Depth limits are not complete cycle detection; implement cycle and authorization checks in production.

## 3. INSERT / UPDATE / DELETE

```sql
INSERT INTO inventory(sku,qty,version) VALUES ('D',4,1),('E',2,1);
INSERT INTO daily_sales(day,cents)
SELECT CAST(o.ordered_at AS DATE),SUM(i.qty*i.unit_cents)
FROM orders o JOIN order_item i ON i.order_id=o.id
WHERE o.status='PAID' GROUP BY CAST(o.ordered_at AS DATE);
UPDATE inventory SET qty=qty-3,version=version+1
WHERE sku='A' AND version=1 AND qty>=3;
```

Use bound values. One affected row means reservation success; zero can mean stale/missing/insufficient stock; distinguish with a reread. UPDATE FROM/JOIN, correlated UPDATE and CASE UPDATE need one source row per key. Before DELETE verify FK/CASCADE, audit, CDC, select target/count, transaction, bounded batches and restore. TRUNCATE/DROP differ in semantics, locks, rollback and rights; do not blindly run in production.

## 4. MERGE / UPSERT for ERP inventory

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

DuckDB lab produces A=14/v3, B=5/v2 (stale event ignored), C=7/v1 and proves replay and rollback. Conflicting payloads at equal versions require a quarantine policy. MERGE is not automatically duplicate-proof or concurrency-safe without keys and idempotency.

| DB | Syntax and caveat |
|---|---|
| Oracle 19c | MERGE INTO t USING s ON (...) WHEN MATCHED THEN UPDATE SET ... WHERE condition WHEN NOT MATCHED THEN INSERT ...; omit AS before table alias, ON-column update restricted, source unique |
| PostgreSQL 15+ | MERGE pattern above; single unique-key conflict via INSERT ... ON CONFLICT(key) DO UPDATE (EXCLUDED); version/concurrency differences |
| SQL Server | MERGE ... USING ... ON ... WHEN MATCHED AND ... THEN UPDATE ... WHEN NOT MATCHED THEN INSERT ... ; final semicolon required; compare separate writes under contention |
| MySQL 8.4 | INSERT ... VALUES (...) AS incoming ON DUPLICATE KEY UPDATE ...; unique-key upsert instead of general MERGE, beware multiple unique keys |
| MariaDB | INSERT ... ON DUPLICATE KEY UPDATE ... VALUES(col); do not assume MySQL alias syntax |
| Snowflake | MERGE INTO ... USING ... ON ... WHEN MATCHED ...; check duplicate-source nondeterminism/error policy |
| SQLite | INSERT ... ON CONFLICT ... DO UPDATE; no MERGE |
| DuckDB 1.4.3 | Actual lab engine; does not establish production OLTP performance |

```sql
-- PostgreSQL / SQLite
INSERT INTO inventory(sku,qty,version) VALUES ('A',14,3)
ON CONFLICT(sku) DO UPDATE SET qty=excluded.qty,version=excluded.version
WHERE excluded.version>inventory.version;
-- MySQL 8.4, version assignment last (left-to-right dependency)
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

MERGE does not universally lock an absent key before insert. Test isolation, uniqueness, retries, deduplication and same-key contention per database. Delete-by-source needs an authoritative complete snapshot and separate approval.

## 5. Lab and acceptance

```bash
python -m pip install -r requirements-sql-lab.txt
python -m unittest discover -s hands-on-labs -p 'test_advanced_sql.py' -v
python hands-on-labs/sql_merge_lab.py
python hands-on-labs/sql_benchmark.py
```

Actual SQLite/DuckDB execution; examples for Oracle, PostgreSQL and SQL Server are references, not verified server executions. See [plans and locks](02-query-plans-and-concurrency.md), [JOIN performance](04-join-and-query-performance.md), [failure handbook](../troubleshooting/engineering-failure-handbook.md).

Official references: [PostgreSQL MERGE](https://www.postgresql.org/docs/18/sql-merge.html), [SQL Server MERGE](https://learn.microsoft.com/en-us/sql/t-sql/statements/merge-transact-sql), [MySQL upsert](https://dev.mysql.com/doc/refman/8.4/en/insert-on-duplicate.html).

## 6. Product-specific complex DML and reports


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

These Oracle/PostgreSQL/SQL Server statements are vendor references, not live-server tests. Validate same-version conflicts and concurrent inserts with uniqueness and whole-transaction retry. Do not blindly add locking hints to SQL Server MERGE; measure blocking, deadlocks and integrity on the actual workload. MySQL/MariaDB support UPDATE JOIN, but verify duplicate source semantics. SQLite uses date(...) rather than CAST(... AS DATE) for date grouping.
