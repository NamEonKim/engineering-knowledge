# Atlassian Jira·Confluence·Jira Service Management

[English](01-atlassian.md) · [협업 메뉴 지도](README.ko.md)

## 개념·초기 설치

Jira는 개발 작업과 이슈 이력, Confluence는 협업 지식·Wiki, JSM은 요청/지원·SLA를 관리한다. Cloud는 조직/site 생성 또는 승인된 site 접근, product license와 group/role 설정; Data Center는 지원 Java/DB/OS, 로드밸런서·shared home·노드·백업·업그레이드 매트릭스를 검토한다. Cloud 경로와 Data Center UI/API는 다르다. 아래 메뉴는 릴리스와 권한에 따라 Project/Space/Issue/Work item 이름이 변할 수 있다.

## Jira Cloud screen map / Jira Cloud 화면별 메뉴

| Menu / 메뉴 | Use / 사용 방법 |
|---|---|
| Site administration / Directory | invite or provision users/groups, assign product access, enforce SSO/MFA per contract |
| Projects / Spaces → Create | choose template (Scrum/Kanban/service), project key, managed type and owner |
| Project settings / Space settings | Details, people/roles, permissions, issue types, fields, screens, workflows, notifications, automation |
| Create | project, work type, summary, description, assignee, priority, labels, component, parent as applicable |
| Backlog | prioritize/order issues, split epic/story/task, estimate, drag into sprint |
| Board | columns/status mapping, swimlanes, WIP limits, transition work, quick filters |
| Timeline / Plans | roadmap, dependencies, releases; advanced plan feature depends on subscription |
| Issues / Search / Filters | switch basic/JQL, save filter, share limited roles, add subscriptions if permitted |
| Releases / Versions | create version, assign Fix version, validate completed issues, release evidence |
| Reports | burndown, velocity, control/cumulative flow where available; inspect scope and time |
| Dashboards | create gadgets from saved filters, share only approved groups |
| Automation | rule trigger/condition/actions, rule actor, scope, audit log, limits |
| Issue detail | status, assignee, comments, attachments, subtasks, links, history, development links |

## Confluence Cloud screen map / Confluence 화면별 메뉴

| Menu / 메뉴 | Use / 사용 방법 |
|---|---|
| Spaces → Create space | name/key, team/project/knowledge base purpose, owner, permissions |
| Space settings | members/groups, permissions, templates, archive, integrations, export constraints |
| Create / Page | choose template, title, parent page, heading/table/code blocks, metadata |
| Editor / Publish or Update | draft, collaboratively edit, mention/review, publish, link Jira key |
| Page tree | parent/child hierarchy, move or reorder, check broken links before archiving |
| Page menu / version history | compare revision, restore approved prior version, inspect author/time |
| Restrictions / Share | distinguish space permission from page restrictions, verify external links/guests |
| Search / Labels | query, labels, filter space/type; verify authorized search |
| Comments / Tasks | inline comments, assign actions; decision and owner must enter durable workflow |
| Analytics / Audit (plan dependent) | views/stale content/access changes, export per policy |

## Jira Service Management screen map / JSM 화면별 메뉴

| Menu / 메뉴 | Use / 사용 방법 |
|---|---|
| Create service project / Space | IT service template, portal name, agents/groups |
| Project settings → Request types | customer-facing request, underlying work type, fields required, hidden defaults |
| Portal / Help center | request search, form, submit, My requests, comments |
| Queues | JQL filtered assignment/SLA/priority, agent triage |
| Workflows / Approvals | states, allowed transitions, approval step and approver, rejection path |
| SLAs | goals, start/pause/stop, calendar/timezone |
| Knowledge base | connect permitted Confluence space, search/access test from requester |
| Assets (entitlement dependent) | object schemas, types, attributes, imports, relationships/AQL |
| Reports / Automation | request counts, SLA breached, automation actor and audit |

## JQL / query examples

```text
project = ENG AND statusCategory != Done ORDER BY priority DESC, updated DESC
project = ENG AND assignee = currentUser() ORDER BY updated DESC
project = ENG AND updated >= -7d AND issuetype = Bug
project = ENG AND fixVersion = "2026.12" AND statusCategory != Done
```

JQL is a query language for issue search, not SQL; fields/operators depend on configuration. Filter visibility does not grant access to underlying issues. Save filters with owner and approved sharing; validate counts under actual roles. Avoid putting sensitive information into labels, links or external notifications.

## API reference / API 호출

