# Vector Database Selection, Development, and Integration

This guide helps teams choose, connect, and operate a vector database for semantic search and AI applications. A vector database stores vectors and associated records and retrieves candidates by a similarity metric. It does not create embeddings, guarantee factual answers, or replace authorization.

## 1. Understand the Retrieval Building Blocks

- **Embedding model:** converts text, images, or other input into vectors. The database stores/searches vectors; the model determines what semantic similarity means.
- **Collection/index:** a logical group of records with a configured vector dimension, metric, index, and schema.
- **Point/document:** a vector plus stable ID and optional payload/metadata, source, and text.
- **Similarity metric:** common choices include cosine distance/similarity, dot product, and Euclidean (L2) distance. Match metric and vector normalization to the embedding model and database behavior.
- **ANN index:** approximate nearest-neighbor indexes such as HNSW or IVF trade exactness, memory, build time, and query latency. Measure recall and latency against the actual data.
- **Filter/hybrid retrieval:** metadata filters enforce query scope; hybrid retrieval combines dense semantic search with sparse/keyword search.

Treat a vector index as a retrieval system and often as a derived copy of source data, not as the authoritative business database. Define source-of-truth, update, deletion, and rebuild behavior.

## 2. Choose a Product

| Option | Consider it when | Trade-offs to evaluate |
|---|---|---|
| PostgreSQL + pgvector | The application already uses PostgreSQL and needs vectors alongside relational data and SQL transactions | Extension/version support, ANN index behavior, filter/query plans, and the effect on the shared database workload |
| Qdrant | You need a purpose-built vector service with payload filtering and a direct API; self-hosted and managed choices are available | Operations, persistence, backups, network security, payload/index sizing, and managed-service cost |
| Weaviate | You need a vector database with schema-oriented collections and integrated hybrid/RAG features | Deployment model, module/provider configuration, filtering semantics, resource use, and version-specific APIs |
| Milvus | Large-scale vector workloads need a distributed architecture and deployment choices | More components and operational complexity; validate sizing, consistency, backup, and upgrade procedures |
| Pinecone | A managed vector service is preferred over operating the database | Vendor/data residency requirements, pricing, quotas, regions, API limits, and exit/export strategy |
| Chroma | Local development, experiments, and smaller retrieval projects benefit from a simple developer workflow | Production scale, multi-user isolation, persistence, availability, and operations may require a different deployment |
| OpenSearch / Elasticsearch | Keyword search, filters, and vector/hybrid search need to share an existing search platform | Vector feature/version support, index design, query cost, and operational impact on search workloads |

These are not interchangeable products. Compare against a representative data set and application path rather than marketing labels.

### Selection checklist

1. **Data and workload:** number of vectors, dimensions, metadata size, update/delete rate, query rate, batch ingestion, and expected growth.
2. **Retrieval quality:** supported metrics, exact/ANN choices, hybrid search, metadata filters, reranking integration, and measured recall.
3. **Correctness:** consistency, read-after-write behavior, deduplication/upsert semantics, deletes, backups, and rebuilds.
4. **Security:** authentication, TLS, encryption, network boundaries, tenant isolation, audit, data residency, and deletion guarantees.
5. **Operations:** availability, scaling, backups/restore, upgrades, monitoring, limits, and on-call ownership.
6. **Economics and portability:** total compute/storage/network cost, license, managed-service pricing, export format, and migration effort.
7. **Integration:** supported SDKs, language clients, framework adapters, and compatibility with the chosen embedding model.

Prototype with the same chunking, metadata filters, query distribution, and workload you expect in production. Measure retrieval quality, p95/p99 latency, write throughput, index build time, memory, and cost.

## 3. Model Data and Build an Ingestion Pipeline

### Stable record design

For each chunk, store or make retrievable:

- Stable point/chunk ID and source document ID/version.
- Text or a secure reference to the source content.
- Embedding vector and embedding model/version/dimension.
- Tenant, access-control labels, content type, timestamps, and other filterable metadata.
- Ingestion status and source checksum where useful for idempotent updates.

Do not use a vector similarity score as an authorization decision. Apply tenant and access-control filters before returning content to the application or model. Be careful that a filter cannot be omitted by one code path.

