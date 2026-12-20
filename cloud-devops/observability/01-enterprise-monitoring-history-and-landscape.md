# Enterprise monitoring history, NOC and technology landscape

[한국어](01-enterprise-monitoring-history-and-landscape.ko.md) · [Index / 목차](README.md)

## Evolution (patterns, not universal vendor adoption)
Traditional data centers monitored physical servers, switches, storage, virtualization, databases and batch jobs separately. Agents polled CPU/disk/process, SNMP polled network interfaces and received traps, syslog collected device events, synthetic checks tested availability. NOC staff watched consoles and escalated by phone or ITSM tickets. IBM Tivoli Monitoring/Netcool OMNIbus is an official example of enterprise event integration; Nagios, Zabbix, SolarWinds and OpenView-family products are examples of established tool categories, not evidence that a named company used them.

```mermaid
flowchart LR
  H[Hosts network storage] --> P[Agents SNMP traps syslog]
  A[Applications DB] --> P
  P --> E[Event manager and dashboards]
  E --> N[NOC operator]
  N --> T[ITSM ticket]
  T --> L[App network DB teams]
  L --> R[Resolution and change record]
  R --> E
```

Modern distributed applications add application metrics, centralized structured logs, request traces, dependency graphs and release metadata. Observability asks why systems behave unexpectedly, not just whether a known threshold is exceeded. SRE measures latency, traffic, errors and saturation; NOC remains useful for centralized 24/7 coordination. SOC focuses on cybersecurity events and must have separate permissions and escalation.

## Technology selection
| Category | Examples | What it answers |
|---|---|---|
| Infrastructure/NMS | Zabbix, Nagios, IBM Netcool, PRTG | Is host/network/storage healthy? |
| Application performance (APM) | Dynatrace, Datadog, New Relic, Elastic APM, Pinpoint | Which transaction/service/DB is slow? |
| Metrics & visualization | Prometheus, Grafana | Rates, resource use, SLO |
| Logs/search | Elastic Stack, Splunk, Loki | What event occurred and when? |
| Traces | OpenTelemetry, Jaeger, Tempo | Which hop caused delay? |
| Cloud | CloudWatch, Azure Monitor, Cloud Monitoring | Cloud and hybrid resources |
| ITOM/ITSM | ServiceNow ITOM/ITSM, Jira Service Management | Alert-to-ticket, ownership, change |
| SIEM/SOAR | Sentinel, Splunk security products | Security detection/response |
| AIOps | vendor intelligence or custom correlation | Group alerts, rank probable causes, recommend actions |

OpenTelemetry is an instrumentation/collection standard, not long-term database. Grafana is primarily visualization/alerting; Prometheus time-series metrics and Alertmanager routing; Loki stores logs; Tempo/Jaeger store/query traces. Select based on compatibility, retention, ingestion, integrations, staffing and data residency.

## Enterprise dashboard hierarchy
Executive: availability, critical business journeys, SLA impact. NOC: active incidents, severity, topology, regional status, alarm acknowledgement. Engineer: latency/error rates, resource saturation, traces/logs, deployment digest. Security: separate SIEM view. Attach owner, runbook and ticket to actionable alerts rather than paging on every threshold.

## Official references / 공식 출처
- [IBM Tivoli Netcool integration](https://www.ibm.com/docs/en/tivoli-monitoring/6.3.0.2?topic=components-netcoolomnibus-integration)
- [Google SRE monitoring](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Elastic observability](https://www.elastic.co/docs/solutions/observability)
- [Azure Monitor](https://learn.microsoft.com/en-us/azure/azure-monitor/overview)
- [CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** duplicate alarms or gaps across tools

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | inventory services, owners and legacy metrics/events |
| Development/integration and diagnosis | correlate same incident by time and service ID |
| Mitigation and recovery | deduplicate routing, retain legacy alerts during transition |
| Exit and acceptance | synthetic incident reaches correct on-call once |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
