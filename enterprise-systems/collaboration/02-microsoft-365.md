# Microsoft 365, SharePoint, Teams, Power Automate and OneDrive

[Korean](02-microsoft-365.ko.md) · [Collaboration map](README.md)

## Setup

Microsoft 365 combines tenant identity (Entra ID), Teams, SharePoint/OneDrive, Office coauthoring and Power Platform. Standard channel files use a connected SharePoint site; private/shared channels may have separate sites. Distinguish personal OneDrive from organizational SharePoint ownership and offboarding. Purview, Apps, Power Automate and retention features vary by subscription/admin role. Configure tenant/SSO/licensing/domain/sharing rather than installing SaaS servers. Deploy desktop Office/Teams/OneDrive sync clients through managed packages.

## Admin, Teams and file screens / 관리자·Teams·파일 화면

| Screen / 메뉴 | Use / 사용 |
|---|---|
| Microsoft 365 admin center → Users/Groups/Licenses | account, group, assigned license, offboarding |
| Entra admin center → Users/Groups/Enterprise apps/App registrations | SSO/MFA/Conditional Access per license, app consent and least privilege |
| Teams admin center → Teams/Policies/Meetings/Apps | channel/meeting/external access/app approval, policy assignments |
| Teams → Teams and channels | Create team or join → channels → standard/private/shared per policy |
| Channel → Posts / Files or Shared | conversation/thread, mention, shared library, pinned links |
| Calendar / Meetings | invite, agenda, recording/transcript access and retention policies |
| Planner / Tasks | plan/bucket/task/assignee/due date/checklist; project workflow ownership |
| SharePoint admin center → Active sites / Policies | create or manage sites, sharing limits, storage, site owners |
| SharePoint site → Site contents / Site pages | lists/libraries/pages, metadata, navigation, permissions |
| Document library → New / Upload | create document/folder, upload, coauthor, edit metadata |
| Library → Views / Filter / Group by | columns, saved views, workflow status and document type |
| File → Version history / Details | compare or restore approved version, audit metadata |
| File → Manage access / Share | direct permissions and links, expiry/guest constraints |
| Library settings → Versioning settings | major/minor versions, content approval, draft access, check-out as appropriate |
| Library settings → Columns / Content types | document type, owner, classification, review date, approval status |
| Site permissions / Advanced permissions | owner/member/visitor and inherited unique permissions; minimize breaks |
| OneDrive → My files / Shared / Recycle bin | personal work files, share/move, restore; team records belong in governed library |
| Power Automate → Create / My flows / Run history | trigger, conditions, approval, connector identity, execution/retry |
| Microsoft Purview portal → Data Lifecycle/Records Management / Audit (entitlement) | policies/labels, retention, audit and legal hold, access review |

## Graph API / 문서 API

Use an approved test tenant and Entra app registration. Prefer narrow permissions, delegated where appropriate or application Sites.Selected with separately granted target-site access where supported; no broad tenant-wide grant just to make a demo work. Obtain short-lived token from approved identity flow.

```bash
# list a specific site's drives
curl --fail-with-body --silent --show-error \
  "https://graph.microsoft.com/v1.0/sites/$SITE_ID/drives" \
  -H "Authorization: Bearer $GRAPH_TOKEN"
# read metadata of an approved file
curl --fail-with-body --silent --show-error \
  "https://graph.microsoft.com/v1.0/drives/$DRIVE_ID/items/$ITEM_ID" \
  -H "Authorization: Bearer $GRAPH_TOKEN"
# list file versions
curl --fail-with-body --silent --show-error \
  "https://graph.microsoft.com/v1.0/drives/$DRIVE_ID/items/$ITEM_ID/versions" \
  -H "Authorization: Bearer $GRAPH_TOKEN"
# authorized sandbox upload only; fixed safe demo path
curl --fail-with-body --silent --show-error -X PUT \
  "https://graph.microsoft.com/v1.0/drives/$DRIVE_ID/root:/lab-demo.txt:/content" \
  -H "Authorization: Bearer $GRAPH_TOKEN" -H "Content-Type: text/plain" \
  --data-binary 'Synthetic approved demo'
```

PUT content can replace an existing file. Use unique demo name, approved conflict policy and conditional version handling where supported. Use upload sessions for supported large-file scenarios, follow nextLink for pagination, delta/change notifications for synchronization, retry with documented limits. Never put preauthenticated download links or tokens in tickets/logs.

## Document workflow: architecture approval

1. Provision approved SharePoint Team site (collaboration) or Communication site (publishing). Separate owners/members/visitors and restrict external links.
2. Site contents → New → Document library (Architecture). Columns DocumentType, Owner, Classification, ReviewDate, LifecycleStatus. Apply content types/templates and metadata views.
3. Library settings → Versioning settings: major/minor, content approval, draft access, optional checkout. Consider checkout/coauthor conflicts.
4. Developer Upload/New Word document → classify/assign owner → coedit/comment → submit for approval. Verify drafts not visible to unauthorized guests.
5. Power Automate → automated cloud flow; file-created/modified trigger → conditions (Submitted, version, origin) → Start and wait for an approval → approve/reject → supported Set content approval status, update state and notify. Prevent trigger loops; reapprove if content changes while waiting.
6. Run history → inspect action errors and redacted data → notification/timeout/retry; reconcile approved version before retry. Send only document URL and approval state to Teams.
7. Version history compare/restore in sandbox; distinguish recycle bin, retention/legal hold and independent backup. Test restore and retain approval evidence; never bypass holds.

## Teams, meetings and tasks

Create project team and development/operations/document channels, check membership, add governed library/Planner tab link. Discuss decisions in threaded posts but record official decisions in durable documents/tickets. Calendar: attendees, meeting policy, recording/transcript location/access. Planner bucket → task → owner/due/checklist → done; not a substitute for change approval record.

## Failures and acceptance

| Symptom | Screen/evidence | Recovery/validation |
|---|---|---|
| Denied/overexposed file | Manage access, site/group, sharing link, guest | Approved role and inheritance/guest negative test |
| Sync conflict/deletion | OneDrive sync, versions/recycle bin/file IDs | Reconcile edits, approved version restore, backup validation |
| Repeated approval flow | Run history, trigger conditions/version | Loop guard, compare approved revision, idempotent replay |
| Graph 403/429 | Entra consent/site grant, ACL, Retry-After | Least privilege, backoff, delta/queue reconciliation |
| Search miss | Metadata, indexing delay and permissions | Test actual users; no ACL bypass |
| Conflicting retention | Purview policy/hold and compliance owner | Legal/compliance approval; no hold bypass |

Official: [SharePoint approval](https://learn.microsoft.com/en-us/sharepoint/dev/business-apps/power-automate/guidance/require-doc-approval) · [Graph upload](https://learn.microsoft.com/en-us/graph/api/driveitem-put-content) · [versions](https://learn.microsoft.com/en-us/graph/api/driveitem-list-versions). Validate paths and API in actual tenant.
