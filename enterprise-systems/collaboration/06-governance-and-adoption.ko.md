# 기업 전자문서 관리·협업 플랫폼 통합·도입 및 운영

[English](06-governance-and-adoption.md) · [협업 시스템 지도](README.ko.md)

## 1. DMS/ECM/EDMS와 전자서명

DMS는 문서 수명주기, ECM은 콘텐츠·업무 흐름 전반, 전자기록 관리(Records Management)는 보존/폐기 통제, 전자서명은 서명과 감사 증거를 관리한다. Git 버전은 코드에 적합하지만 업무 승인·민감 문서 보존·법적 증거를 자동 보장하지 않는다.

| 화면/메뉴 | 작업 |
|---|---|
| Repository / Library / Folder | 업무 단위 저장소, 소유자, 그룹, 파일 유형 제한 |
| Document type / Content type / Metadata | 문서ID, 제목, 업무 owner, 버전, 분류, 승인 상태, 보존 기간, review date |
| Upload / Check-in/out / Versions | 파일 업로드, 공동 편집 또는 checkout, 변경 비교, 승인 버전 복원 |
| Workflow / Tasks / Approvals | 검토자·승인자, 제출, 승인, 반려, 변경 시 재승인, timeout |
| Search / OCR / Index | metadata/full text, 보안 ACL 기반 검색, 스캔 OCR 품질 및 언어 |
| Share / Manage access | 역할 기반 읽기·작성·승인·외부 공유, 공개 링크 통제 |
| Retention / Records / Legal hold | 법무/규정 owner 승인 보존, 처분 및 hold; 폐기 감사 |
| Audit / Export / Backup | 접근·변경·승인 이력, 승인된 포맷 export, 복원 검증 |

전자서명(예: DocuSign, Adobe Acrobat Sign): 계약에 맞는 계정/인증 방법·서명 정책 → 새 envelope/agreement → 파일·수신자·순서·필수 필드 → 검토/Send → 진행 상태/거부/만료 → 완료본과 감사 증적을 문서 원장에 연결. 법적 유효성은 관할권·계약·서명 유형에 따라 법무팀 검토 필요. 실사용 서버·서명 기능은 이번 문서 개편에서 실행하지 않았다.

## 2. 참조 아키텍처 및 ID 계약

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

| 레코드 | 원장 | 연결 키 |
|---|---|---|
| Incident/Change/Request | ITSM | instance + sys_id, display INC/CHG |
| 개발 작업 | Jira | project + issue ID/key |
| 코드/빌드 | GitHub/GitLab/Jenkins | repo, commit SHA, build ID, artifact digest |
| 지식 | Confluence/Notion 등 선택 | space/page ID + revision |
| 승인 문서 | DMS | tenant + file ID + 승인 version/hash |
| 채팅 | Teams/Slack | message/channel ID; 원장 링크만 |

중복 저장과 동기화 최소화, 외부 공유 제거 시 검색 및 캐시도 invalidate. RAG는 ACL 및 삭제 이벤트를 동기화하고 응답 직전 source permission을 재검증하거나 fail closed. LLM은 비밀을 채팅/문서/외부 API로 전송하지 않도록 승인·DLP·평가한다.

## 3. API 및 업무 통합 설계

Webhook ingress는 인증/서명 검증·timestamp·payload size/schema·event ID·rate limit → 신속한 durable inbox/queue 응답 → worker가 상태 전이/권한/업무키 확인 → 원장 API → transactional outbox. 동일 이벤트 ID는 같은 payload만 수락; 새로운 ID의 같은 업무 행위도 idempotency key로 제어. 429/5xx는 bounded backoff+jitter, 401/403은 승인된 인증 갱신/권한 확인, 409는 의미 있는 충돌 해결, 400은 입력 quarantine. remote 2xx 응답 유실은 lookup/reconcile 후 재처리한다. DLQ는 승인된 담당자와 replay 절차. 개인정보를 payload/로그에 최소화한다.