### Ingestion stages

1. Authenticate and authorize the source.
2. Parse supported formats; reject or quarantine malformed/untrusted input and enforce file/size limits.
3. Normalize content while preserving useful structure and source references.
4. Split into chunks using document structure and expected retrieval units; avoid arbitrary splitting that removes context.
5. Generate embeddings with a pinned model/version and store the exact dimension/metric contract.
6. Upsert deterministic IDs and metadata; make retry behavior idempotent.
7. Verify counts, sampled content, filter behavior, and retrieval quality.
8. Track source changes and deletions; propagate revocation/deletion to every index and cache.

When changing embedding model, dimensions, chunking, or distance metric, use a versioned collection/index and a controlled backfill/cutover. Do not mix incompatible embedding spaces in one index unless the database schema and retrieval logic explicitly support them.

## 4. Connect from Python

### Connection patterns

- **Local development:** run a local service bound only to loopback, use non-sensitive sample data, and persist test data intentionally. A local development endpoint must not be exposed to an untrusted network.
- **Managed service:** obtain the endpoint, region/project, API key or workload identity from the approved secret store. Use TLS and least-privilege credentials.
- **Self-hosted service:** place it on a private network, enable authentication/TLS, limit ingress/egress, configure persistent storage and backups, and keep the admin API off public interfaces.
- **PostgreSQL + pgvector:** use a protected application connection pool, migrations for the extension/table/index, and SQL parameters for vectors and filters.

The following Qdrant Python example illustrates collection setup, upsert, and query. The embedding vectors are generated by a separate embedding model. Verify client/server API compatibility for the versions you deploy.

```python
import os

from qdrant_client import QdrantClient, models

client = QdrantClient(
    url=os.environ["VECTOR_DB_URL"],
    api_key=os.environ.get("VECTOR_DB_API_KEY"),
)

collection = "knowledge-v1"
client.create_collection(
    collection_name=collection,
    vectors_config=models.VectorParams(
        size=1536,
        distance=models.Distance.COSINE,
    ),
)

client.upsert(
    collection_name=collection,
    points=[
        models.PointStruct(
            id="doc-42#chunk-0",
            vector=embedding,  # list[float] returned by the embedding model
            payload={
                "tenant_id": "tenant-7",
                "source_id": "doc-42",
                "text": "Example chunk text",
            },
        )
    ],
)

result = client.query_points(
    collection_name=collection,
    query=query_embedding,  # same model/version and vector dimension
    limit=5,
).points
```

In production, add the database's supported tenant/ACL filter to every retrieval path, handle duplicate collection creation safely, set timeouts/retries intentionally, and close clients according to the SDK lifecycle. Do not place API keys in source code or commit `.env` files.

### PostgreSQL with pgvector

pgvector stores vectors in PostgreSQL and provides exact and approximate nearest-neighbor search. The extension must be installed and enabled by an authorized administrator for the target server.

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE document_chunk (
    id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    source_id TEXT NOT NULL,
    content TEXT NOT NULL,
    embedding VECTOR(3) NOT NULL
);

-- Example cosine-distance query. Use the actual model dimension and bind parameters.
SELECT id, source_id, content
FROM document_chunk
WHERE tenant_id = $1
ORDER BY embedding <=> $2
LIMIT 5;

-- Example approximate index; choose operator class and parameters for the workload.
CREATE INDEX document_chunk_embedding_hnsw
ON document_chunk USING hnsw (embedding vector_cosine_ops);
```

`VECTOR(3)` is a tiny illustrative dimension, not a recommended production dimension. Use the embedding model's real dimension, parameterize values, check the query plan, and measure recall/latency. Extension availability and index options depend on the PostgreSQL/pgvector versions and managed-service policy.

## 5. Integrate with LangChain

LangChain is an orchestration and integration framework. It can connect document loaders, embedding models, vector stores, retrievers, and chains/agents; it is not itself a vector database or an embedding model. Provider adapters are often distributed as separate packages, and API names can change by release.

An illustrative Qdrant integration using LangChain's Python packages:

```python
import os

from langchain_core.documents import Document
from langchain_qdrant import QdrantVectorStore

