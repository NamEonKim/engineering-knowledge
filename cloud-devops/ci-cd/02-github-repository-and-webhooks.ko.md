# GitHub 저장소·웹훅·Actions 구성

[English](02-github-repository-and-webhooks.md) · [목차](README.ko.md)

## 저장소 표준

```text
orders-api/
  src/main/java/
  src/test/java/
  pom.xml
  mvnw
  .mvn/wrapper/
  Dockerfile
  .dockerignore
  Jenkinsfile
  k8s/base/
  .github/CODEOWNERS
  .github/workflows/pr-check.yml
  README.md
```

독립 릴리스 서비스별 저장소 또는 경로 기반 테스트와 오너십이 명확한 모노레포를 사용한다. GitOps는 배포 설정 저장소 분리를 고려한다. main에 PR 리뷰, 필수 상태 검사, 필요한 CODEOWNERS 승인, 강제 푸시 금지, 비상 예외 승인을 설정한다. 의존성 잠금 파일과 래퍼를 커밋하고 비밀정보는 제외한다. 태그는 라벨이며 배포 식별자는 OCI 다이제스트다.

## GitHub와 Jenkins 연결
1. Jenkins LTS에 호환되는 GitHub Branch Source·Pipeline 플러그인을 설치하고 HTTPS 기본 URL 및 리버스 프록시를 설정한다.
2. GitHub App을 등록하여 선택된 저장소에 설치한다. 메타데이터·소스 읽기·상태 보고에 필요한 권한만 부여하고 웹훅 관리 권한은 필요할 때만 추가한다. Jenkins에 App 자격증명을 등록한다.
3. Multibranch Pipeline을 생성하고 GitHub 소스, 조직·저장소, 자격증명, 브랜치 검색 정책, Jenkinsfile 경로를 설정한 뒤 최초 스캔한다. 포크 PR 신뢰 정책을 제한한다.
4. 선택한 플러그인의 지원 방식에 따라 웹훅 URL(일반적으로 https://ci.example.com/github-webhook/), JSON, 비밀키를 설정한다. push/PR 이벤트를 구독하고 GitHub 전송 응답 및 Jenkins 인덱싱 로그를 확인한다. 수신 시 서명을 검증하고 커스텀 수신기는 이벤트 ID 중복을 제거한다.
5. PR을 생성해 실제 Jenkins 상태 검사 이름을 확인한 후 필수 검사로 등록한다. 실패한 PR이 아티팩트 게시나 배포를 할 수 없는지 시험한다.
6. 외부 인바운드 금지 기업은 주기적인 SCM 스캔이나 보안 이벤트 릴레이를 사용한다. 컨트롤러 관리자 화면을 외부에 노출하지 않는다.

## 선택: Actions PR 검사

```yaml
name: PR verification
on:
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      # Replace with reviewed full commit SHAs before enabling.
      - uses: actions/checkout@REVIEWED_FULL_SHA
      - uses: actions/setup-java@REVIEWED_FULL_SHA
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - run: ./mvnw -B verify
```

SHA 자리표시자는 검토된 실제 액션 커밋으로 변경한다. 비밀정보와 쓰기 토큰은 필요 없다. 신뢰되지 않은 PR은 호스팅 또는 일회성 격리 러너에서 실행하고 권한 있는 pull_request_target에서 포크 코드를 실행하지 않는다. 클라우드 배포는 저장소·ref·환경을 제한한 OIDC와 플랜에서 지원하는 환경 승인 규칙을 사용한다.

## Official references / 공식 출처
- [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [Webhook validation](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries)
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use)
- [GitHub Branch Source](https://plugins.jenkins.io/github-branch-source/)
- [Jenkins GitHub plugin](https://plugins.jenkins.io/github/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** Webhook 미수신·중복 빌드

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | webhook TLS·secret·event scope 확인 |
| 개발/통합·운영 진단 | GitHub delivery ID·응답 상태·Jenkins queue 대조 |
| 장애 시 완화·복구 | secret 노출 시 회전; delivery ID 중복 제거 후 재전송 |
| 종료 및 검수 | 테스트 PR 한 건당 의도한 빌드 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
