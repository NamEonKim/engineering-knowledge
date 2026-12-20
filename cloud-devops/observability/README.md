# Enterprise monitoring, observability and AIOps handbook

[한국어](README.ko.md)

Practical guide from traditional NOC to modern observability, AI-assisted operations, governed remediation and incident response.

## Contents

- [Enterprise monitoring history, NOC and technology landscape](01-enterprise-monitoring-history-and-landscape.md)
- [Prometheus, Grafana and Alertmanager installation and usage](02-prometheus-grafana-alertmanager.md)
- [Central logs, OpenTelemetry and APM](03-logging-tracing-and-apm.md)
- [AIOps architecture, AI incident triage and safe remediation](04-aiops-architecture-and-governed-automation.md)
- [Incident response, troubleshooting runbooks and disaster recovery](05-incident-response-runbooks-and-dr.md)
- [Enterprise monitoring adoption: commercial, open-source and hybrid](06-enterprise-adoption-commercial-and-hybrid.md)

[CI/CD handbook](../ci-cd/README.md) · [DevOps log commands](../../troubleshooting/devops-log-commands.md)

Installation procedures are reference examples based on official documentation, not runtime tested on live servers. Example latest tags are local labs only; pin approved versions/digests for production. UI menus vary by release and edition; commercial services require subscription-, region- and tenant-specific setup.


## Installation, development, adoption and operational failure modes

**Representative failure mode:** alert fatigue after rollout

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define SLO, owners, severity and routing |
| Development/integration and diagnosis | analyze page count, actionable ratio, false positives and impact |
| Mitigation and recovery | use symptom alerts, grouping and approved silence |
| Exit and acceptance | verify synthetic incident, escalation and recovery notice |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
