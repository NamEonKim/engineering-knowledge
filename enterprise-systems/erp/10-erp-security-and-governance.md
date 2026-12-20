# ERP Security, Internal Control and Governance

[한국어 버전](10-erp-security-and-governance.ko.md)

[Handbook index](README.md) · [Architecture](07-erp-system-architecture.md) · [Integration](11-erp-integration-and-automation.md)

ERP combines money, inventory and personal data. Security must cover confidentiality, data integrity, fraud prevention, availability and traceability, not just authentication.

## 1. Access-control mapping

| Control | Odoo | SAP |
|---|---|---|
| Authentication | Configured identity provider / supported SSO | Enterprise identity and supported SSO |
| Role | User groups | Business roles or PFCG roles depending on environment |
| Object permissions | Model access control (ACLs) | Authorization objects / business catalogs |
| Record-level isolation | Record rules, company scope | Organizational authorization and CDS DCL as applicable |
| Workflow | Server-side state/approval checks | Flexible Workflow and business authorizations |
| Technical identities | Restricted integration accounts | Communication users/arrangements or technical roles |

For Odoo, model ACLs are additive; record rules have their own global/group combination semantics. Hiding a button is not authorization. For SAP, app navigation/catalog access is not equivalent to back-end access or CDS authorization. Test direct API calls as well as UI.

## 2. Segregation of duties

| Activity | Requester | Approver | AP specialist | Treasury | Auditor |
|---|---|---|---|---|---|
| Create purchase request | Yes | — | — | — | Read |
| Approve purchase | — | Yes | — | — | Read |
| Record supplier invoice | — | — | Yes | — | Read |
| Release payment | — | — | — | Yes | Read |
| Audit | — | — | — | — | Read |

Separate supplier bank-account maintenance from payment authorization. Re-approve material changes after original approval. Where very small businesses cannot fully segregate roles, require independent owner review, bank dual approval when available and daily reconciliation; document residual risk.

```mermaid
flowchart LR
  R[Requester] --> A[Independent approver]
  A --> F[Finance validation]
  F --> T[Treasury payment release]
  T --> B[Bank]
  B --> C[Reconciliation]
  C --> L[Audit evidence]
```

## 3. Threats and mitigations

| Threat | Controls | Test |
|---|---|---|
| Supplier bank account fraud | Independent verification, dual approval, audit | Attempt to change bank and pay as same user |
| Cross-company leak | Entity-scoped authorization | User A queries company B via API |
| Stolen API key | Short-lived/scoped credentials, vault, rotation | Revoke and verify denied calls |
| Unauthorized payroll export | Separate HR permissions, export controls | Warehouse user attempts payroll export |
| Replay / duplicate payment | Idempotency key, payment batch uniqueness and reconciliation | Replay exact request |
| Ransomware or outage | Isolated backups, tested restoration, least privilege | Restore and reconcile |
| Unapproved deployment | Peer review, transport/change control, rollback | Verify production change trail |

Use TLS in transit, supported at-rest encryption, secret vaults, MFA for privileged roles, patch management and monitored service accounts. Do not store production secrets or customer data in Git.

## 4. Privacy and audit

Maintain data inventory and retention schedule; minimize HR data and use masked synthetic test records. Design privacy-safe exports and purpose-bound access. Establish lawful processing and cross-border transfer review with legal/privacy teams. In Korea, consult the Personal Information Protection Commission and current applicable law; do not treat technical features as legal certification.

Record actor, timestamp, role, entity, transaction ID, old/new values when appropriate, approval/change reason and correlation ID. Restrict access and tampering; never log bank credentials, resident identifiers, secrets or raw payslips unnecessarily.

## 5. Governance gates

- Quarterly entitlement review, immediate access removal on departure and monitored emergency access.
- Annual and release-triggered SoD regression and penetration tests.
- Change requests with business owner, regression evidence, data impact and rollback.
- Recovery drills with measured RPO/RTO and financial reconciliation.
- Vendor due diligence for hosting, subprocessors, breach notification, exports and exit.
- AI extensions follow the separate policy in [integration and AI](11-erp-integration-and-automation.md).

## Official references

- [Odoo security reference](https://www.odoo.com/documentation/19.0/developer/reference/backend/security.html)
- [SAP ABAP Cloud FAQ](https://pages.api.community.sap.com/topics/abap/abap-cloud-faq)
- [SAP Help Portal](https://help.sap.com/)
- [Korea Personal Information Protection Commission](https://www.pipc.go.kr/eng/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** conflicting duties or missing audit

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | review SoD, emergency access and retention |
| Development/integration and diagnosis | inspect privilege changes, transaction audit and access review |
| Mitigation and recovery | revoke excess access and govern emergency access |
| Exit and acceptance | test prohibited combinations and audit completeness |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
