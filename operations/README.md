# Operations, Observability and SRE Handbook

[한국어](README.ko.md) · [Start here](../start-here/README.md)

Observability infers system health from telemetry; monitoring measures defined signals and alerts; an operations center handles triage, escalation, change controls and incidents. AI-assisted operations should recommend and enrich before it is allowed to modify production.

Read [Observability Platform and AIOps](01-observability-platform.md), [Incident Response](02-incident-response.md), [End-to-End System Flow](../start-here/01-system-lifecycle.md), and [CI/CD](../cloud-devops/ci-cd/11-zero-to-production.md).

Required operational assets: a service catalog with owners, service dependency graph, SLI/SLO and error budgets, alert routing, runbooks, restore drills, telemetry access/retention policies and an on-call handover. Telemetry has cost and privacy implications; instrument intentionally.


## Installation, development, adoption and operational failure modes

**Representative failure mode:** incident handover gap

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | assign catalog, on-call, SLO and runbook owners |
| Development/integration and diagnosis | inspect timeline, delivery and ownership |
| Mitigation and recovery | assign accountable owner and record handoff |
| Exit and acceptance | test shift handoff and pager drill |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
