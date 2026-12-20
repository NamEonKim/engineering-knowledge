# Google Workspace, Slack, Notion and collaboration/DMS alternatives

[Korean](03-workspace-and-alternatives.ko.md) · [Collaboration map](README.md)

## Selection and setup

Google Workspace covers coauthoring, mail/calendar/Drive; Slack channel messaging and notification; Notion pages and databases for knowledge/work. Approve admin/member/guest, external sharing, SSO/SCIM and retention policy per tenant/workspace. Separate knowledge, chat, file and work records to avoid duplication and costs. Deploy supported web/desktop/mobile clients via managed installation; validate in sandbox.

## Google Workspace — screen navigation / 화면

| Screen | Steps / 사용 방법 |
|---|---|
| Admin console → Directory → Users, Groups, Organizational units | onboard identity, group membership, policy by OU; verify edition |
| Admin console → Apps → Google Workspace → Drive and Docs / Sharing settings | allowed external share, shared-drive settings, access restrictions |
| Drive → Shared drives → New | create named shared drive if allowed; add members and role (Manager/Content manager/Contributor/Viewer etc.) |
| Shared drive → New / File upload | folder, Docs/Sheets/Slides, upload, metadata organization |
| File → Share / Manage access | grant group/member access, review General access; avoid Anyone if restricted |
| Docs → File → Version history | name revision, inspect changes, restore approved version |
| Docs → Comments / Suggesting | propose edits and resolve feedback; close approval in official record |
| Drive search / filters / Trash | search by type/owner/location, recover under retention policy |
| Calendar / Meet / Chat spaces | invite, share agenda, create space/threads, record decision in ticket/document |
| Vault / Audit and investigation (licensed) | retention/hold/search and audit; authorized compliance operator only |

Use an approved shared drive for team records instead of personal My Drive. Check role-specific ability to move/share/delete and ownership migrations. Google Drive API v3: files.list with supportsAllDrives/includeItemsFromAllDrives and appropriate corpora/driveId for shared-drive scope; files.get, permissions.list and files.update as needed. Use approved OAuth scopes, pagination/nextPageToken and changes feed; never assume personal Drive enumeration includes shared drives. Example read-only:

```bash
curl --fail-with-body --silent --show-error --get \
  "https://www.googleapis.com/drive/v3/files" \
  -H "Authorization: Bearer $GOOGLE_TOKEN" \
  --data-urlencode "corpora=drive" --data-urlencode "driveId=$DRIVE_ID" \
  --data-urlencode "supportsAllDrives=true" \
  --data-urlencode "includeItemsFromAllDrives=true" \
  --data-urlencode "q=trashed=false" \
  --data-urlencode "fields=nextPageToken,files(id,name,mimeType,modifiedTime)" \
  --data-urlencode "pageSize=50"
```

## Slack — screen navigation / 화면

| Screen | Steps / 사용 방법 |
|---|---|
| Workspace settings & administration | members/roles, guest, SSO/retention, permitted apps and external connection policies |
| Channels → Create channel | descriptive name/topic, public/private, members, channel owner |
| Channel messages / Threads | post, reply in thread, mention, bookmarks, pin runbook links |
| Search | scoped by channel/date/author; verify private channel access |
| Canvas / Lists (entitlement) | channel notes or simple tasks; authoritative decisions synced to document/ticket |
| Workflow Builder (entitlement) | trigger → form fields → steps → destination → test/publish; inspect run/error history |
| App management / OAuth scopes | approved app, install, bot membership, token rotation |
| Notification settings | personal or channel notifications, don't mute urgent pager path |
| Slack Connect / external guest | explicit owner approval, allowed data, periodic review |

Example: create private incident channel → invite on-call and approved responders → link ServiceNow INC → threaded status updates → post recovery/known issues → close/archive by policy; not an approval ledger. Bot posts link-only notifications using scoped token and channel ID; use chat.postMessage only after app approval.

```bash
curl --fail-with-body --silent --show-error -X POST \
  "https://slack.com/api/chat.postMessage" \
  -H "Authorization: Bearer $SLACK_BOT_TOKEN" \
  -H "Content-Type: application/json; charset=utf-8" \
  -d '{"channel":"C_REPLACE_WITH_APPROVED_TEST_CHANNEL","text":"Synthetic lab alert: check the authorized incident record."}'
```

Slack may return HTTP 200 with ok:false; check application result, handle rate limits and retries. For inbound events verify signing secret HMAC and timestamp before enqueue, dedup event_id, return promptly, never echo secrets.

## Notion — screen navigation / 화면

