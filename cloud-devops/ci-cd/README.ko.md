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


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** CI와 CD 권한 경계 혼재

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | PR 검증과 배포 identity·승인·환경 분리 |
| 개발/통합·운영 진단 | untrusted PR의 secret 접근·artifact 출처 검토 |
| 장애 시 완화·복구 | 배포 권한 폐기 및 trusted stage 분리 |
| 종료 및 검수 | PR에서는 배포 불가, 승인 release만 배포 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
