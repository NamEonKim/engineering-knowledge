# Enterprise collaboration, document management and IT service management

[Korean](README.ko.md) · [Enterprise systems learning path](../../learning-paths/enterprise-systems.md)

## Intro

ERP owns finance, purchasing and inventory transactions; Git owns code changes; collaboration owns work and knowledge; ITSM owns service accountability, approvals and incident records; DMS/ECM owns document versions, retention and controls. Sharing a document link alone does not constitute auditable approval or incident response. Define the system of record and IDs per domain. Example: ServiceNow INC for incidents, Jira BUG for engineering work, GitHub PR for code changes, Confluence for knowledge, SharePoint for approved documents, Teams/Slack for notifications. Organizations need not adopt every product.

| Domain | Representative products | Main screens and functions |
|---|---|---|
| Project/work | Jira, Azure DevOps Boards, Microsoft Planner, Asana, monday.com, ClickUp, Trello | Tasks, Kanban/Scrum, timelines, dependencies, reports |
| Knowledge/wiki | Confluence, Notion, GitHub Wiki, GitLab Wiki, Wiki.js, BookStack | Spaces, pages, templates, search, history |
| DMS/ECM/files | SharePoint, OneDrive, Google Drive, Box, Dropbox Business, Nextcloud, Alfresco, OpenText | Libraries, metadata, versions, approvals, retention, sharing |
| Messaging/meetings | Teams, Slack, Google Chat/Meet, Zoom, Mattermost, Rocket.Chat | Channels, threads, meetings, notifications |
| ITSM/ESM | ServiceNow, Jira Service Management, BMC Helix ITSM, Freshservice, ManageEngine ServiceDesk Plus, Ivanti Neurons for ITSM | Requests, incident/problem/change, SLA, CMDB, catalog |
| Workflow/e-sign | Power Automate, ServiceNow Flow Designer, DocuSign, Adobe Acrobat Sign, BPA/RPA | Approval, signature, audit evidence |
| Korean collaboration | NAVER WORKS, Dooray!, JANDI, Flow | Organization, messaging, projects/tasks, files; verify contracted features |

## Learning order and screen-by-screen guides

1. [Jira, Confluence and Jira Service Management](01-atlassian.md) — projects, boards, JQL, workflows, pages, permissions, portal and APIs.
2. [Microsoft 365, SharePoint, Teams and Power Automate](02-microsoft-365.md) — sites, libraries, versions, approval, sharing, channels, Graph API.
3. [Google Workspace, Slack, Notion and alternatives](03-workspace-and-alternatives.md) — shared drives, channels/automation, database views, product selection.
4. [ServiceNow ITSM and platform usage](04-servicenow-itsm.md) — screen workflows, requests, incident/change/problem, knowledge and SLA.
5. [ServiceNow development, integration, ITOM and CMDB](05-servicenow-platform-integration.md) — tables, ACL, scripts, Flow Designer, REST/SOAP/MID, IRE and operations.
6. [Document governance, integration architecture and adoption](06-governance-and-adoption.md) — DMS, retention, approvals, events, access, migration and testing.

## Prerequisites, setup and security

Provision SaaS tenants/instances, configure SSO, roles and groups. For self-hosted/managed tools review supported OS/DB, network, license, backups, upgrades and DR. Do not confuse Cloud and Data Center. Use approved sandboxes and synthetic data. Separate admin, operator, developer, requester and auditor responsibilities.

UI paths vary by release, subscription, role, locale and UI migration. These are practical entry points based on official documentation and common screens, not guarantees that every menu is visible in a tenant. Consult admin help, REST API Explorer and installed-feature/permission/license inventory. No actual login or installation of every product has been performed.

## Levels

- Junior: navigate, create/view tasks, author and restore documents, verify sharing.
- Senior: state machines, JQL/REST, ITSM SLAs, document access/approval and failure diagnosis.
- Staff/Principal: distributed approval, duplicate events, SaaS consistency, CMDB quality, search ACL and migration/operations.
- Enterprise Architect: system of record, RACI, TCO, data residency, contract/exit, DR, retention and audit.

Official references: [ServiceNow](https://www.servicenow.com/products.html), [Atlassian](https://www.atlassian.com/), [Microsoft 365](https://learn.microsoft.com/en-us/microsoft-365/), [Google Workspace](https://workspace.google.com/).
