# NVIDIA Enterprise AI & Accelerated Computing Handbook

[한국어](README.ko.md)

A December 2026 reference handbook for engineers, architects, platform/SRE teams and enterprise adopters. Fourteen chapters plus this index cover technology selection, implementation, repository and dependency management, CI/CD, documented enterprise cases and business controls. Labs use synthetic data; verify exact releases and entitlements.

## Learning path

| Guide | Other language |
|---|---|
| [NVIDIA Enterprise AI Ecosystem: Technology and Workload Map](01-nvidia-ecosystem-overview.md) | [한국어](01-nvidia-ecosystem-overview.ko.md) |
| [CUDA and GPU Programming: Development Workflow](02-cuda-and-gpu-programming.md) | [한국어](02-cuda-and-gpu-programming.ko.md) |
| [GPU Infrastructure: AI Enterprise, Kubernetes and CI/CD](03-gpu-infrastructure-and-kubernetes.md) | [한국어](03-gpu-infrastructure-and-kubernetes.ko.md) |
| [Model Training, NeMo and Distributed Fine-tuning](04-ai-model-training-and-nemo.md) | [한국어](04-ai-model-training-and-nemo.ko.md) |
| [NVIDIA NIM: Model Deployment and API Engineering](05-nim-and-llm-deployment.md) | [한국어](05-nim-and-llm-deployment.ko.md) |
| [TensorRT, TensorRT-LLM, Triton and Dynamo: Production Inference](06-tensorrt-and-triton.md) | [한국어](06-tensorrt-and-triton.ko.md) |
| [RAPIDS Data Engineering: cuDF, cuML and GPU ETL](07-rapids-data-engineering.md) | [한국어](07-rapids-data-engineering.ko.md) |
| [Enterprise Agentic AI, RAG, NeMo and MCP](08-agentic-ai-and-rag.md) | [한국어](08-agentic-ai-and-rag.ko.md) |
| [Omniverse, OpenUSD and Industrial Digital Twins](09-omniverse-and-digital-twin.md) | [한국어](09-omniverse-and-digital-twin.ko.md) |
| [Isaac Robotics, Physical AI and Edge Deployment](10-isaac-robotics-and-physical-ai.md) | [한국어](10-isaac-robotics-and-physical-ai.ko.md) |
| [NVIDIA Industry Adoption: Documented Enterprise Cases](11-industry-use-cases.md) | [한국어](11-industry-use-cases.ko.md) |
| [Enterprise Adoption Strategy: Architecture, Teams and Delivery](12-enterprise-adoption-strategy.md) | [한국어](12-enterprise-adoption-strategy.ko.md) |
| [ERP and Enterprise Integration: SAP, Odoo, NIM and RAG](13-erp-and-enterprise-integration.md) | [한국어](13-erp-and-enterprise-integration.ko.md) |
| [NVIDIA AI Economics, Security and Governance](14-tco-roi-security-and-governance.md) | [한국어](14-tco-roi-security-and-governance.ko.md) |

## How to use

- Executives/consultants: 01, 11, 12, 14; see 13 for ERP integration.
- AI engineers: 02, 04–08; manufacturing/robotics: 09–10; infrastructure: 03, 12.
- See the [ERP handbook](../../enterprise-systems/erp/README.md) and [repository index](../../README.md).

**Caution:** GPU, ERP, Kubernetes and robot runtime acceptance is required independently. Customer stories are vendor-published; cost examples are hypothetical. Replace all indicated placeholders and variables with validated approved values before execution.

## Official reference portals

- [NVIDIA Docs](https://docs.nvidia.com/)
- [NVIDIA Developer](https://developer.nvidia.com/)
- [NGC Catalog](https://catalog.ngc.nvidia.com/)
- [NVIDIA AI Enterprise](https://docs.nvidia.com/ai-enterprise/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** wrong GPU product selection

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | review workload, driver compatibility, GPU memory and support |
| Development/integration and diagnosis | measure bottleneck and cost with small end-to-end benchmark |
| Mitigation and recovery | redesign scope and use verified container/hardware combo |
| Exit and acceptance | validate representative data, power and support limits |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
