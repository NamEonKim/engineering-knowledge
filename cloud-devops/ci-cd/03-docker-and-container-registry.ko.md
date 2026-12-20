# Docker·OCI 이미지·레지스트리 관리

[English](03-docker-and-container-registry.md) · [목차](README.ko.md)

## 빌드 계약
Spring Boot, Java 21, Maven Wrapper, Actuator 상태 엔드포인트, orders-api.jar 실행 JAR, 사전 준비된 레지스트리 네임스페이스를 전제로 한다. 버전과 CPU 아키텍처는 기업 표준에 맞춘다. 잠금 파일·검증된 BOM·체크섬·승인된 베이스 이미지 다이제스트를 사용한다.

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

.dockerignore에 .git, target, 로컬 환경 파일, 자격증명을 제외한다. ARG/ENV 대신 BuildKit secret mount를 사용한다. Docker 데몬 접근은 높은 권한을 의미하므로 빌드 워커를 격리하거나 rootless 빌더를 사용하고 임의 PR 작업에 호스트 소켓을 연결하지 않는다.

## 불변 산출물 게시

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

image-ref.txt, 테스트 결과, 빌드 메타데이터, 취약점 검사, SBOM을 릴리스 증적으로 보관한다. 최종 이미지 검사를 실시하고 다이제스트 서명·배포 승인 정책을 적용한다. 레지스트리에서 불변 정책을 설정하지 않으면 태그는 변경 가능하다. 운영 및 롤백에 필요한 다이제스트는 삭제하지 않는다.

## 레지스트리 선택과 운영
GHCR은 GitHub 연동, Harbor는 자체 구축 OCI 레지스트리, 클라우드 관리형 레지스트리는 유지보수 절감에 유리하다. 게시와 조회 계정을 분리하고 TLS·저장소별 권한·DR 복제·복구 훈련·용량 제한·GC 정책을 구성한다. 승인된 외부 산출물은 의존성 프록시 또는 캐시로 제공한다. Kubernetes는 imagePullSecrets 또는 클라우드 연동을 사용하고 매니페스트에 인증정보를 기록하지 않는다.

## Official references / 공식 출처
- [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/)
- [Docker build best practices](https://docs.docker.com/build/building/best-practices/)
- [Buildx build reference](https://docs.docker.com/reference/cli/docker/buildx/build/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 이미지 push/pull 권한·아키텍처 오류

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | docker info, registry 인증, 대상 CPU 확인 |
| 개발/통합·운영 진단 | docker buildx imagetools inspect IMAGE 및 pull 로그 확인 |
| 장애 시 완화·복구 | 태그 대신 검증 digest, 제한된 자격증명 재발행 |
| 종료 및 검수 | 대상 노드에서 pull 및 smoke test |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
