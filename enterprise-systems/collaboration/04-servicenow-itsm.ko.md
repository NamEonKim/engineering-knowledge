# ServiceNow ITSM: 관리자·요청자·운영자 화면별 실무

[English](04-servicenow-itsm.md) · [개발·CMDB·API](05-servicenow-platform-integration.ko.md) · [협업 시스템 지도](README.ko.md)

## 1. ServiceNow의 역할·제품 구성

ServiceNow는 기업 워크플로 플랫폼이며, IT 서비스 관리에만 국한되지 않는다. 구매할 모듈과 SKU, 역할, 플러그인, 릴리스, 데이터 주권을 먼저 확인한다. ITIL은 서비스 관리의 실무 프레임워크이지 특정 제품이 아니다.

| 제품 영역 | 업무 |
|---|---|
| ITSM | Incident, Problem, Change, Request, Knowledge, SLA |
| ITOM | Discovery, Service Mapping, Event Management, AIOps |
| ITAM | 하드웨어·소프트웨어·클라우드 자산, 계약 및 라이선스 |
| CMDB / CSDM | CI, 서비스·애플리케이션·관계 모델링 |
| SPM | 수요·포트폴리오·전략·프로젝트 |
| CSM | 고객 케이스, 고객 서비스 운영 |
| HRSD | 직원 온보딩·HR 요청, 제한된 데이터 |
| SecOps / IRM/GRC | 보안 사고, 취약점 대응, 위험·통제 |
| App Engine / Integration Hub | 앱·워크플로 개발, 연동 |
| AI 기능 | 계약·정책에 따른 Now Assist/AI agent 적용; 사람 승인·ACL |

## 2. 환경 준비와 로그인

1. 계약·조직 관리자에게 sandbox/dev 인스턴스, URL, SSO/MFA, 테스트 데이터, 필요한 역할을 요청한다. 개인 개발 인스턴스는 가용성·사용 조건을 공식 개발자 사이트에서 확인한다.
2. 로그인 후 All 메뉴와 사용자 프로필, locale/timezone, 화면 유형(Workspace/Classic)을 확인한다. 관리자가 아니라면 숨겨진 메뉴의 권한을 임의로 획득하지 않는다.
3. dev/test/prod를 분리; 운영 변경은 change 승인 및 배포 이력과 연계한다.
4. 실습 사용자는 requestor, fulfiller, approver 역할을 분리한다. 관리자만 사용하는 그룹/ACL 및 시스템 설정은 업무 권한과 별도로 검증한다.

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


## 3. 실제 화면별 업무 순서

### Incident: 사용자 신고 → 대응 → 종료
1. All에서 Incident 모듈 또는 운영 Workspace의 작업 목록을 열고 New를 선택한다.
2. 위 필드 예제를 입력, 실제 영향·긴급성으로 승인된 priority matrix 적용. 중복 신고 검색 후 Submit/Save. INC 번호와 sys_id 기록.
3. 목록에서 assignment group/active/priority 조건으로 큐를 조회 → 담당자 할당 → 증거/시간 입력 → 영향 축소와 대응 기록.
4. 상태는 조직의 신규/진행/보류/해결/종료 모델을 따른다. 보류 시 SLA 일시정지 조건 확인. Resolved 전 synthetic 및 사업 데이터 검증. 승인된 규칙에 따라 close/재오픈한다.
5. 재발하면 Problem 기록을 만들고 관련 incident를 연결, workaround 지식 문서를 등록하고 Change로 근본 수정한다.

### Change: 표준·정상·긴급 변경
1. Change 목록 → New → 승인된 change model 선택(사전 승인 표준/평가 필요한 정상/비상).
2. 서비스/CI, 예정 시작·끝, implementation plan, test plan, backout plan, 위험/업무 영향, 충돌 일정을 입력한다.
3. Assess/Authorize 등 구성 워크플로의 승인 요청; CAB는 정책상 필요한 경우. 승인 전 production 작업 금지.
4. Scheduled window에서 배포 ID/PR/digest를 연결. 실패 시 승인된 rollback/roll-forward 및 사업 검수. Review/Closed와 실제 결과 기록.
5. 긴급 변경은 승인·사후 리뷰를 없애는 우회가 아니다.

### 요청·서비스 카탈로그: 노트북/권한 요청
1. 사용자 포털 → Catalog 검색 → 장비/권한 요청 → 비용부서·목적·필요 일자 입력 → 제출.
2. 관리자: Maintain Items 또는 Catalog Builder → New → 이름, 설명, catalog/category, 변수, user criteria, fulfillment flow → 저장/게시 절차.
3. Flow Designer에서 Service Catalog trigger → 요청 변수 → 조건 → Ask for Approval → 승인 시 Create Catalog Task → 이행 확인 → 닫기; 거부/timeout 분기 명시.
4. REQ 및 RITM/SC Task 관련 목록으로 승인자·할당·완료 여부 확인. 포털 My Requests에서 요청자 입장 검증.
5. 테스트: 승인, 거부, 변수 누락, duplicate/replay, 권한 없는 사용자, 취소, 실패 후 수동 복구.

### Knowledge·SLA·보고서
1. Knowledge Base owner와 접근 조건부터 결정. Article New → 제목/문제/적용환경/원인/해결/검증/owner/리뷰 날짜 → 승인/게시 → 검색/피드백/폐기.
2. SLA Definitions → 테이블/시작·중지·일시정지·시간표·time zone → sandbox Incident 여러 상태로 SLA 계산 검증. P1과 영업일 SLA를 섞지 않는다.
3. Dashboard/Reporting → incident 테이블/기간/그룹 → opened/resolved count, median resolution, SLA breached, backlog age 표시. 분모, 시간대, reopened 처리 및 비공개 데이터 마스킹.
4. 장애 알림이 많아도 매개변수로 직원 개인정보를 전송하지 않는다. ServiceNow의 기록을 원장으로 유지하고 채팅은 링크만 전달한다.

## 4. 특이사항·장애 대응

| 증상 | 확인 | 해결 및 종료 조건 |
|---|---|---|
| 메뉴 없음/403 | 역할, ACL, plugin, license, UI | 승인된 권한만 부여; requester/agent negative test |
| 저장 필수 필드 오류 | form, dictionary, UI/data policy, BR | 필요한 값·서버 정책 조정 승인; API에서도 검증 |
| 할당 그룹 미지정 | assignment rules/flow/CI owner | fallback queue/담당자; 미할당 backlog 확인 |
| 승인 멈춤 | approver/flow execution, group membership | 휴가/위임/timeout 처리; 실제 승인 증거 검수 |
| SLA 과대·누락 | start/stop/pause/schedule/timezone | synthetic 상태 전이 재검증; KPI 대사 |
| 중복 INC | alert correlation/event ID, retries | dedup/고유 external key와 대사; 원장 동일 |
| 권한 누출 | ACL/KB user criteria/공유 | 범위 제한, incident 신고 및 audit 확인 |

공식: [ServiceNow Products](https://www.servicenow.com/products.html) · [Catalog item](https://www.servicenow.com/docs/r/servicenow-platform/service-catalog/t_DefineACatalogItem.html) · [Catalog Builder client scripts](https://www.servicenow.com/docs/r/servicenow-platform/service-catalog/create-client-scripts-in-catalog-builder.html). 실사용 메뉴와 절차는 해당 release 및 role에서 검증한다.
