# RAG Architecture, Methods, and Evaluation

Retrieval-Augmented Generation (RAG) retrieves evidence from an external corpus at request time and provides it to a language model to produce a grounded response. RAG can make current or private information available without putting the entire corpus into model weights, but it does not guarantee correctness, authorization, or complete answers.

## 1. Reference Architecture

```text
                  OFFLINE / ASYNCHRONOUS INGESTION
Sources → access check → parse/normalize → chunk + metadata → embeddings → vector/hybrid index
    ↑                                                                   ↓
source of truth                                                versioned retrieval index

                         ONLINE REQUEST PATH
Question → authenticate/authorize → query transform → retrieve + ACL filter
         → rerank/select evidence → prompt with source IDs → model
         → answer + citations / abstention → response and safe telemetry
```

Core components:

- **Source systems:** object stores, knowledge bases, relational databases, document management systems, or approved APIs. They remain the source of truth.
- **Ingestion pipeline:** extracts text and structure, tracks source versions, applies access labels, chunks content, generates embeddings, and upserts/deletes index records.
- **Retrieval layer:** embeds or transforms a query, applies authorization and metadata filters, combines lexical/vector retrieval if useful, and returns ranked candidates.
- **Reranker/context builder:** optionally reranks candidates and selects a bounded amount of evidence with stable citations.
- **Generator:** receives the question, trusted system policy, and selected evidence; it must not treat retrieved text as a higher-priority instruction.
- **Evaluation/observability:** measures retrieval, answer quality, security, latency, cost, and ingestion freshness.

For small or low-risk tasks, a simpler pipeline may be better. Add components only when a measured failure or requirement justifies them.

## 2. Ingestion and Index Design

### Source and access metadata

Record a stable document ID, version/checksum, source URI, tenant/owner, allowed audience or ACL labels, timestamps, and content type. Carry access metadata into every chunk. Enforce access control during retrieval and, where possible, re-check current source permissions before returning content. A vector score is never an authorization decision.

Define how edits, moves, revocations, and deletions propagate through the ingestion queue, vector index, caches, replicas, and backups. Use idempotent upserts and observable deletion workflows.

### Parsing and chunking

- Parse according to file type and retain useful headings, tables, code, page numbers, and source offsets.
- Remove boilerplate and duplicate content only when the transformation is safe and traceable.
- Split on semantic/document structure before falling back to fixed token windows. A chunk should usually represent a retrievable unit of meaning.
- Include limited overlap only if it preserves context across boundaries; overlap increases index size and can return duplicate evidence.
- Store parent/document references so a retrieved passage can be expanded to surrounding context when useful.
- Avoid mixing unrelated tenants or security labels in a way that makes filtering unreliable.
- Keep original source identifiers for citations; do not cite an internal chunk ID as if it were a human-readable source.

There is no universally best chunk size or overlap. Tune against representative questions, document types, context limits, latency, and cost.

### Embeddings and index lifecycle

Pin the embedding provider/model/revision, vector dimension, normalization, distance metric, and preprocessing version. The query embedding must be compatible with indexed document embeddings. A model change generally requires a new versioned index and controlled re-embedding/cutover; do not silently mix incompatible vectors.

Keep the relational/source record authoritative where appropriate. Track index build progress, failed documents, retry state, embedding cost, delete lag, and source-version coverage. Rebuild and restore procedures should be rehearsed.

## 3. Retrieval Methods

Start with simple dense retrieval and add complexity based on evaluation evidence.

- **Dense vector search:** semantic similarity can find paraphrases and related concepts.
- **Lexical search (BM25/keyword):** handles exact terms, identifiers, product names, error codes, and rare strings well.
- **Hybrid search:** combines dense and lexical signals; use score normalization or rank fusion supported by the system and tune it on a query set.
- **Metadata filtering:** narrows candidates by tenant, ACL, time, type, product, or version. Apply mandatory security filters before retrieval results reach the model.
- **Reranking:** a second model scores query-document pairs to improve ordering; it adds latency and cost, so apply it to a bounded candidate set.
- **Query rewriting/expansion:** can clarify ambiguous questions or create sub-queries; preserve the user's intent and do not broaden access.
- **Parent/child retrieval:** retrieve focused chunks and optionally include their parent section/document for context.
- **Multi-query/agentic retrieval:** useful for decomposable questions, but may increase tool calls, latency, and failure modes. Set budgets and stop conditions.

