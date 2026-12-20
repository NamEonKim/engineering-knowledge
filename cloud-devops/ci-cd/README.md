# Enterprise DevOps and CI/CD handbook

## New to the complete delivery system?

Read [GitHub → CI → Registry → Kubernetes/GitOps: Zero to Production](11-zero-to-production.md) for prerequisites, trust boundaries, diagnostic commands, deployment and rollback. Also follow [Start Here](../../start-here/README.md) and [Operations](../../operations/README.md).


[한국어](README.ko.md)

A practical guide for connecting GitHub, Jenkins, Docker, Kubernetes and GitOps, including greenfield adoption and internal platform development.

## Contents
- [CI/CD reference architecture and tool selection](01-cicd-reference-architecture.md)
- [GitHub repository management, webhooks and Actions](02-github-repository-and-webhooks.md)
- [Docker, OCI images and registry management](03-docker-and-container-registry.md)
- [Jenkins installation, agents and Pipeline as Code](04-jenkins-pipeline-and-agents.md)
- [Kubernetes deployment, networking and rollback](05-kubernetes-deployment-and-rollback.md)
- [Release promotion, approvals and GitOps](06-release-promotion-and-gitops.md)
- [Language-specific build, testing and dependency governance](07-language-build-and-dependency-standards.md)
- [Enterprise DevOps adoption without an existing platform](08-enterprise-devops-adoption-and-roi.md)
- [Custom internal developer platform design](09-custom-internal-developer-platform.md)
- [DevSecOps, air-gapped deployment and operations](10-devsecops-airgap-and-operations.md)

## Before applying
Code and architecture are reference examples, not runtime-tested in a live Jenkins/Kubernetes environment. Replace fictional registries/apps, action SHAs and image digests with approved values. Validate supported versions, network, identities and policy locally. See also [Git branching](../../tutorials/git-branch-workflow.md), [DevOps logs](../../troubleshooting/devops-log-commands.md), and [NVIDIA GPU/Kubernetes](../../ai-engineering/nvidia/03-gpu-infrastructure-and-kubernetes.md).

## Environment installation and operations labs

- [Docker installation by environment, Desktop menus and CLI](11-docker-installation-and-cli.md)
- [Jenkins and GitHub environment setup, console and CLI](12-jenkins-github-installation-and-console.md)
- [Kubernetes, Helm and Argo CD installation and operating console](13-kubernetes-helm-argocd-install-and-cli.md)

[Monitoring, NOC and AIOps handbook](../observability/README.md)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** CI and CD privileges mixed

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | separate PR and deployment identities, approvals and environments |
| Development/integration and diagnosis | inspect untrusted PR secret access and provenance |
| Mitigation and recovery | revoke deployment privileges and separate trusted stage |
| Exit and acceptance | verify PR cannot deploy and approved release can |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
