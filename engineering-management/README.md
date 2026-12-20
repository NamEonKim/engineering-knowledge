# Engineering leadership and enterprise governance

[한국어](README.ko.md) · [Start here](../start-here/README.md)

Technical leadership turns uncertain requirements into owned decisions and measurable delivery. Define business outcome, stakeholder, service owner, change authority and operational responsibility before selecting tools. Record ADRs and risks, not only task status.

| Role | Decision | Evidence |
|---|---|---|
| Engineer | implementation and test | reviewed PR |
| Senior | API, failure and performance | design and test results |
| Staff | cross-team contracts and platform evolution | shared ADR, rollout and migration |
| Principal | portfolio-wide tradeoffs and reliability | strategy, risk and cost evidence |
| Architect | capability, governance and sequencing | target architecture, transition roadmap |

Run discovery → proof of value → pilot → rollout → operations handoff. For an illustrative migration, baseline lead time, incident frequency and cost before allocating investment. TCO = build + licences + infrastructure + support/on-call + training + migration + exit. Benefits must be measured rather than assumed. Set sunset and exit criteria, owners and review dates. Maintain a risk register with probability, impact, mitigation, owner and due date. Separate approval from execution for production and financial changes.

Use [standard templates](../templates/README.md), [ERP adoption](../enterprise-systems/erp/08-erp-implementation-strategy.md) and [platform engineering](../platform-engineering/README.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** unclear ownership and accumulating debt

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | agree owners, ADRs, on-call and investment budget |
| Development/integration and diagnosis | track repeat incidents, lead time, hotspots and change failures |
| Mitigation and recovery | assign ownership and prioritize debt by risks and evidence |
| Exit and acceptance | record owner, done criteria and review date |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
