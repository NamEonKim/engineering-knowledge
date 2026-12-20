# ERP Business Processes and Hands-on Usage

[한국어 버전](03-business-process-management.ko.md)

[Handbook index](README.md) · [Fundamentals](01-erp-fundamentals.md) · [Korean localization](12-enterprise-case-studies.md)

The following exercises use fictional data. Odoo navigation refers to typical version 19 apps; SAP uses business roles and Fiori app searches rather than assuming identical app names in every edition. Configure fiscal periods, account assignments, company/plant/warehouse and permissions in a sandbox first.

## 1. Sales and customer relationship management (O2C)

| Step | Odoo workflow | SAP workflow |
|---|---|---|
| Lead | CRM: create opportunity and assign salesperson | SAP Sales Cloud if deployed, or external CRM |
| Quote | Sales: create quotation, customer, line items, price list | Create sales quotation if in scope |
| Order | Confirm accepted quotation | Create/manage sales order; check pricing and availability |
| Delivery | Inventory: open delivery from order, reserve/pick/validate | Create outbound delivery, pick, post goods issue |
| Bill | Create invoice according to invoice policy, post | Create billing document, transfer to accounting |
| Collect | Register payment, reconcile bank statement | Post incoming payment and clear receivable |

**Exercise:** Create customer ACME Demo, product DEMO-A, stock 100 and sell 30 units. Compare available, reserved, delivered and invoiced quantities. Create a partial delivery of 20, backorder 10, and process an approved return of 2. Verify credit memo, stock and ledger impact according to policy.

```mermaid
flowchart LR
  L[Lead] --> Q[Quote] --> O[Order]
  O --> C{Stock available?}
  C -->|Yes| D[Pick and deliver]
  C -->|No| B[Backorder or replenish] --> D
  D --> I[Invoice] --> R[Receive payment] --> G[Reconcile]
  D --> T[Return] --> N[Credit note]
```

## 2. Purchasing, electronic approval and payments (P2P)

Electronic approval is a business control, not merely a notification. For example, define purchase requests under KRW 1M as manager approval, KRW 1–10M as manager plus finance, and above KRW 10M as manager, finance and executive. Thresholds are illustrative; define inclusive boundaries, currencies, delegated authority, expiry and escalation.

| Step | Odoo | SAP |
|---|---|---|
| Initiate | Approvals where available, or purchase RFQ | Purchase requisition |
| Authorize | Configured purchase approval or approval rule | Manage Workflows scenario with conditions and recipients |
| Source | Compare RFQs, confirm PO | Supplier selection, purchase order |
| Receive | Inventory receipts; validate actual quantity | Goods receipt against PO |
| Match | Vendor bill, receipt/ordered quantity policy and exception review | Supplier invoice verification, tolerance and blocking |
| Pay | Register authorized payment, bank and reconcile | Proposal/payment run, external bank execution and clearing |

```mermaid
flowchart TD
  A[Submit request] --> B{Budget and policy check}
  B -->|Fail| X[Reject or return for correction]
  B -->|Pass| C[Manager approval]
  C --> D{Finance approval required?}
  D -->|Yes| E[Finance review]
  D -->|No| F[Authorized PO]
  E -->|Approve| F
  E -->|Reject| X
  F --> G[Receipt]
  G --> H[Invoice matching]
  H --> I{Mismatch?}
  I -->|Yes| J[Block and investigate]
  I -->|No| K[Independent payment approval]
  K --> L[Bank confirmation and reconciliation]
```

**Test:** PO for 100 units, receipt for 95, invoice for 100. The system must expose the discrepancy and block or route it according to configured tolerances. Test self-approval, duplicate invoices, changed amount after approval, delegate expiry and rejected requests. A generic approvals app is not proof that downstream payment is blocked; test the enforcement point.

## 3. Inventory, manufacturing and traceability

1. Configure products/materials, units of measure, warehouses/plants, bins where applicable, replenishment rules and valuation policy.
2. Receive and inspect goods; identify lots or serial numbers where relevant.
3. Transfer stock between physical storage locations, reserving stock for confirmed demand.
4. Pick, pack, issue goods and investigate negative inventory or failed scans.
5. Cycle-count, approve differences, and reconcile stock valuation with finance.

