# Enterprise Agentic AI, RAG, NeMo and MCP

[한국어 버전](08-agentic-ai-and-rag.ko.md) · [Handbook index](README.md)

## System responsibilities
Retrieval-augmented generation retrieves relevant authorized passages rather than training the model. A RAG service typically embeds documents, indexes vectors/metadata, filters by user permissions, retrieves/reranks and produces grounded answers. NeMo Retriever and supported NIM embedding/reranking services can provide components; Guardrails can add model/application policies but cannot replace authorization and action validation.

**Lifecycle warning:** NVIDIA's NeMo Agent Toolkit documentation states October 2026 deprecation and end-of-2026 EOL; the latest migration guide already describes EOL. For new designs consult migration options: NeMo Relay (middleware/observability/governance), NeMo Fabric (agent execution interface), NeMo Helix (evaluation/optimization/hardening). Confirm release status; do not recommend a deprecated toolkit for greenfield deployment. Existing historical case studies may still mention it.

| Layer | Example technology | Language |
|---|---|---|
| Gateway | Spring Boot/FastAPI | Java/Python |
| Index ingestion | Document parser, embeddings | Python |
| Retrieval | Vector database, metadata/RBAC | Python/SQL/API |
| Reasoning | NIM endpoint or approved model | HTTP |
| Orchestration | Agent framework, MCP clients | Python/TypeScript |
| Control | Policy service, Guardrails, audit | Python/Java |

## Design and testing
Ingest only approved sources. Preserve document ID, version, classification, ACL and source citation for chunks. Apply permission filters before retrieval, not only after generation. Treat text, tool responses and uploaded documents as untrusted. Never put credentials or highly sensitive information into a prompt unnecessarily. Tool schemas must be narrow; validate types, authorization, resource scope, rate limits and JSON output server-side. Agent can propose a transaction but cannot execute payment or own approval.

Measure recall@k, citation correctness, grounded answer rate, abstention, latency, cost per successful workflow and unauthorized retrieval rate (must be zero on security tests). Evaluate adversarial prompt injection, tool errors, loops, cross-tenant access and ambiguous intent. For long workflows require max steps, time and cost budgets and manual fallback.

## Repo, libraries and CI/CD
apps/agent/, tools/, retrieval/, policies/, evals/fixtures/, tests/, prompts/ with versions, pyproject.toml and lockfile. TypeScript option uses package.json and npm/pnpm lock; Java uses Maven/Gradle wrapper and dependency BOM. Store vectors and real documents elsewhere. Pin SDK/API versions, prompt/template hashes, embedding revision and index schema. Re-index after embedding changes; test golden queries, security and mocks in CI; staging quality and canary release for model/index/policy jointly, roll back all compatible versions. Use Relay or appropriate observability tools based on current support.

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

~~~python
# Framework-neutral authorization example; no external service or private data.
from dataclasses import dataclass
@dataclass(frozen=True)
class Chunk:
    id: str
    tenant: str
    text: str
    roles: frozenset[str]

def authorize(chunks, tenant, role):
    return [c for c in chunks if c.tenant == tenant and role in c.roles]

def make_context(chunks, tenant, role):
    # Production: constrain retrieval at the index, then verify again.
    return [{"source": c.id, "untrusted_text": c.text}
            for c in authorize(chunks, tenant, role)]

docs = [Chunk("A","company-a","Inventory policy",frozenset(["ops"])),
        Chunk("B","company-b","Payroll policy",frozenset(["hr"]))]
assert make_context(docs,"company-a","ops") == [
    {"source":"A","untrusted_text":"Inventory policy"}]
assert make_context(docs,"company-a","hr") == []
~~~
~~~mermaid
flowchart TD
  U[Authenticated user] --> Q[Authorization and budget]
  Q --> R[Permission-filtered retrieval]
  R --> L[NIM LLM and citations]
  L --> P{Proposed action}
  P -->|Read| V[Read-only approved tool]
  P -->|Write| H[Independent human approval]
  H --> S[Policy and transaction validation]
  S --> E[ERP API]
  V --> A[Audit and evaluation]
  E --> A
~~~

## Official references

- [NeMo Guardrails](https://docs.nvidia.com/nemo/guardrails/latest/home)
- [NeMo Agent Toolkit migration](https://docs.nvidia.com/nemo/agent-toolkit/latest/resources/migration-guide.html)
- [NeMo Relay ecosystem](https://docs.nvidia.com/nemo/relay/about-nemo-relay/ecosystem)
- [Enterprise RAG reference architecture](https://docs.nvidia.com/reference-architectures/enterprise-rag-deployment-guide/enterprise-ra-overview)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** retrieval miss and hallucinated tool calls

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | pin embeddings, index and tool contract |
| Development/integration and diagnosis | measure recall and groundedness separately; inspect trace arguments |
| Mitigation and recovery | restore retrieval version; switch risky tools to read-only |
| Exit and acceptance | verify negative ACL tests and abstention |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
