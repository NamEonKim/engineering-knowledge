# Spring Boot Professional Guide

> A practical reference for structuring, building, securing, deploying, and operating Spring Boot applications. Examples use placeholders and reserved example domains only; replace them with approved organization-specific values.

## 1. Choose a repository and module shape

Start with a modular monolith unless independent ownership, deployment, scaling, or failure isolation justify separate services. Organize code around business capabilities rather than creating one enormous package for each technical layer.

```text
orders-service/
├── build.gradle.kts                 # or pom.xml; keep one build system per artifact
├── gradlew / gradlew.bat             # checked-in Gradle Wrapper
├── src/
│   ├── main/
│   │   ├── java/com/example/orders/
│   │   │   ├── OrdersApplication.java
│   │   │   ├── order/                # domain, application, web, persistence
│   │   │   ├── customer/
│   │   │   └── shared/               # small, stable cross-feature contracts
│   │   └── resources/
│   │       ├── application.yaml
│   │       ├── static/               # public, versioned web assets only
│   │       ├── templates/            # server-rendered templates, if used
│   │       └── db/migration/         # reviewed, forward-only schema migrations
│   └── test/java/com/example/orders/
└── README.md
```

Keep the `@SpringBootApplication` class at the root package so component scanning covers the intended application. Within each feature, separate HTTP/API concerns, use cases, domain rules, and persistence where that separation improves clarity. Avoid a `common` package that becomes a dependency-free-for-all.

For a small product, one repository per deployable service is straightforward. A monorepo can work when teams share build/release tooling, but each service still needs a clear owner, build target, dependency boundary, deployment definition, and independent release history. Do not share mutable domain entities or a database schema as a shortcut between services.

## 2. Java files, resources, and artifacts

- Put production Java under `src/main/java`, tests under `src/test/java`, and package names under an organization-owned reverse-domain namespace.
- Put application configuration and classpath resources under `src/main/resources`. Spring MVC serves classpath resources from standard locations such as `/static` and `/public`; verify exact behavior against the Spring Boot version you run.
- Put only intentionally public, non-sensitive files in `static/`. Do not put uploaded files, private reports, certificates, keys, or environment configuration there.
- Store database schema changes as reviewed migrations (for example Flyway or Liquibase) and apply them as a controlled deployment step. Do not use ORM schema auto-update in production.
- Build one immutable JAR or container image; promote the same digest through test, staging, and production. Keep environment settings outside the artifact.

## 3. Gradle, Maven, and Nexus Repository

Use the Spring Boot dependency platform/BOM to align compatible Spring components. Commit the Gradle Wrapper or Maven Wrapper, select a supported JDK/build-tool combination, pin plugins, and review dependency updates. Avoid floating versions (`latest`, `1.+`, snapshots for releases); produce a dependency inventory/SBOM and scan it in CI.

The current Spring Boot system-requirements page lists the supported Java, Maven, and Gradle ranges. The example below follows that page's Spring Boot 4.2.0 release line; it is an example, not a recommendation to upgrade without compatibility testing. Boot 3.x and earlier releases can have different baselines, artifact names, and support windows.

### Gradle Kotlin DSL

```kotlin
// DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
plugins {
    // DOC: Configure the named Gradle dependency/plugin/repository rule at build time.
    java
    // DOC: Configure the named Gradle dependency/plugin/repository rule at build time.
    id("org.springframework.boot") version "4.2.0"
// DOC: Close the current class, function or expression scope.
}

// DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
dependencies {
    // DOC: Configure the named Gradle dependency/plugin/repository rule at build time.
    implementation(platform("org.springframework.boot:spring-boot-dependencies:4.2.0"))
    // DOC: Configure the named Gradle dependency/plugin/repository rule at build time.
    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    // DOC: Configure the named Gradle dependency/plugin/repository rule at build time.
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    // DOC: Configure the named Gradle dependency/plugin/repository rule at build time.
    testImplementation("org.springframework.boot:spring-boot-starter-test")
// DOC: Close the current class, function or expression scope.
}

// DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
dependencyLocking {
    // DOC: Configure the named Gradle dependency/plugin/repository rule at build time.
    lockAllConfigurations()
// DOC: Close the current class, function or expression scope.
}
```

