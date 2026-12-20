# 엔터프라이즈 도입·개발·배포 운영 검수 설계

[English](02-enterprise-adoption-delivery.md) · [DevOps 구현](../cloud-devops/ci-cd/11-zero-to-production.ko.md) · [장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md)

## 기존 기업에서 시작하는 순서

DevOps 플랫폼이 없어도 먼저 Git PR, 재현 빌드, 테스트 결과 보관, 승인된 배포와 rollback 절차부터 표준화한다. Jenkins/GitHub Actions를 이미 사용하는 환경은 폐기하지 않고 각 도구의 역할과 권한을 명확히 한다. 운영 서버에 CI runner를 설치해서 배포 권한을 공유하는 방식은 피한다.

| 단계 | 구현 산출물 | 예상 장애 및 중단 조건 |
|---|---|---|
| 0. 현행 조사 | 애플리케이션/JDK/DB/네트워크 inventory, owner, 릴리스·장애 baseline | 소유자 불명 또는 백업 미검증 → 전환 보류 |
| 1. 단일 pilot | repo, branch protection, reproducible build, unit/integration, artifact digest | 로컬만 성공, runner에서 의존성 실패 → lock/mirror 보강 |
| 2. delivery | registry, scan/SBOM, 승인 환경, Helm/GitOps 선언, rollback | 이미지 출처 불명, cluster 권한 과다 → 승격 차단 |
| 3. 관제 | SLI, log/trace correlation, synthetic probe, routing, runbook | 관제 경보 미전달·민감 데이터 수집 → rollout 보류 |
| 4. 확장 | self-service template, catalog, policy, quota, exception workflow | 기존 서비스와 템플릿 충돌 → opt-out/버전별 migration |
| 5. AIOps | shadow recommendation, 승인/실행 분리, audit, kill switch | 오탐/비승인 변경/정합성 저하 → 자동 조치 금지 |

## 언어·프레임워크 저장소 및 의존성

| 스택 | 저장소 핵심 구조 | 개발·검증 명령 예시 | 실패 위험 |
|---|---|---|---|
| Java/Spring Boot | src/main, src/test, pom.xml 또는 build.gradle, wrapper, DB migrations | `./mvnw -B verify`, 또는 `./gradlew check` | JDK mismatch, BOM 충돌, transaction/migration |
| Go | cmd/, internal/, go.mod, go.sum | `go mod verify`, `go test -race ./...` | CGO/OS·CPU 차이, data race |
| Python | src/, tests/, pyproject.toml, 도구별 lock | `python -m venv .venv`, `python -m pip check`, 프로젝트 test command | ABI, virtualenv, transitive drift |
| React/Vue/Angular | src/, tests/, package.json, package-lock.json (npm 선택 시) | `npm ci`, `npm run build`, 프로젝트 test script | Node/peer deps mismatch, browser cache, SSR |
| Flutter | lib/, test/, android/, ios/, pubspec.yaml, app lock | `flutter pub get`, `flutter analyze`, `flutter test` | SDK·native plugin·signing |
| 공통 | README, docs/ADR, CI config, infra manifest, ownership policy | clean runner build/test, scan, SBOM | secret 노출·의존성 미고정·환경 drift |

Windows에서는 wrapper .cmd/.bat 및 해당 shell을, macOS/iOS는 승인된 Xcode 도구를 사용한다. 지원 OS/런타임·버전은 각 프로젝트 기준이며 특정 최신 버전을 전제로 하지 않는다. 의존성 갱신은 전용 PR에서 compatibility/보안/라이선스 검토 후 승격하고, 공급망 incident 시 마지막 검증 artifact를 보존한다. 위 명령은 해당 프로젝트가 구성되어 있을 때의 참조이며 이번 작업에서 모든 프레임워크를 설치하거나 실행하지 않았다.

## CI → CD 계약

PR(읽기) → 신뢰할 수 있는 merge commit(빌드) → registry digest + SBOM → 정책 검수 및 승인 → deployment repo PR → GitOps reconciliation → synthetic business test → canary 확대. 같은 digest를 환경 간 승격하며 환경별 설정만 분리한다. DB migration은 expand/contract와 이전 application 호환을 검증한다. 빌드 실패 시 deployment stage 실행 금지, 운영 배포 실패 시 change freeze 또는 승인된 rollback/roll-forward. 개인정보/비밀을 artifact에 넣지 않는다.

## 기존 모니터링에서 AIOps 전환

SNMP/APM/로그·상용 관제와 Prometheus/Grafana/OTel을 함께 사용하는 경우 공통 service ID·UTC·severity·ownership mapping부터 적용한다. 관제 pipeline 자체의 health를 사용자 synthetic과 분리한다. AI는 처음에 과거 incident와 현재 telemetry를 분석하여 근거 있는 추천만 생성한다. 다음 단계에서도 allowlist, RBAC, dry-run, human approval, blast radius, rollback, kill switch, audit 없이는 자동 실행하지 않는다.

## 성공 기준과 비용

Change lead time, deployment frequency, failed deployment recovery time, change failure rate, 재작업률, MTTA/MTTR, 요청당 비용, 운영자 수동 개입을 동일 업무·기간·분모로 전후 비교한다. 30/60/90일은 예시 pilot 일정이며 성과 보장이 아니다. Enterprise Architect는 규제·데이터 경계·공급자 종속·지원 종료·복구 가능성·팀 역량을 ADR에 기록하고 측정 결과가 부족하면 다음 단계 승인을 보류한다.
