# 기업 협업·문서 관리·IT 서비스 관리 핸드북

[English](README.md) · [기업 시스템 학습 경로](../../learning-paths/enterprise-systems.ko.md)

## Intro: 왜 별도 플랫폼을 사용하는가?

ERP는 재무·구매·재고 등 거래 원장을, Git은 코드 변경 이력을, 협업은 업무와 지식의 흐름을, ITSM은 서비스 책임과 승인·장애 기록을, DMS/ECM은 문서의 버전·보존·통제를 관리한다. 문서 공유 링크만으로 감사 가능한 승인이나 장애 대응이 완성되는 것은 아니다. 서비스별 system of record와 ID를 정한다. 예를 들어 ServiceNow INC를 장애 원장, Jira BUG를 개발 작업, GitHub PR을 코드 변경, Confluence를 지식 문서, SharePoint를 승인된 문서 저장소, Teams/Slack을 알림 채널로 사용한다. 전 제품을 도입할 필요는 없다.

| 분야 | 대표 제품 | 주요 화면·기능 |
|---|---|---|
| 업무·프로젝트 | Jira, Azure DevOps Boards, Microsoft Planner, Asana, monday.com, ClickUp, Trello | 작업, Kanban/Scrum, 일정, 의존성, 리포트 |
| 지식·Wiki | Confluence, Notion, GitHub Wiki, GitLab Wiki, Wiki.js, BookStack | Space, 페이지, 템플릿, 검색, 버전 |
| DMS·ECM·파일 | SharePoint, OneDrive, Google Drive, Box, Dropbox Business, Nextcloud, Alfresco, OpenText | 라이브러리, 메타데이터, 버전, 승인, 보존, 공유 |
| 메시지·회의 | Teams, Slack, Google Chat/Meet, Zoom, Mattermost, Rocket.Chat | 채널, 스레드, 회의, 알림 |
| ITSM/ESM | ServiceNow, Jira Service Management, BMC Helix ITSM, Freshservice, ManageEngine ServiceDesk Plus, Ivanti Neurons for ITSM | 요청, Incident/Problem/Change, SLA, CMDB, 카탈로그 |
| 워크플로·전자서명 | Power Automate, ServiceNow Flow Designer, DocuSign, Adobe Acrobat Sign, BPA/RPA | 승인, 서명, 감사 기록 |
| 국내 협업 제품 | NAVER WORKS, Dooray!, JANDI, Flow | 조직도, 메시지, 프로젝트·업무, 파일; 실제 지원 범위는 계약과 제품 버전 확인 |

## 실습 순서·메뉴별 가이드

1. [Jira·Confluence·Jira Service Management](01-atlassian.ko.md) — 프로젝트, 보드, JQL, 워크플로, 페이지/권한, ITSM 포털, API.
2. [Microsoft 365·SharePoint·Teams·Power Automate](02-microsoft-365.ko.md) — 사이트, 라이브러리, 버전, 콘텐츠 승인, 공유, 채널, Graph API.
3. [Google Workspace·Slack·Notion 및 대안](03-workspace-and-alternatives.ko.md) — 공유 드라이브, 채널·자동화, 데이터베이스 뷰, 대안 제품 선택.
4. [ServiceNow ITSM 및 플랫폼 사용법](04-servicenow-itsm.ko.md) — 전 화면 업무 흐름, 요청·인시던트·변경·문제·지식·SLA.
5. [ServiceNow 개발·통합·ITOM·CMDB](05-servicenow-platform-integration.ko.md) — 테이블, ACL, 스크립트, Flow Designer, REST/SOAP/MID, IRE, 운영.
6. [전자문서·통합 아키텍처·도입·운영](06-governance-and-adoption.ko.md) — DMS, 보존, 승인, 이벤트, 시스템 권한, 마이그레이션 및 테스트.

## 전제·설치·보안

SaaS 제품은 보통 tenant/instance를 프로비저닝하고 SSO·역할·그룹을 설정한다. 사내 설치형/관리형 제품은 지원 OS/DB·네트워크·라이선스·백업·업그레이드와 DR을 검토한다. Cloud와 Data Center를 혼용하지 않는다. 실제 운영 계정이 아닌 승인된 sandbox로 시작하고, 데모에 실제 고객·인사·재무 데이터를 사용하지 않는다. 관리자·운영자·개발자·요청자·감사자 권한은 분리한다.

화면 경로는 제품 릴리스, 구독, 역할, 언어 및 UI 개편에 따라 달라진다. 아래는 공식 문서와 일반적 화면을 바탕으로 한 실무 진입 지도이며, 해당 tenant에 모든 메뉴가 표시된다는 보장은 없다. 제품별 관리자 도움말, REST API Explorer, 권한 및 라이선스 목록에서 설치된 기능을 확인한다. 모든 제품을 실제 로그인·설치·검증한 것은 아니다.

## 수준별 역량

- Junior: 화면 탐색, 작업 생성·조회·문서 작성·버전 복원, 공유 범위 확인.
- Senior: 업무 상태 머신, JQL/REST, ITSM SLA, 문서 접근·승인 검증, 장애 진단.
- Staff/Principal: 분산 승인·중복 이벤트·다중 SaaS 일관성, CMDB 품질, 검색 ACL, 마이그레이션·운영 설계.
- Enterprise Architect: system of record, RACI, TCO, 데이터 주권, 계약/탈출 전략, 재해복구, 데이터 보존 정책과 감사 기준.

공식 참고: [ServiceNow](https://www.servicenow.com/products.html), [Atlassian](https://www.atlassian.com/), [Microsoft 365](https://learn.microsoft.com/en-us/microsoft-365/), [Google Workspace](https://workspace.google.com/).