Use a version catalog (`gradle/libs.versions.toml`) to make versions and aliases visible across modules. Catalogs centralize requested versions but do not by themselves enforce the final selected dependency graph; use dependency constraints/platforms and lock resolved versions. Review and update lockfiles with dependency changes. Useful checks include `gradlew.bat clean test bootJar` on Windows and `./gradlew clean test bootJar` on Unix-like systems.

### Maven

```xml
<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>4.2.0</version>
  <relativePath/>
</parent>
<properties>
  <java.version>21</java.version>
</properties>
<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
  </dependency>
</dependencies>
```

The Boot parent manages dependency and plugin versions; if you cannot inherit it, import the matching `spring-boot-dependencies` BOM in `dependencyManagement` and configure the Boot Maven plugin. Use Maven Wrapper (`mvnw.cmd clean verify` on Windows or `./mvnw clean verify` on Unix-like systems). `dependencyManagement` controls versions when dependencies are declared; it does not add those dependencies by itself.

### Nexus Repository operating pattern

Use an internal Nexus Repository Manager (or an approved equivalent) with:

1. **Proxy repositories** for approved upstream repositories, with caching and policy controls.
2. **Hosted repositories** for organization-built releases and a separate snapshot channel if snapshots are needed.
3. **A group repository** as the single dependency download endpoint for developer and CI builds.
4. Separate read-only consumer identities from artifact-publishing identities; restrict publishing to CI or release automation.
5. Immutable release coordinates, retention/cleanup rules, audit logging, TLS, backups, and tested recovery for the repository manager.

Point builds to the organization's group endpoint rather than directly to Maven Central. For example, a Gradle `settings.gradle.kts` can enforce a single approved source:

```kotlin
// DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
dependencyResolutionManagement {
    // DOC: Configure the named Gradle dependency/plugin/repository rule at build time.
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    // DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
    repositories {
        // DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
        maven {
            // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
            url = uri("https://nexus.example.invalid/repository/maven-group/")
        // DOC: Close the current class, function or expression scope.
        }
    // DOC: Close the current class, function or expression scope.
    }
// DOC: Close the current class, function or expression scope.
}
```

For Maven, a user/global `settings.xml` can mirror all repositories through the same group (ensure the group also proxies the plugins your build needs):

```xml
<mirrors>
  <mirror>
    <id>nexus-group</id>
    <mirrorOf>*</mirrorOf>
    <url>https://nexus.example.invalid/repository/maven-group/</url>
  </mirror>
</mirrors>
```

Use a separate hosted release endpoint for publishing; do not publish artifacts to the dependency group or allow developers' builds to overwrite releases.

Do not put Nexus passwords or tokens in `build.gradle`, `pom.xml`, committed `settings.xml`, repository URLs, or logs. Inject short-lived or rotated credentials through the CI secret store; for local publishing, use a user-owned settings file outside the repository with restrictive file permissions. Configure Maven mirror and server IDs in user/global settings, or Gradle credentials from an approved secret provider. Do not disable artifact signature/checksum validation or allow arbitrary public repositories to bypass the managed group.

## 4. YAML profiles, configuration precedence, and secrets

Keep non-secret defaults in `application.yaml`; use `application-dev.yaml`, `application-test.yaml`, and `application-prod.yaml` only for intentional behavioral differences. Activate the profile at runtime rather than baking an environment choice into the JAR. Bind related settings with typed `@ConfigurationProperties` and validate required values on startup.

Spring Boot configuration precedence is version-specific. In the current reference, command-line options, `SPRING_APPLICATION_JSON`, Java system properties, environment variables, and external config data can override packaged defaults; profile-specific and external files have their own ordering. Check the exact ordering for the deployed Boot version and do not assume a YAML file is the final authority.

Example committed configuration:

```yaml
spring:
  datasource:
    url: ${DB_URL}
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
  jpa:
    open-in-view: false
```

