# Backend: learning and implementation entry point

[한국어](backend.ko.md) · [All paths](README.md)

## Introduction and prerequisites
HTTP, SQL, OS processes and language toolchains. Start with [foundations](../foundations/README.md) and [system lifecycle](../start-here/01-system-lifecycle.md).

## System connections
API → domain → transaction → event → telemetry; select Java, Go or Python by workload, team and runtime.

## Progression
- Foundation: establish tools, read-only checks and explain core terms.
- Professional: implement a small feature, build/test/run; use the guides below for setup and structure.
- Senior: Measure JVM GC/p99, Go goroutine/heap profiles or Python event-loop lag; bound connection pools and validate idempotency under concurrency.
- Staff/Principal: compare tradeoffs, blast radius, cost and team ownership in an ADR; retain recovery and compatibility test evidence.
- Enterprise Architect: connect business KPI/SLO, security approvals, transition strategy, owners and investment outcomes.

## Complete existing documents (baseline commit)
- [Go Backend Senior Engineer Interview Guide](../backend/go/senior-backend-interview-guide.md)
- [Java Backend Senior Engineer Interview Guide](../backend/java/senior-backend-interview-guide.md)
- [Spring Boot Practical Guide](../backend/java/spring-boot/README.md)
- [Spring Boot Project Structure, Configuration, and Operations](../backend/java/spring-boot/spring-boot-practical-guide.md)
- [Practical Python Guide for Backend and AI Engineering](../backend/python/python-practical-guide.md)

Next: [testing](../testing/README.md), [lab](../hands-on-labs/README.md), [templates](../templates/README.md).

## Additional advanced guide

- [Java runtime diagnostics](../backend/java/advanced-runtime-and-transactions.md)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** HTTP succeeds but DB side effects fail

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | review API, transaction and idempotency contracts |
| Development/integration and diagnosis | reconcile HTTP traces, ledger, outbox and transaction |
| Mitigation and recovery | idempotent replay or approved compensation |
| Exit and acceptance | verify retry and concurrency integrity |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)


## Additional practical deep dives

- [Complex SQL in MyBatis/JPA](../database/06-mybatis-jpa-complex-sql.md)
- [Node.js backend engineering](../backend/nodejs/README.md)


## Professional languages and screen engineering

- [C](../backend/c/README.md)
- [C++](../backend/cpp/README.md)
- [C#](../backend/csharp/README.md)
- [Java](../backend/java/01-language-reference.md)
- [Go](../backend/go/01-language-reference.md)
- [Python](../backend/python/01-language-reference.md)
- [JavaScript](../backend/nodejs/01-javascript-language.md)
- [TypeScript](../backend/nodejs/02-typescript-language.md)
- [Java backend professional](../backend/java/java-backend-professional.md)
- [Go backend professional](../backend/go/go-backend-professional.md)
