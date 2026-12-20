# Jenkins and GitHub environment setup, console and CLI

[한국어](12-jenkins-github-installation-and-console.ko.md) · [Index / 목차](README.md)

## Set up Jenkins
- Linux Ubuntu: configure current signed LTS repository from official instructions; choose supported Java and start service. RHEL follows RPM repo instructions; validate java -version first.
- Windows: download MSI, choose supported JVM and a dedicated service account with Log on as a service, select port; verify Get-Service Jenkins in PowerShell. Do not use administrator for builds.
- macOS: official WAR with supported Java is a portable lab option (java -jar jenkins.war --httpListenAddress=127.0.0.1 --httpPort=8080).
- Container: persistent named volume, loopback port, separate agent containers; no host Docker socket. Kubernetes: use reviewed Jenkins Helm chart with persistent storage, resource limits, agent service account and network policies. For offline installation mirror LTS and exact plugin dependency closure.

```bash
# New Ubuntu lab: obtain approved current signing key (2026 example).
sudo apt update
sudo apt install -y wget fontconfig openjdk-21-jre
sudo mkdir -p /etc/apt/keyrings
sudo wget -O /etc/apt/keyrings/jenkins-keyring.asc https://pkg.jenkins.io/debian-stable/jenkins.io-2026.key
printf '%s\n' 'deb [signed-by=/etc/apt/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/' | sudo tee /etc/apt/sources.list.d/jenkins.list
sudo apt update
sudo apt install jenkins
java -version
sudo systemctl enable --now jenkins
sudo systemctl status jenkins --no-pager
sudo journalctl -u jenkins -n 100 --no-pager
# Initial setup on a newly installed controller only; keep password private.
sudo cat /var/lib/jenkins/secrets/initialAdminPassword
```


```bash
# LOCAL lab only (pin a tested release digest in actual deployments)
docker volume create jenkins_home
docker run -d --name jenkins-lab -p 127.0.0.1:8080:8080 \
  -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts-jdk21
docker logs --tail 100 jenkins-lab
docker exec jenkins-lab cat /var/jenkins_home/secrets/initialAdminPassword
curl -I http://127.0.0.1:8080/login
```

Initial browser setup: unlock with generated password, select reviewed plugins, create admin, set instance URL, enable SSO/RBAC, backup, controller executors zero. Configure actual agent labels and tools (JDK, Git, Buildx), not controller execution. For Windows/macOS clients use official Git installer or OS package manager; verify git --version; GitHub.com is hosted and doesn't need local server installation. GitHub Enterprise Server uses separate appliance deployment guide.

## Jenkins console menus
| Menu | Use |
|---|---|
| New Item | Pipeline, Multibranch, folder; choose Multibranch for branch discovery. |
| Dashboard / Build Queue / Build Executor Status | Inspect jobs, waiting labels and busy agents. |
| Job / Configure | SCM source, credential ID, Jenkinsfile path, triggers. |
| Build Now / Scan Multibranch Pipeline Now | Start a trusted job / discover branches; not equivalent actions. |
| Build History / Console Output | Read timestamps, stages, errors; never expose secrets. |
| Stage View (plugin-dependent) | Compare stage duration/failure. |
| Manage Jenkins / System, Tools | URL, global integrations, approved JDK/Maven tools. |
| Plugins / Nodes / Credentials | Compatible versions, agents, scoped secret IDs; restricted admin access. |
| Security / System Log | Authentication/authorization and controller diagnostic logs. |

## GitHub menus
Code: files/branches/tags; Pull requests: review and required checks; Actions: workflow runs/job logs/artifacts; Settings > Rules/Branches: protected refs; Settings > Webhooks: endpoint/event recent deliveries; Settings > Environments: deployment protection where supported; Secrets and variables > Actions: scoped runtime configuration; Security: alerts available by plan. Follow guide 02 for webhook registration; verify response and exact check name. GitHub CLI optional: gh auth login with company-approved policy, gh repo clone ORG/REPO, gh pr status, gh run list, gh run view RUN_ID --log-failed. Avoid copying tokens to consoles.

## Official references / 공식 출처
- [Jenkins installation](https://www.jenkins.io/doc/book/installing/)
- [Linux](https://www.jenkins.io/doc/book/installing/linux/)
- [Windows](https://www.jenkins.io/doc/book/installing/windows/)
- [Docker](https://www.jenkins.io/doc/book/installing/docker/)
- [GitHub CLI manual](https://cli.github.com/manual/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** login, checkout or agent connection failure

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | review supported JDK, plugins, TLS and service auth |
| Development/integration and diagnosis | inspect system log, nodes, plugins and first build error |
| Mitigation and recovery | restore verified config backup, update plugins in stages |
| Exit and acceptance | test checkout, agent build and restart |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
