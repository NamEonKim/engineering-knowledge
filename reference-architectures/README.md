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

