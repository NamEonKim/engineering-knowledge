# 01. How an Enterprise Software System Connects

[한국어](01-system-lifecycle.ko.md) · [Start here](README.md)

## One business request, end to end

An order form makes an HTTPS request through DNS, TLS, edge protection and an API ingress; the service authenticates identity and authorizes the action, validates domain invariants and idempotency, and commits its order and transactional outbox rows to a database. An outbox worker later publishes an event, and downstream consumers handle **at-least-once delivery**, duplicates, retry and replay.

```mermaid
flowchart LR
 UI[Browser/UI] --> Edge[DNS TLS WAF Gateway]
 Edge --> API[Business API]
 API --> DB[(Relational DB)]
 API --> Cache[(Optional cache)]
 DB --> Outbox[Outbox worker]
 Outbox --> Broker[Broker]
 Broker --> Consumer[Idempotent consumer]
```

The **data plane** serves user traffic; the **control plane** governs identities, Git, orchestration and release; the **observability plane** collects telemetry and audit evidence. Isolate credentials and failure domains across them. `git push` alone is not a release: PR → tests → artifact and SBOM → signature and provenance → policy gate → immutable digest promotion → progressive deployment → SLO evaluation/rollback.

Choose a modular monolith first unless independently owned deployments, resilience, or scale justify services. Choose a relational database for strong relational invariants unless measured workload says otherwise. Avoid introducing caches, queues, Kubernetes or internal platforms without explicit operating benefits.

Declare SLI denominator and exclusion rules, latency objectives, RTO/RPO, traffic profiles and cost budgets. Connect user-visible failures to dependencies: edge TLS, saturation, DB pool, queue lag, readiness, service retries and downstream timeouts. Then continue with [the first lab](02-first-service-lab.md), [architecture review](03-architecture-review.md) and [operations](../operations/README.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** environment drift causes release failure

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define config contracts, owners and secret injection |
| Development/integration and diagnosis | compare commit, artifact and config across stages |
| Mitigation and recovery | correct assumptions and restore verified artifact |
| Exit and acceptance | run same smoke test in each stage |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
