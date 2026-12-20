# Architecture and distributed systems

[한국어](README.ko.md) · [Start here](../start-here/README.md)

## Introduction and prerequisites
Architecture is the set of consequential decisions about boundaries, data, failure, ownership and change; a diagram is only one artifact. First understand [OS/network foundations](../foundations/README.md), [database transactions](../database/database_professional_guide.md), and [system lifecycle](../start-here/01-system-lifecycle.md).

## Reference problem: inventory reservation
Accept an order only if inventory is available; never decrement it twice for the same request. Start with a modular monolith in one database transaction. When independently operated inventory becomes necessary, introduce a durable reservation state machine, timeout, compensating release, reconciliation and an outbox. An HTTP timeout is an unknown outcome, not proof of failure.

| Pattern | Mechanism | Failure / decision |
|---|---|---|
| Optimistic locking | UPDATE ... WHERE version = expected | Check affected rows; bounded retry for contention |
| Pessimistic locking | SELECT FOR UPDATE within transaction | Lock ordering; no network calls while locked |
| Transactional outbox | Commit business row and event in one DB transaction | Publish may repeat; consumer inbox unique event ID |
| Saga | Local commits and compensating business operations | Compensation may fail; reconciliation queue |
| CQRS | Write authority and derived read views | Show freshness and reconcile; not mandatory event sourcing |

## Staff-level engineering
For a stable workload of 400 requests/s and average residence time 0.15 s, Little's Law gives 60 requests in flight on average. This is not a pool-size prescription; measure distribution, saturation and the DB's safe concurrent load. Allocate a 700 ms caller deadline: edge 50 ms, service 100 ms, downstream 400 ms and 150 ms margin. Retries must fit the remaining deadline and have a shared retry budget; use jitter and idempotency. Three retrying layers with 3 attempts each can create 27 downstream attempts.

Use a C4 context, container and deployment view; define dependency direction, API versioning, tenant authorization, error budget, cost and ownership. Test stale reads, partial network failure, duplicate delivery, process death between publish and ack, and old/new version coexistence.

## Principal / enterprise review
Compare monolith and services on deployment independence, team cognitive load, failure isolation, contractual compatibility and cost. Write an [ADR](../templates/README.md) including rejected alternatives and measurable trigger for revisiting. Model blast radius and recovery, exercise backup restoration against RPO and RTO, and track business correctness independently from HTTP availability.

Run the [transaction lab](../hands-on-labs/README.md) and review [architecture gates](../start-here/03-architecture-review.md).

- [Resilience and capacity deep dive](02-resilience-capacity.md)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** missing NFRs cause design failure

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | agree availability, latency, capacity, recovery and security |
| Development/integration and diagnosis | challenge assumptions with measurements and failure-mode review |
| Mitigation and recovery | reassess ADR and make small reversible changes |
| Exit and acceptance | accept only after load, recovery and integrity tests |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
