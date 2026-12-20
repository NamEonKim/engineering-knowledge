# Reference architectures: choose by business constraints

[한국어](README.ko.md) · [Architecture](../architecture/README.md)

These are synthetic designs, not claims about named companies. First quantify user journeys, traffic, availability, data residency and correctness. Reuse the [system lifecycle](../start-here/01-system-lifecycle.md) and adapt controls to each case.

| Case | Starting topology | Specific risk | Validation |
|---|---|---|---|
| Marketplace | browser → API → DB + outbox → fulfillment | duplicate purchase | contention + replay test |
| Manufacturing ERP | user → ERP → approved integration → MES/warehouse | mismatched inventory and postings | reconciliation, approval, cutover rehearsal |
| AI support | web/API → authorized retrieval → model → cited answer | confidential data leak, unsupported answer | ACL retrieval, abstention, red-team eval |
| Private cloud | portal → policy/API → workflow → VM/K8s control-plane | cross-tenant privilege | ownership and audit verification |

## Example order service
Start with the [runnable lab](../hands-on-labs/README.md), then replace SQLite with an approved relational database and connection pool; add a protected edge, identity provider, structured logs and metrics. Deploy one immutable artifact to staging then production. Add a broker only for durable asynchronous work, with outbox and idempotent consumers. Introduce multi-AZ only with verified failover and tested restore. In regulated environments, separate tenant and administrative credentials, redact telemetry, and obtain approvals for migrations.
For each design record traffic assumptions, SLO/SLI, data owners, RPO/RTO, release and rollback plan and 3-year cost. Do not call it production-ready until failure and restore tests succeed.



## Installation, development, adoption and operational failure modes

**Representative failure mode:** copying reference causes cost or performance failure

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | document scale, regulation, team skills and budget differences |
| Development/integration and diagnosis | measure assumptions and isolation in small experiment |
| Mitigation and recovery | remove unnecessary components and revise ADR |
| Exit and acceptance | test load, recovery and cost against actual requirements |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](02-enterprise-adoption-delivery.md)
