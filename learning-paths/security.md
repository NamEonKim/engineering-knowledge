# Security: learning and implementation entry point

[한국어](security.ko.md) · [All paths](README.md)

## Introduction and prerequisites
Networking, identity, threat modeling. Start with [foundations](../foundations/README.md) and [system lifecycle](../start-here/01-system-lifecycle.md).

## System connections
Identity and policy span edge, app, data, build and operations.

## Progression
- Foundation: establish tools, read-only checks and explain core terms.
- Professional: implement a small feature, build/test/run; use the guides below for setup and structure.
- Senior: Authorize object and tenant server-side; validate token audience/expiry, rotate secrets, restrict tool execution and verify audit/incident readiness.
- Staff/Principal: compare tradeoffs, blast radius, cost and team ownership in an ADR; retain recovery and compatibility test evidence.
- Enterprise Architect: connect business KPI/SLO, security approvals, transition strategy, owners and investment outcomes.

## Complete existing documents (baseline commit)
- [Cybersecurity fundamentals](../security/01-cybersecurity-fundamentals.md)
- [Cybersecurity handbook index](../security/README.md)
- [AI Security Professional Guide](../security/ai_security_professional_guide.md)

Next: [testing](../testing/README.md), [lab](../hands-on-labs/README.md), [templates](../templates/README.md).

## Additional advanced guide

- [Identity and authorization](../security/02-identity-and-trust.md)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** authentication mistaken for authorization

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define identity, role/resource and tenant boundaries |
| Development/integration and diagnosis | compare allow/deny matrix and audit logs |
| Mitigation and recovery | revoke overbroad privileges and apply deny by default |
| Exit and acceptance | verify negative tests, expiration and tenant isolation |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
