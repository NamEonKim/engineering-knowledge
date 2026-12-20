# ERP Architecture, SAP HANA and Cloud Operations

[한국어 버전](07-erp-system-architecture.ko.md)

[Handbook index](README.md) · [ABAP](06-sap-abap-development.md) · [Security](10-erp-security-and-governance.md)

## 1. Reference deployment

```mermaid
flowchart TB
  U[Employees and service clients] --> ID[SSO and ingress]
  ID --> ERP[ERP application tier]
  ERP --> DB[(Transactional database)]
  ERP --> FS[Documents and attachments]
  ERP --> Q[Integration gateway or event broker]
  Q --> EXT[Bank, CRM, MES, WMS, payroll]
  ERP --> ANA[Governed analytics]
  DB --> B[Encrypted backup and recovery]
  FS --> B
  ERP --> OBS[Metrics, logs, traces]
  Q --> OBS
```

| Layer | Odoo self-managed | SAP S/4HANA private/on-premise |
|---|---|---|
| Ingress | TLS reverse proxy/load balancer | SAP Web Dispatcher or supported ingress |
| App | Odoo Python workers, scheduled jobs | ABAP application servers and central services |
| Database | PostgreSQL | SAP HANA |
| File data | Odoo filestore with DB consistency | Product-specific content repository |
| Observability | Worker, DB, job metrics | SAP monitoring and HANA administration |
| HA | Redundant application tier, consistent filestore, PostgreSQL HA | Supported SAP application HA and HANA system replication |

Cloud-managed offerings change responsibility boundaries: do not assume direct database, operating system or administrator access. Contract uptime, data residency, backup, restoration and exit requirements explicitly.

## 2. SAP HANA explained

SAP HANA is an in-memory multi-model relational data platform. SAP S/4HANA is the ERP application built to run on HANA. SAP HANA Cloud is a managed database offering with its own scope; it is not interchangeable with an S/4HANA system or an arbitrary replacement database. SAP ECC could run on multiple supported databases; S/4HANA requires HANA.

| Topic | HANA | PostgreSQL (Odoo) |
|---|---|---|
| Storage | Column-oriented default, row store also available | Row-oriented heap design by default |
| Execution | In-memory, vectorized/parallel processing as applicable | Buffer-cache and disk-backed relational engine |
| Durability | Persistent data and redo logs, savepoints | Write-ahead logging and durable data files |
| Analytics | Efficient column scans, aggregation and compression | Indexes, SQL aggregation, replicas/external analytics |
| Extension | SQLScript, calculation views, CDS via ABAP layer | SQL, PL/pgSQL, ORM integration |
| Operational focus | Memory sizing, delta merge, expensive statements, replication | Vacuum, bloat, query/index tuning, WAL replication |

HANA is not RAM-only: durable storage, redo logs and backups are essential. Column stores improve many aggregation workloads, but do not guarantee that every query will outperform PostgreSQL. Benchmark the actual workload.

```mermaid
flowchart LR
  A[ABAP application and CDS] --> Q[SQL optimizer and execution engines]
  Q --> C[Column store: main and delta]
  Q --> R[Row store]
  C --> P[Persistence: data volumes]
  R --> P
  Q --> L[Redo log volumes]
  P --> B[Backup catalog and backups]
  L --> B
  L --> S[Secondary HANA system]
```

## 3. SQLScript and performance lab

Run only in a permitted standalone HANA development schema, not an SAP ERP standard schema. Example of set-oriented aggregation on a synthetic sales table; use proper schema privileges.

```sql
CREATE COLUMN TABLE DEMO_SALES (
  ORDER_ID INTEGER PRIMARY KEY,
  COMPANY_CODE NVARCHAR(4) NOT NULL,
  AMOUNT DECIMAL(15,2) NOT NULL,
  CURRENCY NVARCHAR(3) NOT NULL
);
INSERT INTO DEMO_SALES VALUES (1, '1000', 120000, 'KRW');
INSERT INTO DEMO_SALES VALUES (2, '1000', 30000, 'KRW');

SELECT COMPANY_CODE, CURRENCY, SUM(AMOUNT) AS TOTAL
FROM DEMO_SALES
GROUP BY COMPANY_CODE, CURRENCY;
```

Expected total: 150000 KRW for company 1000. Never aggregate unlike currencies without defined conversion.

```sql
CREATE PROCEDURE DEMO_TOTALS (
  IN P_COMPANY NVARCHAR(4),
  OUT TOTALS TABLE (CURRENCY NVARCHAR(3), TOTAL DECIMAL(38,2))
)
LANGUAGE SQLSCRIPT SQL SECURITY INVOKER READS SQL DATA AS
BEGIN
  TOTALS = SELECT CURRENCY, CAST(SUM(AMOUNT) AS DECIMAL(38,2)) AS TOTAL
           FROM DEMO_SALES
           WHERE COMPANY_CODE = :P_COMPANY
           GROUP BY CURRENCY;
END;
```

Use HANA database explorer/administration tools and plan analysis where authorized. Evaluate projection, predicate pushdown, cardinality, memory consumption and expensive statements. Avoid procedural loops for large sets, unnecessary calculated columns and overly broad joins. In ABAP Cloud use released APIs/CDS and supported language features; native SQL is not a shortcut around ERP authorizations.

## 4. Availability, backup and disaster recovery

Define RPO (maximum tolerable lost data) and RTO (maximum tolerable disruption) with the business. Example targets for a moderate distribution business are RPO 15 minutes and RTO 4 hours; validate them rather than promising them.

For HANA, evaluate system replication mode, network latency, takeover/failback, fencing, supported cluster design and backup retention. Replication cannot replace backups (logical corruption can replicate). For Odoo, restore PostgreSQL and the matching filestore together, then verify attachment access and journal balances. Include environment configuration, encryption keys and interface replay state.

Test restore in isolation, reconcile last committed orders, inventory, GL and pending bank files, and document incident communication. Apply SAP-specific certified infrastructure sizing guidance for physical or virtual deployments; generic container orchestration is not a substitute for supported HANA deployment.

## 5. Architecture decision records

Record choices with context, alternatives, trade-offs and consequences. Example: keep payroll in a Korean specialist provider, publish approved payroll journals via authenticated API, segregate raw employee records from analytics, and assign HR the reconciliation role. Reject direct database coupling to protect transaction consistency and upgrade compatibility.

## Official references

- [What is SAP HANA?](https://www.sap.com/products/data-cloud/hana/what-is-sap-hana.html)
- [SAP HANA Master Guide](https://help.sap.com/docs/SAP_HANA_PLATFORM/eb3777d5495d46c5b2fa773206bbfb46)
- [HANA table types](https://help.sap.com/docs/hana-cloud-database/sap-hana-cloud-sap-hana-database-performance-guide-for-developers/choosing-appropriate-table-type)
- [HANA SQLScript plan analysis](https://help.sap.com/docs/hana-cloud-database/sap-hana-cloud-sap-hana-database-performance-guide-for-developers/explain-plan-for-call)
- [Odoo administration](https://www.odoo.com/documentation/19.0/administration.html)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** ERP core and external service inconsistent

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define source of truth, contracts, business keys and failure boundaries |
| Development/integration and diagnosis | inspect correlation IDs, outbox backlog and ledger |
| Mitigation and recovery | pause integration, replay idempotently and approve compensation |
| Exit and acceptance | verify totals, states and zero duplicates |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
