# Vector DB adoption failures, performance acceptance and recovery

[Korean](03-vector-failure-modes.ko.md) · [Vector DB comparison and queries](02-vector-db-practical.md)

## Adoption design

Often the RDBMS remains the ledger, and derived search data goes into a separate index. Isolate search failures from ledger transactions such as orders and payments. Some applications must recheck ledger authorization and deletion state on retrieved IDs. If the vector store is authoritative, validate its transaction, consistency, backup and deletion guarantees separately.

Capacity example: one million × 768 dimensions × four bytes (float32) = 3.072 GB (about 2.86 GiB) of raw vectors alone. Measure HNSW graphs, payload, replication, WAL, snapshots and build space separately; the example is not a billing estimate.

| Common failure | Diagnosis | Mitigation and validation |
|---|---|---|
| Dimension/dtype mismatch | Model revision, collection schema, input length | Validate input, use separate collection for different models |
| Wrong cosine/IP/L2 metric | Exact search on small known vectors, score order | Consistent metric and normalization contract, golden queries |
| Missing/stale deleted data | Source ID, watermark and vector ID reconciliation | Idempotent upsert, tombstone, checkpoint replay and zero hits after delete |
| ANN recall loss | Compare exact top-k on same data and filters | Validate search parameters against p95/p99, recall and memory |
| Missing ACL filter | Identical vectors in other tenant, negative test | Enforce server-side filter, recheck permissions, deny on failure |
| Index outage/rebuild | Build progress, disk/VRAM, compaction and queue | Build separate index, switch after acceptance, keep rollback index |
| API 429/5xx | Quota, concurrency, timeout, provider health | Bounded retry/jitter, breaker and degraded search mode |
| Backup/restore failure | Snapshot age, target and source watermark | Restore to separate environment, replay and verify ACL |

## Product-specific operational differences

| Product | Failure / nuance | Evidence and mitigation |
|---|---|---|
| PostgreSQL/pgvector | Missing extension, slow filtered ANN, locks/WAL | `SELECT extversion FROM pg_extension WHERE extname = 'vector';`, `EXPLAIN`; test filter indexes/plans and restore plan |
| Qdrant | Wrong dimension, missing payload index, shard/replica health | `GET /collections/{collection}`, metrics, exact-query comparison; payload index and approved reindex in separate collection |
| Milvus | Collection not loaded, build/memory limits | SDK collection/index and load progress, query node metrics; load required collection, plan capacity and test restore |
| Weaviate | Conflicting schema/vectorizer or collection changes | Inspect collection config, vectorizer and resources; create versioned collection and evaluate |
| Pinecone | Namespace/filter error, quota, 429, eventual visibility | Inspect index settings, namespace/dimension/status and fetch/read-after-write; backoff and reindex strategy |
| Chroma | Local persistent path, process concurrency, metadata filter | Check path/permissions, supported deployment mode, counts; restore via supported persistence/backup, no direct shared-file edits |
| Elasticsearch | dense_vector mapping/dimensions, shard/refresh/heap | `GET /INDEX/_mapping`, `GET /_cluster/health`, search profile in test; new index+alias and snapshot validation |
| OpenSearch | k-NN mapping/engine, native-memory breaker, segment build | Mapping, health, k-NN metrics; verify engine/dimensions, build index then switch alias |

Use read-only credentials in authorized test environments. Verify endpoints and settings against the deployed product version. No server exercise other than the Qdrant local SDK was executed here.

## Benchmark contract

Fix dataset/model/query/filter and random seed. For exact result set E and ANN set A, recall@k = |E ∩ A| / |E| (N/A if E is empty). Define tie handling; use the actual E size for fewer than k results. Report warm/cold caches, concurrency, filter selectivity, ingestion overlap, CPU/RAM/disk separately. Measure p95/p99 over repeated queries, never a single duration. Failed security negative tests block release regardless of performance.

## Execution evidence

```bash
python -m pip install -r requirements-vector-lab.txt
python hands-on-labs/vector_query.py
python hands-on-labs/vector_failure_lab.py
```

Local Qdrant SDK checks dimension rejection, tenant isolation, deletion, persistence across restart and expected exact results. Local mode does not establish distributed shard/replica, ANN performance or server security behavior.

Official references: [pgvector](https://github.com/pgvector/pgvector), [Qdrant](https://qdrant.tech/documentation/), [Milvus](https://milvus.io/docs), [Weaviate](https://docs.weaviate.io/), [Pinecone](https://docs.pinecone.io/), [Chroma](https://docs.trychroma.com/), [Elasticsearch](https://www.elastic.co/guide/index.html), [OpenSearch](https://docs.opensearch.org/).
