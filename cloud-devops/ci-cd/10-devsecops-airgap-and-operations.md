# DevSecOps, air-gapped deployment and operations

[한국어](10-devsecops-airgap-and-operations.ko.md) · [Index](README.md)

## Controls and evidence
| Boundary | Control | Evidence |
|---|---|---|
| SCM | Protected main, reviews, required checks | PR and checks |
| CI | Isolated workers, pinned plugins/actions, no secrets in fork builds | Run and worker identity |
| Supply chain | SBOM, scans, signature, provenance | Digest-linked attestations |
| CD | Environment identity, independent approval | Release ID and approver |
| Runtime | Namespace RBAC, network rules, non-root, admission | Policy and audit |
| Recovery | Immutable artifact history, backups, restore drill | Recovery report |

SLSA describes supply-chain assurance; an SBOM lists components, provenance describes the build origin/process and signatures support integrity and identity verification. None independently proves absence of vulnerabilities. Adopt a policy with approved signing identity, verification of digest/provenance, risk-based CVE gate and time-limited compensating exceptions. Scan dependencies, source and image, never print secrets, rotate credentials and revoke compromised credentials. Prefer short-lived identity federation where supported. Segregate production credentials from development.

## Korean enterprise and restricted networks
Example: separate internet-facing GitHub integration, DMZ relay and internal release infrastructure; verify permitted links and corporate security requirements first. For air gap, use internal Git service/mirror, approved offline bundles and mirrored Maven/npm/PyPI/OCI registries; transfer artifacts, signed provenance, SBOM, scans and change approval through an authorized gateway. Verify digest and signature on both sides. Test offline builds with no external network; inventory allowed base images, plugins and updates. No hidden tunnels or unmanaged public agents. Apply organization privacy and retention requirements; use synthetic test data for ERP/payroll and redact employee information from logs. Legal and regulatory compliance requires company-specific assessment.

```mermaid
flowchart LR
  G[Approved source Git] --> C[External CI zone]
  C --> V[Scan and sign]
  V --> X[Approved transfer gateway]
  X --> R[Internal immutable registry]
  R --> K[Internal Kubernetes or VM]
  A[Internal change approval] --> CD[Internal CD controller]
  CD --> K
  K --> M[Internal observability]
```

## Dashboard and operational runbook
Collect Jenkins build/queue duration, failure rates, registry storage; Kubernetes rollout/availability, memory/CPU saturation, error rates and latency; release audit events and DORA metrics. Use Prometheus/Grafana for metrics, centralized log storage and OpenTelemetry where possible. Keep user identifiers out of metric labels. Define SLOs with service owners and actionable alerts; attach runbook and owner.

Incident: stop promotion, identify release digest and blast radius, inspect deployment events and logs, compare recent release metrics, decide rollback/forward fix with database safety, restore service, record timeline and action items. Drill recovery of Git, Jenkins configuration and keys, registry and cluster manifests; restore databases separately. Set RPO/RTO by business impact. Limit log retention, redact secrets and personal data and audit access.

## Acceptance checklist
- [ ] Failed PR cannot publish or deploy.
- [ ] Staging and production consume the identical approved digest.
- [ ] A replayed webhook does not trigger a second release.
- [ ] Expired or unauthorized approvals are rejected.
- [ ] Production rollback and database restore are exercised.
- [ ] Release, security and operational evidence survives component failure.

## Official references / 공식 출처
- [Kubernetes security checklist](https://kubernetes.io/docs/concepts/security/security-checklist/)
- [SLSA specification](https://slsa.dev/spec/v1.2/)
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use)
- [Prometheus overview](https://prometheus.io/docs/introduction/overview/)
- [Jenkins credential security](https://www.jenkins.io/doc/book/security/credentials/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** dependency downloads fail in air gap

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check mirror, CA, SBOM, import approval and offline prerequisites |
| Development/integration and diagnosis | inspect DNS/TLS errors, checksums and missing artifacts |
| Mitigation and recovery | import approved bundle; do not bypass verification |
| Exit and acceptance | verify full offline build and signatures |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
