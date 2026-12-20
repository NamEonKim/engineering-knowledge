# Node.js Backend Professional Guide

[Korean](nodejs_professional_guide.ko.md) · [Backend path](../../learning-paths/backend.md) · [Business SQL](../../database/03-advanced-sql-business.md)

## Introduction and prerequisites

Node.js is a V8 JavaScript runtime, not a web framework. Learn JS/TypeScript, promises/async-await, HTTP, TCP, SQL and Git first. It fits I/O-heavy API gateways, BFFs and real-time services; CPU-intensive tasks block the event loop and should use worker_threads or separate job services. This differs from JVM thread pools, Go goroutines and Python async.

| Technology | When to choose |
|---|---|
| Node HTTP | Minimal dependencies, learn runtime |
| Express | Middleware-based lightweight REST, assemble policy/validation |
| Fastify | Schema validation/serialization, plugins; test real workload |
| NestJS | Modules/controllers/services, DI, guards/interceptors; large team structure |
| Java/Spring Boot | JVM ecosystem, complex transactions/enterprise integration |
| Go | Single binary, concurrency and concise services |
| Python | AI/data ecosystem; consider CPU and async cost |

## Setup, repository and commands

Select a supported LTS via official distribution or approved version manager. On Windows PowerShell and Linux/macOS check `node --version`, `npm --version`. `npm init -y`, `npm install express` or `npm install fastify`; use approved Nest CLI version to scaffold; pin TypeScript and dependencies in the lock. The dependency-free lab below runs on Node 24. Framework installation was not executed in this change.

```text
src/
  modules/orders/{controller,service,repository,schemas}
  infrastructure/{db,queue,telemetry}
  config/
test/
migrations/
package.json
package-lock.json
tsconfig.json
Dockerfile
.github/workflows/
```

`npm ci` reproduces committed lock; `npm run build`, `npm test`, `npm audit` (review findings; no blind force fix). Do not commit node_modules or secrets. Do not mix lock managers. Document config/secret injection, ESM/CJS, TS target and Node ABI/OS/arch.

## Execution and data models

Promises do not guarantee parallel CPU execution. Long sync I/O/JSON work, unbounded Promise.all and unhandled rejections damage latency/memory. Use deadlines/AbortSignal, bounded concurrency, streams/backpressure, workers/queues. Budget aggregate DB connections across processes and release clients in finally. Compare PostgreSQL/MySQL drivers, Prisma, TypeORM and Knex on native SQL, migrations, transactions, bulk DML and generated SQL. Bind values, use same client within a transaction, define version/idempotency keys and retries.

## Runnable lab

```bash
node --test hands-on-labs/node/server.test.mjs
node hands-on-labs/node/server.mjs
curl http://127.0.0.1:3000/health
```

[Server](../../hands-on-labs/node/server.mjs) and [tests](../../hands-on-labs/node/server.test.mjs) check health, JSON validation, 400/404/413/415/422 and request IDs. Loopback-only teaching service: no real database, authentication, transport security, rate limiting or distributed tracing.

## Deployment and failure response

| Symptom | Evidence | Mitigation/acceptance |
|---|---|---|
| EADDRINUSE | Port/PID and environment | Confirm owner, change approved port/config, health |
| MODULE_NOT_FOUND/ERR_REQUIRE_ESM | Node/npm, lock, package type/import | Verified clean npm ci, build and tests |
| Event-loop lag | perf_hooks event-loop delay, CPU profile | Remove sync work, workers/queues, recover p95/p99 |
| Heap OOM | Heap/RSS, snapshot (sensitive) and request size | Fix leak and limits, recover post-load |
| DB timeout | Pool active/wait, SQL plan and locks | Bounded retry/pool budget; business reconciliation |
| Unhandled rejection / SIGTERM | Structured error logs and drain deadline | Fail/restart under supervisor, readiness off, drain and DB close |

Use non-root container and approved base digest, npm ci/build/runtime dependencies; lock+tests+SBOM, canary and rollout acceptance. Distinguish health/readiness; SIGTERM stop accepting and drain within deadline, define queue/transaction replay. Input validation, auth, CORS/CSRF, TLS, redaction and rate limits are required. Measure event-loop lag, pool wait, GC/heap, throughput, errors and p95/p99 on equivalent workload.

Official: [Node.js](https://nodejs.org/en/learn), [Express](https://expressjs.com/), [Fastify](https://fastify.dev/docs/latest/), [NestJS](https://docs.nestjs.com/).
