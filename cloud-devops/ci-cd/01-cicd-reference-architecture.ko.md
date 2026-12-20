# CI/CD 표준 아키텍처와 도구 선정

[English](01-cicd-reference-architecture.md) · [목차](README.ko.md)

## 구성요소별 책임
| 계층 | 도구 | 책임 |
|---|---|---|
| 소스 | GitHub | 버전 이력, PR 검토, 정책 |
| CI | Jenkins 또는 GitHub Actions | 컴파일, 테스트, 패키징, 결과 보고 |
| 아티팩트 | Docker/OCI 레지스트리 | 불변 이미지 및 메타데이터 보관 |
| CD | Jenkins 또는 Argo CD | 승인된 산출물 승격 |
| 실행 | Kubernetes 또는 VM | 애플리케이션 실행 및 스케줄링 |
| 운영 | Prometheus/Grafana, 로그, 트레이스 | 상태 및 릴리스 영향 관찰 |

CI는 작은 변경사항을 빈번히 통합하고 검증한다. 지속적 제공(Continuous Delivery)은 언제든 배포 가능한 상태를 유지하며, 지속적 배포(Continuous Deployment)는 조건을 충족한 변경을 자동 배포한다. DevOps는 제품 라이선스가 아니라 개발·운영 협업 방식이다. Docker는 이미지를 만들고 Kubernetes는 컨테이너 워크로드를 오케스트레이션한다. Kubernetes 노드에서는 보통 containerd/CRI-O를 사용한다.

```mermaid
flowchart LR
  D[Developer] --> G[GitHub PR and protected main]
  G -->|Webhook| J[Jenkins CI]
  J --> T[Build and test]
  T --> R[OCI registry]
  J -->|Image digest and evidence| A[Release approval]
  A -->|Direct deployment or GitOps PR| C[CD]
  C --> K[Kubernetes]
  K --> M[Metrics logs traces]
  M --> D
  J -->|Commit status| G
```

## 최소 충분 구성 선택
- 단일 웹 서비스: GitHub Actions와 관리형 호스팅 또는 VM으로 충분할 수 있다.
- 폐쇄망 빌드나 복잡한 레거시 연동: 격리된 Jenkins 에이전트와 사내 레지스트리.
- 다수 컨테이너 서비스: 관리형 Kubernetes와 Helm/Kustomize, 변경량에 따라 GitOps 도입.
- 동일 CI를 중복 실행하지 않는다. Jenkins는 사내망 빌드, Actions는 PR 검증처럼 책임을 분리한다.

## 단계별 통제
PR에서는 린트·단위 테스트·의존성 검사·동료 검토, main에서는 신뢰된 빌드·통합 테스트·이미지 스캔·SBOM·출처 증명·다이제스트 게시를 수행한다. 검증 환경은 스모크 테스트, 운영은 독립 승인·롤아웃 확인·사고 대응이 필요하다. 커밋, 다이제스트, 환경, 승인자, 시각, 결과를 저장한다. 환경마다 재빌드하지 않고 설정만 분리한다.

## 검수 기준
실패한 검증은 배포를 차단하고, 신규 환경에서 정확한 다이제스트를 받을 수 있어야 한다. 롤백을 훈련하고 운영 배포에서 원본 커밋과 책임팀을 추적할 수 있어야 한다.

## Official references / 공식 출처
- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)
- [Kubernetes workloads](https://kubernetes.io/docs/concepts/workloads/management/)
- [Argo CD CI automation](https://argo-cd.readthedocs.io/en/stable/user-guide/ci_automation/)
