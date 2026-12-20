# Installation, development, adoption and operations failure handbook

[Korean](engineering-failure-handbook.ko.md) · [Technology map](../learning-paths/README.md) · [Documentation standard](../templates/README.md)

## 1. Common incident model

A symptom is not a cause. A 502 indicates a gateway failed to obtain an upstream response, not proof of a database failure. Record request ID, deployment commit, environment, first failure time (UTC), last-known-good time, impacted function/tenant and business impact. Correlate the timeline with changes. Immediately isolate authorization or integrity incidents. Never copy credentials, tokens or personal data into logs or incident tickets.

| Stage | Failure gate | Evidence | Approval/exit |
|---|---|---|---|
| Pre-adoption | Unsupported matrix, licensing, air gap, organization policy | OS, CPU/GPU, runtime, data classification, capacity, costs/contracts | Define pilot and owner; defer unsuitable adoption |
| Installation | Download, ABI, CA, permission or port collision | Exact install logs, version, package checksum, service state | Isolated reinstall and restart smoke test |
| Development | Contract, concurrency, dependency or configuration failure | Root stack, minimal reproduction, test seed, dependency graph | Happy and failure path regression tests |
| Integration | DNS/TLS/auth, schema or duplicate events | Correlation IDs, status, both transaction IDs, queue lag | Cross-system integrity and replay tests |
| Deployment | Artifact drift, quota, probe or migration failure | CI digest, target namespace, rollout/migration record | Canary SLO and business reconciliation; halt on failure |
| Operation | Saturation, data corruption, cascading failure | SLI, p95/p99, queue age, error types, transaction reconciliation | Sustained recovery, measured RPO/RTO and review |

## 2. Read-first diagnosis

Examples are references for an approved Bash/Linux development environment. Replace HOST, POD, NAMESPACE, CONTAINER and other placeholders with verified values. Validate options against supported platform releases. These server commands were not executed in this PR.

```bash
uname -a
df -h
free -m
ss -lnt
getent hosts HOST
curl --connect-timeout 3 --max-time 10 -I https://HOST
openssl s_client -connect HOST:443 -servername HOST </dev/null
```

- DNS failure: inspect resolver and search domains. TLS failure: inspect clock, SAN, trust chain and CA; do not disable verification.
- Connection succeeds but 401/403: inspect identity, audience, scopes and ACL. 429: quota/rate limit. 5xx: compare upstream trace, pool and queue.
- High disk/memory use: inspect growth, owning process, retention and recoverable backup before any deletion.

## 3. Technology-specific adoption risks

| Technology | Symptom → hypothesis | Evidence | Reversible action and acceptance |
|---|---|---|---|
| Java/Maven/Gradle | UnsupportedClassVersionError → JDK mismatch | `java -version`, `./mvnw -version`, `./gradlew --version` where wrappers exist | Restore supported toolchain; clean build and integration tests |
| Node/React/Vue/Angular | Blank screen after build → base URL, chunk/cache, config mismatch | `node -v`, `npm ci` in development with lock, browser network/console | Restore assets/manifest; test route and old clients |
| Python | ImportError → wheel ABI or venv mismatch | `python -VV`, `python -m pip check`, interpreter path | Rebuild venv from verified lock and reproduce tests |
| Go | Timeout → missing context or goroutine leak | `go version`, `go test -race ./...`, authorized pprof | Bound concurrency and deadline; verify post-load recovery |
| Flutter | Signing/SDK error | `flutter doctor -v`, `flutter analyze`, platform build logs | Restore supported SDK/lock; device release test |
| PostgreSQL | Pool timeout → long transaction/locks | `pg_stat_activity`, `pg_locks`, `EXPLAIN` | Shorter transaction, approved query change, reconciliation and latency |
| Kafka/event bus | Consumer lag → low service rate or poison record | Group lag, oldest age, DLQ and rebalance | Bounded scaling, isolate poison, idempotent replay |
| Docker | Pull failure/exec format error → auth/CPU architecture | `docker info`, manifest/digest and daemon log | Select verified digest/architecture; pull and health test |
| Jenkins/GitHub | Queue stuck → agent, label or credentials | Queue, console, webhook delivery and runner log | Approved agent replacement/rotation; clean build |
| Kubernetes/Helm | Pending/CrashLoop/503 → quota, image, probe or selector | `kubectl config current-context`, `kubectl describe pod POD -n NAMESPACE`, `kubectl logs POD -n NAMESPACE -c CONTAINER --previous`, `helm status RELEASE -n NAMESPACE` | Restore approved desired state; review DB/CRDs separately; test endpoint and business request |
| Argo CD | OutOfSync → manual change or Git/chart mismatch | Application diff, conditions, Git revision/live state | Halt promotion, approve Git revert, verify convergence |
| Prometheus/Grafana | Cardinality explosion → memory/storage growth | Scrape state, series count, ingest rate and alert receipt | Remove unbounded label; verify alerts and ingest SLO |
| GPU/NVIDIA | Device missing/OOM | `nvidia-smi`, `nvcc --version` when installed, GPU access inside container | Restore supported combination, bound batch, compare CPU numerical reference |
| ERP/SAP/Odoo | Ledger mismatch or migration failure | Source totals, transport/module logs and audit | Defer cutover; approved compensation or recovery and reconciliation |

## 4. Principal / Enterprise Architect decisions

- FMEA: document business/safety/compliance impact, likelihood, detection, blast radius, mitigation, validation and owner. Prioritize evidence and residual risk sign-off over scores.
- SLO: example 99.9% time-based availability over 30 days permits 43.2 minutes of downtime. Request-based SLIs use failed-request ratio instead. Agree on actual requirements per service.
- Rollback boundary: stateless artifacts can revert by digest; DB schema, ERP postings, payments and model indexes may be irreversible. Plan expand/contract, compatible reads, compensating transactions, snapshot restore and replay separately.
- Capacity: when arrival rate exceeds service rate, backlog grows. Measure oldest age and rates as well as queue depth; use retry budgets and backpressure.
- Air gap: prepare approved registries/mirrors, trusted CA, artifact hashes/signatures, SBOM, vulnerability/update plans and offline recovery. Do not hide a failure by bypassing TLS or security gates.
- Exit: lower errors alone do not establish recovery. Verify data integrity, business synthetic checks, security boundaries, sustained recovery and drained backlog; record changes and owners.

## 5. Failure validation evidence

```text
Environment, OS, version, commit/digest, UTC time:
Failure scenario / expected / actual:
Read-only diagnostic evidence / time to detect:
Mitigation approver / change ID / stop conditions / rollback:
Recovered SLI / business reconciliation / measured RTO/RPO:
Untested environments and residual risks / owner / review date:
```

[Runnable failure exercises](../hands-on-labs/README.md) · [Vector DB failure modes](../ai-engineering/vector-databases/vector_database_professional_guide.md).

Official references: [Kubernetes Pod debugging](https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/), [Docker daemon](https://docs.docker.com/engine/daemon/troubleshoot/), [PostgreSQL locks](https://www.postgresql.org/docs/current/monitoring-locks.html), [Prometheus alerting](https://prometheus.io/docs/practices/alerting/). Check product-version-specific setup, API and support agreements.
