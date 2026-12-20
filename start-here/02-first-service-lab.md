# 02. First Service Lab — HTTP, Database, Tests, Container

[한국어](02-first-service-lab.ko.md) · [Start here](README.md)

This is a **guided implementation blueprint**, not a prebuilt runnable sample. Set up a separate Spring Initializr Java 21 / Maven project with supported stable Spring Boot and Spring Web, Validation, JDBC, PostgreSQL Driver and Actuator. Check compatibility at [Spring Boot requirements](https://docs.spring.io/spring-boot/system-requirements.html).

Run `git --version`, `java -version`, `docker version`, `docker compose version` to verify tools. Create a local Compose PostgreSQL service bound to `127.0.0.1:5432` with a non-committed lab-only password, a health check and persistent volume. Initialize a migration (Flyway), a validated `POST /orders` endpoint, a service-level transaction boundary, a unique idempotency key, repository persistence and robust 400/409 responses. Use environmental secrets, not committed values. Implement unit tests and PostgreSQL integration tests using Testcontainers.

After implementation, run:

```bash
docker compose up -d db
./mvnw -B -ntp verify
./mvnw spring-boot:run
curl -i http://localhost:8080/actuator/health
```

Confirm successful and invalid order requests, database persistence, tests, logs and correlation IDs. Debug port conflicts, connection failures, migration permissions and duplicate requests. Never run destructive volume cleanup on valuable data. Do not treat these commands as production-ready or independently verified.

For a fuller walkthrough including example Compose configuration and sample API payload, read the [Korean edition](02-first-service-lab.ko.md). Continue with [architecture review](03-architecture-review.md) and [zero-to-production delivery](../cloud-devops/ci-cd/11-zero-to-production.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** port conflict or SQLite file permissions

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify Python, temp DB write access and port |
| Development/integration and diagnosis | inspect stderr, HTTP status and SQLite errors |
| Mitigation and recovery | use new temp port/DB; never use production data |
| Exit and acceptance | verify health, create and idempotent retry |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