CI/CD gate는 승인 상태만이 아니라 **승인된 change revision, artifact digest, 대상 환경, 승인자, 변경 window**를 대조한다. 승인 후 변경된 내용은 재승인. 승인 조회 장애는 fail closed, break-glass는 별도 감사 정책. 비동기 outbox worker가 실제 배포 직전 최신 상태/권한/window를 재검증하며, 공급자 idempotency와 실제 결과 대사 필요. 단일 로컬 DB transaction으로 원격 API와 CI 배포를 원자화할 수 없다.

### 실습: 로컬 승인·재처리 모델

```bash
python -m unittest discover -s hands-on-labs -p 'test_itsm_workflow.py' -v
```

`hands-on-labs/itsm/workflow.py`는 SQLite 기반 synthetic inbox/change/outbox로 동일 event 중복, 서로 다른 payload를 가진 event ID 충돌, 승인 전 차단, 승인된 digest만 큐 적재, 새 revision에서 기존 승인 무효화, stale event 무시, 거부 및 잘못된 schema를 검증한다. 실제 ServiceNow/Atlassian/Microsoft 연결이나 승인자 인증, 외부 배포·network dispatch는 구현하지 않는다. 테스트는 CI 기존 unittest discovery에 포함된다.

## 4. 기업 도입 실행 계획

| 단계 | 해야 할 일 | 검수/중단 기준 |
|---|---|---|
| Discovery | 사용자/업무/문서/데이터 위치·프로세스, AS-IS, 비용, RACI | 소유권·규정·요구사항 불명 시 도입 보류 |
| Design | 원장/ID, 권한, ITIL workflow, DMS metadata, 통합, SLO/DR | fit-gap/ADR·vendor 계약·exit strategy 승인 |
| Sandbox | SSO test group, 허용 공유, workflow, API integration, test data | 최소 권한·음성 테스트, 라이선스·API quota |
| Pilot | 한 팀/한 서비스, 문서/티켓 migration mapping, 운영자 교육 | 승인·검색·권한·SLA·restore·대사 검수 |
| Rollout | 팀별 cutover, freeze/mapping/export, old system read-only, support | 데이터 건수/해시/버전·미결 업무 확인; 실패 시 중지 |
| Operate | SLO/비용, on-call, audit, SaaS 변경, access review, owner/review | 장애 연습·신규 release regression·계약/보존 검토 |

TCO는 user/agent/license, storage/egress, automation/API quota, connector/MID, migration, SI/지원, 교육, 운영/감사 및 exit 비용. KPI는 lead time, SLA breach, first contact resolution, 검색 성공률, stale 문서 및 반복 티켓, 승인 지연, 자동화 오류율과 보안 사건을 동일 기준으로 비교. 모든 도구 도입이 목표가 아니라 업무 성과와 위험 감소가 목표다.

## 5. 통합 장애 대응 체크리스트

| 장애 | 원인 분리 | 검수 |
|---|---|---|
| 시스템 간 상태 불일치 | event ID, version, origin, 큐 age, 원장 업데이트 | 원장 대사, 중복 없는 재실행 |
| 승인 후 artifact 변경 | approved digest/revision vs released digest | 배포 차단·재승인, 감사 이력 |
| SaaS outage | provider status, network, token/tenant region | 수동 fail-safe, 백로그 복구와 정합성 |
| 권한 누출 | SSO group, ACL/links, search cache, guest | 접근 회수, 감사·신고, least privilege 테스트 |
| 마이그레이션 누락 | manifest, file hash, version, ACL, metadata 및 ID map | 샘플+전체 건수/예외 대사, rollback |
| workflow/AI 오탐 | 승인 policy, confidence/trace, actor, affected objects | 중단·사람 통제, 복구 검증, postmortem |

실제 전사 환경에서의 검수는 [기업 도입 검수 설계](../../reference-architectures/02-enterprise-adoption-delivery.ko.md) 및 [장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md)을 참고한다.