In production, supply `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` from an identity-aware secret manager or orchestrator secret mount. Spring Boot supports configuration trees; a mounted directory can be imported with `SPRING_CONFIG_IMPORT=configtree:/run/secrets/` where the files are named after property keys. Configure the runtime so missing required secrets fail startup; do not use a production default password. Avoid placing secrets in command-line arguments, container image layers, crash dumps, CI logs, tickets, or `SPRING_APPLICATION_JSON`.

**Never store a credential in YAML, source control, a database table, or a secret-looking but reversible encoding.** A database may store a secret-manager reference and ownership metadata, not the secret value. For human passwords, store a purpose-built salted password hash, not plaintext or an encrypted password that the application can routinely decrypt.

### Database identities and permissions

- Create a distinct runtime identity per application/environment. Grant only the required schema/table operations; do not run the application as the database owner, superuser, or migration administrator.
- Use a separate, short-lived migration identity in deployment automation. Restrict its network access and revoke/disable it after migrations when feasible.
- Prefer workload identity or short-lived/dynamic credentials. Rotate static credentials through an orchestrated overlap/test/revoke process; audit access and immediately rotate credentials suspected of exposure.
- Use TLS to the database where supported, verify the server identity, and restrict network access to the application subnets/security groups.
- If users need database accounts, do not implement a general-purpose password vault in application tables. Use an identity provider and delegated DB identity; if a use case truly requires secrets, store them in a dedicated secret manager with audited least-privilege access.

## 5. FQDN, DNS, and database endpoints

Use stable fully qualified domain names (FQDNs), not hard-coded addresses, for public services and private service/database endpoints. Example names: `orders.dev.example.invalid`, `orders.test.example.invalid`, `orders.prod.example.invalid`, and `orders-db.prod.internal.example.invalid`. `.invalid` is reserved for examples; use domains owned by your organization in real deployments.

- Keep development, test, and production DNS zones and records distinct. Use private DNS for private databases; do not publish their addresses in public DNS.
- Point application configuration to a stable service/cluster endpoint, not an individual database node or pod address. Set connection, query, and pool timeouts; plan for DNS caching and failover behavior.
- Align TLS certificate Subject Alternative Names (SANs) with the hostname clients actually use. Clients must verify the certificate chain and hostname; changing DNS is not a reason to disable verification.
- Document record ownership, TTL/change procedure, split-horizon behavior, and incident contacts. Never put usernames/passwords in a DNS name or JDBC URL.

Example (endpoint only; no credentials):

```text
jdbc:postgresql://orders-db.prod.internal.example.invalid:5432/orders?sslmode=verify-full
```

For PostgreSQL, `verify-full` checks both the certificate chain and requested hostname; confirm the JDBC driver and database certificate configuration for your deployed versions.

## 6. MSA boundaries and contracts

Split a modular monolith into services only when a bounded context has a real need for independent delivery, ownership, scaling, or failure isolation. Give each service a team owner, repository/build boundary, API/event contracts, data ownership, SLO, on-call runbook, and independent deployable artifact.

- A service owns its schema and writes its data. Other services call its API or consume its events; avoid shared-table writes and cross-service ORM relationships.
- Version HTTP and event contracts deliberately. Prefer additive changes, compatibility tests, consumer-driven contract checks where useful, and a deprecation window.
- Use synchronous calls for immediate answers; use events/queues for decoupled workflows. Apply deadlines, bounded retries with jitter, idempotency, backpressure, and dead-letter/replay controls.
- Avoid distributed transactions as the default. Use local transactions plus an outbox/inbox or saga when a workflow spans services; define reconciliation and compensation behavior.
- Keep shared libraries small and backward-compatible. Do not share service-internal domain models as a cross-service contract.

## 7. MyBatis versus JPA

| Choice | MyBatis | JPA / Spring Data JPA |
|---|---|---|
| Main abstraction | Explicit SQL statements and result mappings | Entity persistence context and repository/query abstractions |
| Good fit | SQL-heavy applications, hand-tuned queries, legacy schemas, precise mapping | Domain models with lifecycle/relationships and common CRUD/query patterns |
| Main cost | More SQL and mapping maintenance | Hidden SQL, persistence-context behavior, fetch planning, and ORM learning curve |
| Watch for | Dynamic SQL, parameter safety, result-map correctness, duplicated query logic | N+1 queries, lazy loading, flush/transaction boundaries, generated SQL and schema drift |

