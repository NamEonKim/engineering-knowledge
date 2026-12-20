# 11. GitHub → CI → Docker Registry → Kubernetes/GitOps: 처음부터 운영까지

[English](11-zero-to-production.md) · [DevOps 핸드북](README.ko.md) · [전체 시작하기](../../start-here/README.ko.md)

## 0. 무엇을 먼저 확보하는가

- 환경: local/dev/stage/prod의 계정·네임스페이스·클러스터, DNS, CA, 네트워크 ACL, 비용 담당자.
- 자격증명: PR 검증(읽기 전용)과 릴리스 발행/배포(승인 후 제한 권한)를 분리합니다.
- 계약: 빌드 규칙, 테스트 범주, 이미지 저장소, 서명/SBOM, 변경 승인, 릴리스/롤백 담당자.
- 운영: SLO, 온콜, 로그/메트릭/트레이스, 데이터 마이그레이션 및 복원 절차.

```mermaid
flowchart LR
 Dev[Developer] --> PR[GitHub PR]
 PR --> CI[Untrusted CI verify]
 CI --> Gate[Merge protection]
 Gate --> Build[Trusted build]
 Build --> Registry[(Registry digest + SBOM)]
 Registry --> Policy[Signature and policy]
 Policy --> GitOps[GitOps PR]
 GitOps --> Cluster[Kubernetes]
 Cluster --> SLO[Canary SLI review]
 SLO -->|failure| Rollback[Rollback or roll-forward]
```

## 1. Git 저장소와 CI의 차이

GitHub는 원본의 변경과 리뷰를 관리합니다. GitHub Actions나 Jenkins는 코드를 체크아웃·빌드·검증합니다. 레지스트리는 OCI 이미지를 저장하며, Kubernetes는 선언한 desired state와 실제 실행 상태를 맞춥니다. Argo CD/Flux 같은 GitOps 컨트롤러는 **별도 배포 저장소의 선언 상태**를 관찰해 반영합니다. 어떤 도구도 저절로 나머지 도구의 권한을 대신하지 않습니다.

## 2. 개발 로컬 실행

```bash
git clone <approved-application-repository-url>
cd <application-directory>
git switch -c feat/add-order-validation
./mvnw -B -ntp verify
docker build -t orders-api:local .
docker image inspect orders-api:local --format '{{.Id}}'
```

`<...>`는 실제로 확보한 승인 URL과 디렉터리로 교체합니다. `Dockerfile`은 프로젝트가 제공해야 합니다. 로컬에서는 실습용 이미지이므로 프로덕션 서명·공급망 증적을 대신하지 않습니다.

## 3. 예제 Kubernetes 매니페스트

기본 이미지 예시는 반드시 사전 빌드/스캔한 승인 digest로 대체해야 합니다. readiness와 liveness를 같은 단일 프로브에 무분별하게 연결하면 장애 시 재시작이 증폭될 수 있으므로 별도 검증합니다.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
  namespace: orders-dev
spec:
  replicas: 2
  selector:
    matchLabels: {app: orders-api}
  template:
    metadata:
      labels: {app: orders-api}
    spec:
      containers:
        - name: api
          image: registry.example.invalid/team/orders-api@sha256:REPLACE_WITH_VALID_DIGEST
          ports:
            - containerPort: 8080
          resources:
            requests: {cpu: 100m, memory: 256Mi}
            limits: {memory: 512Mi}
          readinessProbe:
            httpGet: {path: /actuator/health/readiness, port: 8080}
            initialDelaySeconds: 10
            periodSeconds: 5
          securityContext:
            allowPrivilegeEscalation: false
            runAsNonRoot: true
            capabilities:
              drop: ["ALL"]
