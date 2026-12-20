# 기업 DevOps 및 CI/CD 기술 핸드북

## 처음부터 실제 배포 흐름 이해하기

**먼저 읽기:** [GitHub → CI → Registry → Kubernetes/GitOps 전체 경로](11-zero-to-production.ko.md). 이 문서는 각 개별 기술을 처음 만나는 사람을 위해 개념·권한 경계·사전 준비·명령어·기대 결과·오류 진단·롤백의 순서로 연결합니다. [전체 엔지니어링 입문](../../start-here/README.ko.md), [운영·관제 가이드](../../operations/README.ko.md)도 참고하십시오.


[English](README.md)

GitHub, Jenkins, Docker, Kubernetes 및 GitOps를 연결하는 기업형 기술 문서. 기존 도구가 없는 조직과 사내 플랫폼을 구축하려는 조직을 대상으로 한다.

## 목차
- [CI/CD 표준 아키텍처와 도구 선정](01-cicd-reference-architecture.ko.md)
- [GitHub 저장소·웹훅·Actions 구성](02-github-repository-and-webhooks.ko.md)
- [Docker·OCI 이미지·레지스트리 관리](03-docker-and-container-registry.ko.md)
- [Jenkins 설치·에이전트·Pipeline as Code](04-jenkins-pipeline-and-agents.ko.md)
- [Kubernetes 배포·네트워크·롤백](05-kubernetes-deployment-and-rollback.ko.md)
- [릴리스 승격·전자승인·GitOps](06-release-promotion-and-gitops.ko.md)
- [개발 언어별 빌드·테스트·라이브러리 표준](07-language-build-and-dependency-standards.ko.md)
- [DevOps 플랫폼 미사용 기업의 단계별 도입과 ROI](08-enterprise-devops-adoption-and-roi.ko.md)
- [기업용 커스텀 DevOps 플랫폼 설계 및 개발](09-custom-internal-developer-platform.ko.md)
- [DevSecOps·폐쇄망·운영 관리](10-devsecops-airgap-and-operations.ko.md)

## 적용 전 주의
코드와 아키텍처는 참조 예제이며 실제 Jenkins/Kubernetes에서 실행 검증하지 않았다. 가상의 레지스트리, 앱, SHA, 다이제스트 등을 실제 승인된 값으로 교체해야 한다. 지원 버전과 네트워크·권한·정책은 환경별 검증이 필요하다. 기존 문서의 [Git 브랜치](../../tutorials/git-branch-workflow.md), [운영 로그](../../troubleshooting/devops-log-commands.ko.md), [NVIDIA GPU/Kubernetes](../../ai-engineering/nvidia/03-gpu-infrastructure-and-kubernetes.ko.md)를 함께 참고한다.

## 환경별 설치 및 운영 실습

- [환경별 Docker 설치·Desktop 메뉴·명령어](11-docker-installation-and-cli.ko.md)
- [Jenkins·GitHub 환경별 설치·메뉴·명령어](12-jenkins-github-installation-and-console.ko.md)
- [Kubernetes·Helm·Argo CD 설치·메뉴·명령어](13-kubernetes-helm-argocd-install-and-cli.ko.md)

[모니터링·관제·AIOps 핸드북](../observability/README.ko.md)