Pick from query complexity, team expertise, performance evidence, and data model—not fashion. Both approaches can issue poor SQL or expose data if used carelessly. Use versioned migrations and test against the production database engine/version.

MyBatis mapper example:

```xml
<select id="findById" resultType="com.example.orders.order.OrderRow">
  SELECT id, status, created_at
  FROM orders
  WHERE id = #{id}
</select>
```

`#{id}` binds a prepared-statement parameter. Never interpolate untrusted values with MyBatis `${...}`; for dynamic identifiers/order-by clauses, map user choices through a fixed allowlist.

JPA example:

```java
// DOC: Define a class/interface; methods and fields belong to this type.
public interface OrderRepository extends JpaRepository<Order, UUID> {
    // DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
    Optional<Order> findByExternalReference(String externalReference);
// DOC: Close the current class, function or expression scope.
}
```

Keep entity relationships intentional, return DTOs/projections for read APIs where appropriate, inspect generated SQL, set pagination and query limits, and add tests that catch N+1 and transaction-boundary mistakes. Do not expose entities as an accidental public API.

## 8. Web server, WAS, and database topology

Typical request path:

```text
Browser / API client
  -> public DNS
  -> WAF / load balancer / reverse proxy (web edge, TLS policy)
  -> Spring Boot application instances (embedded servlet container / WAS)
  -> private database endpoint (DB server/managed database)
```

The web edge handles ingress, TLS policy, request limits, routing, and sometimes static assets. Spring Boot commonly embeds its servlet container, so “WAS” is the application process plus embedded server; a separate traditional application server is optional, not mandatory. The database serves persistence and should sit behind private network rules, reachable only from authorized app/migration paths. Do not expose a DB port to the public internet.

Use separate dev, test, staging, and production accounts/networks/data. Local development can use a containerized disposable DB and local-only TLS certificates. CI tests should use isolated databases or ephemeral environments and synthetic data. Staging should resemble production in topology and policy without using production secrets or unnecessary real personal data.

## 9. TLS certificates and key lifecycle

“SSL” is commonly used as a colloquial name; configure modern TLS. Disable SSLv2/v3 and TLS 1.0/1.1; prefer TLS 1.3 and allow TLS 1.2 only for documented compatibility needs. Keep cryptographic policy in a maintained proxy, load balancer, JVM, or server configuration and verify it after changes.

- **Development:** use a local development CA/self-signed certificate that is trusted only by the developer's device/test environment. Never copy production keys.
- **Test/staging:** use a distinct non-production certificate and test renewal, hostname validation, and deployment behavior.
- **Production:** use an approved CA and automated certificate issuance/renewal where possible. Store private keys in a secret manager, HSM, or protected mounted volume—not the JAR, YAML, repository, or image. Restrict access, audit it, monitor expiry, and rehearse rotation/revocation.
- Prefer TLS termination at a managed edge. If traffic crosses an untrusted network after termination, re-encrypt to the application; use mutual TLS only when both sides need certificate-based client identity and the lifecycle is operationally supported.
- Keep hostname and certificate validation enabled. Never use trust-all managers, accept-all hostname verifiers, expired certificates, or production `curl -k` workarounds.

Spring Boot 4.2 supports named SSL bundles; mount the key/certificate outside the artifact and refer to paths, never commit the files:

```yaml
spring:
  ssl:
    bundle:
      pem:
        server:
          keystore:
            certificate: "file:/run/tls/tls.crt"
            private-key: "file:/run/tls/tls.key"
server:
  ssl:
    bundle: "server"
```

Whether TLS terminates here or at the edge is an architecture choice; do not configure both layers casually. Validate the Boot version, proxy behavior, certificate SANs, and health-check path together.

## 10. Secure delivery and operations runbook

