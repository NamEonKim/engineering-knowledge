# Release promotion, approvals and GitOps

[한국어](06-release-promotion-and-gitops.ko.md) · [Index](README.md)

## End-to-end release contract
| Step | Owner | Evidence |
|---|---|---|
| PR review | Developer + reviewer | Commit, test results |
| Release build | Trusted CI | Digest, scan, SBOM, signature |
| Staging | CD identity | Deployment result, smoke test |
| Production approval | Service owner / change approver | Digest + change ticket + risk review |
| Production | CD controller | Health, metrics, audit |
| Recovery | Incident commander | Revert/rollback, postmortem |

Direct CD is suitable for a small estate: a separately protected release job consumes image-ref.txt from a specific trusted CI run, verifies signature/policy, deploys staging, waits, executes smoke tests, then obtains an approval tied to that digest before production update. Serialize each environment; reject superseded releases and fail closed on missing evidence. Use a restricted production identity only after approval; never accept arbitrary shell commands from a portal or PR.

## GitOps alternative

```mermaid
sequenceDiagram
  participant CI as Jenkins
  participant R as Registry
  participant G as Deployment Git
  participant A as Argo CD
  participant K as Kubernetes
  CI->>R: Publish tested image
  CI->>G: Open PR with immutable digest
  G->>G: Review evidence and merge
  A->>G: Read desired revision
  A->>K: Reconcile manifests
  K-->>A: Health and sync status
  A-->>G: Notify release status via configured integration
```


```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: orders-staging
  namespace: argocd
spec:
  project: orders
  source:
    repoURL: https://github.com/EXAMPLE/deployment-config.git
    targetRevision: main
    path: apps/orders/overlays/staging
  destination:
    server: https://kubernetes.default.svc
    namespace: orders-staging
  syncPolicy:
    automated:
      prune: false
      selfHeal: true
```

Pre-create the AppProject with allowed source repo, destination and resource restrictions, set read-only repo credentials and bootstrap namespace. In Git, use a base manifest and environment overlays (Kustomize) or Helm values: set image digest, environment config, resource sizes and replica count. CI creates a deployment PR (GitHub App with minimal writes on config repository), not production cluster credentials. Use separate staging and production overlays/approval rules. Example enables staging self-heal and disables automatic deletion; production sync policy is a separate decision.

## Release strategies
Rolling update for standard stateless workloads; blue/green requires parallel capacity and traffic switch; canary requires traffic routing and measurable thresholds (error rate, latency and business transaction success). For GitOps rollback revert the config PR and reconcile; for imperative release follow the controlled rollout undo or redeploy previous digest. Helm can package recurring resources; Kustomize overlays patch YAML. Do not use two controllers to manage the same fields.

## Official references / 공식 출처
- [Argo CD CI automation](https://argo-cd.readthedocs.io/en/stable/user-guide/ci_automation/)
- [Argo CD automated sync](https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/)
- [Helm](https://helm.sh/docs/)
- [Kustomize](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** GitOps drift or out-of-sync

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify repo access, chart version and desired state |
| Development/integration and diagnosis | inspect diff, conditions and live manifest |
| Mitigation and recovery | constrain auto-sync and approve Git revert; record manual changes |
| Exit and acceptance | verify desired/live digest and SLO |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
