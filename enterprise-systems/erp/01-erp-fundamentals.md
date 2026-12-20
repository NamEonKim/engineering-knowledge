# ERP Fundamentals and Enterprise Operating Model

[한국어 버전](01-erp-fundamentals.ko.md)

[Handbook index](README.md) · [Product comparison](02-odoo-vs-sap.md) · [Business processes](03-business-process-management.md)

## 1. Why ERP exists

Enterprise resource planning links business transactions to an authoritative set of operational and financial records. Instead of sales, warehouse, payroll and accounting teams maintaining incompatible spreadsheets, shared business objects carry a transaction through its lifecycle.

ERP is not a replacement for every application. CRM, MES, WMS, HCM, e-commerce and banking systems may remain separate when their specialized capabilities justify integration. Define who owns each business object.

| System | Primary responsibility | Typical objects |
|---|---|---|
| ERP | Orders, inventory, procurement, ledger | Sales order, purchase order, journal |
| CRM | Customer acquisition and relationship | Lead, opportunity, activity |
| MES | Manufacturing execution | Work order, machine event, production actual |
| WMS | Physical warehouse operations | Bin, pick task, handling unit |
| HCM | Workforce administration | Employee, position, compensation |
| BI | Analysis and planning | KPI, forecast, semantic model |

## 2. Enterprise structure and master data

| Concept | Odoo example | SAP S/4HANA example |
|---|---|---|
| Legal accounting entity | Company | Company code |
| Physical operating node | Warehouse and locations | Plant and storage location |
| Commercial ownership | Sales team, company | Sales organization, distribution channel, division |
| Procurement ownership | Purchasing users/company | Purchasing organization/group |
| Cost responsibility | Analytic account/plan | Cost center, profit center |
| Business party | Contact/partner | Business partner with customer/supplier roles |
| Item identity | Product template and variant | Material/product master |

The mapping is conceptual, not a one-to-one data migration specification. A company in Odoo does not reproduce all SAP enterprise-structure dimensions.

**Master data versus transactional data:** Product SKU, tax classification and supplier identity are relatively stable; quotes, orders, invoices and goods movements record events. Maintain ownership, effective dates, validation, duplicate prevention and authorization for master-data changes.

```mermaid
flowchart LR
  M[Master data] --> S[Sales order]
  M --> P[Purchase order]
  S --> D[Delivery]
  P --> R[Goods receipt]
  D --> I[Customer invoice]
  R --> B[Supplier invoice]
  I --> L[General ledger]
  B --> L
  L --> K[Financial reporting]
  D --> K
  R --> K
```

## 3. Business and accounting example

A fictional distributor buys 100 units at KRW 10,000 each and sells 30 units at KRW 15,000. Ignore tax, shipping and discounts for this teaching example. Assume perpetual inventory with receipt posting and cost recognition at delivery.

| Event | Debit | Credit | KRW |
|---|---|---|---:|
| Receive purchased goods | Inventory | Goods received not invoiced | 1,000,000 |
| Receive matching supplier invoice | Goods received not invoiced | Accounts payable | 1,000,000 |
| Pay supplier | Accounts payable | Bank | 1,000,000 |
| Deliver 30 items | Cost of goods sold | Inventory | 300,000 |
| Invoice customer | Accounts receivable | Revenue | 450,000 |
| Receive customer payment | Bank | Accounts receivable | 450,000 |

Ending inventory is 70 units valued at KRW 700,000; gross profit is KRW 150,000, before operating costs. Exact posting events differ by valuation configuration, accounting policy and ERP edition. In particular, do not assume these entries are the default for every Odoo version. Reconcile subledgers to the GL.

## 4. Core end-to-end processes

- **O2C (order-to-cash):** quotation, order, fulfillment, billing, receipt and reconciliation.
- **P2P (procure-to-pay):** demand, request, supplier selection, PO, receipt, invoice matching and payment.
- **R2R (record-to-report):** journal processing, accruals, valuation, close and reporting.
- **H2R (hire-to-retire):** recruitment, HR master data, attendance, compensation, payroll and offboarding.
- **P2M (plan-to-manufacture):** demand planning, material planning, production, quality and costing.

A successful ERP program measures the process outcome, rather than merely installing modules. Identify the owner, volume, cycle time, exception rate, financial consequence and control requirement for each.

## 5. Glossary

| Term | Meaning |
|---|---|
| GL / AR / AP | General ledger, receivables, payables |
| BOM / MRP | Bill of materials, material requirements planning |
| ATP | Available to promise, as defined by the planning engine |
| SoD | Segregation of duties |
| Three-way match | Comparison of purchase order, receipt and invoice |
| Fit-to-standard | Validate business requirements against standard scenarios first |
| TCO / ROI | Total ownership cost / return on investment |
| UAT / RPO / RTO | User acceptance testing / recovery point and time objectives |

## Official references

- [Odoo accounting and invoicing](https://www.odoo.com/documentation/19.0/applications/finance/accounting.html)
- [Odoo sales](https://www.odoo.com/documentation/19.0/applications/sales/sales.html)
- [SAP Cloud ERP](https://www.sap.com/products/erp/s4hana.html)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** master data mismatch or duplicates

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | agree on terms, org/item/customer keys and owners |
| Development/integration and diagnosis | reconcile transaction keys, counts and totals |
| Mitigation and recovery | use governed master updates and approved correcting entries |
| Exit and acceptance | verify purchase, inventory and ledger consistency |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
