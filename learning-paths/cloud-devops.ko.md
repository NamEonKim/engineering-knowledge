# 클라우드·DevOps: 학습 및 실무 진입점

[English](cloud-devops.md) · [전체 경로](README.ko.md)

## Intro / 선수 지식
OS·네트워크·Git·빌드·신원. [기초](../foundations/README.ko.md), [시스템 연결 구조](../start-here/01-system-lifecycle.ko.md)에서 시작한다.

## 시스템과 연결
PR → CI → 산출물 → registry → GitOps → 클러스터 → 관측.

## 단계별 목표
- Foundation: 도구 준비 및 읽기 전용 확인, 기본 개념 설명.
- Professional: 대상 기술로 작은 기능을 만들고 빌드/테스트/실행 증거 확보. 아래 문서에서 설치/구조를 찾는다.
- Senior: 불변 승격·신뢰 격리·롤아웃 예산·자원 쿼터·네트워크 정책·클러스터 복구를 검증한다.
- Staff/Principal: 대안·장애 범위·비용·팀 소유권을 ADR로 비교하고 복구 및 호환성 시험 결과를 남긴다.
- Enterprise Architect: 업무 KPI/SLO·보안 승인·전환 전략·담당자와 투자 효과를 연결한다.

## 전체 기존 문서 (기준 커밋)
- [CI/CD 표준 아키텍처와 도구 선정](../cloud-devops/ci-cd/01-cicd-reference-architecture.ko.md)
- [GitHub 저장소·웹훅·Actions 구성](../cloud-devops/ci-cd/02-github-repository-and-webhooks.ko.md)
- [Docker·OCI 이미지·레지스트리 관리](../cloud-devops/ci-cd/03-docker-and-container-registry.ko.md)
- [Jenkins 설치·에이전트·Pipeline as Code](../cloud-devops/ci-cd/04-jenkins-pipeline-and-agents.ko.md)
- [Kubernetes 배포·네트워크·롤백](../cloud-devops/ci-cd/05-kubernetes-deployment-and-rollback.ko.md)
- [릴리스 승격·전자승인·GitOps](../cloud-devops/ci-cd/06-release-promotion-and-gitops.ko.md)
- [개발 언어별 빌드·테스트·라이브러리 표준](../cloud-devops/ci-cd/07-language-build-and-dependency-standards.ko.md)
- [DevOps 플랫폼 미사용 기업의 단계별 도입과 ROI](../cloud-devops/ci-cd/08-enterprise-devops-adoption-and-roi.ko.md)
- [기업용 커스텀 DevOps 플랫폼 설계 및 개발](../cloud-devops/ci-cd/09-custom-internal-developer-platform.ko.md)
- [DevSecOps·폐쇄망·운영 관리](../cloud-devops/ci-cd/10-devsecops-airgap-and-operations.ko.md)
- [환경별 Docker 설치·Desktop 메뉴·명령어](../cloud-devops/ci-cd/11-docker-installation-and-cli.ko.md)
- [11. GitHub → CI → Docker Registry → Kubernetes/GitOps: 처음부터 운영까지](../cloud-devops/ci-cd/11-zero-to-production.ko.md)
- [Jenkins·GitHub 환경별 설치·메뉴·명령어](../cloud-devops/ci-cd/12-jenkins-github-installation-and-console.ko.md)
- [Kubernetes·Helm·Argo CD 설치·메뉴·명령어](../cloud-devops/ci-cd/13-kubernetes-helm-argocd-install-and-cli.ko.md)
- [기업 DevOps 및 CI/CD 기술 핸드북](../cloud-devops/ci-cd/README.ko.md)
- [클라우드 개념 비교 가이드](../cloud-devops/cloud-platforms/cloud-concepts-comparison-guide.ko.md)
- [엔터프라이즈 네트워크 운영: FQDN 관리, 인증정보 교체 및 방화벽 준비](../cloud-devops/networking/enterprise-network-operations.ko.md)
- [대기업 모니터링 역사·통합관제·솔루션 종류](../cloud-devops/observability/01-enterprise-monitoring-history-and-landscape.ko.md)
- [Prometheus·Grafana·Alertmanager 설치·메뉴·명령어](../cloud-devops/observability/02-prometheus-grafana-alertmanager.ko.md)
- [중앙 로그·OpenTelemetry·APM 설치 및 활용](../cloud-devops/observability/03-logging-tracing-and-apm.ko.md)
- [AI 관제·AIOps 아키텍처·자동 장애 대응](../cloud-devops/observability/04-aiops-architecture-and-governed-automation.ko.md)
- [장애 대응 프로세스·명령어·복구 및 DR](../cloud-devops/observability/05-incident-response-runbooks-and-dr.ko.md)
- [기업별 관제 구축·상용 솔루션·하이브리드 도입](../cloud-devops/observability/06-enterprise-adoption-commercial-and-hybrid.ko.md)
- [기업 모니터링·관제·AIOps 핸드북](../cloud-devops/observability/README.ko.md)

다음: [테스트](../testing/README.ko.md), [실습](../hands-on-labs/README.ko.md), [표준 템플릿](../templates/README.ko.md).


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 잘못된 환경 배포

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | context·namespace·identity·promotion gate 확인 |
| 개발/통합·운영 진단 | CI deployment log와 cluster revision 비교 |
| 장애 시 완화·복구 | 승격 정지·승인된 이전 desired state 복귀 |
| 종료 및 검수 | 환경별 smoke test와 승인 기록 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
