# Cloud & DevOps: learning and implementation entry point

[한국어](cloud-devops.ko.md) · [All paths](README.md)

## Introduction and prerequisites
OS/network, Git, build and identity. Start with [foundations](../foundations/README.md) and [system lifecycle](../start-here/01-system-lifecycle.md).

## System connections
PR → CI → artifacts → registry → GitOps → cluster → telemetry.

## Progression
- Foundation: establish tools, read-only checks and explain core terms.
- Professional: implement a small feature, build/test/run; use the guides below for setup and structure.
- Senior: Validate immutable promotions, trust isolation, rollout budgets, resource quotas, network policy and cluster recovery.
- Staff/Principal: compare tradeoffs, blast radius, cost and team ownership in an ADR; retain recovery and compatibility test evidence.
- Enterprise Architect: connect business KPI/SLO, security approvals, transition strategy, owners and investment outcomes.

## Complete existing documents (baseline commit)
- [CI/CD reference architecture and tool selection](../cloud-devops/ci-cd/01-cicd-reference-architecture.md)
- [GitHub repository management, webhooks and Actions](../cloud-devops/ci-cd/02-github-repository-and-webhooks.md)
- [Docker, OCI images and registry management](../cloud-devops/ci-cd/03-docker-and-container-registry.md)
- [Jenkins installation, agents and Pipeline as Code](../cloud-devops/ci-cd/04-jenkins-pipeline-and-agents.md)
- [Kubernetes deployment, networking and rollback](../cloud-devops/ci-cd/05-kubernetes-deployment-and-rollback.md)
- [Release promotion, approvals and GitOps](../cloud-devops/ci-cd/06-release-promotion-and-gitops.md)
- [Language-specific build, testing and dependency governance](../cloud-devops/ci-cd/07-language-build-and-dependency-standards.md)
- [Enterprise DevOps adoption without an existing platform](../cloud-devops/ci-cd/08-enterprise-devops-adoption-and-roi.md)
- [Custom internal developer platform design](../cloud-devops/ci-cd/09-custom-internal-developer-platform.md)
- [DevSecOps, air-gapped deployment and operations](../cloud-devops/ci-cd/10-devsecops-airgap-and-operations.md)
- [Docker installation by environment, Desktop menus and CLI](../cloud-devops/ci-cd/11-docker-installation-and-cli.md)
- [11. GitHub → CI → Registry → Kubernetes/GitOps: Zero to Production](../cloud-devops/ci-cd/11-zero-to-production.md)
- [Jenkins and GitHub environment setup, console and CLI](../cloud-devops/ci-cd/12-jenkins-github-installation-and-console.md)
- [Kubernetes, Helm and Argo CD installation and operating console](../cloud-devops/ci-cd/13-kubernetes-helm-argocd-install-and-cli.md)
- [Enterprise DevOps and CI/CD handbook](../cloud-devops/ci-cd/README.md)
- [Cloud Concepts Comparison Guide](../cloud-devops/cloud-platforms/cloud-concepts-comparison-guide.md)
- [Enterprise Network Operations: FQDN Governance, Credential Rotation, and Firewall Readiness](../cloud-devops/networking/enterprise-network-operations.md)
- [Enterprise monitoring history, NOC and technology landscape](../cloud-devops/observability/01-enterprise-monitoring-history-and-landscape.md)
- [Prometheus, Grafana and Alertmanager installation and usage](../cloud-devops/observability/02-prometheus-grafana-alertmanager.md)
- [Central logs, OpenTelemetry and APM](../cloud-devops/observability/03-logging-tracing-and-apm.md)
- [AIOps architecture, AI incident triage and safe remediation](../cloud-devops/observability/04-aiops-architecture-and-governed-automation.md)
- [Incident response, troubleshooting runbooks and disaster recovery](../cloud-devops/observability/05-incident-response-runbooks-and-dr.md)
- [Enterprise monitoring adoption: commercial, open-source and hybrid](../cloud-devops/observability/06-enterprise-adoption-commercial-and-hybrid.md)
- [Enterprise monitoring, observability and AIOps handbook](../cloud-devops/observability/README.md)

Next: [testing](../testing/README.md), [lab](../hands-on-labs/README.md), [templates](../templates/README.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** deploys to wrong environment

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check context, namespace, identity and gates |
| Development/integration and diagnosis | compare deployment logs and cluster revision |
| Mitigation and recovery | halt promotion and restore approved desired state |
| Exit and acceptance | verify per-environment smoke tests and approvals |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
