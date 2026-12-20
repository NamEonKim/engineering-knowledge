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

## Canonical professional guides

- [Go Backend Senior Engineer Professional](../backend/go/go_professional_guide.md)
- [Java Backend Senior Engineer Professional](../backend/java/java_professional_guide.md)
- [Spring Boot Professional Guide](../backend/java/spring-boot/spring_boot_professional_guide.md)
- [Python Backend & AI Professional Guide](../backend/python/python_professional_guide.md)
- [Complex SQL in MyBatis/JPA](../database/06-mybatis-jpa-complex-sql.md)
- [Node.js backend engineering](../backend/nodejs/nodejs_professional_guide.md)
- [C](../backend/c/c_professional_guide.md)
- [C++](../backend/cpp/cpp_professional_guide.md)
- [C#](../backend/csharp/csharp_professional_guide.md)
- [JavaScript Professional Guide](../frontend/js_ts_jquery/javascript_professional_guide.md)
- [TypeScript Professional Guide](../frontend/js_ts_jquery/typescript_professional_guide.md)

Next: [testing](../testing/README.md), [lab](../hands-on-labs/README.md), [templates](../templates/README.md).

## Installation, development, adoption and operational failure modes

**Representative failure mode:** HTTP succeeds but DB side effects fail

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | review API, transaction and idempotency contracts |
| Development/integration and diagnosis | reconcile HTTP traces, ledger, outbox and transaction |
| Mitigation and recovery | idempotent replay or approved compensation |
| Exit and acceptance | verify retry and concurrency integrity |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
