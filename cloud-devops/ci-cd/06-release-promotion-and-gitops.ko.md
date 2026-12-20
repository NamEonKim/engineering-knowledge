# 릴리스 승격·전자승인·GitOps

[English](06-release-promotion-and-gitops.md) · [목차](README.ko.md)

## 통합 릴리스 계약
| 단계 | 책임 | 증적 |
|---|---|---|
| PR 검토 | 개발자·리뷰어 | 커밋, 테스트 |
| 릴리스 빌드 | 신뢰 CI | 다이제스트, 검사, SBOM, 서명 |
| 스테이징 | CD 계정 | 배포·스모크 결과 |
| 운영 승인 | 서비스 책임자/변경 승인자 | 다이제스트·변경 티켓·위험 검토 |
| 운영 배포 | CD 컨트롤러 | 상태·지표·감사 |
| 복구 | 사고 책임자 | revert/rollback·사후 분석 |

소규모 시스템에서는 직접 CD가 적합하다. 별도 보호된 릴리스 작업이 지정 신뢰 CI 실행의 image-ref.txt를 가져와 서명·정책을 확인하고 스테이징 배포 및 스모크 테스트를 수행한다. 해당 다이제스트에 대한 승인 후 운영을 갱신한다. 환경별 직렬 실행, 오래된 릴리스 거부, 증적 누락 시 차단을 적용한다. 운영 계정은 승인 후에만 사용하고 포털·PR에서 임의 명령을 실행하지 않는다.

## GitOps 대안

```mermaid
sequenceDiagram
  participant CI as Jenkins
  participant R as Registry
  participant G as Deployment Git
  participant A as Argo CD
  participant K as Kubernetes
  CI->>R: Publish tested image
  CI->>G: Open PR with immutable digest
  G->>G: Review evidence and merge
  A->>G: Read desired revision
  A->>K: Reconcile manifests
  K-->>A: Health and sync status
  A-->>G: Notify release status via configured integration
```


```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: orders-staging
  namespace: argocd
spec:
  project: orders
  source:
    repoURL: https://github.com/EXAMPLE/deployment-config.git
    targetRevision: main
    path: apps/orders/overlays/staging
  destination:
    server: https://kubernetes.default.svc
    namespace: orders-staging
  syncPolicy:
    automated:
      prune: false
      selfHeal: true
```

허용 소스·목적지·리소스를 제한한 AppProject와 읽기 전용 저장소 인증, 네임스페이스를 사전 구성한다. Git에 base/환경별 Kustomize overlay 또는 Helm values를 두어 이미지 다이제스트, 설정, 자원, 복제본을 선언한다. CI는 최소 쓰기 권한 GitHub App으로 배포 PR을 생성하며 운영 Kubernetes에 직접 접근하지 않는다. 스테이징·운영 overlay 및 승인 규칙을 분리한다. 예제는 스테이징 self-heal 활성, 자동 삭제 비활성 상태로 운영 정책은 별도 결정한다.

## 배포 전략
일반 무상태 워크로드는 RollingUpdate, Blue/Green은 이중 용량과 트래픽 전환, Canary는 라우팅과 오류율·지연·업무 거래 성공률의 판정 기준이 필요하다. GitOps 롤백은 설정 PR revert 후 reconcile, 직접 배포는 통제된 rollout undo 또는 이전 다이제스트 재배포를 사용한다. Helm은 반복 리소스 패키징, Kustomize는 YAML 패치에 적합하다. 두 컨트롤러가 동일 필드를 관리하지 않는다.

## Official references / 공식 출처
- [Argo CD CI automation](https://argo-cd.readthedocs.io/en/stable/user-guide/ci_automation/)
- [Argo CD automated sync](https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/)
- [Helm](https://helm.sh/docs/)
- [Kustomize](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** Argo CD OutOfSync·드리프트

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | repo 접근·chart 버전·desired state 검증 |
| 개발/통합·운영 진단 | Argo CD diff, application conditions, live manifest 비교 |
| 장애 시 완화·복구 | 자동 sync 임시 제한 및 Git revert 승인; 수동 수정은 기록 |
| 종료 및 검수 | desired/live digest와 SLO 정상 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
