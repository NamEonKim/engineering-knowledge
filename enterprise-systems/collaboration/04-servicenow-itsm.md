# ServiceNow ITSM: administrator, requester and agent screen walkthrough

[Korean](04-servicenow-itsm.ko.md) · [Development, CMDB and API](05-servicenow-platform-integration.md) · [Collaboration map](README.md)

## 1. Role and product portfolio

ServiceNow is an enterprise workflow platform, not just IT service management. Verify product SKUs, roles, plugins, release and data residency. ITIL is a service management framework, not a product.

| Product area | Work |
|---|---|
| ITSM | Incident, problem, change, request, knowledge, SLA |
| ITOM | Discovery, service mapping, event management, AIOps |
| ITAM | Hardware/software/cloud assets, contracts and licensing |
| CMDB/CSDM | CI, application, service and relationship model |
| SPM | Demand, portfolio, strategy and project |
| CSM | Customer cases and service delivery |
| HRSD | Employee onboarding and HR requests, restricted data |
| SecOps / IRM/GRC | Security incidents, vulnerability response, risk and controls |
| App Engine / Integration Hub | Application/workflow development and integration |
| AI capabilities | Now Assist/AI agents per entitlement/policy; human approval and ACL |

## 2. Environment and login

1. Request approved sandbox/dev instance URL, SSO/MFA, test data and roles. Check developer instance eligibility/availability at the official developer portal.
2. After login inspect All navigator, profile, locale/timezone and Workspace/Classic UI. Do not obtain hidden menus through unauthorized role escalation.
3. Separate dev/test/prod; link production changes to approvals and release records.
4. Separate requester, fulfiller and approver. Review admin group/ACL configuration separately from operational access.

## Screen map / 메뉴·화면 지도

The paths are common navigation labels/search terms, not guaranteed exact labels across releases or workspaces. Verify your instance role, installed plugins and product contract.

| 메뉴 / screen | 목적 / purpose | 핵심 작업 / how to use |
|---|---|---|
| All (Application Navigator), Favorites, History | 모듈 검색·즐겨찾기 / navigation | 검색창에 Incident, Catalog, ACL 등 입력, 필요한 모듈 열기; 즐겨찾기 pin |
| Self-Service / Employee Center | 사용자의 서비스 요청 / employee requests | Catalog 검색 → 항목 → 변수 입력 → Submit → My Requests 상태 확인 |
| Service Operations Workspace / Agent Workspace | 운영자 작업 큐 / agent queues | List/landing → assigned/unassigned tasks → record → Activity/related records |
| Incident > Create New / All / Open / My Work | 장애 등록·조회 / incident | Caller, CI/service, category, impact, urgency, description, assignment group 입력 |
| Problem > All/Create New | 반복 장애 근본원인 / RCA | 관련 Incident 연결 → 분석 → workaround → known error → resolution |
| Change > All/Create New / Change models | 변경 통제 / change | 유형/모델 선택 → 영향도, 위험, CI, 계획, 테스트, backout → 승인 |
| Service Catalog > Catalog Definition > Maintain Items; Catalog Builder | 요청 항목 설계 / catalog | New → name/category/description → variables/user criteria → fulfillment flow → test |
| Requests, Requested Items, Catalog Tasks | 요청·이행 / fulfillment | REQ → RITM → SCTASK 관련 목록; 승인·할당·이행 완료 확인 |
| My Approvals / Approvals | 승인 / approvals | 요청/변경 문서·위험 확인 → approve/reject + 사유; 자기 승인 통제 |
| Knowledge > Articles / Knowledge Bases | 지식관리 / KM | New → KB/category/template → 문서 → 승인/게시 → review/retire |
| Service Level Management > SLA Definitions | 서비스 목표 정의 / SLM | table, start/stop/pause/reset, duration, business schedule/timezone 캘리브레이션 |
| Reporting / Dashboards / Platform Analytics | 지표 / analytics | table/data source, condition, group, aggregate → filter → save / share |
| User Administration > Users / Groups / Roles | 사용자·권한 / access | group membership, role mapping, disabled accounts, access review |
| Configuration / CMDB Workspace | 구성 항목·관계 / CI | CI class, owner, service relationship, health and duplicates |
| System Logs / Transactions / Flow execution details | 장애 진단 / troubleshooting | 시간·record ID·request/event correlation, error and duration 검색 |
| System Definition > Tables / Business Rules / Client Scripts | 플랫폼 구성 / development | scoped app, schema, UI validation, server-side rules, test |
| System Security > Access Control | 레코드·필드 권한 / ACL | role, condition, server rule, negative test and audit |
| System Applications / Studio / App Engine Studio | 앱 개발 / application | app scope, tables, forms, roles, flows, source/deploy route |
| Workflow Studio / Flow Designer | 자동화 / automation | trigger, conditions, actions, approvers, test execution, activation |
| System Update Sets / Automated Test Framework | 출시 검증 / release | nonprod change, review, preview/test, approved commit |

