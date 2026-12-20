# Vector database engineering: RDBMS comparison, queries, recall and operations

[한국어](02-vector-db-practical.ko.md) · [Original product comparison](vector-database-guide.md) · [RAG](../rag/rag-architecture-and-evaluation.md)

## Why use it? RDBMS versus vector retrieval

A relational database excels at rows, joins, constraints and ACID transactions. A keyword predicate for 'backup file' may miss differently worded 'data recovery procedure'. Embeddings map text to numerical vectors; vector search retrieves semantically close candidates. RAG validates source and access policy before giving context to an LLM. Vector stores do not guarantee truth or replace authoritative financial records.

| Dimension | RDBMS | Vector DB |
|---|---|---|
| Data | Rows, typed columns | Vectors + payload |
| Query | WHERE / JOIN / GROUP BY | top-k / nearest neighbor / filter |
| Correctness | Constraints, transactions, exact predicates | Distance, recall, freshness |
| Index | B-tree / hash | HNSW / IVF / exact |
| Choice | Orders, inventory, ledger | Semantic search, RAG, recommendations |

The two are not mutually exclusive. PostgreSQL + pgvector combines relational and vector queries. A dedicated database is justified when measured independent scaling, isolation or search features warrant it.

## Setup and usage order
In a Python 3.11+ virtualenv, run the local Qdrant example with the pinned SDK. The PostgreSQL example requires a disposable database with the pgvector extension installed and permission to enable it. Use product references below for version-specific GUI/CLI and deployment. Server products require approved test instances with verified TLS, authentication, network and persistence.

```bash
python -m pip install qdrant-client==1.15.1
python hands-on-labs/vector_query.py
```

## PostgreSQL / pgvector — SQL
```sql
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS vector_lab (
  id bigint PRIMARY KEY, tenant_id text NOT NULL,
  body text NOT NULL, embedding vector(3) NOT NULL
);
INSERT INTO vector_lab VALUES
  (1,'a','database backup','[1,0,0]'),
  (2,'a','frontend rendering','[0,1,0]'),
  (3,'b','restricted backup','[1,0,0]')
ON CONFLICT (id) DO UPDATE SET body=EXCLUDED.body, embedding=EXCLUDED.embedding
WHERE vector_lab.tenant_id=EXCLUDED.tenant_id;
-- In production derive tenant from authenticated identity and bind parameters.
SELECT id, body, 1-(embedding <=> '[1,0,0]'::vector) AS cosine_similarity
FROM vector_lab WHERE tenant_id='a'
ORDER BY embedding <=> '[1,0,0]'::vector LIMIT 2;
CREATE INDEX IF NOT EXISTS vector_lab_hnsw ON vector_lab USING hnsw (embedding vector_cosine_ops);
EXPLAIN (ANALYZE, BUFFERS) SELECT id FROM vector_lab WHERE tenant_id='a'
ORDER BY embedding <=> '[1,0,0]'::vector LIMIT 2;
-- scoped delete of synthetic data only:
DELETE FROM vector_lab WHERE tenant_id='a' AND id=2;
```
<=> is cosine distance (smaller is closer). Expected IDs are 1 and 2 for tenant a; b is excluded. The query planner may select a sequential scan for tiny data. Bind inputs and enforce tenant authorization in the server/database.

