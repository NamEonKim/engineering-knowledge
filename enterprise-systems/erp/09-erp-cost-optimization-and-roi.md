# ERP Economics: TCO, ROI and Benefits Realization

[한국어 버전](09-erp-cost-optimization-and-roi.ko.md)

[Handbook index](README.md) · [Implementation](08-erp-implementation-strategy.md) · [Case studies](12-enterprise-case-studies.md)

## 1. Define comparable cost boundaries

Include platform licenses/subscriptions, implementation partner, configuration and extension, interfaces, migration, training, internal staff, hosting, monitoring, support, compliance, upgrades and eventual exit. Ask vendors for assumptions about users, modules, consumption, environments and contract renewals. Vendor prices are deliberately not estimated here.

Benefit categories: reduced duplicate data entry, avoidable order mistakes, lower inventory carrying cost, fewer rush shipments, avoided external service fees, reduced reconciliation effort and working-capital release. Productivity hours are capacity savings unless headcount or overtime is actually reduced; recognize cash and non-cash separately. Working-capital release is not recurring profit.

## 2. Illustrative financial model (KRW million)

Assumptions for a 150-person distributor: initial build 100; annual run cost 20; steady annual incremental realizable benefit 60. No taxes, discounting, residual value, ramp-up or inflation in the simple model.

| Year | Incremental benefit | Run cost | Initial cost | Net cash proxy | Cumulative |
|---|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 100 | -100 | -100 |
| 1 | 60 | 20 | 0 | 40 | -60 |
| 2 | 60 | 20 | 0 | 40 | -20 |
| 3 | 60 | 20 | 0 | 40 | 20 |
| 4 | 60 | 20 | 0 | 40 | 60 |
| 5 | 60 | 20 | 0 | 40 | 100 |

- TCO(3 years) = 100 + 3 × 20 = 160; ROI = (180 − 160)/160 = 12.5%.
- TCO(5 years) = 200; ROI = (300 − 200)/200 = 50%.
- Payback = 100 / (60 − 20) = 2.5 years, assuming benefits accrue evenly.
- NPV at an assumed 8% annual hurdle rate = −100 + sum of 40/(1.08)^t, t = 1…5 = approximately 59.71 million KRW.

| Scenario | Annual benefit | Net annual | 5-year TCO | 5-year ROI | Simple payback |
|---|---:|---:|---:|---:|---:|
| Downside | 35 | 15 | 200 | -12.5% | 6.67 years |
| Base | 60 | 40 | 200 | 50% | 2.50 years |
| Upside | 85 | 65 | 200 | 112.5% | 1.54 years |

## 3. Reproducible Python model

```python
def evaluate(initial, yearly_cost, yearly_benefit, years=5, rate=0.08):
    if initial < 0 or yearly_cost < 0 or yearly_benefit < 0:
        raise ValueError("Cost and benefit assumptions must be nonnegative")
    if years < 1 or rate <= -1:
        raise ValueError("Invalid horizon or discount rate")
    tco = initial + years * yearly_cost
    net = yearly_benefit - yearly_cost
    return {
        "tco": tco,
        "roi_pct": 100 * (years * yearly_benefit - tco) / tco if tco else None,
        "payback_years": initial / net if net > 0 else None,
        "npv": -initial + sum(net / (1 + rate)**y for y in range(1, years + 1)),
    }

assert round(evaluate(100, 20, 60)["roi_pct"], 2) == 50.0
assert round(evaluate(100, 20, 60, 3)["roi_pct"], 2) == 12.5
assert round(evaluate(100, 20, 60)["npv"], 2) == 59.71
```

For a procurement decision model cash flows by year: ramp-up, one-off inventory changes, migration overlap, renewals, exchange-rate sensitivity and tax treatment. Compare all alternatives to the same do-nothing baseline and discount consistently.

## 4. Build benefits from operational drivers

| Driver (illustrative) | Annual estimate | Verification |
|---|---|---|
| Avoided order re-entry | 100 h/month × KRW 30k × 12 = 36M capacity | Time study; confirm actual reassignment/overtime savings |
| Error and rework reduction | 100 incidents × KRW 100k = 10M | Before/after incident ledger |
| Lower average inventory | KRW 100M × 15% carrying cost = 15M | Stock/interest/obsolescence data; avoid double count |
| Software retirement | 12M annual fees avoided | Signed cancellation and invoices |

Total modeled annual potential is 73M, not the 60M base case; the base case assumes only 60M is realized. Document benefit owner and measurement window.

## 5. Optimize without weakening controls

- Use fit-to-standard, decommission redundant applications and limit nonessential customizations.
- Right-size hosting and licenses based on measured usage and actual contract terms.
- Automate regression testing and deployment; maintain a small sustainable extension backlog.
- Never remove necessary security approvals or audit evidence simply to reduce labor cost.
- Use quarterly reviews of adoption, SLA, license utilization and realized value.

## Official references

- [Odoo pricing and plan information](https://www.odoo.com/pricing)
- [SAP Cloud ERP product information](https://www.sap.com/products/erp/s4hana.html)
- [SAP Activate business case and methodology](https://learning.sap.com/courses/discovering-sap-activate-agile-project-delivery/discovering-sap-activate_b99eb8ed-8a51-4975-9a29-6d3596d33bd3)

The financial inputs and calculations above are original hypothetical examples, not reported vendor savings or financial advice.


## Installation, development, adoption and operational failure modes

**Representative failure mode:** customization cost or license overrun

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | baseline contracts, users, custom inventory and cost |
| Development/integration and diagnosis | analyze usage, upgrade test time and support cost |
| Mitigation and recovery | plan removal of unused modules/accounts and standardization |
| Exit and acceptance | verify contract compliance, business performance and measured savings |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
