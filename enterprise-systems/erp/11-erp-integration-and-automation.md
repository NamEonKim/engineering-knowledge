# ERP Integration, API Engineering and AI Automation

[한국어 버전](11-erp-integration-and-automation.ko.md)

[Handbook index](README.md) · [Odoo development](05-odoo-development.md) · [SAP development](06-sap-abap-development.md)

## 1. Integration strategy

Define system of record, identifiers, data contracts, error ownership and business reconciliation before building interfaces. Prefer supported APIs over database access.

| Pattern | Use case | Guardrail |
|---|---|---|
| Synchronous API | Validate customer or order status | Timeout, bounded retries for safe operations |
| Asynchronous event | Notify shipment or receipt | Idempotency, schema versioning, replay |
| Scheduled batch | Bank statement, payroll journal | Totals, checksum, reconciliation |
| Human workflow | Exceptions, approvals | Named approver and audit trail |

```mermaid
flowchart LR
  W[Web or mobile client] --> G[Spring Boot integration gateway]
  G --> E[ERP released API]
  G --> Q[Kafka or durable queue]
  Q --> C[Consumer and mapping]
  C --> P[Payroll, CRM, MES or bank]
  Q --> DLQ[Dead-letter queue]
  C --> R[Reconciliation and audit]
  E --> R
```

Use a transactional outbox if you control the originating application; if ERP exposes only polling or vendor events, use a supported checkpoint/event mechanism instead. Persist correlation ID and idempotency state in the integrating service. Never assume broker delivery is exactly-once at an external ERP or bank boundary.

## 2. Odoo 19 JSON-2 API

Odoo 19 introduces JSON-2. Hosted external API access requires the eligible Custom plan, not Standard/One App Free. Actual models/methods/fields depend on the deployment and are documented in its `/doc` page. Use a dedicated least-privilege account. Legacy XML-RPC and JSON-RPC endpoints have a vendor-published removal schedule; check the current release notes before migration.

```python
import os
import requests

base = os.environ["ODOO_URL"].rstrip("/")
headers = {
    "Authorization": "bearer " + os.environ["ODOO_API_KEY"],
    "Content-Type": "application/json",
    "X-Odoo-Database": os.environ["ODOO_DB"],
}
response = requests.post(
    f"{base}/json/2/res.partner/search_read",
    headers=headers,
    json={"domain": [["is_company", "=", True]],
          "fields": ["id", "name"], "limit": 20},
    timeout=(5, 20),
)
response.raise_for_status()
partners = response.json()
```

Do not add automatic retries to mutating calls without idempotency. Multiple API calls are separate transactions; implement an authorized atomic model method when a business operation must be indivisible.

## 3. SAP integration

Discover available APIs in SAP Business Accelerator Hub and validate exact edition, release, communication scenario, authentication and API permissions. Configure the communication system/arrangement or applicable private/on-premise integration method. SAP Integration Suite may handle routing, transformation and connectivity. Classic IDoc/BAPI/RFC integrations remain relevant in some landscapes but are not assumed available in public cloud.

Example for a sandbox OData read service (use the exact service URL and token flow provided by your SAP environment; entity name follows your service metadata):

```bash
curl --fail --silent --show-error \
  -H "Authorization: Bearer ${SAP_ACCESS_TOKEN}" \
  -H "Accept: application/json" \
  "${SAP_ODATA_SERVICE_URL}/Requests?\$top=10"
```

For write requests, honor the service's CSRF, ETag/If-Match, batch and version-specific requirements. Validate response and business document status, not just HTTP 200.

## 4. AI use cases and control boundary

Useful use cases: purchase invoice extraction and matching suggestions, natural-language queries against permission-filtered analytics, demand-forecast support, vendor risk summarization, and support-ticket classification. SAP Joule and BTP AI services may be relevant where licensed; Odoo integrations can use external models through an approved service layer.

```mermaid
flowchart TD
  U[Authenticated user] --> A[AI orchestrator]
  A --> R[Permission-filtered retrieval]
  R --> L[LLM or classifier]
  L --> P[Structured proposed action]
  P --> V[Policy and schema validation]
  V -->|Read-only| O[Authorized query]
  V -->|Financial or HR write| H[Human approval]
  H -->|Approved| X[Controlled ERP API]
  H -->|Rejected| N[No mutation]
  O --> Z[Audit and metrics]
  X --> Z
```

AI agents or MCP integrations should expose narrow functions, not generic database shells or unrestricted ERP administrator credentials. Treat invoices, emails and retrieved documents as untrusted data containing potential prompt injection. Validate amounts, currency, supplier identity, authorization, duplicate status and confidence outside the model.

Illustrative tool contract:

```json
{
  "action": "propose_supplier_invoice",
  "supplier_id": "DEMO-42",
  "purchase_order_id": "PO-DEMO-100",
  "amount": "150000",
  "currency": "KRW",
  "source_document_id": "DEMO-SCAN-7",
  "requires_human_approval": true
}
```

Never let an agent autonomously release payments, change bank details, approve its own requests, alter payroll, or bypass roles. Separate read/propose/execute identities; minimize sensitive data sent to models, monitor output quality and document data residency.

## 5. Acceptance and observability

Track latency p95, failure rate, queue age, duplicate count, DLQ backlog, reconciliation differences, model false positives, human approval rate and verified value. Test 429/timeout, partial outage, schema drift, replay, poisoned documents and cross-tenant data access. Roll back automation to manual processing without losing transaction evidence.

## Official references

- [Odoo JSON-2 external API](https://www.odoo.com/documentation/19.0/developer/reference/external_api.html)
- [Odoo legacy RPC API](https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html)
- [SAP Business Accelerator Hub](https://api.sap.com/)
- [SAP Integration Suite](https://www.sap.com/products/technology-platform/integration-suite.html)
- [SAP AI](https://www.sap.com/products/artificial-intelligence.html)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** duplicate shipment or billing after timeout

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define keys, business transaction IDs and retry policy |
| Development/integration and diagnosis | inspect remote outcome, DLQ and correlation IDs |
| Mitigation and recovery | avoid blind retries; reconcile then replay idempotently |
| Exit and acceptance | inject network fault and verify no duplicates and matching totals |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
