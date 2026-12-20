# 01. Enterprise Observability, Monitoring and AIOps

[한국어](01-observability-platform.ko.md) · [Operations index](README.md)

## Signals and architecture

Metrics track rates, latency, error ratios and saturation; structured logs capture events; traces connect spans across services; profiles identify code-level hot spots. Include deployment and security/audit events, but redact credentials and sensitive personal data.

```mermaid
flowchart LR
 Apps[Applications + Kubernetes] --> OTel[OTel SDK and Collector]
 OTel --> Prom[Metrics backend]
 OTel --> Log[Log backend]
 OTel --> Trace[Trace backend]
 Prom --> Dash[Dashboards + Alerting]
 Log --> Dash
 Trace --> Dash
 Dash --> OnCall[ITSM + on call]
 OnCall --> AI[Evidence-grounded AI triage]
 AI --> Approval[Human approval gate]
```

The flow is logical: Prometheus pull, OTLP push, remote write, collector pipelines and sampling require concrete supported configurations.

## Tool families and common enterprise patterns

Infrastructure/NOC: Zabbix, Nagios, PRTG. Metrics: Prometheus/Alertmanager/Grafana. Log analytics and SIEM: Elastic, OpenSearch, Splunk. Tracing/APM: OpenTelemetry, Jaeger, Tempo, Dynatrace, Datadog, New Relic. Cloud-managed: CloudWatch, Azure Monitor, Google Cloud Observability. Ticketing/on-call: ServiceNow, Jira Service Management, PagerDuty. Do not imply particular named enterprises use a given vendor without a source.

## Implementation

1. Catalog services and owners, agree on SLI definitions, customer journeys and SLO windows.
2. Instrument one non-production Spring Boot service with Actuator/Micrometer and OpenTelemetry.
3. Route to an approved collector and metric/log/trace destinations. Verify context propagation and the dashboard-to-log-to-trace pivot.
4. Alert on user impact and multi-window SLO burn rates; avoid high-cardinality labels (user/session IDs).
5. Apply TLS, SSO/RBAC, privacy classification, regional storage, retention, redaction and collector self-observability.
6. Test paging, telemetry drop, backup and incident response with synthetic failures.

## AI-assisted incident operations

Progress from normalized telemetry and topology → evidence-linked alert enrichment and runbook retrieval → read-only triage recommendations → tightly scoped, preapproved actions. Require least privilege, approval, audit logs, dry-run, automatic stop and rollback. Never grant a general-purpose LLM unfettered Kubernetes/SSH privileges or send unapproved production data to external models. Measure false positives, root-cause hypothesis accuracy, MTTA/MTTR, user impact and operational costs.

## Validation

Confirm dashboard SLIs, alert routing, trace IDs, service version labels, retention and security controls. Verify observability tooling also has health monitoring and escalation. See [Incident response](02-incident-response.md), [OpenTelemetry docs](https://opentelemetry.io/docs/), [Prometheus docs](https://prometheus.io/docs/introduction/overview/) and [Google SRE](https://sre.google/workbook/).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** collector outage confused with service outage

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define independent probe and pipeline SLO |
| Development/integration and diagnosis | inspect queue, drops, targets and user path separately |
| Mitigation and recovery | restore collector config; require evidence for service changes |
| Exit and acceptance | verify independent probe and telemetry recovery |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
