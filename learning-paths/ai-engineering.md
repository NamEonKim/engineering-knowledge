# AI engineering: learning and implementation entry point

[한국어](ai-engineering.ko.md) · [All paths](README.md)

## Introduction and prerequisites
Python, data contracts, API, ML evaluation. Start with [foundations](../foundations/README.md) and [system lifecycle](../start-here/01-system-lifecycle.md).

## System connections
Data ingestion → retrieval/training → model server → policy and feedback.

## Progression
- Foundation: establish tools, read-only checks and explain core terms.
- Professional: implement a small feature, build/test/run; use the guides below for setup and structure.
- Senior: Measure recall@k, grounded answer rate, latency, tokens and GPU memory; test authorization and injection, model drift and fallback.
- Staff/Principal: compare tradeoffs, blast radius, cost and team ownership in an ADR; retain recovery and compatibility test evidence.
- Enterprise Architect: connect business KPI/SLO, security approvals, transition strategy, owners and investment outcomes.

## Complete existing documents (baseline commit)
- [Multi-Agent Software Development Guide](../ai-engineering/agent-orchestration/multi-agent-development-guide.md)
- [AI Solution Adoption & LLM Engineering Guide](../ai-engineering/llm/ai-solution-adoption-and-llm-engineering-guide.md)
- [Connect Codex to GitHub MCP Through Unity Gateway (Windows)](../ai-engineering/mcp/unity-gateway-codex-github-mcp-setup.md)
- [NVIDIA Enterprise AI Ecosystem: Technology and Workload Map](../ai-engineering/nvidia/01-nvidia-ecosystem-overview.md)
- [CUDA and GPU Programming: Development Workflow](../ai-engineering/nvidia/02-cuda-and-gpu-programming.md)
- [GPU Infrastructure: AI Enterprise, Kubernetes and CI/CD](../ai-engineering/nvidia/03-gpu-infrastructure-and-kubernetes.md)
- [Model Training, NeMo and Distributed Fine-tuning](../ai-engineering/nvidia/04-ai-model-training-and-nemo.md)
- [NVIDIA NIM: Model Deployment and API Engineering](../ai-engineering/nvidia/05-nim-and-llm-deployment.md)
- [TensorRT, TensorRT-LLM, Triton and Dynamo: Production Inference](../ai-engineering/nvidia/06-tensorrt-and-triton.md)
- [RAPIDS Data Engineering: cuDF, cuML and GPU ETL](../ai-engineering/nvidia/07-rapids-data-engineering.md)
- [Enterprise Agentic AI, RAG, NeMo and MCP](../ai-engineering/nvidia/08-agentic-ai-and-rag.md)
- [Omniverse, OpenUSD and Industrial Digital Twins](../ai-engineering/nvidia/09-omniverse-and-digital-twin.md)
- [Isaac Robotics, Physical AI and Edge Deployment](../ai-engineering/nvidia/10-isaac-robotics-and-physical-ai.md)
- [NVIDIA Industry Adoption: Documented Enterprise Cases](../ai-engineering/nvidia/11-industry-use-cases.md)
- [Enterprise Adoption Strategy: Architecture, Teams and Delivery](../ai-engineering/nvidia/12-enterprise-adoption-strategy.md)
- [ERP and Enterprise Integration: SAP, Odoo, NIM and RAG](../ai-engineering/nvidia/13-erp-and-enterprise-integration.md)
- [NVIDIA AI Economics, Security and Governance](../ai-engineering/nvidia/14-tco-roi-security-and-governance.md)
- [NVIDIA Enterprise AI & Accelerated Computing Handbook](../ai-engineering/nvidia/README.md)
- [RAG Architecture, Methods, and Evaluation](../ai-engineering/rag/rag-architecture-and-evaluation.md)
- [Vector Database Selection, Development, and Integration](../ai-engineering/vector-databases/vector-database-guide.md)

Next: [testing](../testing/README.md), [lab](../hands-on-labs/README.md), [templates](../templates/README.md).

## New vector database practice

[RDBMS difference, product queries and verified exercise](../ai-engineering/vector-databases/02-vector-db-practical.md)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** confuse model and retrieval quality

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | pin dataset, embeddings, model and rubric |
| Development/integration and diagnosis | measure retrieval, groundedness and latency separately |
| Mitigation and recovery | change only responsible layer and run canary eval |
| Exit and acceptance | verify ACL, relevance and cost |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md) · [Vector DB product failures and acceptance](../ai-engineering/vector-databases/03-vector-failure-modes.md)
