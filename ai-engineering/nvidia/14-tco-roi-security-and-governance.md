# NVIDIA AI Economics, Security and Governance

[한국어 버전](14-tco-roi-security-and-governance.ko.md) · [Handbook index](README.md)

## Cost model
Treat business benefits as incremental realized value compared with a baseline. Do not equate GPU speed with cash savings. Compare hosted API pricing, cloud GPU hourly cost and on-premises capacity with utilization, hardware refresh, networking, storage, power/cooling, licensing, staffing, migration, model evaluation, incident response and exit. NVIDIA AI Enterprise licensing guide describes per-GPU licensing, subscription, consumption and perpetual options with support terms; verify the actual contract including non-GPU instances and model-specific terms.

| Scenario / illustrative KRW million | Initial | Annual run | Annual realized benefit |
|---|---:|---:|---:|
| Hosted API | 20 | 55 | 75 |
| Private GPU platform (base) | 100 | 30 | 90 |
| Private GPU downside | 100 | 30 | 45 |

Assume no tax, inflation, initial ramp, terminal value; figures not vendor quotes. Base private platform 3-year TCO=190, benefit=270, ROI=42.11%; 5-year TCO=250, benefit=450, ROI=80%; annual net=60, payback=1.67 years. Hosted API 5-year TCO=295, benefit=375, ROI=27.12%. Downside private ROI at five years=-10%, payback=6.67 years. Compare equivalent service quality and risk; examples are not a buying recommendation.

Annual GPU cost estimate: hourly price × billed hours × count; do not multiply by utilization unless billed hours actually fall. For self-hosted compare amortization and measured power: kW × actual operating hours × facility factor (PUE where appropriate) × tariff. Token economics: total allocated inference cost / successful output tokens × 1 million, with input/output lengths, failures, quality and latency disclosed. Avoid double-counting capacity gain and headcount savings.

## Security control matrix
| Risk | Control | Acceptance |
|---|---|---|
| Untrusted model/artifact | Approved registry, signature/digest, SBOM, license review | Tampered image rejected |
| Prompt injection | Treat retrieved content as data, tool schema and policy | Malicious document cannot execute tool |
| Cross-tenant exposure | IAM, retrieval ACL, namespace/endpoint controls | Other tenant query denied |
| API key leakage | Vault, short-lived credentials, masked logs | Key rotation/revocation works |
| Resource abuse | Budgets, quota, max steps/tokens | Oversized request denied |
| Financial action | Independent human approval and idempotency | Self-approval/replay fails |
| GPU runner abuse | Trusted code only, isolated runner, no untrusted PR secrets | External fork has no access |
| Availability | Restore models/config/index plus rollback, backups | RTO/RPO drill |

Follow least privilege, TLS, private ingress, data retention, log redaction, image scanning, patching and host/kernel driver support. Hardware partitioning does not alone establish tenant security. Treat model licenses, training data rights, residency and privacy as governance tasks. In South Korea verify PIPA obligations, cross-border transfer, employee and regulated data requirements with qualified professionals; no legal compliance certification is implied.

## Library and release governance
Maintain a compatibility manifest (GPU compute capability, driver, CUDA, OS, Python, framework, image digest, model revision, license, dataset hash, chart); lock dependencies, generate SBOM and scan CVEs, use supported branches; no mutable latest in production. Review major upgrades in staging, run semantic/eval/latency/regression tests, roll back mutually compatible model, runtime, index and policies. Record ADRs, owner, lifecycle, renewal and retirement dates. For NeMo Agent Toolkit EOL, follow migration guide in [agent chapter](08-agentic-ai-and-rag.md).

## Operational metrics and financial validation
Measure GPU occupancy/VRAM, queue, TTFT, tokens/sec, p95/p99, failed/retried requests, grounded answer accuracy, false alerts, cloud spend and real process cycle. Use chargeback/showback by service, committed vs actual costs, separate productivity hours from cash reduction. Establish stop-loss budget and quarterly review. The Python model below is reproducible and uses simple discounted cash flow, not financial advice.

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

~~~python
def economics(initial, annual_cost, annual_benefit, years=5, discount=0.08):
    if min(initial, annual_cost, annual_benefit) < 0 or years < 1 or discount <= -1:
        raise ValueError("Invalid assumptions")
    tco = initial + years * annual_cost
    net = annual_benefit - annual_cost
    benefit = years * annual_benefit
    return {"tco": tco, "benefit": benefit,
            "roi_percent": 100 * (benefit-tco)/tco if tco else None,
            "payback_years": initial/net if net > 0 else None,
            "npv": -initial + sum(net/(1+discount)**y for y in range(1,years+1))}

assert round(economics(100,30,90,3)["roi_percent"],2) == 42.11
assert economics(100,30,90)["roi_percent"] == 80.0
assert round(economics(20,55,75)["roi_percent"],2) == 27.12
assert economics(100,30,45)["roi_percent"] == -10
assert round(economics(100,30,45)["payback_years"],2) == 6.67
print(economics(100,30,90))
~~~
~~~mermaid
flowchart LR
  I[Initial setup] --> T[Lifecycle TCO]
  C[Cloud GPU and license] --> T
  O[Staff power and maintenance] --> T
  B[Verified business benefits] --> R[ROI and NPV]
  T --> R
  R --> Q[Quarterly benefit and risk review]
~~~

## Official references

- [NVIDIA AI Enterprise licensing](https://docs.nvidia.com/ai-enterprise/planning-resource/licensing-guide/licensing/)
- [Enterprise support](https://docs.nvidia.com/ai-enterprise/planning-resource/support-guide/overview/)
- [NeMo Guardrails](https://docs.nvidia.com/nemo/guardrails/latest/home)
- [Korea Personal Information Protection Commission](https://www.pipc.go.kr/eng/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** idle GPU cost and sensitive data leakage

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | review tags, classification, access and audit |
| Development/integration and diagnosis | analyze useful work per GPU-hour, egress and access |
| Mitigation and recovery | downscale idle resources, contain suspicious access and preserve evidence |
| Exit and acceptance | verify unit cost, policy and recovery drill |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