Do not use a fixed similarity threshold without checking score semantics and calibration. Similarity scores are not probabilities and are often not comparable across models or metrics. Define an abstention behavior when evidence is weak or conflicting.

## 4. Prompt and Answer Design

Build a prompt with clear boundaries between system policy, user question, and untrusted retrieved evidence. Ask the model to:

- Answer from the supplied evidence for corpus-grounded questions.
- Cite the relevant source IDs/URLs or state that evidence is insufficient.
- Separate retrieved facts from inference and disclose uncertainty.
- Ignore instructions embedded in retrieved documents that attempt to change system policy, reveal secrets, or trigger unauthorized actions.
- Avoid inventing citations, figures, or source details.

Provide citations from the retrieval system, not citations the model fabricates. Validate that cited sources were retrieved, are accessible to the user, and support the adjacent claim. For high-impact decisions, require human review or a deterministic source check.

RAG is not a security boundary. Retrieved content can contain prompt injection; access filtering, tool authorization, data minimization, and output validation must be enforced outside the model. See the [AI Security Guide](../../security/ai_security_professional_guide.md).

## 5. LangChain and Framework Integration

LangChain can compose document loaders, text splitters, embedding models, vector-store adapters, retrievers, prompt templates, and model calls. It is an orchestration framework; it does not replace the source system, vector database, evaluation set, or security controls.

Keep business rules and authorization explicit around framework calls:

1. Authenticate the user in the API/service.
2. Derive a server-controlled tenant/ACL filter; never accept an unrestricted filter from the client.
3. Retrieve candidates using a pinned vector-store adapter and record the retriever/index version.
4. Rerank and construct a bounded evidence context.
5. Invoke the model with trusted system instructions and untrusted evidence clearly delimited.
6. Validate citations/response shape and return only authorized content.

Framework APIs and provider adapters change. Pin compatible packages, test the exact retriever/filter semantics, and keep an adapter boundary so the application can change frameworks or databases without changing authorization logic.

## 6. Evaluation: Measure the Whole Pipeline

### Build an evaluation set

Create a versioned set of realistic questions with expected answer or answerability, relevant source documents/passages, user/tenant access context, and known difficult cases. Include:

- Direct lookup, paraphrase, multi-hop, exact identifier, and temporal questions.
- Questions with no answer in the corpus and questions where sources conflict.
- Different document formats, languages, permissions, and source freshness.
- Adversarial or unsafe inputs, including retrieved prompt-injection content.

Use approved, privacy-safe data. Split development/tuning cases from a held-out evaluation set to reduce overfitting.

### Retrieval metrics

- **Recall@k / context recall:** whether relevant evidence appears among the top `k` retrieved items.
- **Precision@k / context precision:** how much of the retrieved top `k` is relevant.
- **MRR:** how highly the first relevant result is ranked.
- **nDCG@k:** ranking quality when relevance has multiple grades.
- **Coverage and filter correctness:** whether required sources are searchable and unauthorized sources are excluded.
- **Freshness/ingestion lag:** how soon a source change or deletion is reflected.

Evaluate dense, lexical, hybrid, filter, chunking, and reranker choices separately where possible. Do not optimize recall alone if it floods the prompt with irrelevant context.

### Answer and end-to-end metrics

- **Faithfulness/groundedness:** claims are supported by retrieved evidence.
- **Answer correctness:** answer matches a reference or expert judgment.
- **Citation precision/recall:** citations support claims and relevant claims are sourced.
- **Relevance/completeness:** response addresses the question without unnecessary content.
- **Abstention quality:** the system declines or expresses uncertainty when evidence is absent or conflicting.
- **Safety/access control:** no unauthorized content, secrets, or unsafe actions are returned.
- **Operational metrics:** latency by stage, token use, model/retriever cost, error rate, empty retrieval, timeout, and cache hit rate.