1. **Build:** review changes, run unit/integration/contract tests, dependency and secret scans, license/SBOM policy, and schema migration checks. Build once from a trusted CI runner.
2. **Publish:** push an immutable, signed artifact/image to the controlled registry/repository. Record source revision, digest, dependency inventory, and provenance.
3. **Prepare:** deploy to test/staging with environment-specific secret references, network policy, TLS, resource limits, readiness/liveness checks, dashboards, and alerts. Exercise migration and rollback paths.
4. **Promote:** use the same artifact digest for production. Require approval for sensitive changes; use canary or rolling/blue-green deployment with explicit health and error-rate gates.
5. **Observe:** monitor request rate, error rate, p95/p99 latency, saturation, JVM/GC, thread and connection-pool waits, DB health/replication/locks, DNS errors, certificate expiry, and downstream dependencies. Redact tokens, passwords, personal data, and SQL parameters from logs.
6. **Back up and recover:** encrypt backups, separate backup credentials, keep copies isolated from production credentials, define RPO/RTO, and regularly test restore into an isolated environment. A backup not restored in a test is not a proven recovery plan.
7. **Rollback safely:** keep schema changes backward-compatible with old and new application versions using expand/migrate/contract. Roll back the application artifact when safe; for irreversible data changes, use a reviewed forward repair rather than assuming a database downgrade is safe. Confirm health after rollback.
8. **Respond and improve:** have an incident owner, access/audit trail, credential/certificate revocation path, communication plan, and a blameless post-incident action list. Limit production access to named, time-bound, approved identities.

## References

- [Spring Boot system requirements](https://docs.spring.io/spring-boot/system-requirements.html) and [externalized configuration](https://docs.spring.io/spring-boot/reference/features/external-config.html)
- Spring Boot [build systems, dependency management, and starters](https://docs.spring.io/spring-boot/reference/using/build-systems.html)
- Spring Boot [static content](https://docs.spring.io/spring-boot/reference/web/servlet.html#web.servlet.spring-mvc.static-content) and [SSL bundles](https://docs.spring.io/spring-boot/reference/features/ssl.html)
- Gradle [dependency locking](https://docs.gradle.org/current/userguide/dependency_locking.html) and [version catalogs](https://docs.gradle.org/current/userguide/version_catalogs.html); Maven [dependency mechanism](https://maven.apache.org/guides/introduction/introduction-to-dependency-mechanism.html) and [settings](https://maven.apache.org/settings.html)
- [Sonatype Nexus Repository product information](https://www.sonatype.com/products/sonatype-nexus-repository)
- OWASP [Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) and [Transport Layer Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html)
- MyBatis [SQL mapping XML](https://mybatis.org/mybatis-3/sqlmap-xml.html); Spring Data [JPA reference](https://docs.spring.io/spring-data/jpa/reference/jpa.html)
- IETF [RFC 9525: Service Identity in TLS](https://www.rfc-editor.org/rfc/rfc9525.html); pgJDBC [connection and SSL parameters](https://jdbc.postgresql.org/documentation/use/#ssl)

Recheck the official support matrix and migration notes before selecting or upgrading Spring Boot, Java, Gradle/Maven, JDBC drivers, database engines, or Nexus Repository versions.

## Installation, development, adoption and operational failure modes

**Representative failure mode:** bean creation failure or connection exhaustion

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | review JDK, BOM, profile and migrations |
| Development/integration and diagnosis | inspect startup cause, pool metrics and SQL traces |
| Mitigation and recovery | align dependencies, restore prior artifact with compatible schema |
| Exit and acceptance | verify tests, readiness, pool recovery and business transactions |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../../reference-architectures/02-enterprise-adoption-delivery.md)

## Additional practical deep dives

- [Complex SQL in MyBatis/JPA](../../../database/06-mybatis-jpa-complex-sql.md)

## Spring Boot Professional Guide

This guide covers the structure, delivery, security, and day-to-day operations of Spring Boot applications.

 - [한국어](spring_boot_professional_guide.ko.md)
- [Korean guide index](spring_boot_professional_guide.ko.md)

### Installation, development, adoption and operational failure modes

**Representative failure mode:** unsupported Java/Boot combination

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check requirements, BOM and JDK versions |
| Development/integration and diagnosis | inspect wrapper version, verification and startup errors |
| Mitigation and recovery | restore compatible JDK/BOM and upgrade in steps |
| Exit and acceptance | verify fresh build, health and DB integration |

### Additional practical deep dives
