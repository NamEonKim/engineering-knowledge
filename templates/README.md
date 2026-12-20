# Engineering documentation standard and templates

[한국어](README.ko.md) · [Learning paths](../learning-paths/README.md)

Apply these 20 sections to new or substantially revised technical guides. Mark N/A with reasons. Existing guides require individual auditing; do not assume full compliance.

1. Introduction and history
2. Problem and intended outcome
3. Prerequisites and learning path
4. Place in the system and dependency map
5. Internal architecture and runtime
6. OS/environment installation and version matrix
7. GUI menus and CLI with expected output
8. Project/repository layout and ownership
9. Configuration, secrets and environments
10. Dependency and supply-chain management
11. Implementation, examples and explanation
12. Tests and acceptance criteria
13. Integration, API and data contracts
14. CI/CD, rollout and evidence
15. Performance measurement and capacity
16. Security, identity and audit
17. Observability, SLO and ownership
18. Incident response, rollback, backup/restore
19. Enterprise selection, adoption and TCO
20. Advanced tradeoffs, labs and sources

## Review and evidence rules
For setup commands state OS, version, permissions, prerequisites, expected output, diagnosis and teardown. Distinguish executed, reviewed-only and untested examples. Link official versioned references. Label assumptions versus measurements; never include secrets. Keep claims, units and constraints aligned across languages.

## ADR
```text
Status / owner / date:
Context and measurable constraints:
Alternatives and rejected choices:
Decision and tradeoffs:
Validation and rollback:
Revisit trigger:
```

## Runbook
```text
Service, owners, SLO and scope:
Detection signal / severity:
Read-only diagnosis and expected evidence:
Approval and reversible mitigation:
Verification (business correctness + SLI):
Escalation, rollback and postmortem:
```

## Documentation change checklist
- [ ] Preserve existing content and paired-language links
- [ ] Commands, versions, expected output and execution evidence
- [ ] Identity, failure, recovery and cost review
- [ ] CI link/lab/site checks passed


## Installation, development, adoption and operational failure modes

**Representative failure mode:** checklist mistaken for evidence

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | record status, version, owner and N/A rationale |
| Development/integration and diagnosis | identify unsupported execution claims in review |
| Mitigation and recovery | label unexecuted examples as references and plan tests |
| Exit and acceptance | record CI and manual acceptance separately |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
