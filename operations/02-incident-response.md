# 02. Incident Response: Detect → Triage → Mitigate → Recover → Learn

[한국어](02-incident-response.ko.md) · [Operations index](README.md)

Prioritize safe restoration of user-facing service rather than proving one root cause during an active incident. Assign an incident commander, operations lead, communications owner and scribe (small teams may combine roles).

## Severity and first response

SEV1: widespread critical unavailability or severe security/data integrity risk; activate immediate response. SEV2: major degraded essential function; page owners. SEV3: scoped workaround available; track remediation. Define severity against real customer impact and internal compliance.

Start by recording start time/timezone, impacted journeys, latest deployments and responsible owners; inspect error rate, p95/p99, saturation, dependency health and queue lag. Choose the safest reversible mitigation with authorization.

## Read-only Kubernetes checks

```bash
kubectl config current-context
kubectl -n orders-prod get deploy,pods,svc
kubectl -n orders-prod get events --sort-by=.lastTimestamp
kubectl -n orders-prod describe deployment orders-api
kubectl -n orders-prod logs deployment/orders-api --since=15m --tail=200
kubectl -n orders-prod rollout history deployment/orders-api
```

Confirm the cluster context and operational authorization before any change. Logs may contain sensitive data.

## Diagnosis

5xx: correlate deployment, ingress, application, database and downstream logs. Latency: inspect p99, resource saturation, GC, DB pools and locks. Pending pods: scheduler events, quotas, PVC and capacity. CrashLoopBackOff: previous container logs, liveness startup and OOM. Queue lag: consumer throughput, rebalance and DLQ. Database faults: replica lag, I/O, failover and RPO. Identity failures: DNS, TLS, IdP and token rotation.

Rollback of app images does **not** roll back irreversible DB changes or external side effects. With GitOps, reverse the declarative source or use a documented emergency override; manual rollout changes can be reconciled away.

## Closeout

Document verified facts vs hypotheses; maintain dated stakeholder updates; confirm recovered SLIs and data consistency; measure error budget impact; perform a blameless review with concrete preventive actions, owners and deadlines. Update runbooks and alerts. See [observability](01-observability-platform.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** concurrent mitigations destroy causal evidence

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | assign commander, approvals, timeline and comms |
| Development/integration and diagnosis | record before/after SLI, action ID and hypothesis |
| Mitigation and recovery | apply one reversible change at a time; halt/escalate on failure |
| Exit and acceptance | verify business function, reconciliation and postmortem ownership |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