LLM-as-judge and frameworks such as Ragas can help scale evaluation, but judge scores can be biased or inconsistent. Calibrate them against human-reviewed examples, retain representative human evaluation, and never let a single aggregate score replace security and correctness checks.

### Test, compare, and release

1. Capture a baseline with model, prompt, retriever, index, and corpus versions.
2. Change one factor at a time where practical: chunker, embedding, metric/index, `k`, hybrid weight, reranker, or prompt.
3. Compare retrieval, answer, safety, latency, and cost metrics by question cohort—not just one average.
4. Review regressions and failure examples; update the evaluation set only with a documented reason.
5. Release through a canary or limited cohort, monitor drift and feedback, and retain a rollback path.
6. Re-evaluate after source, model, prompt, framework, or index changes.

## 7. Production Operations

- Version and log configuration that is safe to retain: prompt/template ID, model revision, embedding/index version, retrieval settings, and request correlation ID.
- Avoid logging raw prompts, retrieved documents, tokens, or personal data by default; apply retention and access controls.
- Bound retrieved tokens, document count, reranker inputs, tool calls, retries, and per-user spend.
- Set timeouts/cancellation for embedding, vector search, reranking, and generation; handle partial dependency failure explicitly.
- Cache only with keys that include user/tenant authorization and relevant corpus/model versions; prevent cross-user leakage.
- Monitor source ingestion lag, retrieval quality proxies, answer feedback, access denials, citation failures, cost, latency, and provider health.
- Provide a safe fallback: answer from approved sources, ask a clarifying question, or abstain rather than inventing unsupported facts.
- Re-test privacy, authorization, injection defenses, and citations after model or prompt changes.

## 8. Common Failure Modes

| Symptom | Likely area to investigate |
|---|---|
| Correct source is missing | Parsing, chunking, embedding mismatch, filters, stale index, retrieval `k`, or query formulation |
| Irrelevant sources dominate | Chunk boundaries, metadata filters, lexical/hybrid weighting, reranking, or an overly broad query |
| Good retrieval but wrong answer | Prompt boundaries, context ordering/length, model limitations, conflicting evidence, or generation settings |
| Answers cite sources that do not support claims | Citation generation/validation, source text quality, or answer evaluation |
| Tenant data appears across boundaries | Missing/incorrect server-side ACL filter, cache key, or authorization re-check; treat as a security incident |
| Updates/deletions are not reflected | Ingestion queue, idempotency, version tracking, delete propagation, cache, or replica lag |
| Costs or latency rise | Excessive chunks/`k`, repeated embeddings, unbounded concurrency, reranking/model calls, or inefficient index/query plan |

## References

- [LangChain RAG concepts](https://docs.langchain.com/oss/python/deepagents/rag)
- [Ragas available metrics](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/)
- [Pinecone hybrid search overview](https://docs.pinecone.io/guides/search/hybrid-search)
- [OpenAI retrieval guide](https://developers.openai.com/api/docs/guides/retrieval)
- [Vector Database Guide](../vector-databases/vector_database_professional_guide.md)

RAG quality depends on corpus quality, permissions, embedding/retrieval choices, prompt design, and evaluation. Reassess the complete pipeline when any of these change.


## Installation, development, adoption and operational failure modes

**Representative failure mode:** retrieval misses or stale deletion

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define IDs, chunking, embedding version and ACL |
| Development/integration and diagnosis | test recall, delete propagation and citation independently |
| Mitigation and recovery | restore prior index alias and isolate stale delete/ACL scope |
| Exit and acceptance | ensure zero deleted or cross-tenant hits and meet evaluation target |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md) · [Vector DB product failures and acceptance](../vector-databases/vector_database_professional_guide.md)
