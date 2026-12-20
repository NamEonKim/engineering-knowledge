# Database query plans, locks and migration

[한국어](02-query-plans-and-concurrency.ko.md) · [Database guide](database-practical-guide.md)

Prerequisites: relational algebra, transaction semantics and indexes. In a disposable PostgreSQL DB create a table with tenant, created_at, status and primary key. Compare a query constrained by tenant and ordered by time against a composite (tenant_id, created_at) index. In an approved environment use `EXPLAIN (ANALYZE, BUFFERS) SELECT ...` (runs the query; never use blindly for writes). Compare estimated vs actual rows, scan type, filter removal, loops, buffer hits/reads and sort spill; the optimizer may choose a sequential scan for broad filters. Indexes add writes, storage and maintenance. Keyset pagination needs deterministic tie-breaker: (created_at,id) ordered together; offset can scan/discard many rows.

## Locking experiment
Use two sessions in a disposable DB. Session A begins and updates one row without committing; B tries same row and may wait. Inspect `pg_stat_activity` and `pg_locks` with authorized access; rollback both sessions. A consistent lock order and short transactions reduce deadlock potential, but don't replace retries of complete transactions where appropriate. For optimistic concurrency use a version predicate and check row count.

## Staff / principal
Measure pool wait, transaction duration, locks, dead tuples, replication lag and WAL/IO. Backfills in bounded batches and backward compatible migrations prevent rollout failure. Define restore proof and data owner. Do not equate replica lag with RPO without examining durable commit and failover policy. Compare index and partition choices using representative data and growth; avoid premature sharding. See [capacity](../architecture/02-resilience-capacity.md).
