# Docker, OCI images and registry management

[한국어](03-docker-and-container-registry.ko.md) · [Index](README.md)

## Build contract
Example assumes Spring Boot, Java 21, Maven Wrapper, Actuator health endpoints, runnable JAR named orders-api.jar, and a registry namespace already provisioned. Adapt versions and CPU architecture to the enterprise standard. Use dependency locks or verified BOMs, checksum-controlled downloads and approved base image digests.

```dockerfile
# Teaching tags: replace both base images with approved digests.
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B dependency:go-offline
COPY src/ src/
RUN ./mvnw -B verify

FROM eclipse-temurin:21-jre
WORKDIR /app
# pom.xml must set finalName to orders-api and package a runnable JAR.
COPY --from=build /src/target/orders-api.jar /app/app.jar
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]
```

Use a .dockerignore excluding .git, target, local environment files and credentials. Do not pass secrets through ARG or ENV; use BuildKit secret mounts for private dependencies. Docker daemon access is privileged: isolate build workers or use rootless builders; never mount a host Docker socket into arbitrary PR jobs.

## Immutable artifact publication

```bash
set -eu
IMAGE=registry.example.com/team/orders-api
TAG=$(git rev-parse HEAD)
# Authenticate with a scoped registry identity before this command.
docker buildx build --platform linux/amd64 --push \
  --tag "$IMAGE:$TAG" --metadata-file image.json .
DIGEST=$(jq -er '."containerimage.digest"' image.json)
printf '%s@%s\n' "$IMAGE" "$DIGEST" > image-ref.txt
docker buildx imagetools inspect "$(cat image-ref.txt)"
```

Store image-ref.txt, test report, build metadata, vulnerability results and SBOM as release evidence. Scan the final image, sign the digest and enforce admission policy before promotion. Treat tags as mutable unless registry policy enforces immutability. Do not overwrite or expire digests still referenced by production or rollback history.

## Registry choices and operations
GHCR integrates with GitHub; Harbor is an on-prem OCI registry option; managed cloud registry minimizes maintenance. Separate push and pull identities, use TLS and scoped repository policies, replicate to DR or isolated networks where required, test restore, set quota and garbage-collection schedules. Use a dependency proxy/cache for approved upstream artifacts. Configure imagePullSecrets or cloud workload/registry integration for Kubernetes without embedding credentials in manifests.

## Official references / 공식 출처
- [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/)
- [Docker build best practices](https://docs.docker.com/build/building/best-practices/)
- [Buildx build reference](https://docs.docker.com/reference/cli/docker/buildx/build/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** image permission or architecture error

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify docker info, auth and target CPU |
| Development/integration and diagnosis | inspect manifest and pull logs |
| Mitigation and recovery | use verified digest and reissue scoped credential |
| Exit and acceptance | pull and smoke test on target node |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