| Screen | Steps / 사용 방법 |
|---|---|
| Settings / Members / Teamspaces | workspace ownership, members/guests/groups, approved integrations |
| Sidebar → New page | project hub, page title/icon optional, parent, template |
| Page editor / Blocks | headings, paragraphs, checklist, table, code, embeds, links |
| Database / Data source | schema properties: title, status, owner, date, relation, rollup, formula |
| View → Table / Board / Calendar / Timeline | filter/sort/group by status/time, create saved views by purpose |
| Page → Share | invite groups/guests, access level, public link policy |
| Page history / Trash | inspect version, restore supported history; entitlement/retention |
| Connections / Integration | approved integration, grant target page/data source, least capability |
| Search / Templates | find authorized pages, reusable project/runbook template |

Example: create teamspace page → project database → Status, Owner, Due, CI/incident link fields → Board grouped by Status → add tasks → relate decisions/runbook pages → restrict database and verify guest search. API versions and data-source vs database endpoints differ; set Notion-Version to official supported version, scope integration to connected page, use pagination and rate-limit handling. Do not imply Notion view filters are security boundaries.

## Alternative product entry map / 대안 툴 화면별 진입 지도

| Product | Core navigation and practical use (verify plan/UI) |
|---|---|
| Azure DevOps Boards | Organization/Project settings → Teams/permissions; Boards → Work items/Backlogs/Boards/Sprints/Queries, create story, assign iteration, query and connect PR |
| Asana | Admin console → Teams/Members; Project → List/Board/Timeline/Calendar, task details assignee/date/dependencies, rules and project reports |
| monday.com | Administration → Users/Permissions; Workspace → Board → groups/items/columns, views, automations and dashboard |
| ClickUp | Workspace settings → members; Space/Folder/List → task, views, custom fields, automations/dashboards |
| Trello | Workspace/Board → Lists/Cards → members/labels/checklists/dates, automation; user access and visibility review |
| Box | Admin Console → Users/Groups/Content; Files → folder, upload, share link, versions, metadata/retention where entitled |
| Dropbox Business | Admin console → members/team folders/sharing; Files → upload/share, version history and recovery per subscription |
| Nextcloud | Admin settings → users/groups/apps; Files app → share/sync/versions/trash; server config/backup and upgrade with approved support matrix |
| Alfresco / OpenText | Repository/site or workspace → document types, metadata, workflow, check-in/out, archive/search; consult deployed product-specific modules |
| Wiki.js / BookStack | Admin users/roles → namespace or shelf/book/chapter/page, author/edit, search and backups per product |
| Mattermost / Rocket.Chat | Admin users/roles/integrations → channel/team → thread, notifications, file links; self-host/network/upgrade review |
| Zoom | Account admin/policies → Meetings → schedule/invite → participant/recording access; link official minutes to DMS |
| NAVER WORKS / Dooray! / JANDI / Flow | organization/admin, member/group, messaging or project/tasks, file linking, automation where available; check Korean product-specific admin guide and contract |
| BMC Helix / Freshservice / ManageEngine / Ivanti | Service desk admin/forms/roles → incident/request/change/assets/SLA queues/reports; test portal and approvals based on actual deployment |

Alternative screen labels and functionality vary substantially. This table is an orientation map, not a complete menu inventory or validation of installed features.


## Project workflow and failures

1. Shared drive → project group → folders/Docs suggestions/comments → name approved revision → link in Jira/ServiceNow. Test guest/offboarding access.
2. Slack project and restricted incident channels → owner/runbook topic → workflow request → ticket ID → public/private access. Restrict Workflow Builder or bot scopes.
3. Notion teamspace page/database views → owner/date/status → verify linked views reference same source → unauthorized/public link test.
4. Test alternatives using the same synthetic journey (author, approve, share, search, restore, request, offboard, export) and measure plan/roles/recovery costs.

| Failure | Evidence | Response |
|---|---|---|
| Missing shared drive | Role/API flags/OU | Approved membership and corpora, separate personal ownership |
| Failed Slack bot | Scope/channel membership/ok/error/audit | Approved bot scope/channel, retry/dedup |
| Notion API 403/404 | Connection, parent/page/data source | Approved page connection, version/schema |
| External sharing/search leak | Group/guest/public link/search ACL | Contain scope, audit, negative test |
| SaaS outage/migration | Provider health, export/backup, network | Manual fallback, record/version reconciliation and recovery |

Official: [Google shared drives](https://support.google.com/a/users/answer/9310249) · [Drive API shared drives](https://developers.google.com/workspace/drive/api/guides/about-shareddrives) · [Slack channel](https://slack.com/help/articles/201402297-Create-a-channel) · [Slack API](https://api.slack.com/) · [Notion API](https://developers.notion.com/).
