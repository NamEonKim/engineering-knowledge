# Microsoft 365·SharePoint·Teams·Power Automate·OneDrive

[English](02-microsoft-365.md) · [협업 시스템 지도](README.ko.md)

## 환경 준비

Microsoft 365는 조직 tenant의 identity(Entra ID), Teams, SharePoint/OneDrive, Office 공동 작성 및 Power Platform 등을 결합한다. Teams 일반 채널 파일은 연결된 SharePoint 저장소를 사용하며 private/shared channel에는 별도 사이트가 있을 수 있다. 개인 OneDrive와 조직 SharePoint의 문서 소유권/퇴사자 처리를 구분한다. 구독 및 관리자 역할에 따라 Purview, Apps, Power Automate, retention 메뉴와 기능이 다르다. SaaS는 설치 대신 tenant·SSO·라이선스·도메인·공유 정책을 구성한다. Desktop Office/Teams/OneDrive 동기화 클라이언트는 조직 관리형 패키지로 설치한다.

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

## 실제 문서관리 구현: 설계 문서 승인

1. SharePoint 사이트: 승인된 Team site(팀 협업) 또는 Communication site(게시) 생성 → site owners/members/visitors 구분 → 외부 공유 제한.
2. Site contents → New → Document library(Architecture) → columns: DocumentType, Owner, Classification, ReviewDate, LifecycleStatus. Content types/템플릿을 적용하고 메타데이터 기반 보기 생성.
3. Library settings → Versioning settings: 필요 시 major/minor, 승인 필요 여부, draft 접근, checkout 정책. 공동 작성과 checkout 충돌을 고려한다.
4. 개발자 Upload 또는 New Word document → 이름/분류/owner 지정 → 공동 편집/코멘트 → Submit for approval. 승인되지 않은 초안이 외부 사용자에게 보이지 않는지 테스트.
5. Power Automate → Create automated cloud flow; 파일 생성/수정 trigger → 조건(상태 Submitted, 적절한 version, origin) → Start and wait for an approval → 승인/거부 분기 → 해당 지원 connector의 Set content approval status 및 상태 변경/알림. Trigger loop 방지 및 승인 중 내용 변경 시 재승인.
6. Run history → 각 action input/output 오류 확인(민감값 masking) → 실패 알림, timeout, 재실행 전 승인 내역/버전 대사. Teams 채널에는 문서 URL과 승인 상태만 공지.
7. Version history → compare/restore in sandbox; recycle bin과 보존/법적 hold/별도 백업의 차이 이해. 복원 테스트와 승인 기록을 남긴다. 실제 retention/hold를 삭제하거나 우회하지 않는다.

## Teams·회의·업무 화면 사용

Teams의 project team 생성 → 개발/운영/문서 채널 → 구성원 확인 → 채널에 문서/Planner 탭 링크 → Posts thread에서 결정 사항을 논의하되 공식 결정은 문서/티켓에 기록. Calendar에서 일정·참석자/회의 정책 설정, 녹화/전사본 저장 위치와 허용 사용자 확인. Planner bucket → Task → owner/due date/checklist → 완료; 변경 승인 원장과 구분.

## 도입 장애와 검수

| 증상 | 화면·증거 | 복구/검수 |
|---|---|---|
| 파일 접근 거부/과다 공개 | Manage access, site/group, sharing link, guest | 승인된 role 적용, 권한 상속/guest 음성 테스트 |
| sync conflict/삭제 | OneDrive sync status, versions/recycle bin, file IDs | 중복 수정 정리, 승인된 버전 복원, 별도 backup 검증 |
| 승인 workflow 반복 | Power Automate run history, trigger conditions, modified version | loop guard, 승인 버전 확인, 재처리 멱등 |
| Graph 403/429 | Entra consent/site grant, ACL, Retry-After | 최소 권한 검토, backoff, delta/queue reconciliation |
| 검색 누락 | metadata, index delay, permissions | 실제 사용자 검색 검증, ACL 우회 금지 |
| 보존 정책 충돌 | Purview retention/hold, compliance owner | legal/compliance 승인; hold 해제 우회 금지 |

공식: [SharePoint approval](https://learn.microsoft.com/en-us/sharepoint/dev/business-apps/power-automate/guidance/require-doc-approval) · [Graph file upload](https://learn.microsoft.com/en-us/graph/api/driveitem-put-content) · [file versions](https://learn.microsoft.com/en-us/graph/api/driveitem-list-versions). 메뉴와 API는 실제 tenant에서 검증한다.