## Record form and list / 폼과 목록

- List: filter builder with AND/OR, sort, columns, group by, saved filters; scope collection and exports. Table CSV export may be restricted by policy. Avoid unbounded search or exporting private employee data.
- Form: header actions, required fields, tabs, activity, work notes versus additional comments, attachments, assignment, related lists, audit/history. Visibility of work notes and comments depends on ACL/portal configuration. Do not paste secrets or assume all comments are private.
- Each record has a technical sys_id; display number such as INC is human-facing. Keep the sys_id plus instance identity for cross-system correlation. Reference fields identify other records; do not treat a display string as a unique technical key.

## Incident form example / 장애 등록 예제

| Field / 필드 | Example / 예시 |
|---|---|
| Caller | sandbox.requester |
| Short description | Checkout API error rate exceeds SLO |
| Description | synthetic alert ID, UTC window, known affected service |
| Business service / CI | approved demo Checkout API CI |
| Impact / urgency | choose using approved matrix, not arbitrary numeric priority |
| Assignment group | Checkout on-call |
| Work notes | verified evidence, mitigation, UTC, owner |
| Resolution | restored behavior, business check, root-cause link, close code per policy |


## 3. Actual screen workflows

### Incident: report → restore → close
1. Open Incident via All or the workspace task list and select New.
2. Fill example fields; apply approved impact/urgency matrix, search for duplicates, Submit/Save. Record INC number and sys_id.
3. Filter active/group/priority; assign owner, log evidence/time, mitigation and impact.
4. Follow configured new/in-progress/on-hold/resolved/closed model. Check SLA pause when on hold. Confirm synthetic and business data recovery before resolution; close/reopen per policy.
5. For recurrence create a Problem, link incidents, publish workaround knowledge and create a Change for root fix.

### Change: standard, normal and emergency
1. Change list → New → approved change model (preauthorized standard, assessed normal, emergency).
2. Fill service/CI, schedule, implementation/test/backout plans, risk and business impact; inspect conflicts.
3. Request configured assessment/authorization; CAB when policy requires. No unapproved production work.
4. Within approved window link deployment/PR/digest. If failed use approved rollback/roll-forward and business checks. Record actual result and review/close.
5. Emergency change does not bypass approval and retrospective policy.

### Request and catalog: laptop/access
1. Employee portal → Catalog → item → cost center, purpose, date → submit.
2. Admin: Maintain Items or Catalog Builder → New → name/description, catalog/category, variables, user criteria, fulfillment flow → save/publish.
3. Flow Designer: service catalog trigger → variables → conditions → Ask for Approval → Create Catalog Task on approval → verify fulfillment → close; explicit denial/timeout paths.
4. Inspect REQ/RITM/SC Task related lists for approval, assignment and completion. Verify requester view in My Requests.
5. Test approvals, denials, required fields, duplicate/replay, unauthorized requester, cancellation and manual recovery.

### Knowledge, SLA and reports
1. Define knowledge base owner/access; Article New → title, problem, context, cause, fix, validation, owner and review date → publish/approval → search, feedback and retire.
2. SLA Definitions → table/start/stop/pause/schedule/time zone; test several synthetic incident transitions. Do not mix P1 and business-hour clocks.
3. Dashboard/Reporting → incident source, period and group → opened/resolved count, median resolution, breached SLA, backlog age. Define denominator, timezone, reopen policy and masking.
4. Keep ServiceNow authoritative; notify chat using links and omit sensitive employee data.

## 4. Failures and validation

| Symptom | Evidence | Mitigation and exit |
|---|---|---|
| Missing menu/403 | Role, ACL, plugin, license and UI | Approved access only; requester/agent negative tests |
| Required field error | Form, dictionary, policy, BR | Correct values or approved server policy; test API |
| Unassigned records | Assignment rules/flow/CI owner | Fallback queue; check unassigned backlog |
| Approval stuck | Approver, flow execution, membership | Delegation/timeout per policy; validate approval evidence |
| SLA wrong | Start/stop/pause/schedule/timezone | Synthetic transitions and KPI reconciliation |
| Duplicate incident | Correlation/event ID, retries | Dedup/unique external key and reconciliation |
| Access leak | ACL/KB user criteria/sharing | Limit scope, report incident and inspect audit |

Official: [ServiceNow Products](https://www.servicenow.com/products.html) · [Catalog item](https://www.servicenow.com/docs/r/servicenow-platform/service-catalog/t_DefineACatalogItem.html) · [Catalog Builder client scripts](https://www.servicenow.com/docs/r/servicenow-platform/service-catalog/create-client-scripts-in-catalog-builder.html). Verify all paths in the actual release and role.
