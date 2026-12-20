# JOIN semantics, execution algorithms and SQL tuning

[Korean](04-join-and-query-performance.ko.md) · [Business SQL](03-advanced-sql-business.md) · [Locks and migrations](02-query-plans-and-concurrency.md)

## 1. Logical JOIN differences

Assume left A keys {1,2}, right B keys {2,3}, one row per key. Real data may have NULL and duplicates; agree on result grain.

| Type | Result (A,B) | Use and caveat |
|---|---|---|
| INNER | (2,2) | Matches; loses unmatched rows |
| LEFT OUTER | (1,NULL),(2,2) | Keep every customer; right-side WHERE may eliminate unmatched |
| RIGHT OUTER | (2,2),(NULL,3) | Preserve right; can swap tables into LEFT |
| FULL OUTER | (1,NULL),(2,2),(NULL,3) | Cross-system reconciliation; general FULL JOIN absent in MySQL/MariaDB |
| CROSS | (1,2),(1,3),(2,2),(2,3) | Cartesian combinations; multiplicative size |
| SELF | Two aliases of A | Hierarchies, previous rows; cycles and duplicates |
| SEMI | A key 2 only | EXISTS; keeps one left row despite multiple matches |
| ANTI | A key 1 only | NOT EXISTS; NOT IN NULL trap |
| NON-EQUI | Depends on predicate | Range/effective dates; overlapping ranges multiply results |
| LATERAL/APPLY | Calculate per left row | Top-N per customer; engine/version differences |
| NATURAL/USING | Same-name / named keys | NATURAL can silently change with schema; prefer explicit ON |

```sql
SELECT c.id,COUNT(o.id) AS paid
FROM customer c LEFT JOIN orders o
ON c.id=o.customer_id AND o.status='PAID'
GROUP BY c.id ORDER BY c.id;
-- Moving status to WHERE loses customers without orders.
SELECT c.id FROM customer c WHERE EXISTS (
 SELECT 1 FROM orders o WHERE o.customer_id=c.id
);
SELECT e.name,m.name AS manager FROM employee e LEFT JOIN employee m ON m.id=e.manager_id;
```

For m and n repeated keys, a join creates m*n rows. COUNT(*) on unmatched LEFT rows counts one; COUNT(o.id) counts actual matches. Emulate FULL with LEFT JOIN UNION ALL reverse LEFT JOIN restricted to missing non-null PK. UNION can incorrectly remove legitimate duplicate outputs.

```sql
-- PostgreSQL LATERAL
SELECT c.id,x.id AS latest_order
FROM customer c LEFT JOIN LATERAL (
 SELECT id FROM orders o WHERE o.customer_id=c.id
 ORDER BY ordered_at DESC,id DESC LIMIT 1
) x ON TRUE;
```

Check SQL Server OUTER APPLY/TOP(1), Oracle OUTER APPLY/FETCH FIRST, MySQL 8.0.14+ lateral derived tables and Snowflake lateral constraints. The window alternative is in the business guide.

## 2. Physical algorithms are separate from logical joins

| Algorithm | Suitable when | Bottleneck |
|---|---|---|
| Nested loop | Small outer and efficient inner lookup | Repeated lookup/random I/O, bad outer estimate |
| Index nested loop | Selective key with index | Repeated seeks for many outer rows |
| Hash join | Large equi-join, no ordering needed | Build memory/spill, skew |
| Sort-merge | Sorted inputs, large join supported by engine | Sort cost and duplicate groups |
| Broadcast/distributed hash | Small build side across workers | Network and worker memory |
| Shuffle/repartition | Large distributed inputs | Network shuffle, skewed hot partitions |

INNER is not always faster than LEFT; EXISTS is not always faster than IN. Selectivity, cardinality, order, index, memory, skew and engine determine plans. Optimizers may decorrelate and implement semi-joins; outer joins and correlation can constrain reordering.

## 3. Read execution plans

