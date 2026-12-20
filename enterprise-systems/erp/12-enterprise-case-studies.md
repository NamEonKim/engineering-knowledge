# Case Studies and South Korean ERP Localization

[한국어 버전](12-enterprise-case-studies.ko.md)

[Handbook index](README.md) · [Processes](03-business-process-management.md) · [ROI](09-erp-cost-optimization-and-roi.md)

All organizations, figures and target KPIs below are hypothetical design exercises, not claims about real clients or vendor performance.

## 1. Case A — 15-person service company

**Situation:** quotes, invoices and timesheets on spreadsheets; payroll handled externally. **Target:** evaluate Odoo with standard CRM, Sales, Project and eligible accounting features, retain Korean accounting/payroll service if required. No custom modules until genuine process gaps are proven.

| Baseline | Target | Method |
|---|---|---|
| Quote turnaround 2 days | 4 hours | Templates and standard price lists |
| Manual entry 40 h/month | 15 h/month | Common customer/project data |
| Late invoice rate 15% | 5% | Milestone tracking and exception review |

Pilot with three employees; migrate active contacts/open invoices only, then train and measure over three months. Preserve independent approval for outbound payments.

## 2. Case B — 150-person distributor

**Situation:** two warehouses, stock discrepancies, disconnected purchase approval and finance. **Shortlist:** Odoo Enterprise/Odoo.sh and SAP Business One; evaluate SAP Cloud ERP if organization complexity justifies it. Validate Korean e-invoicing and bank integration. Use chapter 09's illustrative financial model.

| KPI | Baseline | Target |
|---|---:|---:|
| Inventory count accuracy | 92% | 98% |
| Purchase approval median | 48 h | 8 h |
| Month-end close | 10 days | 5 days |
| OTIF | 85% | 95% |

Phase 1: master data, finance, inventory and purchasing; Phase 2: barcode, sales integration and analytics; Phase 3: HR/payroll integration and exception automation. Targets require clean data, process change and adoption, not merely ERP installation.

## 3. Case C — 3,000-person Korean manufacturer

**Situation:** multi-plant production, batch traceability, complex costing, overseas subsidiaries. Evaluate SAP Cloud ERP/private against process, localization and support requirements; validate whether public standardized scope is sufficient. Keep MES for real-time machine operations and use ERP for production orders, materials and costing. Consider two-tier ERP for small subsidiaries only if consolidation and controls work.

```mermaid
flowchart TB
  HQ[Group ERP template: finance and procurement]
  HQ --> P1[Plant A production and inventory]
  HQ --> P2[Plant B production and inventory]
  P1 --> M1[MES A]
  P2 --> M2[MES B]
  HQ --> S[Subsidiary ERP]
  S --> C[Group consolidation]
  HQ --> C
  HQ --> W[Local payroll and tax services]
```

Pilot one plant and a limited product family. Run lot genealogy, production variance, intercompany, period-end and emergency recovery tests. Roll out additional sites after business sign-off. Track material variance, schedule attainment, inventory accuracy, close time, realized savings and extension lifecycle cost.

## 4. Korean localization acceptance matrix

Do not confuse translated UI with statutory localization. The Odoo 19 country payroll list reviewed for this guide did not list South Korea; a South Korea fiscal localization is documented in Odoo master documentation, which is not evidence that every feature is released in 19.0. Confirm exact target modules and build. SAP has documented Korean HCM and tax-invoice functionality for certain products/releases; that does not prove coverage or license inclusion for every public cloud deployment.

| Requirement | Evidence to obtain |
|---|---|
| Korean chart of accounts, KRW and FX | Local accountant validates balances and reports |
| VAT and electronic tax invoice (전자세금계산서) | Verify issue, transmission via authorized service, acceptance, correction and reconciliation |
| Corporate/personal withholding | Validate classification, effective dates and reports with tax specialist |
| Four social insurance programs (4대보험) | Verify employee/employer calculations, exceptions, statutory interfaces |
| Payroll and year-end settlement (연말정산) | Parallel pay periods, retroactive cases and annual reconciliation |
| Bank transfer and account controls | Approved payment file/API, duplicate/rejected transfer test |
| Korean language and documents | User acceptance of UI, legal forms and encoding |
| Personal data and residency | PIPA review, access restrictions, retention, subprocessors, transfer review |

Check applicable current law and rules with Korean tax/payroll and privacy professionals; this is an engineering acceptance checklist, not legal/tax advice. Do not hardcode statutory rates because thresholds and requirements change.

## 5. Example: local payroll integration

HR system owns employee and attendance data; Korean payroll provider calculates statutory results; finance approves a batch; ERP posts summarized payroll expense and liabilities by company/cost center; treasury transmits an authorized payment; bank confirmation is reconciled to the payroll batch. Retain detailed payslips only in restricted payroll systems.

**Go-live blocker:** country package or provider cannot demonstrate required reporting, payment reversals or withholding reconciliation. Require documented mitigation and sign-off before replacing the legacy system.

## Official references

- [Odoo fiscal localizations](https://www.odoo.com/documentation/19.0/applications/finance/fiscal_localizations.html)
- [Odoo 19 payroll localizations](https://www.odoo.com/documentation/19.0/applications/hr/payroll/payroll_localizations.html)
- [Odoo South Korea master documentation (not a release guarantee)](https://www.odoo.com/documentation/master/applications/finance/fiscal_localizations/south_korea.html)
- [SAP S/4HANA HCM Local Version for South Korea](https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/f7eb7ec9090d4b67ad7245884ecce021/99f7d153c9684608e10000000a174cb4.html)
- [SAP S/4HANA Tax Invoices in South Korea (FI-CA scope)](https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/b2d44c1091094b5a810c2a879ee95522/84790837f13647d39063668d7b77f365.html)
- [National Tax Service](https://www.nts.go.kr/english/main.do)
- [Four Social Insurance Information Center](https://www.4insure.or.kr/)
- [Korea Personal Information Protection Commission](https://www.pipc.go.kr/eng/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** case-study KPI not reproduced

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | record scale, regulation, legacy and data-quality differences |
| Development/integration and diagnosis | compare local pilot using same denominator, period and control |
| Mitigation and recovery | revise scope/hypothesis; do not scale failed pilot |
| Exit and acceptance | measure against local baseline and obtain sign-off |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
