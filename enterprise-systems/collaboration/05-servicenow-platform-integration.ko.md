# ServiceNow 개발·ITOM·CMDB·API·운영 아키텍처

[English](05-servicenow-platform-integration.md) · [ITSM 화면 사용법](04-servicenow-itsm.ko.md) · [기업 통합 설계](06-governance-and-adoption.ko.md)

## 구조와 데이터 모델

SaaS 인스턴스에서 플랫폼 앱·테이블, metadata/dictionary, UI, 접근 제어, 비즈니스 로직, Flow, integration으로 구성된다. 일반 RDBMS처럼 직접 SQL 접속을 요구하지 않고 지원 API/플랫폼 기능을 사용한다. 기본 Task를 확장하는 테이블은 추가 필드/정책을 가진다. 일반적으로 incident, problem, change_request, sc_request, sc_req_item, sc_task, kb_knowledge, task_sla, sys_user, sys_user_group, cmdb_ci, cmdb_rel_ci, alm_asset 등을 사용하되 실제 schema/role/plugin을 확인한다. 자산은 구매/계약/라이프사이클, CI는 서비스 구성 및 관계 중심으로 서로 다르다.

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

## 1. 앱 개발 및 배포 순서

1. dev instance에서 scoped application 생성 → 이름·scope·owner 확정 → table과 fields(예: u_external_id, status, source, payload_hash) 정의, 고유 키·ACL·업무 정책·감사 설계.
2. 폼/리스트 구성 → 테스트 역할로 CRUD/검색/내보내기/다른 사용자 접근 검증. UI policy와 서버 validation 구분.
3. Business Rule 또는 Script Include로 검증, Flow Designer에서 이벤트→조건→승인→작업을 분리. 에러·취소·timeout·재시도 경로 작성.
4. REST Explorer에서 synthetic GET/POST/PATCH → response status와 correlation ID 확인. Scripted REST는 입력 allowlist, JSON schema, ACL, idempotency, 400/403/409 등을 설계.
5. 테스트 케이스 작성: 미입력, 다른 부서/role, 중복 event, 동시에 승인, timeout, source stale, API 429, 변경 시 rollback. ATF는 nonprod에서 실행.
6. 변경은 승인된 Update Set(지원 설정)/App Repository 또는 source control 경로로 dev→test→production. Preview 충돌, dependency, reference data, 배포 순서 검사. Update Set이 모든 데이터·비밀·앱 자산을 옮긴다고 가정하지 않는다. rollback 불확실한 데이터 변경은 복구·보정 계획 필요.

## 2. ITOM·CMDB 구축 예제

- CI 식별: 계정/리전/클러스터/리소스 ID처럼 안정적 키를 사용. hostname만으로 중복 병합 금지. CSDM 서비스·업무 애플리케이션·오너·서비스 offering 구분.
- Discover: MID Server를 승인된 네트워크에 배치 → 자격증명 vault 및 TLS/방화벽 승인 → MID 상태 검증 → 제한된 대상 Discovery → IRE(Identification and Reconciliation Engine)로 식별·소스 우선순위·갱신 검증. Discovery/MID는 설치 방법·OS·권한·포트가 환경과 릴리스에 따라 다르다.
- 수집: 클라우드 inventory 또는 모니터링/asset source → staging/IRE → CI 및 관계 → CMDB Health/duplicate review. CMDB에 직접 blind insert하면 중복·소유권 충돌 위험.
- ITAM: hardware/software contract → asset owner/stock → CI 관계 → 수명 종료·회수. 사용권 및 라이선스 지표는 계약과 실제 사용량을 대사.
- Event Management: 관제 시스템 이벤트 → dedup (source + event key) → alert correlation → CI/service impact → incident → 회복 이벤트와 실제 SLI 검증. Alert와 Incident를 1:1 무조건 생성하지 않는다.
- 외부망/사내망: MID/Integration Hub/spoke/API gateway 및 승인된 OAuth, egress/TLS, 인증서 회전. SOAP/REST는 상대 시스템 계약에 맞춰 adapter로 격리. 민감정보를 event payload에 넣지 않는다.

## 3. 운영 장애·성능

| 장애 | 진단 화면·근거 | 조치·검증 |
|---|---|---|
| REST 401/403 | identity token 만료, ACL/table/field/scope, auth logs | 승인된 scope/권한 검토; negative access test |
| REST 429/5xx/timeout | rate, latency, response headers, transaction logs | bounded retry/backoff+jitter, DLQ; 성공 응답 유실 시 lookup/reconcile |
| Flow 실행 오류 | execution details, failed action, connection alias | token/입력 수정 승인, 실패 지점 재실행·멱등 검증 |
| MID offline | status, logs, ECC queue, outbound connectivity | 승인된 네트워크/인증서/서비스 복구; 작은 discovery 시험 |
| CMDB 중복·stale | IRE result, class/identifier, source precedence | quarantine/reconciliation, 소유자 승인; 관계/건수 대사 |
| 느린 list/API | filter selectivity, requested fields, ACL/BR, transaction duration | 필요한 필드·limit, 조건/인덱스 검토, bulk/chunk; p95와 오류율 측정 |
| 배포 실패 | Update Set preview/ATF, dependency, application logs | 단계 중지, 검증된 이전 app 및 데이터 보정 |

## 4. CI/CD와 안전한 자동화

GitHub Actions/Jenkins 배포 요청 → ServiceNow change/reference, 승인 결과 조회 → 정해진 window에서 배포 → 검증 결과 기록 → 실패 시 rollback. GitHub workflow status와 ServiceNow state를 하나의 영속 correlation ID로 연결하고 API 2xx만으로 승인된 것으로 판단하지 않는다. 승인 후 내용 변경 시 재승인, timeout은 fail closed. [로컬 ITSM 통합 실습](06-governance-and-adoption.ko.md)에서 중복·오래된 이벤트·승인 차단 예제를 실행한다. 실제 인스턴스 API/서버 스크립트는 이번 개편에서 실행하지 않았다.

공식: [Table API](https://www.servicenow.com/docs/r/api-reference/rest-apis/c_TableAPI.html) · [IRE](https://www.servicenow.com/docs/r/servicenow-platform/configuration-management-database-cmdb/c_CMDBIdentifyandReconcile.html) · [IRE API](https://www.servicenow.com/docs/r/api-reference/rest-apis/c_IdentifyReconcileAPI.html) · [Developer portal](https://developer.servicenow.com/).