| DB | Estimated/actual plans and evidence |
|---|---|
| PostgreSQL | EXPLAIN; EXPLAIN (ANALYZE, BUFFERS) SELECT ...; rows/loops, scans, hash batches, sort |
| Oracle | EXPLAIN PLAN FOR ...; SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY); with approved runtime stats DISPLAY_CURSOR(NULL,NULL,'ALLSTATS LAST') |
| MySQL 8.4 | EXPLAIN FORMAT=JSON SELECT ...; EXPLAIN ANALYZE SELECT ...; rows, filtered, loops |
| MariaDB | EXPLAIN FORMAT=JSON ...; ANALYZE FORMAT=JSON SELECT ...; version-specific actual stats |
| SQL Server | Estimated/Actual Execution Plan in SSMS, SET STATISTICS IO ON; SET STATISTICS TIME ON; actual rows/logical reads |
| Snowflake | EXPLAIN USING TEXT SELECT ...; Query Profile after execution, partitions/bytes/spill/warehouse |
| SQLite | EXPLAIN QUERY PLAN; SCAN/SEARCH/temp B-tree |
| DuckDB | EXPLAIN / EXPLAIN ANALYZE; operator cardinality/time |

Actual plans/ANALYZE may execute SQL. Approve read scope and cost; do not blindly apply to writes. Check Oracle stats settings and permissions, SQL Server cache and Snowflake warehouse cost.

Estimated 10 vs actual one million rows: investigate statistics, correlated columns, skew, casts and parameter-sensitive plans. Estimated cost is engine-specific, not milliseconds. Do not sum parallel operator times as wall clock.

## 4. Index, SARGability and pagination

```sql
CREATE INDEX orders_customer_time ON orders(customer_id,ordered_at DESC,id DESC);
SELECT id,ordered_at FROM orders
WHERE customer_id=1 AND ordered_at>='2026-01-01'
AND ordered_at<'2026-02-01' ORDER BY ordered_at DESC,id DESC;
-- Often poor: WHERE DATE(ordered_at)='2026-01-01' unless matching expression index
SELECT id,ordered_at FROM orders WHERE customer_id=1
AND (ordered_at<'2026-01-02 09:00:00'
 OR (ordered_at='2026-01-02 09:00:00' AND id<102))
ORDER BY ordered_at DESC,id DESC;
```

B-tree supports equality/range/order depending on key order, direction and selectivity. Covering/INCLUDE vary; expression/function indexes, PG partial, SQL Server filtered, bitmap/GIN/GiST and columnstore serve different workloads. SELECT * can increase network, heap access and memory. Prefix vs leading-wildcard LIKE differs with collation. Check implicit casts, OR, wildcard and column functions in plan. Indexes add write amplification, WAL/redo, space and maintenance. Full scan may win for broad ranges.

Deep OFFSET reads/discards rows; keyset needs stable ordering and unique tie-breaker plus snapshot contract. Partition pruning is separate from indexing and depends on predicates/skew. CTE inlining/materialization vary by version; no universal speed rule.

## 5. Benchmark 120,000 rows

```bash
python hands-on-labs/sql_benchmark.py
```

Verify identical 50 rows, compare full scan/temp sort to composite index search over 25 warm runs. Print median/p95; no timing threshold in CI. Production assessment also measures cold/warm cache, skew, parallel load, selectivity, write/index build overhead, memory/IO and pool wait. Check correctness and plan first.

## 6. Failures, concurrency and Staff/Principal decisions

- Long transactions/deadlocks: consistent lock order, short transactions, bounded whole-transaction retry and business idempotency. Lock timeout alone does not remove cause.
- Bulk DML: chunks/checkpoints, reconciliation, replica lag/WAL, row counts, staging checks. Expand/contract improves rollback options.
- Slow screens: API trace separates DB time, connection wait, ORM serialization and N+1; capture fingerprints and representative redacted bind values.
- Regression: compare previous plan for same parameters/environment; test stats, index and rewrite individually. Hints need version/data evidence and removal plan.
- Prefer set processing to thousands of app queries, but bound returned data with paging/streaming/fetch size and measure concurrency.
- Acceptance: same business result and ACL, p95/p99, reads, spill, locks, CPU and write cost within budget; record rollback and owner.

References: [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html), [MySQL EXPLAIN](https://dev.mysql.com/doc/refman/8.4/en/explain.html), [SQLite EQP](https://sqlite.org/eqp.html).
