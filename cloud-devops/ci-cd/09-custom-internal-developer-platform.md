# Custom internal developer platform design

[한국어](09-custom-internal-developer-platform.ko.md) · [Index](README.md)

## Build or buy
Use off-the-shelf CI, registry and CD engines; build an orchestration layer only for missing enterprise workflows (ERP approvals, network zones, chargeback, service catalogue, internal provisioning). Backstage offers a developer portal framework with a software catalog and templates; it does not replace CI/CD or security controls. Compare managed platform, assembled open-source stack and bespoke portal on feature fit, compliance, total staffing cost, extensibility, support, upgrade risk and exit strategy. Avoid writing a new scheduler, secret vault or container registry.

```mermaid
flowchart TB
  U[Developer or operator] --> P[Portal React or Backstage]
  P --> API[Platform API Spring Boot or FastAPI]
  API --> I[SSO and policy]
  API --> DB[(PostgreSQL release ledger)]
  API --> Q[Queue and workers]
  Q --> GH[GitHub App adapter]
  Q --> J[Jenkins adapter]
  Q --> AR[Argo CD or GitOps adapter]
  GH --> E[Verified webhooks]
  J --> E
  AR --> E
  E --> API
  API --> O[Audit and observability]
```

## Implementation layout

```text
developer-platform/
  frontend/             # React/TypeScript or Backstage plugins
  api/                  # Spring Boot (Java) or FastAPI (Python)
  workers/              # Java/Python/Go integration workers
  adapters/github/
  adapters/jenkins/
  adapters/gitops/
  policies/             # authorization and policy-as-code
  templates/            # service skeletons
  db/migrations/
  infra/                # Terraform/IaC, Helm
  tests/contract/
  docs/runbooks/
```

Frontend: React/TypeScript dashboard, service ownership, release status, approval inbox, build logs via authorized links, version/digest, environment and cost. Backend: Java/Spring Boot or Python/FastAPI for REST, SSO, authorization and state. PostgreSQL stores request/approval/event history; queue workers call GitHub/Jenkins/Argo adapters; Terraform provisions infrastructure; Helm packages platform. Version API schemas, lock dependencies and run language-specific CI from guide 07.

## Release API and state machine

```http
POST /v1/release-requests
Authorization: Bearer <SSO access token>
Idempotency-Key: <unique request key>
Content-Type: application/json

{
  "serviceId": "orders-api",
  "environment": "staging",
  "imageDigest": "sha256:<64 hex characters>",
  "sourceCommit": "<full Git SHA>",
  "evidenceId": "<trusted build record>"
}
```

Validate actor and service ownership, allowlist registry/repo/environment, enforce digest syntax and derive verified build record server-side. Return 202 + release ID; same idempotency key and request returns prior ID, conflicting payload returns 409. Never accept arbitrary Jenkins job names, k8s commands or callback URLs from clients. Persist request and outbox event atomically; deduplicate webhook delivery IDs and validate webhook signatures. Workers use restricted service identities, exponential backoff, dead-letter queue and bounded retries. Reconcile status with authoritative systems rather than assuming callback delivery.

```mermaid
stateDiagram-v2
  [*] --> Requested
  Requested --> Verified
  Requested --> Rejected
  Verified --> AwaitingApproval
  AwaitingApproval --> Approved
  AwaitingApproval --> Rejected
  Approved --> Deploying
  Deploying --> Succeeded
  Deploying --> Failed
  Failed --> RollbackRequested
  RollbackRequested --> RolledBack
  RollbackRequested --> RecoveryFailed
```

Enforce independent approver, prevent self-approval where required, bind approval to exact digest/environment and expire on change. Maintain append-only audit events (actor, operation, target, timestamp, before/after, correlation ID); secrets never appear in logs. Add per-environment concurrency lock and re-check current state before action. Avoid storing raw provider tokens in application DB.

## MVP and tests
MVP: catalog, one Java template, pipeline link, staging release and audited production request. Next: reusable templates for Python/Node, policy integration, metrics and approvals, multi-cluster/ERP connectors. Use contract tests with mocked provider APIs; sandbox integration tests for webhook replay, duplicate requests, timeout, unauthorized target, approval bypass, stale release, rollback failure and provider outages. Measure developer satisfaction and adoption; do not build a portal merely to duplicate Jenkins UI.

## Python API input model
This illustrates validation only; implement authentication, authorization, persistence and orchestration separately.

```python
# Pydantic v2: input validation only, not an authorization boundary.
from typing import Literal
from pydantic import BaseModel, Field

class ReleaseRequest(BaseModel):
    serviceId: str = Field(pattern=r"^[a-z][a-z0-9-]{1,62}$")
    environment: Literal["staging", "production"]
    imageDigest: str = Field(pattern=r"^sha256:[0-9a-f]{64}$")
    sourceCommit: str = Field(pattern=r"^[0-9a-f]{40}$")
    evidenceId: str = Field(min_length=1, max_length=128)

# After SSO authentication in the API:
# 1. Authorize actor for service/environment.
# 2. Verify evidence matches source, trusted CI and digest.
# 3. Persist request + unique idempotency key + outbox atomically.
# 4. Return request ID; worker deploys only after policy/approval.
```

## Official references / 공식 출처
- [Backstage overview](https://backstage.io/docs/overview/what-is-backstage/)
- [GitHub webhook validation](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries)
- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)
- [Argo CD CI automation](https://argo-cd.readthedocs.io/en/stable/user-guide/ci_automation/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** template drift or platform blocks teams

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define supported versions, catalog and ownership |
| Development/integration and diagnosis | inspect template output diff and support tickets |
| Mitigation and recovery | version template releases and provide opt-out/migration |
| Exit and acceptance | test new service and existing-service regression |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