| Operation | Odoo | SAP |
|---|---|---|
| Internal movement | Inventory transfer | Transfer posting or stock transfer |
| Traceability | Lot/serial tracking | Batch/serial management |
| Replenishment | Reordering rules, routes | Material requirements planning |
| Production | BOM, manufacturing order, work orders | BOM, routing, production order |
| Inspection | Quality checks where licensed | QM inspection and usage decision |
| Count | Inventory adjustment | Physical inventory document and difference posting |

**Manufacturing lab:** BOM for finished product F requires 2 units A and 1 unit B. Plan demand of 10 F, verify component requirement of 20 A and 10 B before scrap/yield factors, execute issue/production receipt, then compare actual material and labor consumption against standards. Do not assume all valuation and cost-variance flows match between systems.

## 4. HR, attendance, leave and payroll (H2R)

Employee management and salary payment are separate controlled processes. Payroll availability depends on country and product.

| Stage | Odoo route | SAP route |
|---|---|---|
| Hire | Employees, Recruitment, contract | HCM or SuccessFactors Employee Central |
| Time | Attendances, Time Off, Planning | Time management solution |
| Calculate | Payroll where supported: work entries, salary rules, payslips | HCM Payroll or Employee Central Payroll where licensed |
| Review | Validate payslips; review exceptions | Simulate payroll, validate and release results |
| Post | Approved accounting entries | Post payroll results to FI/CO |
| Pay | Eligible payment export or bank integration | Authorized payment medium/bank integration |
| Close | Reconcile bank response, payslip access and reports | Reconcile payroll, statutory reports, off-cycle corrections |

```mermaid
flowchart LR
  H[Employee and contract] --> W[Approved time and leave]
  W --> S[Payroll calculation]
  S --> V[Exception review]
  V --> P[Approved payroll]
  P --> G[GL posting]
  P --> B[Bank payment file or API]
  B --> R[Bank reconciliation]
  G --> R
  P --> T[Statutory reports]
```

**Korean deployment:** prove withholding, social insurance, year-end settlement and bank export for the actual country package. If unsupported, use an appropriate Korean payroll provider and integrate summarized journal entries plus restricted reconciliation records.

**Payroll test matrix:** new hire mid-month, unpaid leave, overtime, bonus, retroactive adjustment, termination, rejected bank transfer and off-cycle payment. Use fictitious employee records and never real resident identifiers in development.

## 5. Finance and month-end closing (R2R)

- Review unposted journals and close exceptions.
- Match bank transactions to open AP/AR; investigate unmatched balances.
- Reconcile inventory and payroll subledgers against the GL.
- Post approved accruals, depreciation and currency valuation where applicable.
- Review trial balance, balance sheet and P&L; confirm tax-report reconciliation.
- Lock the period after controller approval and document reopening authority.

**Success criteria:** opening balances + movements = closing balances; debit equals credit; no unexplained difference between approved subledger totals and GL; each reversal links to its original transaction.

## 6. Cross-process UAT script

| ID | Scenario | Acceptance evidence |
|---|---|---|
| U01 | Partial shipment and return | Stock, invoice, credit memo reconciled |
| U02 | Invoice above PO tolerance | Block plus exception audit |
| U03 | Unauthorized stock adjustment | Access denied, audit event |
| U04 | Employee compensation change | Effective date and dual authorization |
| U05 | Payroll payment rejected | No duplicate cash posting or payment |
| U06 | Close and attempted backdated posting | Period lock enforced |
| U07 | Cross-company record access | Other entity data inaccessible |

## Official references

- [Odoo applications documentation](https://www.odoo.com/documentation/19.0/applications.html)
- [Odoo Sales](https://www.odoo.com/documentation/19.0/applications/sales/sales.html)
- [Odoo Payroll](https://www.odoo.com/documentation/19.0/applications/hr/payroll.html)
- [SAP Flexible Workflow](https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/af9ef57f504840d2b81be8667206d485/10e7e36908184328aab7d5007d9ecb13.html)
- [SAP Help Portal](https://help.sap.com/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** approval bypass or stuck state

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define segregation, BPM states and exception owners |
| Development/integration and diagnosis | inspect instance state, approvals and waiting times |
| Mitigation and recovery | approve reassignment or corrective transition |
| Exit and acceptance | test success, rejection, cancellation and replay |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