```bash
# approved Jira Cloud sandbox; token supplied by secret manager
curl --fail-with-body --silent --show-error \
  "$JIRA_BASE/rest/api/3/issue/ENG-123?fields=summary,status,assignee" \
  -H "Authorization: Bearer $JIRA_ACCESS_TOKEN" -H "Accept: application/json"
# Use the auth host/base required by your OAuth or approved app integration.
# Create with explicitly allowed project/work type from metadata.
curl --fail-with-body --silent --show-error -X POST \
  "$JIRA_BASE/rest/api/3/issue" \
  -H "Authorization: Bearer $JIRA_ACCESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"fields":{"project":{"key":"ENG"},"summary":"Synthetic incident follow-up","issuetype":{"name":"Task"}}}'
```

Jira Cloud REST v3 multiline description uses Atlassian Document Format. Determine issue type/required fields with create metadata; Cloud OAuth 3LO uses the documented api.atlassian.com cloud ID base. Use transitions endpoint and allowed transition IDs to move state, not arbitrary status field writes. Data Center REST versions/auth differ.

```bash
# Confluence Cloud v2 (base includes /wiki when required)
curl --fail-with-body --silent --show-error \
  "$CONFLUENCE_BASE/api/v2/pages/$PAGE_ID" \
  -H "Authorization: Bearer $CONFLUENCE_ACCESS_TOKEN" -H "Accept: application/json"
```

Create/update page via v2 pages resource: spaceId/title/body representation (e.g. storage), current status and next version number when updating, using actual returned version to handle concurrent edits. Keep access policy and file/attachment restrictions. Verify OAuth endpoint/scopes and release API docs; no live tenant calls here.

## 실무 진행: 프로젝트 시작부터 배포까지

1. 프로젝트 생성: Scrum/Kanban → ENG 키 → project lead/role/group → 작업 유형 Epic/Story/Task/Bug, 조직 workflow 구성. To Do → In Progress → Review → Done, transition 조건·validator·field 요구를 지정한다.
2. Epic 생성 → 하위 Story/Task/Bug 연결 → acceptance criteria, 우선순위, owner, estimate. Backlog에서 순위·Sprint goal 정하고 계획/진행/종료. Done 기준과 code review/test를 연결한다.
3. GitHub/GitLab 연동은 승인된 앱/토큰으로 설치하고 Jira 키(ENG-123)를 branch/PR에 사용. build/PR link가 보이는지 확인; 자동 Done 전 실제 merge, deployment, 검수 기준 확인.
4. Confluence 프로젝트 Space를 만들고 요구사항·ADR·API spec·회의결정·Runbook 페이지를 생성. 문서 owner/review date와 Jira 링크, PR commit을 기록한다. Page History로 비교/복원하며 민감 정보는 별도 제한.
5. JSM에서 IT request type과 portal form 설계 → 승인/Queue/SLA → Agent가 처리하고 기술 문제는 Jira 이슈 연결. 해결 문서 KB 게시; 고객 댓글과 내부 note를 구분한다.
6. Automation rule 예: issue transitioned → 상태/프로젝트 조건 → 담당자 알림 또는 승인된 webhook. Audit log에서 실행/실패와 actor 권한, 루프 여부 확인. 동일 이벤트가 양방향 상태를 무한 갱신하지 않도록 origin marker 사용.

## 장애·튜닝·검수

| 증상 | 확인 | 대응 |
|---|---|---|
| 프로젝트/문서 안 보임 | group, product access, permission scheme, issue security/page restrictions | 승인된 그룹으로 수정; requester/guest negative test |
| 보드와 작업 상태 불일치 | board filter/column mapping, workflow transition | 실제 상태와 매핑 확인, 업무 owner 정합성 검수 |
| JQL 결과 오류 | field context, permission, timezone, parent/subtask | 좁은 범위 테스트, saved filter owner 지정 |
| 자동화 반복·quota | audit, actor, trigger/condition, rate | loop 차단, dedup, 재처리 승인 |
| Confluence 동시 편집/버전 | version/history, page ID | 충돌 최신 버전 다시 읽고 병합; 승인 버전 복원 |
| SLA 실패 | calendar, start/pause/stop, queue | synthetic 요청으로 시간/승인 경로 확인 |

공식: [Jira REST v3](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/) · [Confluence REST v2](https://developer.atlassian.com/cloud/confluence/rest/v2/api-group-page) · [JSM knowledge base](https://support.atlassian.com/jira-service-management-cloud/docs/set-up-your-knowledge-base-with-confluence/).
