# Platform engineering: internal developer platform

[한국어](README.ko.md) · [CI/CD](../cloud-devops/ci-cd/README.md)

An IDP is a product serving developers, not a new orchestrator. Prerequisites: Git, CI/CD, IAM, container delivery and service ownership. Begin with one golden path: repository template → isolated CI → signed artifact → environment approval → GitOps → dashboard and on-call ownership.

## Control-plane contract
Service descriptor contains owner, repo, environment, data class, SLO and cost center. A release request contains immutable digest, target, provenance and idempotency key. Persist requested → validated → approved → deploying → healthy/failed; reconcile actual versus desired state. Never accept caller-provided credentials; authorize service/environment server-side. Queue worker identities must be scoped per tenant and environment.

## Design gates
Compare managed tools with a custom UI/API by developer onboarding time, platform uptime, release escape rates, total cost including on-call. Maintain template versions and an upgrade plan; do not overwrite customized repositories. Track time-to-first-deploy, failed-change rate, self-service success and adoption. Make manual escape paths audited and reversible. A platform outage must not break running data-plane workloads.

See [existing IDP architecture](../cloud-devops/ci-cd/09-custom-internal-developer-platform.md), [release flow](../cloud-devops/ci-cd/11-zero-to-production.md), [incident response](../operations/02-incident-response.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** golden path omits workload needs

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | agree workloads, escape hatch, SLO and responsibilities |
| Development/integration and diagnosis | inspect provisioning logs, support tickets and compatibility |
| Mitigation and recovery | retain versioned support and approved escape path |
| Exit and acceptance | verify onboarding, upgrade and tenant isolation |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
