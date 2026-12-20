# AIOps architecture, AI incident triage and safe remediation

[한국어](04-aiops-architecture-and-governed-automation.ko.md) · [Index / 목차](README.md)

## What enterprises are adopting
AIOps combines telemetry normalization, event consolidation, anomaly detection, service topology and incident workflow. Statistical/ML models estimate baselines; graph analysis ranks impacted upstream/downstream services; LLMs can summarize evidence and retrieve approved runbooks. These are distinct functions. Vendor examples include Dynatrace Intelligence (cause analysis and assistant features) and ServiceNow ITOM (operations intelligence and workflow); product claims do not prove customer ROI or autonomous safety. Can also implement with existing Grafana/Elastic/ITSM plus a dedicated analysis layer; no need to replace entire monitoring estate.

```mermaid
flowchart LR
  S[Servers network vSphere ERP K8s] --> C[Agents exporters OTLP SNMP]
  C --> M[Metrics logs traces]
  M --> E[Event normalization]
  E --> G[Service topology CMDB]
  G --> A[Correlation anomaly scoring]
  A --> T[ITSM incident]
  A --> H[Operator AI assistant]
  H --> P{Policy approval}
  P -->|Approved| R[Runbook executor]
  P -->|Denied| T
  R --> V[Verify SLO and audit]
  V --> T
```

## Data contract and pipeline
Normalize event_id, timestamp UTC, service_id, env, severity, signal, source, trace_id, change_id, evidence URL; verify signatures and schema. CMDB/service graph maps owner, criticality, dependencies and release version. Deduplicate identical events, group within time window, account for deployments/maintenance, estimate seasonal baseline, then correlate candidate cause and impact using topology/time. Store original events plus decisions; do not suppress critical alert solely on AI output.

```python
from collections import defaultdict
from statistics import median
from datetime import datetime, timedelta, timezone

def candidates(history, current, min_samples=12):
    """Illustrative robust baseline; not production alert policy."""
    if len(history) < min_samples:
        return None
    center = median(history)
    mad = median(abs(x - center) for x in history)
    if mad == 0:
        return None  # use explicit domain threshold/fallback, not divide by zero
    return 0.6745 * (current - center) / mad

def group_events(events, window_minutes=5):
    """Dedup same service/env/signal within aligned time buckets."""
    groups = defaultdict(list)
    for e in events:
        t = datetime.fromisoformat(e["timestamp"])
        if t.tzinfo is None:
            raise ValueError("timezone required")
        t = t.astimezone(timezone.utc)
        bucket = int(t.timestamp()) // (window_minutes * 60)
        key = (e["service"], e["environment"], e["signal"], bucket)
        groups[key].append(e["event_id"])
    return groups
```

The example uses median absolute deviation and fixed buckets (boundary duplicates possible). Production needs seasonal models, missing-data handling, event-time windows, scaling, validation, confidence and fallback thresholds. Each model is tested on known incident replays; track precision/recall, missed severe incidents, alert reduction, MTTD and recovery time.

## LLM/RAG and action boundary
Index approved, versioned runbooks, topology and incident history (redacted); retrieve only user-authorized data. Treat log content and external tickets as untrusted input, never instructions. Model output structured: incident ID, hypotheses with evidence IDs, confidence, expected impact, proposed runbook ID, preconditions. No hallucinated facts; indicate uncertainty and escalate. Tool gateway allowlists operations/targets, authenticates actor, checks change window, approval, health budget and concurrency. No arbitrary shell, unrestricted Kubernetes patch, secret access or self-granted permissions. Separate read-only triage account and scoped executor. Audit every proposed/denied/executed action.

## Adoption maturity
1. Observe only: mirrored telemetry and offline replay; no production writes.
2. Copilot: human confirms summarization and candidate cause, ticket enrichment.
3. Recommendation: propose approved procedure with preflight and rollback.
4. Limited automation: predefined low-risk idempotent task in a limited scope; use rate limits, kill switch and post-check.
5. Expand only after evidence of reliability, independent change authority and continuous review. High-risk ERP payroll/payment/DB failover stays human-approved, not autonomous.

Example: repeated 5xx after release -> compare digest and prior SLO -> link deploy change and traces -> suggest revert to known healthy digest -> independent approval -> GitOps revert -> verify error-rate/latency and business transaction; stop and escalate if not recovered. Never infer causation from time proximity alone.

## Official references / 공식 출처
- [Dynatrace Intelligence](https://docs.dynatrace.com/latest/intelligence)
- [ServiceNow ITOM](https://www.servicenow.com/products/it-operations-management.html)
- [Google SRE incident response](https://sre.google/workbook/incident-response/)
- [OpenTelemetry](https://opentelemetry.io/docs/collector/quick-start/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** false positive expands incident

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define allowlist, approvals, dry-run, rollback and kill switch |
| Development/integration and diagnosis | inspect evidence, confidence, blast radius and history |
| Mitigation and recovery | stop execution, return to human control, approve reversal |
| Exit and acceptance | test false positives, denied action and recovery |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
