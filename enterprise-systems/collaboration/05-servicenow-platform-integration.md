# ServiceNow development, ITOM, CMDB, APIs and operating architecture

[Korean](05-servicenow-platform-integration.ko.md) · [ITSM screen usage](04-servicenow-itsm.md) · [Enterprise integration](06-governance-and-adoption.md)

## Architecture and data model

A SaaS instance includes platform apps/tables, metadata/dictionary, UI, access control, business logic, flows and integration. Use supported platform/API access rather than direct SQL. Task extensions add fields/policies. Common tables include incident, problem, change_request, sc_request, sc_req_item, sc_task, kb_knowledge, task_sla, sys_user, sys_user_group, cmdb_ci, cmdb_rel_ci and alm_asset; inspect actual schema/roles/plugins. Assets model purchase/contract/lifecycle, CIs model service components and relationships.

## Platform screen / 플랫폼 화면

| Screen / 화면 | Usage / 사용 절차 |
|---|---|
| System Definition > Tables / Dictionary | scoped table 생성 → extends Task 여부, fields/type/reference, unique index, form/list, data policy 검토 |
| Studio / App Engine Studio | application scope → tables/forms/experience/roles → workflow → test |
| Form Designer / UI Policies / Client Scripts | field visibility/required/read-only, onLoad/onChange/onSubmit; server validation remains mandatory |
| Business Rules / Script Includes | before/after/async timing, condition, reusable server-side logic; avoid recursive update and unbounded queries |
| System Security > Access Control (ACL) | table/field operation, role, condition, script → least-privilege test; impersonation only with authorized admin |
| Workflow Studio / Flow Designer | trigger → conditions → actions/subflows → test → publish/activate; execution details and timeout |
| REST API Explorer | API/table, operation, filters/fields, request body → Send in sandbox → HTTP status, response, sys_id |
| System Web Services / Scripted REST APIs | scoped resource path, HTTP method, auth/ACL, validation, response and errors |
| Import Sets / Transform Maps | staging schema, field map/coalesce, reject rows, dry-run and reconciliation |
| CMDB Workspace / CI Class Manager | CI classes, relationships, ownership, health completeness/correctness/compliance |
| Discovery / MID Server | approved network zones, credentials, MID validation, schedules, ECC queue for diagnostics |
| Service Mapping / CSDM | model service boundaries and dependencies; validate actual owners/topology |
| Event Management | ingest events → normalize, dedup/correlate → alert → incident and recovery |
| Integration Hub / Spokes | connection alias, credential vault, supported spoke action, entitlement, retry/error path |
| Local Update Sets / App Repository / Source Control | track scoped customizations, preview conflicts, deploy to test; data/config migration separate |
| Automated Test Framework (ATF) | create test steps, test user role, record/form/API assertions, suite; execute on nonproduction |
| System Logs / Transactions / Scheduled Jobs | errors, duration, event/flow context, schedules, backlog, change history |

## REST Table API (sandbox) / API 호출 예제

Obtain a short-lived token via approved OAuth grant and a service identity with table/field ACLs. The environment variables below are supplied by a secret manager, not stored in Git. Do not print tokens or run against production. All write calls require explicit authorization; this is a reference example.

```bash
# SN_BASE=https://your-approved-sandbox.service-now.com
# SN_TOKEN=<injected short-lived OAuth token>
curl --fail-with-body --silent --show-error --get \
  "$SN_BASE/api/now/table/incident" \
  -H "Authorization: Bearer $SN_TOKEN" -H "Accept: application/json" \
  --data-urlencode "sysparm_query=active=true^ORDERBYDESCsys_updated_on" \
  --data-urlencode "sysparm_fields=sys_id,number,short_description,sys_updated_on" \
  --data-urlencode "sysparm_limit=10"
```

```bash
# Authorized sandbox creation; record sys_id from response.
curl --fail-with-body --silent --show-error \
  -X POST "$SN_BASE/api/now/table/incident" \
  -H "Authorization: Bearer $SN_TOKEN" -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"short_description":"Synthetic checkout incident","description":"Lab only"}'
# Update only an approved test record; state transitions go through configured workflow.
curl --fail-with-body --silent --show-error -X PATCH \
  "$SN_BASE/api/now/table/incident/$INC_SYS_ID" \
  -H "Authorization: Bearer $SN_TOKEN" -H "Content-Type: application/json" \
  -d '{"short_description":"Synthetic checkout incident - investigated"}'
```

GET specific record: /api/now/table/incident/{sys_id}; use versioned endpoints where contract requires. Do not hardcode status numbers or blindly delete production history. Mandatory fields vary by instance. sysparm_query is encoded-query syntax: build a whitelist, do not concatenate untrusted filters; query errors may not fail closed in every configuration. Validate returned fields/rows. Handle pagination deterministically, incremental watermark + sys_id tie-breaker; reconcile updates during paging.

## Server and client scripts / 플랫폼 스크립트

