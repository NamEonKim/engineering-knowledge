# 03. Senior Architecture Review and Production Gate

[한국어](03-architecture-review.ko.md) · [Start here](README.md)

A mature guide explains decisions and evidence, not just tool names. For every major choice create an ADR describing context, alternatives, measurable tradeoffs, consequences, validation and revisit triggers.

## Review gates

| Area | Questions | Evidence |
|---|---|---|
| Domain | Invariants, retries, idempotency, peak load? | API/event contracts |
| Data | Ownership, concurrency, schema migrations, restore? | ERD, migrations, restore drill |
| Resilience | Timeouts, retry storms, SPOFs, RTO/RPO? | Load and failure tests |
| Security | Threat model, IAM, secrets, audit? | Trust boundary diagram |
| Delivery | Provenance, SBOM, gated releases, rollback? | CI and policy evidence |
| Operations | SLI/SLO, pager, observability, capacity? | Dashboards and rehearsals |

Review consistency and concurrency anomalies (lost update, write skew, duplicate/out-of-order events), tail latency and saturation, timeout budgets across call chains, backward-compatible schema changes, tenant isolation, credential rotation and ownership. Mark **assumptions separately from measured results**.

Decide approved / conditionally approved with named owners and deadlines / blocked when recoverability, authorization or critical controls are missing. Handover includes service catalog, rollback commands, pager routing, restore evidence, ADRs and residual risks. See [system lifecycle](01-system-lifecycle.md) and [incident response](../operations/02-incident-response.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** architecture assumptions differ from reality

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | quantify NFRs, RTO/RPO, data and org constraints |
| Development/integration and diagnosis | examine evidence, risks and owners per assumption |
| Mitigation and recovery | defer irreversible choices, prototype and update ADR |
| Exit and acceptance | record acceptance and revisit triggers |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