```

이 YAML은 플랫폼에서 허용하는 UID, 파일시스템 권한, NetworkPolicy, Secret 마운트, 서비스/Ingress, 영속성 요구까지 구성해야 배포할 수 있습니다. placeholder를 그대로 적용하지 않습니다.

## 4. 운영자가 실제로 사용하는 점검 명령

```bash
kubectl config current-context
kubectl auth can-i get pods -n orders-dev
kubectl -n orders-dev get deploy,pods,svc
kubectl -n orders-dev rollout status deployment/orders-api --timeout=180s
kubectl -n orders-dev describe deployment orders-api
kubectl -n orders-dev logs deployment/orders-api --all-containers --tail=100 --since=15m
kubectl -n orders-dev get events --sort-by=.lastTimestamp
```

관리자가 아닌 사람이 설정 변경 명령을 실행하기 전 대상 컨텍스트와 RBAC를 확인합니다. **배포가 실패했다면:** 이미지 pull 오류 → registry 접근 및 imagePullSecrets; CrashLoopBackOff → 시작 로그·환경변수·의존성; Pending → 노드 자원·스케줄링·PVC; 5xx → Service selector/EndpointSlice/Ingress/TLS; 재배포 후 지연 급증 → DB 풀·CPU 제한·의존성 시간 초과를 확인합니다.

## 5. Jenkins와 GitHub Actions의 역할 분담

- **GitHub Actions:** PR 검증과 신뢰된 빌드 및 승인을 분리. 최소 권한 `permissions`, 가능한 OIDC 단기 자격증명, dependency pinning, 보호된 environment 활용.
- **Jenkins:** 승인된 controller/agent, 플러그인 버전 관리, 설정 코드화(JCasC), 컨트롤러 빌드 실행 금지, 신뢰되지 않은 PR의 자격증명 격리. [상세 가이드](04-jenkins-pipeline-and-agents.ko.md).
- **공통:** 검증 대상 소스가 신뢰되지 않는다면 CI에서 운영 자격증명/고권한 빌드 워커에 접근하게 해서는 안 됩니다. 소스에서 생성한 아티팩트는 정책 승인 후 발행합니다.

## 6. 데이터와 서비스 롤백은 별개

Kubernetes 리비전 되돌림은 데이터베이스에 적용된 비호환 스키마를 복구하지 않습니다. **expand → 듀얼 호환 → 백필 → 트래픽/코드 전환 → contract**를 사용하고, 이전 버전과 새 버전의 동시 실행 가능 시간을 확보합니다. 롤백 결정 기준은 에러율·p95 지연·업무 성공률과 관측 윈도우를 명시합니다. GitOps 관리 리소스를 `kubectl rollout undo`로 잠시 되돌려도 재조정으로 덮어쓸 수 있으므로 배포 Git의 커밋을 함께 복구하거나 승인된 emergency override 절차를 사용합니다.

## 7. 플랫폼이 없는 회사 도입 순서

**1~2주 탐색(가정):** 자산/네트워크/규제/운영자 역량. **기반 구축:** 표준 저장소·권한·빌드/아티팩트·테스트. **서비스 파일럿:** 작은 비핵심 서비스로 CI/CD·관측·롤백 검증. **확장:** Golden Path, 템플릿, IDP(Backstage 등), 정책 및 비용 기반 자동화. 기간은 예시이며 실제 일정과 예산은 검증해야 합니다. 자체 플랫폼은 구매 제품보다 운영 부담이 클 수 있으므로 사용률·대기시간·개발자 경험·보안 기준으로 ROI를 재평가합니다.

## 공식 참고 자료

- [GitHub Actions Security](https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions)
- [Jenkins Security](https://www.jenkins.io/doc/book/security/)
- [Kubernetes Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
- [Argo CD](https://argo-cd.readthedocs.io/)
- [SLSA](https://slsa.dev/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 릴리스 단계마다 버전이 달라짐

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | commit·digest·환경별 설정 계약 및 증거 수집 정의 |
| 개발/통합·운영 진단 | Git SHA→CI artifact→registry digest→Pod imageID 추적 |
| 장애 시 완화·복구 | 자동 승격 중지, 이전 digest 재배포 또는 호환 roll-forward |
| 종료 및 검수 | synthetic transaction·SLO·DB schema 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
