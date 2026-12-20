# 개발 언어별 빌드·테스트·라이브러리 표준

[English](07-language-build-and-dependency-standards.md) · [목차](README.ko.md)

## 파이프라인 계약
| 기술 스택 | 빌드 도구 | 검증 명령(프로젝트별 조정) | 재현성 | 산출물 |
|---|---|---|---|---|
| Java/Spring Boot | Maven/Gradle wrapper | ./mvnw -B verify | pom.xml/BOM, wrapper checksum | runnable JAR |
| TypeScript/React/Vue | npm | npm ci && npm run build | package-lock.json | dist/ |
| Python/FastAPI | pip/uv | python -m pytest | hash-pinned requirements or uv.lock | wheel/OCI |
| Go | Go toolchain | go test ./... && go build ./... | go.mod + go.sum | binary |
| .NET | dotnet SDK | dotnet restore --locked-mode; dotnet test --no-restore | packages.lock.json | published directory |
| ABAP | ADT/ATC, supported transport tooling | ATC checks + ABAP Unit | released objects/transports | transport request |

언어별 단위 테스트 이후 일회성 DB/테스트 컨테이너 기반 통합 테스트, 계약 테스트, 마이그레이션을 검증한다. React/Vue 정적 파일은 웹 서버 컨테이너 또는 CDN, Node SSR은 별도 런타임을 사용한다. ABAP은 일반적으로 Docker 이미지가 아니라 SAP 전송 거버넌스를 적용한다. AI Python은 GPU 전용 러너와 모델 버전 검증이 필요할 수 있다.

## 라이브러리 및 저장소 표준
Maven/npm/PyPI/NuGet/Go 등 기업 아티팩트 프록시에 승인된 원격 저장소·캐시 무결성·읽기/게시 권한을 적용한다. 지원되는 생태계에서 전이 의존성도 잠그고 빌드 도구·베이스 이미지를 고정한다. 자동 업데이트 PR과 취약점 악용 가능성·노출도 기반 우선순위를 적용한다. 소스·합성 테스트 데이터·빌드 정의·Dockerfile·오너십·런북은 함께 보관하고 비밀 값·모델 바이너리·배포 상태는 분리한다. 신뢰영역 및 잠금 파일 해시별 캐시를 나누어 PR 오염을 방지한다.

## 공통 파이프라인 개발
공통 라이브러리는 stack, test profile, image path 등 타입이 지정된 입력을 받고 버전·계약 테스트·검토된 릴리스 고정을 적용한다. 신뢰된 Jenkins Shared Library는 고권한 코드 실행이 가능하므로 플랫폼 담당자만 수정한다. 특수 프로젝트에 검토된 확장 지점을 제공하고 이용 데이터를 기반으로 개선한다. 보안 검사를 우회할 수 없어야 한다.

## 명령 예제

```bash
# Java
./mvnw -B verify
# Node
npm ci
npm run test --if-present
npm run build
# Python: isolated venv, requirements with hashes
python -m pip install --require-hashes -r requirements.txt
python -m pytest
```

운영 표준에서는 선택적 테스트가 아니라 실제 테스트를 강제한다. 명령은 각 언어의 별도 예제이며 하나의 실행 스크립트가 아니다. 체크섬, 테스트 보고서, 의존성 목록을 릴리스 증적으로 게시한다.

## Official references / 공식 출처
- [Jenkins shared libraries](https://www.jenkins.io/doc/book/pipeline/shared-libraries/)
- [Docker build best practices](https://docs.docker.com/build/building/best-practices/)
- [GitHub secure use](https://docs.github.com/en/actions/reference/security/secure-use)
