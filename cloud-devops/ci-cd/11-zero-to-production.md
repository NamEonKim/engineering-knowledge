# 11. GitHub → CI → Registry → Kubernetes/GitOps: Zero to Production

[한국어](11-zero-to-production.ko.md) · [CI/CD handbook](README.md) · [Start here](../../start-here/README.md)

Before implementing, inventory accounts, namespaces, certificates, IAM, network access, release owners, secrets, test requirements, SLOs and recovery targets.

```mermaid
flowchart LR
 Code[GitHub PR] --> Verify[Isolated CI]
 Verify --> Merge[Protected merge]
 Merge --> Build[Trusted build]
 Build --> Artifact[Image digest + SBOM + signing]
 Artifact --> Approve[Policy and approval]
 Approve --> GitOps[GitOps commit]
 GitOps --> K8s[Kubernetes reconcile]
 K8s --> SLI[Canary and SLO evaluation]
```

A Git repository stores source. CI runs verification; registry stores OCI artifacts; GitOps reconciles declarative deployment state; Kubernetes schedules workloads. These are distinct components with separate trust boundaries.

## Developer verification

```bash
git clone <approved-application-repository-url>
cd <application-directory>
git switch -c feat/order-validation
./mvnw -B -ntp verify
docker build -t orders-api:local .
```

Commands require an actual app with Maven wrapper and Dockerfile; placeholders must be replaced. On Kubernetes, confirm `kubectl config current-context`, `kubectl auth can-i get pods -n orders-dev`, then inspect `kubectl -n orders-dev get deploy,pods,svc`, `kubectl -n orders-dev rollout status deployment/orders-api`, `kubectl -n orders-dev describe deploy orders-api`, and `kubectl -n orders-dev logs deployment/orders-api --tail=100`.

**Release separation:** untrusted PRs must never receive publish/deploy credentials or privileged agents. Trusted, reviewed main branch builds can publish a pinned and scanned digest with provenance/SBOM. Promote the **same digest**, not a mutable tag, and commit the desired state to deployment Git. Validate canary error rate, latency and business SLI, then approve/rollback.

**Critical warning:** reverting Kubernetes does not undo database migrations. Use expand/migrate/contract schema changes and plan for concurrent old/new service versions. A manual `kubectl rollout undo` may be reverted by GitOps reconciliation; update GitOps state or follow an approved emergency override.

For a more detailed hands-on Kubernetes manifest, troubleshooting matrix and adoption path read the [Korean guide](11-zero-to-production.ko.md). See [Jenkins](04-jenkins-pipeline-and-agents.md), [operations](../../operations/README.md) and [official Kubernetes Deployments docs](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** artifact changes across release stages

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define commit, digest, config and evidence contract |
| Development/integration and diagnosis | trace Git through CI, registry and pod |
| Mitigation and recovery | stop promotion, redeploy prior digest or compatible roll-forward |
| Exit and acceptance | verify synthetic transaction, SLO and schema |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