# Configure an Embeddings implementation from the approved provider.
vector_store = QdrantVectorStore.from_existing_collection(
    embedding=embeddings,
    collection_name="knowledge-v1",
    url=os.environ["VECTOR_DB_URL"],
    api_key=os.environ.get("VECTOR_DB_API_KEY"),
)

vector_store.add_documents(
    [
        Document(
            page_content="Example source text",
            metadata={"tenant_id": "tenant-7", "source_id": "doc-42"},
        )
    ],
    ids=["doc-42#chunk-0"],
)

matches = vector_store.similarity_search("How does this work?", k=5)
```

This sample omits provider-specific metadata filter syntax. In a multi-tenant system, pass the supported access filter on every retrieval and test that unauthorized records never appear. Pin compatible `langchain-*`, database client, and server versions. Keep the core ingestion/retrieval contract independent of framework-specific objects where practical so migration and testing remain manageable.

## 6. Retrieval Quality and Performance

- Compare exact nearest-neighbor search with ANN to quantify recall loss.
- Use a labeled query set and relevance judgments; tune `k`, metric, index parameters, filters, and reranking together.
- Evaluate dense retrieval against keyword/BM25 and hybrid retrieval, especially for identifiers, exact names, and rare terms.
- Measure filtered and unfiltered queries separately; metadata filters can change index behavior and recall.
- Check score semantics: a distance may be lower-is-better while a similarity may be higher-is-better. Do not compare raw scores across models or metrics.
- Tune chunking and embedding model before adding complex index parameters.
- Batch embedding and upsert work within provider limits; bound concurrency and retry transient errors safely.
- Monitor query latency, recall proxies, empty-result rate, ingestion lag, vector count, index size, resource use, errors, and cost.
- Run a rebuild/cutover and backup/restore drill before relying on an index for a critical workflow.

## 7. Security and Operations

- Treat indexed content, metadata, query text, and vector payloads as potentially sensitive.
- Enforce tenant and document ACL filters at retrieval time and re-check permissions before returning source text.
- Use TLS, authentication, short-lived or scoped credentials, secret rotation, private networking, and least privilege.
- Do not expose unauthenticated local or self-hosted vector services to a network. Some local quickstarts start without authentication or encryption.
- Define deletion propagation for source records, vector records, snapshots, replicas, caches, and derived exports.
- Avoid logging raw queries, documents, embeddings, or API keys unless policy permits and access/retention are controlled.
- Protect backups and export files; include restore tests in operations.
- Patch clients/servers, review extensions and framework adapters, and pin versions. Monitor vendor limits and end-of-support dates.
- For RAG, treat retrieved text as untrusted; vector search does not neutralize prompt injection or grant authorization.

## References

- [pgvector](https://github.com/pgvector/pgvector)
- [Qdrant local quickstart](https://qdrant.tech/documentation/quickstart/)
- [Weaviate quickstart](https://docs.weaviate.io/weaviate/quickstart)
- [Milvus quickstart](https://milvus.io/docs/quickstart.md)
- [Pinecone overview](https://docs.pinecone.io/guides/get-started/overview)
- [Chroma introduction](https://docs.trychroma.com/docs/overview/introduction)
- [LangChain Qdrant integration](https://docs.langchain.com/oss/python/integrations/vectorstores/qdrant)

Product features and client APIs evolve. Confirm deployment security, limits, licensing, and version compatibility against current vendor documentation.

## Additional deep dive and example correction

[RDBMS comparison and product queries](02-vector-db-practical.md). Qdrant point IDs must be integers or UUIDs; replace the arbitrary string in earlier examples. The original content is retained and the follow-up includes a runnable filtered query.


## Installation, development, adoption and operational failure modes

**Representative failure mode:** dimension, metric and filter mismatch

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify model revision, dimension, metric and payload index |
| Development/integration and diagnosis | compare exact top-k and recall/p95 with filters |
| Mitigation and recovery | reindex separately and switch alias only after validation |
| Exit and acceptance | verify accuracy, tenant isolation, deletes and recovery |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md) · [Vector DB product failures and acceptance](03-vector-failure-modes.md)
