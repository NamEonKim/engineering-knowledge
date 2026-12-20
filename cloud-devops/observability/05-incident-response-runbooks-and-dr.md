# Incident response, troubleshooting runbooks and disaster recovery

[한국어](05-incident-response-runbooks-and-dr.ko.md) · [Index / 목차](README.md)

## Severity and roles (illustrative; adapt SLAs)
| Level | Impact | Response |
|---|---|---|
| SEV1 | Critical business outage/data integrity risk | Immediate incident commander, on-call, comms and executive escalation |
| SEV2 | Significant partial degradation | Service owner and NOC, time-box diagnosis, escalate if worsens |
| SEV3 | Limited impact / workaround | Ticket, planned correction |
| SEV4 | Informational/nonurgent | Track and review |

Incident commander coordinates, operations lead executes approved actions, communications lead updates stakeholders, scribe records UTC timeline and evidence. Security/privacy incidents use SOC and specialist response; do not destroy evidence. Recovery priority is user impact, then root cause follow-up; avoid blame.

```mermaid
flowchart TD
  A[Alert or user report] --> B[Declare severity and owner]
  B --> C[Capture evidence and stop promotion]
  C --> D[Check blast radius and changes]
  D --> E{Known safe mitigation?}
  E -->|Yes| F[Approve and mitigate]
  E -->|No| G[Escalate and investigate]
  G --> D
  F --> H{SLO and business verification}
  H -->|Failed| G
  H -->|Recovered| I[Close and postmortem]
  I --> J[Action owner and deadline]
```

## Read-only commands and interpretation

```bash
# Read-only triage: Linux
date -Is; uptime; free -h; df -h; df -i
ss -lnt
journalctl -u orders-api --since "15 minutes ago" --no-pager
# Kubernetes: set explicit approved context and namespace
kubectl config current-context
kubectl -n orders-prod get deploy,pods,svc -o wide
kubectl -n orders-prod get events --sort-by=.metadata.creationTimestamp
kubectl -n orders-prod describe pod POD_NAME
kubectl -n orders-prod logs POD_NAME -c orders-api --tail=200
kubectl -n orders-prod logs POD_NAME -c orders-api --previous --tail=200
kubectl -n orders-prod rollout history deployment/orders-api
kubectl -n orders-prod top pods
# Docker host
docker ps -a; docker stats --no-stream
docker logs --since 15m CONTAINER_NAME
```

Check CPU load vs cores, memory availability, disk space and inodes, listener ports, service logs, K8s events/restarts/readiness, previous container logs and resource metrics (requires Metrics API). Replace placeholders; logs can contain confidential data, do not paste to public AI. Windows: Get-Service, Get-WinEvent -LogName System -MaxEvents 30, Get-Counter '\Processor(_Total)\% Processor Time'; use appropriate privileges.

## Runbook decision table
| Symptom | Verify before action | Controlled mitigation |
|---|---|---|
| 5xx after deploy | Compare digest, error/latency, downstream and DB compatibility | Pause promotion; revert GitOps PR or direct CD previous digest after approval |
| Pod Pending | Events, quota, requests, taints, PVC | Platform team fixes capacity/scheduling; do not blindly remove requests |
| CrashLoop | Previous logs, startup/config/probe and exit code | Fix config/redeploy approved digest, not recursive restart |
| Disk full | df -h/df -i, volume owner, growth | Approved expansion or retention cleanup; never delete DB files |
| DB slow | Pool, query waits, locks, replication and backup health | DBA-approved query mitigation, scale or failover; no arbitrary kill |
| Network/DNS | Resolve hostname, TLS expiry, route, policy; compare zones | Network team reverts approved config, no broad firewall bypass |
| Queue backlog | consumer lag/rate/errors, idempotency | Scale within approved limit; never replay payments without dedup |
| Monitoring outage | collector, scrape, credentials, backend, alternate health probe | Restore telemetry, do not treat missing data as healthy |

Verify exact context, change ID, approver, precondition, rollback plan, blast radius. Validate user journey, error rate, latency, data consistency and alert resolution; observe over service-specific window. DR: business RTO (recovery duration target) and RPO (data-loss window target), protected immutable backups, cross-zone/fault domain where appropriate, restore tests; database backup is separate from Kubernetes manifests. Incident review records impact, timeline, verified causes/contributors, corrective actions and accountable owners/due dates. Track MTTD, MTTA and recovery duration with explicitly defined start/end; use percentiles and severe incident misses, not just mean.

## Official references / 공식 출처
- [Google SRE incident response](https://sre.google/workbook/incident-response/)
- [Google SRE monitoring](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Kubernetes debug](https://kubernetes.io/docs/tasks/debug/)
- [Prometheus Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** restored service with data loss or missed RTO

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define RPO/RTO, restore drills and incident commander |
| Development/integration and diagnosis | compare probes, reconciliation, restore point and timeline |
| Mitigation and recovery | follow approved DR, verify integrity before enabling writes |
| Exit and acceptance | record measured RPO/RTO and data correctness |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
