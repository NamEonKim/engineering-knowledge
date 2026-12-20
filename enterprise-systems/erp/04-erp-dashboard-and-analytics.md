# ERP Dashboards, Fiori and Business Analytics

[한국어 버전](04-erp-dashboard-and-analytics.ko.md)

[Handbook index](README.md) · [Process guide](03-business-process-management.md) · [ROI](09-erp-cost-optimization-and-roi.md)

## 1. Comparing user experiences

Odoo emphasizes application navigation and operational views: forms, lists, Kanban, graph and pivot views. Its Dashboards functionality can combine live spreadsheet-backed information, filters and charts. My Dashboard uses views rather than spreadsheets. Availability and access depend on the edition and configured permissions.

SAP Fiori organizes work around roles and tasks, including transactional and analytical applications. Launchpad content and spaces/pages depend on configured roles and release. Embedded S/4HANA analytics can use CDS-based analytical content; SAP Analytics Cloud (SAC) adds broader BI/planning capabilities when contracted and integrated. Fiori is not synonymous with SAC.

| Need | Odoo design | SAP design |
|---|---|---|
| Salesperson | Kanban opportunities, personal quotation list | Assigned sales role, relevant order/CRM apps |
| Approver | Pending requests/activities | My Inbox and workflow status apps when in scope |
| Warehouse worker | Mobile barcode tasks where available | Warehouse tasks, stock and exception apps |
| Controller | Trial balance, journal and analytic views | Financial statement and embedded analytics apps |
| Executive | Spreadsheet/dashboard global filters | Analytical Fiori apps plus SAC planning/reporting |

## 2. Proposed executive dashboard

The layout below is an original conceptual wireframe, not a screenshot or reproduction of either vendor UI.

```mermaid
flowchart TB
  D[Executive overview: company, period and currency]
  D --> A[Cash and working capital]
  D --> B[Revenue and margin]
  D --> C[Inventory and service]
  D --> E[Workforce and compliance]
  A --> A1[Overdue AR and cash forecast]
  B --> B1[Revenue vs target and margin by product]
  C --> C1[Stockout, turnover, on-time delivery]
  E --> E1[Payroll exceptions and approvals overdue]
```

## 3. KPI dictionary

| KPI | Formula | Grain / refresh | Owner |
|---|---|---|---|
| Revenue | Posted sales revenue less credits; defined tax treatment | Company/currency/period; daily | Finance |
| Gross margin % | (Revenue − COGS) / revenue × 100 | Product/period; daily | Controller |
| DSO | Average AR / credit sales × days in period | Entity/period; monthly | AR |
| Inventory turnover | Annualized COGS / average inventory value | Product group/period; monthly | Supply chain |
| Inventory accuracy | Count lines within tolerance / counted lines | Warehouse/count; daily | Warehouse |
| OTIF | Orders delivered on time and in full / eligible orders | Order; daily | Logistics |
| Approval cycle | Median decision time − submission time | Request type; daily | Procurement |
| Payroll exception rate | Exception payslips / reviewed payslips | Pay period; restricted | HR/payroll |
| Close cycle | Days from period end to approved close | Company/month | CFO |

Define cancellations, backorders, intercompany activity, FX rates, time zones, denominator-zero behavior and missing data. Do not compare open orders against posted revenue as though they share the same measure.

## 4. Build an Odoo dashboard

1. In Sales, open reporting; select company and period and group by salesperson.
2. Review the pivot for order quantities and untaxed totals (verify semantics, status filters and currency).
3. For eligible editions, insert the pivot into a spreadsheet, add a chart and a global date filter.
4. Convert the spreadsheet into a dashboard using the documented workflow.
5. Add drill-down to underlying records, test user-group access, and compare totals to the source report.
6. Repeat for Purchase/Inventory; create a separately protected payroll view.

## 5. Build a SAP reporting view

1. Identify relevant business roles and available standard Fiori analytical apps in the specific system.
2. Validate the report's CDS-based measure, dimensions and currency conversion with finance.
3. Use released analytical views/query capabilities for custom analytics where supported.
4. If SAC is in scope, select a supported live or imported data connection; define model, dimensions, measures and authorizations.
5. Publish to a test audience; compare totals to source ledgers, check row-level rights and refresh latency.

## 6. Analytical architecture and validation

```mermaid
flowchart LR
  E[Transactional ERP] --> A[Supported analytics or API extract]
  A --> M[Governed semantic model]
  M --> O[Operational dashboard]
  M --> BI[Executive BI and planning]
  F[Financial reconciliation] --> M
  S[Role and entity access] --> O
  S --> BI
```

Use posted facts for financial reporting and operational facts for pipeline/fulfillment. Do not run unbounded analytical queries against production OLTP. Define refresh SLO and show last successful refresh. Separate HR/payroll facts, restrict exports and verify snapshots cannot disclose personal data.

## Official references

- [Odoo Dashboards](https://www.odoo.com/documentation/19.0/applications/productivity/dashboards.html)
- [Build and customize dashboards](https://www.odoo.com/documentation/19.0/applications/productivity/dashboards/build_and_customize_dashboards.html)
- [Inventory dashboards](https://www.odoo.com/documentation/19.0/applications/inventory_and_mrp/inventory/warehouses_storage/reporting/dashboards.html)
- [SAP Fiori](https://www.sap.com/products/technology-platform/fiori.html)
- [SAP Analytics Cloud](https://www.sap.com/products/data-cloud/cloud-analytics/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** dashboard disagrees with ledger

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | agree KPI, period, timezone, FX and ACL |
| Development/integration and diagnosis | reconcile source totals with ETL watermark, duplicates and missing records |
| Mitigation and recovery | isolate and rerun batch, unpublish incorrect metrics |
| Exit and acceptance | verify totals, access and freshness |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
