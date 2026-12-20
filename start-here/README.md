# Start Here: Enterprise Engineering

[한국어](README.ko.md) · [Repository index](../README.md)

This is the entry point for readers new to the repository. **It is documentation, not a runnable application.** Learn the whole system before selecting a technology: requirements → architecture decision record → source and API contracts → local development → tests → CI/CD → immutable deployment → observability → incident response.

## Recommended path

1. Read [System Lifecycle](01-system-lifecycle.md) for request, data, and deployment flows.
2. Complete the [First Service Lab](02-first-service-lab.md) in a separate practice project.
3. Review the [Architecture and Production Gate](03-architecture-review.md).
4. Follow [Zero to Production CI/CD](../cloud-devops/ci-cd/11-zero-to-production.md) for the supply chain.
5. Follow the [Operations handbook](../operations/README.md) and [Incident Response](../operations/02-incident-response.md).
6. Deepen by domain: [Spring Boot](../backend/java/spring-boot/spring-boot-practical-guide.md), [ERP](../enterprise-systems/erp/README.md), and [NVIDIA AI](../ai-engineering/nvidia/README.md).

**Before making changes:** identify service owners, data classification, non-functional requirements, SLO, RTO/RPO, access boundaries, rollback path, and recovery evidence. Examples are references, not validated production deployments.

A complete topic must explain **why, prerequisites, architecture and trust boundaries, version compatibility, commands and expected results, tradeoffs, security, capacity, failure modes, recovery, and verification**. Favor reproducible examples and documented caveats over lists of technologies.

## Extended learning path

[Domain introductions, prerequisites and advanced paths](../learning-paths/README.md) · [Runnable lab](../hands-on-labs/README.md) · [Documentation standard](../templates/README.md)
