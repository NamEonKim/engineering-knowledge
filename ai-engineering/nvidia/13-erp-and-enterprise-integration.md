# ERP and Enterprise Integration: SAP, Odoo, NIM and RAG

[한국어 버전](13-erp-and-enterprise-integration.ko.md) · [Handbook index](README.md)

## Business boundary
ERP owns orders, inventory, journals and payment records. An AI service proposes/explains; it does not become the financial system of record. Refer to the [ERP handbook](../../enterprise-systems/erp/README.md) for Odoo/SAP functional data, ABAP and HANA. Use released Odoo/SAP interfaces; avoid direct standard-table writes.

| Process | AI input and technology | Output | Control |
|---|---|---|---|
| Sales | Authorized order history, NIM RAG | Quote draft and demand insights | Sales approval |
| Procurement | PO/invoice policy, document extraction | Match suggestion | Three-way match, independent approval |
| Inventory | Product movements, RAPIDS/cuML | Reorder forecast/exception | Planner approves |
| Manufacturing | MES sensor/quality, Metropolis/Omniverse | Defect alert and what-if | QA and physical controls |
| HR | Approved policy documents, Retriever/NIM | Policy Q&A | No employee compensation exposure |
| Finance | Summarized ledger/retrieval | Reconciliation suggestion | Controller verifies, cannot release payment |

## Integration design
Spring Boot or FastAPI gateway owns authenticated actor identity, entity/tenant scope, rate quota, correlation IDs and schema validation. Model gateway invokes NIM over controlled network. RAG retrieves only authorized policy/item records. For Odoo 19 JSON-2 API, confirm plan entitlement/model schema. For SAP use official Business Accelerator Hub and configured released OData/communication scenario. S/4HANA is the ERP, HANA the DB; do not expose the database to an agent. Legacy adapters remain version-dependent.

Prefer read-only queries and asynchronous events for change notifications. Use durable outbox when you own the source, broker retries and DLQ, deduplication and reconciliation. ERP/server—not the LLM— enforces idempotency and approvals. Each proposal has a unique ID, original data revision, currency, expiration, user and approval status. On approved write, revalidate current object state, authorization and duplicate key before executing via released API, then reconcile document and financial result. Require independent human approval for payments, bank-account changes, financial postings and payroll mutations; no autonomous high-impact employment decisions.

## Development and repository architecture
apps/erp-gateway/src/main/java, clients/odoo/, clients/sap/, ai/agent/, contracts/openapi.yaml, schemas/, events/, tests/{unit,contract,integration}, deploy/, docs/adr/. Java Maven/Gradle wrapper + BOM, Python lockfile, optional TypeScript UI lockfile. ABAP extensions use transportable customer package with RAP/CDS and ATC/ABAP Unit according to target release. Keep Odoo modules with manifest and explicit dependencies. Pin API versions and models separately; allow backward-compatible schema versions. CI runs mock contracts, synthetic data tests, approval and duplicate cases; staging runs sandbox ERP read-only or authorized transaction tests with rollback; CD canary, audit, immutable images and model/index version matching.

## Practical exercise
The example is an original read-only gateway client; configure base URL of a permitted NIM, never send actual HR/payroll data. Separate approval validation sample does not touch an ERP. Test missing approval, self-approval, stale proposal, wrong currency, repeat ID and cross-company scope. Use a transaction database and unique constraint for production dedupe; in-memory set is only a local example.

## Operations
Track exact ERP transaction ID, AI model/prompt/index version, source evidence, actor, approval, and reconciliation status. Do not store prompts containing personal/financial records indiscriminately. Alert when ERP source is stale or invoice totals mismatch. If inference fails, fall back to manual ERP workflows without interrupting core fulfillment or accounting.

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

~~~python
# Synthetic proposal acceptance logic; never calls ERP or executes payments.
from dataclasses import dataclass
@dataclass(frozen=True)
class Proposal:
    id: str
    tenant: str
    requester: str
    approver: str | None
    approved: bool
    requested_revision: int
    currency: str

def validate(p, actor_tenant, current_revision, completed):
    return (p.tenant == actor_tenant and p.approved and
            bool(p.approver) and p.approver != p.requester and
            p.requested_revision == current_revision and
            p.currency == "KRW" and p.id not in completed)

valid = Proposal("demo-1","company-a","requester","reviewer",True,3,"KRW")
assert validate(valid,"company-a",3,set())
assert not validate(valid,"company-b",3,set())
assert not validate(valid,"company-a",4,set())
assert not validate(valid,"company-a",3,{"demo-1"})
assert not validate(Proposal("demo-2","company-a","same","same",True,3,"KRW"),
                    "company-a",3,set())
~~~
~~~python
# Read-only synthetic query via authorized NIM deployment.
import os
from openai import OpenAI
client = OpenAI(base_url=os.environ["NIM_BASE_URL"],
                api_key=os.getenv("NIM_API_KEY","local-not-secret"),
                timeout=20, max_retries=0)
response = client.chat.completions.create(
    model=os.environ["NIM_MODEL_ID"],
    messages=[{"role":"system","content":"Explain only; never approve transactions."},
              {"role":"user","content":"Demo PO quantity 100; receipt 95; invoice 100. Explain discrepancy."}],
    max_tokens=150
)
print(response.choices[0].message.content)
~~~
~~~mermaid
flowchart TD
  U[Employee and enterprise IAM] --> G[Spring Boot or FastAPI gateway]
  G --> R[Authorized retrieval and read-only ERP API]
  R --> N[NIM inference]
  N --> P[Versioned proposal]
  P --> H[Independent approval]
  H --> V[Server policy, revision and idempotency]
  V --> O[Released Odoo or SAP API]
  O --> A[Document ID, audit and reconciliation]
  A --> F[Finance and process owner]
~~~

## Official references

- [NIM quickstart](https://docs.nvidia.com/nim/large-language-models/get-started/quickstart)
- [Odoo external JSON-2 API](https://www.odoo.com/documentation/19.0/developer/reference/external_api.html)
- [SAP Business Accelerator Hub](https://api.sap.com/)
- [NVIDIA enterprise RAG](https://docs.nvidia.com/reference-architectures/enterprise-rag-deployment-guide/enterprise-ra-overview)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** duplicate ERP postings from AI

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | establish sandbox, API contract, approval and business key |
| Development/integration and diagnosis | reconcile request, response and ERP posting via correlation ID |
| Mitigation and recovery | stop automated writes and use approved compensating posting |
| Exit and acceptance | reconcile ledger, stock and approval logs; test retry duplicates |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
