# Jenkins installation, agents and Pipeline as Code

[한국어](04-jenkins-pipeline-and-agents.ko.md) · [Index](README.md)

## Setup checklist
1. Choose supported Jenkins LTS and Java runtime according to its support matrix. Install in a dedicated VM or supported container deployment with durable JENKINS_HOME; use HTTPS, SSO/RBAC, restricted admin and backup encryption.
2. Set built-in controller executors to zero. Create disposable isolated-java21 test workers (Git, JDK, Maven Wrapper network access); create separate trusted-buildx workers (Docker Buildx, jq, scoped registry access). Prefer isolated VM or rootless builders. Verify labels, quotas and agent network rules.
3. Install Pipeline, GitHub Branch Source, Credentials Binding and JUnit plugins with compatible versions; pin and test plugin upgrades. Manage approved configuration through Jenkins Configuration as Code where plugins support it.
4. Configure the GitHub integration in guide 02 and credentials for the trusted release job. Use separate Jenkins folders/controllers or trusted centrally managed pipeline definitions for release and PR builds. A branch condition is NOT a credential boundary: untrusted Jenkinsfiles can modify their steps and request privileged agents.
5. Establish backup/restore of job configuration, secret encryption keys (protected separately), plugin versions and artifacts. Monitor queue, agent failures, capacity, controller health and credential rotation.

## Example: trusted-source Multibranch Jenkinsfile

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

The file demonstrates stage ordering. Use it only where all discovered Jenkinsfiles are trusted and agent permissions enforce isolation. For external PRs use a separate validation-only job with no registry credential, no production access and no trusted agent labels; after protected main merges trigger the release job. Image publication is not deployment approval: scan/sign the exact digest, and make CD consume the evidence in guide 06. Configure Maven integration test reports as applicable.

## Troubleshooting
Webhook 2xx but no job: inspect branch discovery/indexing and configured event types. Pending job: labels/executor capacity. Registry 401: verify credential scope, namespace and token TTL. Buildx failures: validate builder context, platform and network; never fix by granting global privileges. For Jenkins upgrades, restore a copy into nonproduction and run representative pipelines before production rollout.

## Official references / 공식 출처
- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/jenkinsfile/)
- [Multibranch](https://www.jenkins.io/doc/book/pipeline/multibranch/)
- [SCM credential security](https://www.jenkins.io/doc/book/security/securing-org-folders-and-multibranch-pipelines/)
- [Credentials](https://www.jenkins.io/doc/book/security/credentials/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** offline agent or workspace collision

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check supported Java, labels and connectivity |
| Development/integration and diagnosis | inspect queue, executor, node log and credential scope |
| Mitigation and recovery | isolate workspace or use ephemeral agent; check side effects before retry |
| Exit and acceptance | verify concurrent build isolation and artifact provenance |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
