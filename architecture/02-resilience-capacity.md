# Resilience and capacity: design with evidence

[한국어](02-resilience-capacity.ko.md) · [Architecture](README.md)

## Introduction and prerequisites
Read [system lifecycle](../start-here/01-system-lifecycle.md), [foundations](../foundations/README.md) and [operations](../operations/README.md). A 99.9% SLO at 1,000,000 valid requests/month allows 1,000 failures; it is an outcome, not an uptime promise for each dependency. Four independent serial dependencies at 99.9% availability each yield approximately 99.60% combined (assuming equal eligibility and independence; correlated failures invalidate the simple product).

## Deadline and overload
Assume 600 requests/s and mean end-to-end latency 200 ms: average in-flight requests ~120 by Little's Law. At overload arrival 700/s and completion 500/s, backlog grows 200/s; a bounded queue of 2,000 fills in roughly 10 seconds from empty if rates hold. Protect scarce DB connections with concurrency limits and admission control. Return 429/503 deliberately rather than accepting infinite work. A 1 s caller budget might reserve 100 ms edge, 200 ms app and 500 ms dependency plus 200 ms slack. Timeouts are not cancellation guarantees; retain idempotency and outcome lookup. Retry only qualified transient failures; apply jitter and circuit breakers. Avoid a fallback that overloads a shared dependency.

## Data recovery and change
Expand schema with backward-compatible column and migration; deploy reader compatible with both; backfill in bounded batches; switch writer; verify reconciliation; contract only after old clients retire. A restore target RPO of 5 min and RTO 30 min must be proven with restore drills; replicas are not backups. Practice restoring encrypted snapshots plus WAL in an isolated network, check last committed business record and application readiness, and record actual elapsed time.

## Verification
Run [concurrency lab](../hands-on-labs/README.md), then a non-production load test: constant arrival rate, representative payloads, warm-up, steady phase, sudden load and recovery. Record RPS, p50/p95/p99, successful business operations, pool wait, queue depth, CPU throttling, DB I/O, retry counts and generator limits. Change one variable at a time. A Principal review approves scale-out only when the bottleneck can scale independently; scaling API pods against a saturated DB may worsen failure.


## Installation, development, adoption and operational failure modes

**Representative failure mode:** retry storm or queue runaway

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define load, timeouts, retry budget and queue bound |
| Development/integration and diagnosis | inspect rates, queue age, error budget and saturation |
| Mitigation and recovery | load shedding, breaker and jitter with approved degraded mode |
| Exit and acceptance | verify saturation recovery and backlog drain |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
