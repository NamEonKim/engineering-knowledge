# Enterprise document governance, integration, adoption and operations

[Korean](06-governance-and-adoption.ko.md) · [Collaboration map](README.md)

## 1. DMS/ECM/EDMS and e-signature

DMS manages document lifecycle, ECM content/workflow, records management retention/disposition, and e-signature signature evidence/audit. Git is good for code versions but does not guarantee business approval, sensitive-document retention or legal evidence.

| Screen/menu | Task |
|---|---|
| Repository/library/folder | Business repository, owner, groups and file constraints |
| Document/content type/metadata | Document ID, title, owner, revision, classification, approval, retention, review date |
| Upload/check-in/out/versions | Upload, coauthor or checkout, compare, approved restore |
| Workflow/tasks/approvals | Reviewer/approver, submit, approve/reject, renewed approval on change, timeout |
| Search/OCR/index | Metadata/full text, ACL search, scan OCR quality and language |
| Share/manage access | Role-based read/edit/approve/external share, public link controls |
| Retention/records/legal hold | Approved policy, disposition/hold and audit evidence |
| Audit/export/backup | Access/change/approval history, governed format export and restore test |

E-signature (e.g. DocuSign, Adobe Acrobat Sign): approved account/authentication and signing policy → new envelope/agreement → document, recipient, order and required fields → review/Send → progress, rejection or expiry → retain signed artifact and audit evidence in DMS. Legal validity depends on jurisdiction, contract and signature type; involve legal counsel. No live signing server was exercised here.

## 2. Architecture and ID contract

```mermaid
flowchart LR
  M[Monitoring] -->|event| I[Integration adapter]
  I --> S[ServiceNow ITSM]
  S -->|engineering issue link| J[Jira]
  J --> G[GitHub PR and CI]
  G -->|artifact digest and change request| S
  S -->|verified approval| CD[Deployment gate]
  CD --> O[Production]
  S --> K[Confluence knowledge]
  S --> D[SharePoint approved evidence]
  I --> N[Teams or Slack notification]
```

| Record | System of record | Correlation keys |
|---|---|---|
| Incident/change/request | ITSM | Instance + sys_id, display INC/CHG |
| Engineering work | Jira | Project + issue ID/key |
| Source/build | GitHub/GitLab/Jenkins | Repo, commit SHA, build ID, artifact digest |
| Knowledge | Selected Confluence/Notion etc. | Space/page ID + revision |
| Approved document | DMS | Tenant + file ID + approved revision/hash |
| Chat | Teams/Slack | Message/channel ID; links only |

Minimize duplicated state. Invalidate searches/caches when sharing is withdrawn. For RAG synchronize ACL/deletions and recheck source authorization before answers or fail closed. Govern LLM with approvals/DLP/evaluation to avoid sending secrets to chat/documents/external APIs.

## 3. Integration design

Webhook ingress verifies auth/signature, timestamp, size/schema, event ID and rate limits → promptly persists durable inbox/queue → worker validates state/authorization/business key → provider API → transactional outbox. Same event ID must mean same payload; dedup business actions even with different event IDs. For 429/5xx use bounded retry/backoff/jitter, 401/403 approved credential/access review, 409 conflict resolution, 400 quarantine. Reconcile lost successful response before replay. DLQ has owner/approved replay. Minimize personal data in logs/payloads.

CI/CD gate checks not merely approval state but **approved change revision, artifact digest, target, approver and change window**. Reapprove changed content. Fail closed if approval cannot be verified; separate audited break-glass policy. Outbox worker checks latest state/authorization/window immediately before dispatch; provider idempotency and result reconciliation remain required. Local SQL transaction cannot make a remote API and deployment atomic.

### Runnable local approval/replay lab

```bash
python -m unittest discover -s hands-on-labs -p 'test_itsm_workflow.py' -v
```

`hands-on-labs/itsm/workflow.py` uses a synthetic SQLite inbox/change/outbox to test duplicate IDs, conflicting payload, approval before queue, exact approved digest, new revision invalidating old approval, stale event, rejection and schema validation. No actual ServiceNow/Atlassian/Microsoft connection, approver authentication, remote deployment or network dispatch. Included in CI unittest discovery.

## 4. Enterprise rollout

| Stage | Deliverable | Acceptance/stop |
|---|---|---|
| Discovery | Users/work/documents/residency/process, current state, cost/RACI | Defer if owner, compliance or requirements unknown |
| Design | Record/IDs, access, ITIL workflow, DMS metadata, integrations, SLO/DR | Fit-gap/ADR, contract and exit approved |
| Sandbox | SSO test group, sharing, workflows/APIs and synthetic data | Least privilege/negative tests, licensing/quota |
| Pilot | One team/service, migration mapping, training | Approval/search/access/SLA/restore/reconciliation |
| Rollout | Team cutover, freeze/export/mapping, old system read-only, support | Counts/hashes/versions/open work; halt if failed |
| Operate | SLO/cost, on-call, audit, SaaS changes, review | Failure drill, release regression, contract/retention review |

TCO includes user/agent licenses, storage/egress, automation/API quotas, connector/MID, migration, SI/support, training, operations/audit and exit. Compare lead time, SLA breach, first-contact resolution, search success, stale docs, recurring tickets, approval delays, automation errors and security incidents with equal definitions. Adopt tools for outcomes and risk reduction, not breadth for its own sake.

## 5. Integration incident response

| Failure | Evidence | Verification |
|---|---|---|
| State mismatch | Event ID/version/origin, queue age and source updates | Reconcile and deduplicated replay |
| Artifact changed after approval | Approved vs released digest/revision | Block and reapprove, audit |
| SaaS outage | Provider health, network, token/region | Manual fail-safe, backlog and integrity |
| Access leak | SSO group, ACL/links, search/cache, guest | Revoke, audit/report, least-privilege test |
| Migration gaps | Manifest/hash/version/ACL/metadata and ID map | Sample and control totals, exceptions, rollback |
| Workflow/AI false positive | Approval policy, evidence/trace, actor and objects | Stop automation, human control, recovery and review |

See [enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md) and [incident handbook](../../troubleshooting/engineering-failure-handbook.md).
