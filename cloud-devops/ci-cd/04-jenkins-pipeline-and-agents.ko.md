# Jenkins 설치·에이전트·Pipeline as Code

[English](04-jenkins-pipeline-and-agents.md) · [목차](README.ko.md)

## 구축 순서
1. 지원 매트릭스에 맞는 Jenkins LTS와 Java를 선택하고 전용 VM 또는 지원 컨테이너에 설치한다. JENKINS_HOME 영속화, HTTPS, SSO/RBAC, 관리자 제한, 백업 암호화를 적용한다.
2. 컨트롤러 실행자 수를 0으로 설정한다. Git·JDK·Maven Wrapper를 지원하는 isolated-java21 일회성 검증 워커와 Docker Buildx·jq·레지스트리 권한을 갖는 trusted-buildx 워커를 분리한다. 격리 VM이나 rootless 빌더를 우선하고 레이블·쿼터·네트워크 정책을 검증한다.
3. 호환 Pipeline, GitHub Branch Source, Credentials Binding, JUnit 플러그인을 설치한다. 플러그인 버전을 관리하고 업그레이드를 검증하며 지원되는 설정은 Jenkins Configuration as Code로 관리한다.
4. 02 가이드의 GitHub 연동과 신뢰 릴리스 작업의 자격증명을 구성한다. PR과 릴리스는 별도 폴더/컨트롤러 또는 중앙 신뢰 파이프라인 정의로 격리한다. 브랜치 조건만으로 보안 경계가 성립하지 않는다. 신뢰되지 않은 Jenkinsfile은 단계를 바꾸거나 고권한 에이전트를 요청할 수 있다.
5. 작업 설정, 비밀 암호화 키(별도 보호), 플러그인 버전, 산출물의 백업과 복구를 구성한다. 큐·실패·용량·컨트롤러 상태·인증정보 회전을 모니터링한다.

## 신뢰된 소스 Multibranch Jenkinsfile 예제

```groovy
pipeline {
  agent none
  options { skipDefaultCheckout(); timeout(time: 30, unit: 'MINUTES') }
  stages {
    stage('Verify') {
      agent { label 'isolated-java21' }
      steps {
        checkout scm
        sh './mvnw -B verify'
      }
      post {
        always { junit testResults: '**/target/surefire-reports/*.xml',
                       allowEmptyResults: true }
      }
    }
    stage('Publish main') {
      when { beforeAgent true; branch 'main' }
      agent { label 'trusted-buildx' }
      environment { IMAGE = 'registry.example.com/team/orders-api' }
      steps {
        checkout scm
        withCredentials([usernamePassword(credentialsId: 'orders-registry-push',
            usernameVariable: 'REG_USER', passwordVariable: 'REG_PASS')]) {
          sh '''
            set +x
            set -eu
            export DOCKER_CONFIG=$(mktemp -d)
            trap 'rm -rf "$DOCKER_CONFIG"' EXIT
            printf '%s' "$REG_PASS" | docker login registry.example.com \
                --username "$REG_USER" --password-stdin
            docker buildx build --platform linux/amd64 --push \
                --tag "$IMAGE:$(git rev-parse HEAD)" --metadata-file image.json .
            digest=$(jq -er '."containerimage.digest"' image.json)
            printf '%s@%s\n' "$IMAGE" "$digest" > image-ref.txt
          '''
        }
        archiveArtifacts artifacts: 'image-ref.txt,image.json', fingerprint: true
      }
    }
  }
}
```

단계 실행 순서를 설명하는 예제다. 검색된 모든 Jenkinsfile이 신뢰되고 에이전트 권한이 격리될 때만 사용한다. 외부 PR은 레지스트리 자격증명·운영 접근·고권한 레이블이 없는 별도 검증 전용 작업에서 실행하고 보호된 main 병합 후 릴리스 작업을 실행한다. 이미지 게시 자체는 배포 승인이 아니다. 정확한 다이제스트 검사 및 서명 후 06 문서의 CD에서 증적을 사용한다. Maven 통합 테스트 리포트도 필요시 추가한다.

## 장애 대응
웹훅 2xx인데 작업 미실행: 브랜치 검색과 이벤트 확인. 대기: 레이블·실행자 용량 확인. 레지스트리 401: 계정 범위·저장소·토큰 수명 확인. Buildx 오류: 빌더 컨텍스트·플랫폼·네트워크 검증. 권한을 무조건 확대하지 않는다. Jenkins 업그레이드는 비운영 복원본에서 대표 파이프라인을 검증한다.

## Official references / 공식 출처
- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/jenkinsfile/)
- [Multibranch](https://www.jenkins.io/doc/book/pipeline/multibranch/)
- [SCM credential security](https://www.jenkins.io/doc/book/security/securing-org-folders-and-multibranch-pipelines/)
- [Credentials](https://www.jenkins.io/doc/book/security/credentials/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** agent offline·workspace 충돌

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | controller/agent Java 지원 조합·label·네트워크 확인 |
| 개발/통합·운영 진단 | Build Queue, executor, node log와 credential scope 확인 |
| 장애 시 완화·복구 | 별도 workspace 또는 ephemeral agent 사용, 실패 stage 재시도 전 부작용 확인 |
| 종료 및 검수 | 동시 빌드 격리·artifact 출처 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