## Qdrant — Python SDK
```python
from qdrant_client import QdrantClient, models
client = QdrantClient(":memory:")
client.create_collection("lab", vectors_config=models.VectorParams(size=3, distance=models.Distance.COSINE))
client.upsert("lab", [
    models.PointStruct(id=1, vector=[1,0,0], payload={"tenant_id":"a","body":"database backup"}),
    models.PointStruct(id=2, vector=[0,1,0], payload={"tenant_id":"a","body":"frontend rendering"}),
    models.PointStruct(id=3, vector=[1,0,0], payload={"tenant_id":"b","body":"restricted backup"})])
acl = models.Filter(must=[models.FieldCondition(key="tenant_id", match=models.MatchValue(value="a"))])
hits = client.query_points("lab", query=[1,0,0], query_filter=acl, limit=2).points
assert [p.id for p in hits] == [1,2]
client.close()
```
Convert the arbitrary string ID in the older guide (doc-42#chunk-0) to an integer or UUID. The 3-dimensional vectors are synthetic, not semantic model outputs. Use versioned collections rather than recreating live collections; enforce authorization and ACL in server deployments.

## Other product query patterns
The following are reference snippets after connecting the appropriate SDK and configuring schemas; products other than the Qdrant lab have not been runtime-tested.

### Chroma
Python embedded client; collection created with explicit embeddings; query uses metadata filter.
```python
import chromadb
c = chromadb.EphemeralClient().get_or_create_collection("lab")
c.upsert(ids=["1","2"], embeddings=[[1,0,0],[0,1,0]], metadatas=[{"tenant_id":"a"},{"tenant_id":"a"}], documents=["backup","frontend"])
hits = c.query(query_embeddings=[[1,0,0]], where={"tenant_id":"a"}, n_results=2)
c.delete(ids=["2"], where={"tenant_id":"a"})
```
[Official documentation](https://docs.trychroma.com/)


### Weaviate
Existing collection with supplied vectors and tenant_id property; Python v4 API.
```python
from weaviate.classes.query import Filter, MetadataQuery
col = client.collections.use("Lab")
hits = col.query.near_vector(near_vector=[1,0,0], filters=Filter.by_property("tenant_id").equal("a"), limit=2, return_metadata=MetadataQuery(distance=True))
```
[Official documentation](https://docs.weaviate.io/weaviate/search/similarity)


### Milvus
Existing collection with vector field, primary ID, tenant_id scalar and compatible COSINE index.
```python
hits = client.search(collection_name="lab", data=[[1,0,0]], filter='tenant_id == "a"', limit=2, output_fields=["tenant_id"])
```
[Official documentation](https://milvus.io/docs/quickstart.md)


### Pinecone
Existing 3-dimensional cosine index; authorized namespace plus metadata filter.
```python
index.upsert(vectors=[{"id":"1","values":[1,0,0],"metadata":{"tenant_id":"a"}}], namespace="tenant-a")
hits = index.query(namespace="tenant-a", vector=[1,0,0], top_k=2, filter={"tenant_id":{"$eq":"a"}}, include_metadata=True)
index.delete(ids=["1"], namespace="tenant-a")
```
[Official documentation](https://docs.pinecone.io/)


### OpenSearch
Existing k-NN enabled index with knn_vector(3), keyword tenant field and filter-capable engine; Elasticsearch DSL differs.
```json
POST /lab/_search
{
  "size": 2,
  "query": {"knn":{"embedding":{"vector":[1,0,0],"k":2,"filter":{"term":{"tenant_id":"a"}}}}}
}
```
[Official documentation](https://docs.opensearch.org/latest/vector-search/)


### Elasticsearch
Existing dense_vector index with compatible version and dimensions; top-level kNN request.
```json
POST /lab/_search
{
  "knn": {"field":"embedding","query_vector":[1,0,0],"k":2,"num_candidates":10,"filter":{"term":{"tenant_id":"a"}}}
}
```
[Official documentation](https://www.elastic.co/guide/en/elasticsearch/reference/current/knn-search.html)


## Staff / Principal performance and data operations
One million vectors × 1536 dimensions × float32 (4 bytes) = about 6.144 GB of raw vectors. Graph, payload, replication, backup and memory overhead are additional. Tune HNSW M, ef_construction and search ef against recall@k, p95/p99, build time and update rate. For IVF examine list partitioning and probe count; confirm version-specific behavior. Compare filtered queries to exact search, especially under strong filters. Pin model/dimension/metric, backfill a separate versioned index, validate dual reads, cut over and maintain rollback.

Production gates: deletion propagation, tenant isolation, rebuild, restore RPO/RTO, source and model versions, retrieval quality and query cost. Separate retrieval recall from answer grounding evaluation.

- [pgvector](https://github.com/pgvector/pgvector)
- [Qdrant points](https://qdrant.tech/documentation/concepts/points/)
- [Qdrant local quickstart](https://qdrant.tech/documentation/quickstart/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** ANN recall loss and filtered latency

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | establish model ID, size, distance, filter index and exact baseline |
| Development/integration and diagnosis | compare recall, p95/p99, memory and per-tenant results |
| Mitigation and recovery | validate parameters offline then canary with separate index and alias rollback |
| Exit and acceptance | verify exact-relative recall, ACL negative tests and restore |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md) · [Vector DB product failures and acceptance](03-vector-failure-modes.md)
