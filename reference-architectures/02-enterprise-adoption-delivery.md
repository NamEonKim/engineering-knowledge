# Enterprise adoption, development and delivery acceptance design

[Korean](02-enterprise-adoption-delivery.ko.md) · [DevOps implementation](../cloud-devops/ci-cd/11-zero-to-production.md) · [Failure handbook](../troubleshooting/engineering-failure-handbook.md)

## Start from the existing enterprise

Without a DevOps platform, standardize Git PRs, reproducible builds, retained test results, approved deployment and rollback first. Preserve existing Jenkins/GitHub Actions where suitable, define roles and permissions, and avoid installing CI runners on production servers that share deployment privileges.

| Stage | Implementation artifact | Expected failure / stop criterion |
|---|---|---|
| 0. Discovery | Application/JDK/DB/network inventory, owner, release and incident baseline | Unknown ownership or untested restore → defer |
| 1. Single pilot | Repo, branch protection, reproducible build, tests, artifact digest | Only local builds work, runner dependencies fail → fix lock/mirror |
| 2. Delivery | Registry, scan/SBOM, approved environment, Helm/GitOps and rollback | Unknown artifact provenance or excessive privilege → block promotion |
| 3. Observability | SLI, log/trace correlation, synthetic, routing, runbook | Undelivered pages or sensitive data capture → defer rollout |
| 4. Scale | Self-service template, catalog, policy, quota and exception workflow | Template conflicts with legacy service → opt-out/versioned migration |
| 5. AIOps | Shadow recommendations, approval/execution split, audit, kill switch | False positive, unapproved change or integrity degradation → disable automation |

## Repository and dependencies by language/framework

| Stack | Core repository layout | Development and validation examples | Failure risk |
|---|---|---|---|
| Java/Spring Boot | src/main, src/test, pom.xml or build.gradle, wrapper, migrations | `./mvnw -B verify` or `./gradlew check` | JDK mismatch, BOM conflicts, transaction/migration |
| Go | cmd/, internal/, go.mod, go.sum | `go mod verify`, `go test -race ./...` | CGO/OS/CPU differences, races |
| Python | src/, tests/, pyproject.toml, tool-specific lock | `python -m venv .venv`, `python -m pip check`, project test command | ABI, virtualenv and transitive drift |
| React/Vue/Angular | src/, tests/, package.json, package-lock.json when using npm | `npm ci`, `npm run build`, project test script | Node/peer deps, browser cache, SSR |
| Flutter | lib/, test/, android/, ios/, pubspec.yaml, app lock | `flutter pub get`, `flutter analyze`, `flutter test` | SDK, native plugin and signing |
| All | README, docs/ADR, CI config, infra manifest, ownership policy | Clean runner build/test, scan, SBOM | Secrets, unpinned dependencies and environment drift |

Use .cmd/.bat wrappers and the appropriate shell on Windows; approved Xcode tools for macOS/iOS. Supported OS/runtime versions depend on each project, not an assumed latest release. Upgrade dependencies in dedicated PRs with compatibility/security/license checks; retain the verified artifact during supply-chain incidents. These commands are references for configured projects, not execution evidence for all frameworks in this change.

## CI → CD contract

PR (read-only) → trusted merge commit (build) → registry digest + SBOM → policy and approval → deployment repo PR → GitOps reconciliation → synthetic business test → canary expansion. Promote the same digest between environments and separate configuration. Validate expand/contract and application compatibility for migrations. Block deployment if build fails; halt promotion or approve rollback/roll-forward on production failures. Never put secrets or personal data into artifacts.

## Transition existing monitoring to AIOps

For mixed SNMP/APM/logs, commercial monitoring and Prometheus/Grafana/OTel, normalize service IDs, UTC timestamps, severity and ownership first. Separate health of telemetry pipelines from user-facing synthetic tests. At first AI analyzes historical incidents and current telemetry to give evidence-based recommendations only. Do not automate without allowlists, RBAC, dry-run, human approvals, blast-radius limits, rollback, kill switch and audit.

## Acceptance and cost

Compare change lead time, deployment frequency, failed deployment recovery time, change failure rate, rework, MTTA/MTTR, cost per request and manual intervention with equal workload, period and denominator. A 30/60/90-day pilot is illustrative, not a promise. The Enterprise Architect records regulation, data boundary, lock-in, support lifecycle, recoverability and team capability in ADRs and defers expansion without measured evidence.
