# CI/CD reference architecture and tool selection

[한국어](01-cicd-reference-architecture.ko.md) · [Index](README.md)

## Responsibilities
| Layer | Tool | Responsibility |
|---|---|---|
| Source | GitHub | Version history, PR reviews, policy |
| CI | Jenkins or GitHub Actions | Compile, test, package, report |
| Artifact | Docker/OCI registry | Store immutable images and metadata |
| CD | Jenkins or Argo CD | Promote approved artifacts |
| Runtime | Kubernetes or VM | Schedule and run application |
| Operations | Prometheus/Grafana, logs, traces | Observe health and release impact |

Continuous integration means integrating small changes with automated checks. Continuous delivery keeps releases deployable; continuous deployment automatically releases eligible changes. DevOps is an operating model, not a tool license. Docker builds container images; Kubernetes orchestrates workloads and commonly uses containerd/CRI-O rather than Docker Engine on nodes.

```mermaid
flowchart LR
  D[Developer] --> G[GitHub PR and protected main]
  G -->|Webhook| J[Jenkins CI]
  J --> T[Build and test]
  T --> R[OCI registry]
  J -->|Image digest and evidence| A[Release approval]
  A -->|Direct deployment or GitOps PR| C[CD]
  C --> K[Kubernetes]
  K --> M[Metrics logs traces]
  M --> D
  J -->|Commit status| G
```

## Select the smallest sufficient stack
- Single web service: GitHub Actions and managed hosting or VM; no Kubernetes prerequisite.
- Private build network or complex legacy integrations: Jenkins with isolated agents and an internal registry.
- Multiple container services and shared operations: managed Kubernetes plus Helm/Kustomize; add GitOps when change volume justifies it.
- Do not run identical CI twice. Use Jenkins for legacy build or internal access and Actions for PR checks only if responsibilities are distinct.

## Control gates
PR: lint, unit tests, dependency scan, peer review. Main: trusted build, integration tests, image scan, SBOM and provenance, digest publication. Staging: smoke/integration checks. Production: independent approval, rollout health, incident response. Record the commit, digest, environment, approver, deployment timestamp and result. Release the same image across environments; inject configuration separately.

## Acceptance criteria
A failed check blocks release; a fresh environment can fetch the exact digest; rollback is rehearsed; operators can find an accountable team and trace a live deployment to the source commit.

## Official references / 공식 출처
- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)
- [Kubernetes workloads](https://kubernetes.io/docs/concepts/workloads/management/)
- [Argo CD CI automation](https://argo-cd.readthedocs.io/en/stable/user-guide/ci_automation/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** source-to-image mismatch

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define commit, provenance and registry permissions |
| Development/integration and diagnosis | compare artifact digest and running imageID |
| Mitigation and recovery | halt promotion, select previous verified digest |
| Exit and acceptance | verify end-to-end digest evidence |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
