# NVIDIA Industry Adoption: Documented Enterprise Cases

[한국어 버전](11-industry-use-cases.ko.md) · [Handbook index](README.md)

## How to read case studies
These are actual customer/partner stories published by NVIDIA, not interviews or independently audited results. Vendor descriptions demonstrate real use and architecture direction; they do not prove equivalent outcomes for other enterprises. Confirm scope, baseline, metric definitions, dates and total costs before quoting any result.

| Industry and organization | Reported technology | Business objective | Engineering acceptance |
|---|---|---|---|
| Electronics manufacturing — Foxconn | Omniverse, Isaac, PhysicsNeMo, cuOpt | Virtual factories, robot validation, cooling and AGV analysis | Validate twin geometry and thermal models; compare design/operation time |
| Industrial engineering — Siemens Digital Industries Software | Omniverse, Metropolis, NeMo Retriever, NIM | Combine PLM, visualization, simulation and copilot | Verify CAD fidelity, revision and access; measure review cycle |
| Capital markets — Nasdaq | NeMo Retriever, NIM, AI Enterprise | Enterprise generative AI search | Retrieval accuracy, permission filtering, latency |
| Banking — RBC Capital Markets | Nemotron via NIM, Retriever, historical Agent Toolkit | Internal analysis assistant | Grounding, restricted financial data, human review |
| Telecommunications — AT&T | NeMo, NIM, AI Enterprise, RAPIDS | Customer-care agents | Response quality, escalation, cost per resolved issue |
| Life sciences — Bristol Myers Squibb | DGX, AI Enterprise, MONAI | Computational research and medical imaging | Reproducible research, approved validation and privacy |

No assumption is made that all named technologies are used across every business unit. Agent Toolkit mentioned in historical RBC cases is no longer a greenfield recommendation; see [current migration note](08-agentic-ai-and-rag.md). Medical research use does not establish clinical approval.

## Translating cases to Korean enterprises
- Semiconductor and electronics: MES inspection data + Metropolis/DeepStream defect analytics and Omniverse line-layout experiments. Measure false negatives/positives, downtime, traceability and rejected units. Keep validated quality release independent.
- Banking/insurance: RAG over authorized policy manuals; use AI for search and decision support, not autonomous credit, employment or insurance outcomes. Test policy version/time, PII and role isolation.
- Retail/logistics: RAPIDS demand features and supported cuOpt routing with capacity/time-window constraints. Compare cost per delivery and on-time performance, use human review for exceptions.
- Public sector: on-prem/private inference or approved service, data classification, audit, portability and procurement requirements; verify current regulations.
- Healthcare: use research/administrative use only until appropriate clinical/regulatory review; protect patient data.

## From case to proof of value
A pilot should specify a process owner, representative dataset, original baseline, target KPI and safety gates. Use A/B or matched before/after where appropriate, control for traffic mix and seasonality, show total cost and confidence. Stop if benefit does not justify cost or if controls fail.

## Official references

- [Foxconn](https://www.nvidia.com/en-us/case-studies/foxconn-develops-physical-ai-enabled-smart-factories-with-digital-twins/)
- [Siemens](https://www.nvidia.com/en-in/customer-stories/siemens-accelerates-product-development-and-innovation-with-industrial-ai/)
- [Nasdaq](https://www.nvidia.com/en-us/case-studies/nasdaq/)
- [RBC Capital Markets](https://www.nvidia.com/en-us/case-studies/rbc-capital-markets/)
- [AT&T](https://www.nvidia.com/en-gb/case-studies/att-drives-ai-agents-with-nemo/)
- [Industry customer stories (Bristol Myers Squibb included)](https://www.nvidia.com/en-us/lp/executive-insights/customer-stories/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** PoC performance not reproduced in production

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | establish representative workload, data rights and baseline |
| Development/integration and diagnosis | compare error classes, throughput, rework and unit cost |
| Mitigation and recovery | narrow scope and retain human review |
| Exit and acceptance | prove improvement against control and compliance/safety requirements |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
