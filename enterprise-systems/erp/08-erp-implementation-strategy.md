# ERP Adoption by Company Size and Implementation Roadmap

[한국어 버전](08-erp-implementation-strategy.ko.md)

[Handbook index](README.md) · [Selection](02-odoo-vs-sap.md) · [ROI](09-erp-cost-optimization-and-roi.md)

## 1. Size is a proxy, not a rule

The following bands are planning heuristics, not statutory Korean SME definitions or vendor limits. A 40-person regulated manufacturer may require more controls than a 400-person services company.

| Staff | Suggested shortlist | First wave | Indicative planning window* |
|---|---|---|---|
| 1–10 | Odoo Online/Community, local accounting service | Quotes, invoices, cash and product master | 2–8 weeks |
| 10–50 | Odoo Online/Enterprise or Business One | O2C, P2P, inventory, approval | 1–4 months |
| 50–300 | Odoo Enterprise/Odoo.sh, Business One, SAP Cloud ERP | Finance and operations, HR integration | 3–9 months |
| 300–1,000 | SAP Cloud ERP, Odoo where fit proven, private ERP if needed | Multi-location, procurement, finance, controls | 6–15 months |
| 1,000–10,000 | SAP Cloud ERP/private, governed two-tier | Enterprise template, phased sites | 9–24 months |
| 10,000+ | Global SAP template, two-tier where justified | Cross-country finance, production and supply chain | Multi-year waves |

*Illustrative scheduling assumptions for scoped projects, not vendor data. Legal entities, data complexity, integrations and organizational readiness dominate effort.*

- Small firms benefit from replacing duplicate data entry and using standard workflows; avoid an expensive customization team.
- Growing firms gain purchasing visibility, warehouse accuracy, finance close discipline and standardized approval.
- Manufacturing groups gain traceability, coordinated planning and standard cost visibility; invest in master-data governance.
- Multinationals gain consistent controls and consolidated reporting but must manage intercompany transfers, currencies and country rules.

## 2. Implementation stages

SAP Activate defines Discover, Prepare, Explore, Realize, Deploy and Run. The following comparable delivery gates are applicable to a generalized ERP project; Odoo does not require SAP Activate.

| Stage | Deliverables | Gate |
|---|---|---|
| Discover | Business case, baseline KPIs, scope, shortlist | Sponsor funds proof of fit |
| Prepare | RACI, plan, sandbox, data inventory, security strategy | Team and environments ready |
| Explore | Fit-to-standard demos, gaps, process maps, backlog | Business owners approve target process |
| Realize | Configuration, extensions, integrations, migration rehearsal, SIT | Critical technical defects resolved |
| Deploy | UAT, training, cutover, reconciliation, rollback plan | Formal go/no-go |
| Run | Hypercare, SLAs, release reviews, benefits tracking | Operational acceptance |

```mermaid
flowchart LR
  D[Discover] --> P[Prepare] --> E[Explore] --> R[Realize] --> G[Deploy] --> O[Run]
  R -->|Feedback| E
  O -->|Improvement| D
```

## 3. Fit-gap decision policy

Use standard configuration first. If inadequate, test process change; if still inadequate, choose supported extension/API, then tightly justified customization. Quantify each gap by regulatory need, business value, frequency, security, implementation, annual maintenance and upgrade impact.

| Example | Decision | Evidence |
|---|---|---|
| Purchase thresholds | Configure standard workflow | Unauthorized approval denied |
| Korean payroll unsupported | Integrate local payroll | Parallel payroll and GL reconciliation |
| Unique warehouse picking | Pilot supported barcode/EWM or external WMS | Throughput and traceability test |
| Legacy custom field | Retire unless owner proves need | No critical downstream dependency |

## 4. Migration and cutover

Inventory objects and owners; profile and clean duplicate customers/products; map accounts, codes and units; migrate master data before open orders, stock and financial balances. Preserve the original legacy archive with controlled access. Do not load every historical transaction automatically.

Rehearse two mock migrations. Compare record counts, inventory totals by item/location, outstanding AP/AR, trial balance and bank balances. Freeze transaction entry only with business-approved timing; capture delta changes and confirm external systems' cutoff. If go-live fails, apply the documented rollback policy, including treatment of transactions already executed externally.

## 5. RACI and change management

| Workstream | Accountable | Responsible |
|---|---|---|
| Business process | CFO/COO/domain head | Process owner and key users |
| Architecture | CTO/architect | Engineering and integration lead |
| Data quality | Business data owner | Data migration lead |
| Security | Security officer | IAM/control team |
| Cutover | Sponsor | Program manager |
| Local compliance | Finance/HR leadership | Tax/payroll specialists |

Train users on role-based scenarios, not menu memorization. Track adoption, exception backlog, task completion and reconciliation. Run a support desk with ownership for incidents, enhancements and release changes. Stop new customization during hypercare except urgent fixes.

## Official references

- [SAP Activate methodology](https://learning.sap.com/courses/discovering-sap-activate-implementation-tools-and-methodology/describing-the-methodology-structure_d959f6fc-ebfc-4143-94b3-6b83a6339b8b)
- [Odoo documentation](https://www.odoo.com/documentation/19.0/)
- [SAP Cloud ERP](https://www.sap.com/products/erp/s4hana.html)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** balance or stock mismatch after cutover

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define dry-run, freeze, go/no-go and rollback |
| Development/integration and diagnosis | reconcile counts, totals and exceptions |
| Mitigation and recovery | halt go-live or approved rollback; govern write resumption |
| Exit and acceptance | obtain business/finance reconciliation and key transaction sign-off |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
