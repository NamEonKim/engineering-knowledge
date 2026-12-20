# Language-specific build, testing and dependency governance

[한국어](07-language-build-and-dependency-standards.ko.md) · [Index](README.md)

## Pipeline contracts
| Stack | Build tool | Verification command (adapt to project) | Reproducibility | Output |
|---|---|---|---|---|
| Java/Spring Boot | Maven/Gradle wrapper | ./mvnw -B verify | pom.xml/BOM, wrapper checksum | runnable JAR |
| TypeScript/React/Vue | npm | npm ci && npm run build | package-lock.json | dist/ |
| Python/FastAPI | pip/uv | python -m pytest | hash-pinned requirements or uv.lock | wheel/OCI |
| Go | Go toolchain | go test ./... && go build ./... | go.mod + go.sum | binary |
| .NET | dotnet SDK | dotnet restore --locked-mode; dotnet test --no-restore | packages.lock.json | published directory |
| ABAP | ADT/ATC, supported transport tooling | ATC checks + ABAP Unit | released objects/transports | transport request |

Run language-specific unit tests, then integration tests with disposable databases or test containers, contracts and migrations. React/Vue static output can use a web server container or managed CDN; a Node SSR app needs its own runtime. ABAP releases are not normally Docker images; follow SAP transport governance rather than assuming the generic Kubernetes example applies. AI Python workloads may need distinct GPU runners and model registry/version checks.

## Dependency and repository standards
Use company artifact proxies (Maven, npm, PyPI, NuGet, Go as appropriate) with approved upstreams, cache integrity and scoped read/publish roles. Lock transitive dependencies where ecosystem supports it, pin build tools and base images, use automated update PRs and triage CVEs by exploitability and service exposure. Store source, test fixtures (synthetic only), build definition, Dockerfile, ownership and runbook together; separate secret values, model binaries and deployment state. Avoid caches that can be poisoned by untrusted PRs; namespace by trust and lockfile hash.

## Shared pipeline design
A shared pipeline library accepts typed parameters (stack, test profile, image path); version it like software, test with a contract matrix and pin consumers to reviewed releases. Trusted Jenkins shared libraries can execute privileged code: only platform maintainers may edit trusted library repositories. Keep a small escape hatch for specialized projects using a reviewed extension; collect usage to improve templates. Do not let each team bypass security tests.

## Example stage commands

```bash
# Java: wrapper and configured Maven repository mirror
./mvnw -B verify
# Node: package-lock.json required; tests defined by package.json
npm ci
npm run test --if-present
npm run build
# Python: in isolated venv, requirements must contain hashes
python -m pip install --require-hashes -r requirements.txt
python -m pytest
```

For production require actual tests instead of optional test scripts; example commands are separate stack alternatives, not a single script. Publish checksums, test reports and dependency inventory with release evidence.

## Official references / 공식 출처
- [Jenkins shared libraries](https://www.jenkins.io/doc/book/pipeline/shared-libraries/)
- [Docker build best practices](https://docs.docker.com/build/building/best-practices/)
- [GitHub secure use](https://docs.github.com/en/actions/reference/security/secure-use)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** local-CI dependency drift

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | pin wrapper/runtime/lock and mirror settings |
| Development/integration and diagnosis | compare dependency tree, checksum and compiler output in clean runner |
| Mitigation and recovery | restore lock and separately review vulnerable versions |
| Exit and acceptance | verify fresh build, tests and SBOM |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
