# Tutorials: learning and implementation entry point

[한국어](tutorials.ko.md) · [All paths](README.md)

## Introduction and prerequisites
Terminal, Git, HTTP. Start with [foundations](../foundations/README.md) and [system lifecycle](../start-here/01-system-lifecycle.md).

## System connections
Tool exercises support API validation and source control; never use production secrets.

## Progression
- Foundation: establish tools, read-only checks and explain core terms.
- Professional: implement a small feature, build/test/run; use the guides below for setup and structure.
- Senior: Record command inputs/outputs, reproduce failures and preserve reviewable commits; practice safe revert and token expiry.
- Staff/Principal: compare tradeoffs, blast radius, cost and team ownership in an ADR; retain recovery and compatibility test evidence.
- Enterprise Architect: connect business KPI/SLO, security approvals, transition strategy, owners and investment outcomes.

## Complete existing documents (baseline commit)
- [Postman API Testing and OAuth Token Automation](../tutorials/api-testing/postman-api-testing-oauth-token-guide.md)
- [Git Branch Workflow Guide](../tutorials/git-branch-workflow.md)

Next: [testing](../testing/README.md), [lab](../hands-on-labs/README.md), [templates](../templates/README.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** sample commands executed in production

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check sandbox, placeholders, rights and destructive potential |
| Development/integration and diagnosis | review target, dry-run and expected output |
| Mitigation and recovery | stop and recreate sandbox; approve actual changes separately |
| Exit and acceptance | verify reproducibility and untouched production |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
