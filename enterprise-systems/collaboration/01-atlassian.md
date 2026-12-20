# Atlassian Jira, Confluence and Jira Service Management

[Korean](01-atlassian.ko.md) · [Collaboration map](README.md)

## Concepts and setup

Jira owns engineering work and issue history, Confluence collaborative knowledge/wiki, and JSM requests/support/SLAs. Cloud: provision approved organization/site, product licenses and groups/roles. Data Center: review supported Java/DB/OS, load balancer, shared home, nodes, backup and upgrade matrix. Cloud and Data Center UI/API differ. Menu names may vary (project/space, issue/work item) by release and role.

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

## Workflow from project inception to delivery

1. Create Scrum/Kanban project ENG; set lead/roles/groups, Epic/Story/Task/Bug and workflow To Do → In Progress → Review → Done, conditions/validators/required fields.
2. Create Epic, link stories/tasks/bugs, acceptance criteria, priority, owner and estimate. Prioritize backlog and sprint goal; plan/run/close sprint. Tie Done to review and tests.
3. Install approved GitHub/GitLab integration using scoped identity. Include ENG-123 in branch/PR; validate development links, don't mark Done merely from an event without merge/deploy/acceptance.
4. Confluence project space: requirements, ADR, API spec, decisions, runbook. Record owner/review date and Jira/PR/commit links. Compare/restore history and restrict sensitive content.
5. JSM request type and portal form → approval/queue/SLA → agent fulfillment with engineering issue linked; publish knowledge. Separate customer comment and internal note.
6. Automation: issue transitioned → project/state conditions → notify or authorized webhook. Verify actor, execution/error and loops in audit log; origin marker prevents infinite bidirectional updates.

## Failures, tuning and acceptance

| Symptom | Evidence | Mitigation |
|---|---|---|
| Missing project/page | Product/group access, schemes, issue security/page restrictions | Approved group, negative requester/guest tests |
| Board/state mismatch | Board filter/columns/workflow | Validate state mapping and owner acceptance |
| JQL wrong | Field context, permissions, timezone, parent/subtask | Narrow tests, saved filter owner |
| Automation loop/quota | Audit, actor, trigger, rate | Stop loop, dedup and approved replay |
| Concurrent page edits | Version/history/page ID | Reload and merge conflict; approved restore |
| SLA failure | Calendar, start/pause/stop, queue | Synthetic request timing/approval checks |

Official: [Jira REST v3](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/) · [Confluence REST v2](https://developer.atlassian.com/cloud/confluence/rest/v2/api-group-page) · [JSM knowledge base](https://support.atlassian.com/jira-service-management-cloud/docs/set-up-your-knowledge-base-with-confluence/).