```javascript
// Scoped server script reference; read at most 20 active records.
// GlideRecordSecure checks applicable ACLs; scope and permissions still matter.
var inc = new GlideRecordSecure('incident');
inc.addQuery('active', true);
inc.orderByDesc('sys_updated_on');
inc.setLimit(20);
inc.query();
while (inc.next()) {
  gs.info('Incident ref: ' + inc.getValue('number'));
}
```

```javascript
// Catalog client script reference: UI feedback only, NOT authorization.
// qty is an example variable name; validate on server too.
function onChange(control, oldValue, newValue, isLoading) {
  if (isLoading || newValue === '') return;
  var n = Number(newValue);
  if (!Number.isInteger(n) || n < 1 || n > 10) {
    g_form.showFieldMsg('qty', 'Choose 1–10', 'error');
  } else {
    g_form.hideFieldMsg('qty', true);
  }
}
```

Use GlideAggregate for supported aggregate queries, not a per-row nested lookup; client/server APIs differ. Avoid current.update() in a Business Rule on the same record; prefer before rules for field mutation, asynchronous flow for remote I/O. ACL, data policies and validation must apply to API as well as form. Do not use UI hiding as access control.

## 1. Application development and delivery

1. Create a scoped app in dev; set scope/name/owner. Define table/fields (e.g. u_external_id, status, source, payload_hash), uniqueness, ACL, business policy and audit.
2. Configure form/list and test CRUD/search/export/cross-user access as test roles. Separate UI policy from server validation.
3. Business Rule/Script Include for validation; Flow Designer for event/condition/approval/task. Add error, cancellation, timeout and retry branches.
4. REST Explorer with synthetic GET/POST/PATCH; verify HTTP status and correlation ID. Scripted REST requires input allowlist/schema, ACL, idempotency and 400/403/409 handling.
5. Test absent input, other department/role, duplicate event, concurrent approval, timeout, stale source, API 429 and rollback. Run ATF in nonproduction.
6. Approved Update Sets (supported configurations), app repository or source-control workflow dev→test→production. Preview conflicts, dependencies, reference data and order. Do not assume update sets move all records, secrets or assets. Plan recoveries/compensation for irreversible changes.

## 2. ITOM and CMDB implementation

- Identify CIs by stable account/region/cluster/resource ID, not hostname alone. Distinguish CSDM service, business application, owner and offering.
- Discovery: place MID Server in approved network, configure vault/TLS/firewall, validate status, small discovery scope, use IRE (Identification and Reconciliation Engine) to validate identification and source precedence. MID setup, OS, rights and ports vary by release/environment.
- Ingest cloud inventory/monitoring/asset sources → staging/IRE → CI relationships → CMDB Health/duplicate review. Blind inserts can duplicate records and conflict with ownership.
- ITAM: hardware/software contracts → asset owner/stock → CI relationship → retirement. Reconcile licensing with contracts and actual usage.
- Event Management: monitoring events → dedup source/event key → alert correlation → CI/service impact → incident → recovery signal and actual SLI. Do not create an incident for every alert.
- Cloud/private networks: MID/Integration Hub/spoke/API gateway, approved OAuth, egress/TLS, cert rotation; isolate SOAP/REST in adapters. No sensitive event payloads.

## 3. Operational failures and performance

| Failure | Screen/evidence | Remediation and acceptance |
|---|---|---|
| REST 401/403 | Token expiry, ACL/table/field/scope and authentication logs | Review approved privileges; negative tests |
| REST 429/5xx/timeout | Rate/latency/headers and transaction logs | Bounded retry/jitter, DLQ; reconcile lost successful response |
| Failed flow | Execution details, failed action, connection alias | Approved credential/input fix, idempotent retry |
| MID offline | Status, logs, ECC queue and outbound connectivity | Approved network/cert/service recovery, small discovery |
| Duplicate/stale CI | IRE result, class/identifier, precedence | Quarantine/reconcile, owner approval and relationship/count check |
| Slow list/API | Filter selectivity, fields, ACL/BR, transaction duration | Restrict fields/limit, optimize filters/index/BR, chunk; measure p95/errors |
| Release failed | Update set preview/ATF, dependency and logs | Stop rollout, verified app recovery and data compensation |

## 4. CI/CD and safe automation

GitHub Actions/Jenkins deployment request → ServiceNow change/reference → verify approval → deploy in allowed window → record evidence → rollback on failure. Persist a correlation ID shared between CI and ServiceNow; 2xx is not proof of approval. Reapprove modified scope; fail closed on timeouts. [Local ITSM integration lab](06-governance-and-adoption.md) exercises duplicates, stale events and approval gating. Live instance APIs and platform scripts were not executed here.

Official: [Table API](https://www.servicenow.com/docs/r/api-reference/rest-apis/c_TableAPI.html) · [IRE](https://www.servicenow.com/docs/r/servicenow-platform/configuration-management-database-cmdb/c_CMDBIdentifyandReconcile.html) · [IRE API](https://www.servicenow.com/docs/r/api-reference/rest-apis/c_IdentifyReconcileAPI.html) · [Developer portal](https://developer.servicenow.com/).
