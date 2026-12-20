# Operations: learning and implementation entry point

[한국어](operations.ko.md) · [All paths](README.md)

## Introduction and prerequisites
Service topology, logs, CI/CD, ownership. Start with [foundations](../foundations/README.md) and [system lifecycle](../start-here/01-system-lifecycle.md).

## System connections
Telemetry → alert → triage → mitigation → verification → learning.

## Progression
- Foundation: establish tools, read-only checks and explain core terms.
- Professional: implement a small feature, build/test/run; use the guides below for setup and structure.
- Senior: Use SLO burn rates, trace/log correlation, restore evidence and scoped AI actions; avoid restarting to hide root causes.
- Staff/Principal: compare tradeoffs, blast radius, cost and team ownership in an ADR; retain recovery and compatibility test evidence.
- Enterprise Architect: connect business KPI/SLO, security approvals, transition strategy, owners and investment outcomes.

## Complete existing documents (baseline commit)
- [01. Enterprise Observability, Monitoring and AIOps](../operations/01-observability-platform.md)
- [02. Incident Response: Detect → Triage → Mitigate → Recover → Learn](../operations/02-incident-response.md)
- [Operations, Observability and SRE Handbook](../operations/README.md)

Next: [testing](../testing/README.md), [lab](../hands-on-labs/README.md), [templates](../templates/README.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** confusion of incident causes and symptoms

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define SLO, owner, runbook and probe |
| Development/integration and diagnosis | test hypotheses with timeline, dependencies and SLI |
| Mitigation and recovery | minimize scope and change one thing at a time |
| Exit and acceptance | verify sustained recovery, integrity and follow-ups |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
