# Enterprise DevOps adoption without an existing platform

[한국어](08-enterprise-devops-adoption-and-roi.ko.md) · [Index](README.md)

## Starting conditions and architecture choices
| Illustrative organization | Recommended starting point | Trigger to expand |
|---|---|---|
| 1–5 engineers / single service | GitHub Actions, managed hosting or VM, manual production approval | repeated deployment failures or multiple services |
| 5–30 engineers / multiple services | GitHub + CI templates + registry; Jenkins if private network/legacy build | fragmented delivery, need container orchestration |
| 30–150 engineers / many workloads | managed or supported K8s, GitOps, central secrets and telemetry | self-service demand and policy duplication |
| Large/regulatory enterprise | segmented build/release networks, internal registry, platform team, auditable approvals | multiple business units require governed autonomy |

Ranges are planning examples, not objective thresholds. Choose by workload coupling, data residency, change rate, skill and operational capacity. Do not migrate a stable ERP or mainframe to containers merely to adopt DevOps. Start with automated tests, packaged artifacts, repeatable deployment and controlled transports.

## Indicative roadmap
| Phase | Outcome | Exit gate |
|---|---|---|
| Discover (weeks 1–2) | inventory, baseline, owners, risks | pilot and budget approved |
| Pilot (weeks 3–6) | one noncritical service, Git PR + CI + registry | repeatable deploy and rollback |
| Standardize (weeks 7–12) | common templates, identity, staging, monitoring | second team onboarded without bespoke scripts |
| Scale (months 4–6+) | GitOps or platform portal as needed | measured adoption, SLOs, DR exercise |
Interview product/security/operations, inventory apps, networks, data, build tools, manual steps, deployment failures and release approvals. Assign service owners, an executive sponsor and platform product owner. Start with a representative low-risk pilot; preserve a manual fallback during the transition. Create RACI: dev owns app quality, platform owns delivery templates/runners, security owns control requirements, operations owns runtime SLO and incidents, change owner approves high-risk releases.

## TCO and illustrative business case
Annual platform costs = CI worker compute + registry/storage/network + clusters + subscriptions + platform staffing + security/DR + support. One-time migration = inventory, templates, integration, training and dual running. Year-1 ROI = (realized benefit - year-1 cost)/year-1 cost. Use local quotes, not vendor marketing.
Example (KRW million, hypothetical): 20 engineers × 3 h/week × 46 weeks × KRW 50,000/h = 138m recovered capacity; 50% actually redeployed = 69m. Avoided incident expense 24m; total 93m. Annual cost 45m plus migration 30m = 75m; year-1 illustrative ROI 24%, steady-state net benefit 48m/year. Simple payback on 30m migration at steady-state net rate ≈ 7.5 months after steady-state adoption, excluding ramp. Labor capacity is not automatically cash savings; avoid double-counting incidents and labor.

Measure DORA delivery throughput and instability at service level: change lead time, deployment frequency, failed deployment recovery time, change fail rate and deployment rework rate. Add onboarding time, queue time, deployment success, SLOs and cost per successful build. Baseline before pilot; compare like-for-like service cohorts and review quarterly.

## Official references / 공식 출처
- [DORA delivery metrics](https://dora.dev/guides/dora-metrics/)
- [Backstage developer platform](https://backstage.io/docs/overview/what-is-backstage/)
- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** adoption bottleneck or lower delivery success

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | baseline lead time, approvals, audit and owners |
| Development/integration and diagnosis | split queue time, change failure and rework |
| Mitigation and recovery | pilot one team and retain existing emergency path |
| Exit and acceptance | verify measured outcomes, audit evidence and acceptance |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
