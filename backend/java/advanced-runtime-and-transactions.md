# Java advanced runtime and transaction diagnostics

[한국어](advanced-runtime-and-transactions.ko.md) · [Spring Boot](spring-boot/spring-boot-practical-guide.md)

Prerequisites: JDK, Spring transactions, SQL and [capacity](../../architecture/02-resilience-capacity.md). On an authorized test JVM, start with `jcmd -l` then use `jcmd PID VM.flags`, `jcmd PID GC.heap_info`, `jcmd PID Thread.print`; replace PID. A JFR recording on a test process: `jcmd PID JFR.start name=lab settings=profile duration=30s filename=lab.jfr`. Profiling has overhead and recording data can be sensitive. Evidence: compare allocation rate, pauses, thread runnable/blocked state and external pool waits; a high heap alone is not proof of a leak. Check retained size and repeated live set after GC; use heap dumps only under explicit approval because they can expose secrets and consume storage.

## Concurrency
A DB pool of 20 with average connection-held time 100 ms has an ideal upper bound ~200 transactions/sec before overhead and contention. Virtual threads do not create more connections. Use bounded concurrency at DB/service boundary. Spring transactional proxies normally intercept external calls, not direct self-invocation; transaction rollback behavior depends on exception rules and configuration. Keep remote API calls outside long DB transactions and use durable idempotency/outbox for side effects. Test race and rollback using actual target database version.

## Staff/Principal
Tune with baseline and workload; compare GC pause objectives with CPU and memory, and classify p99 by route and version. Do not choose reactive or virtual threads solely by trend. Define service boundaries and compatible migrations, measurable performance gates, dependency BOM and patch policy. Set owner, audit access and recovery tests. See [order lab](../../hands-on-labs/README.md) for a language-neutral transaction exercise.


## Installation, development, adoption and operational failure modes

**Representative failure mode:** transaction proxy bypass or long locks

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | inspect transaction boundaries, propagation, isolation and pool |
| Development/integration and diagnosis | inspect thread dump, transaction age, rollback and self-call test |
| Mitigation and recovery | separate boundaries, shorten transactions and restore compatible artifact |
| Exit and acceptance | verify rollback, concurrent requests and outbox atomicity |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
