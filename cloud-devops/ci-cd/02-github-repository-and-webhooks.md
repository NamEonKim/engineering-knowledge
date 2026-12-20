# GitHub repository management, webhooks and Actions

[한국어](02-github-repository-and-webhooks.ko.md) · [Index](README.md)

## Repository convention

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

Use one repository per independently released service or a monorepo with path-aware tests and clear ownership. Put deployment configuration in a separate repository for GitOps. Protect main with PR reviews, required named checks, CODEOWNERS approval where needed, no force push and controlled emergency exceptions. Commit dependency lockfiles/wrappers and exclude local secrets. Release tags are useful labels; OCI digests are deployment identities.

## Connect GitHub to Jenkins
1. Install compatible GitHub Branch Source and Pipeline plugins on Jenkins LTS. Configure its canonical HTTPS URL and reverse proxy.
2. Register a GitHub App for the required repositories. Grant only the repository metadata, content read and status/check permissions required by the selected integration; webhook administration only if needed. Install it on selected repositories, configure the App credential in Jenkins (or narrowly scoped alternative).
3. Create a Multibranch Pipeline; select GitHub source, owner/repo, credentials, discovery strategy and Jenkinsfile path. Restrict fork PR trust. Run an initial scan.
4. Configure webhook URL (commonly https://ci.example.com/github-webhook/), JSON content and webhook secret using the chosen plugin's supported configuration. Subscribe to relevant push/PR events; check GitHub delivery response and Jenkins indexing logs. Validate signatures on the receiver; reject untrusted deliveries and deduplicate delivery IDs in custom receivers.
5. Open a PR, confirm a Jenkins check appears and set that observed name as required. Merge only when checks pass. Test a failed PR and verify it cannot publish or deploy.
6. If policy prevents inbound connections, use scheduled SCM scanning or a secured internal event relay; do not expose the controller administration interface.

## Optional Actions PR workflow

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

Replace SHA placeholders with actual reviewed action releases; no secret or write token is required. For untrusted PRs use hosted or isolated disposable runners without access to internal credentials; avoid executing fork code in privileged pull_request_target contexts. For cloud deployment prefer OIDC with repository/ref/environment restrictions. Enable environment rules where supported by the plan.

## Official references / 공식 출처
- [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [Webhook validation](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries)
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use)
- [GitHub Branch Source](https://plugins.jenkins.io/github-branch-source/)
- [Jenkins GitHub plugin](https://plugins.jenkins.io/github/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** missing or duplicate webhook

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check TLS, secret and event scope |
| Development/integration and diagnosis | correlate delivery IDs, responses and queue |
| Mitigation and recovery | rotate exposed secret, deduplicate and redeliver |
| Exit and acceptance | verify intended build per test PR |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
