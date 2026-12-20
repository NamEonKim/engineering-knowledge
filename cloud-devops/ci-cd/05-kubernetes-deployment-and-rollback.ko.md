# Kubernetes 배포·네트워크·롤백

[English](05-kubernetes-deployment-and-rollback.md) · [목차](README.ko.md)

## 실행 환경 준비
실습은 로컬 클러스터, 운영은 관리형 또는 지원 가능한 자체 Kubernetes를 선택한다. 노드풀, CNI, DNS, CSI 스토리지, 레지스트리 인증, Ingress/Gateway, TLS를 구성한다. 운영·비운영은 별도 클러스터 또는 강력한 테넌시 통제로 분리한다. 네임스페이스·쿼터·Pod Security·CNI 지원 NetworkPolicy·최소 RBAC를 적용하며 CI에 cluster-admin을 주지 않는다.

## Deployment와 Service

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
  namespace: orders-staging
spec:
  replicas: 2
  selector:
    matchLabels: {app: orders-api}
  strategy:
    type: RollingUpdate
    rollingUpdate: {maxUnavailable: 0, maxSurge: 1}
  progressDeadlineSeconds: 300
  template:
    metadata:
      labels: {app: orders-api}
    spec:
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        seccompProfile: {type: RuntimeDefault}
      containers:
        - name: orders-api
          image: registry.example.com/team/orders-api@sha256:REPLACE_WITH_DIGEST
          ports: [{containerPort: 8080}]
          resources:
            requests: {cpu: 100m, memory: 256Mi}
            limits: {cpu: 1, memory: 512Mi}
          securityContext:
            allowPrivilegeEscalation: false
            capabilities: {drop: ["ALL"]}
          startupProbe:
            httpGet: {path: /actuator/health/liveness, port: 8080}
            failureThreshold: 30
            periodSeconds: 5
          livenessProbe:
            httpGet: {path: /actuator/health/liveness, port: 8080}
          readinessProbe:
            httpGet: {path: /actuator/health/readiness, port: 8080}
---
apiVersion: v1
kind: Service
metadata:
  name: orders-api
  namespace: orders-staging
spec:
  selector: {app: orders-api}
  ports: [{port: 80, targetPort: 8080}]
```

적용 전 실제 게시 다이제스트로 바꾼다. Spring Boot Actuator probe(management.endpoint.health.probes.enabled=true)를 구성하고 관리 엔드포인트 외부 접근을 제한한다. 부하 시험으로 자원을 산정하고 필요시 PDB·토폴로지 분산·HPA를 추가한다. Readiness는 트래픽 수신을, Liveness는 재시작 여부를 판단한다. 외부 서비스 일시 장애에 Liveness를 의존시키지 않는다. Startup은 긴 초기화를 보호하며 RollingUpdate 자체가 무중단을 보장하지는 않는다.

## 직접 CD 업데이트

```bash
# Use a scoped staging context; bootstrap namespace, pull identity and
# Deployment/Service through approved manifests before subsequent updates.
kubectl --context orders-staging -n orders-staging \
  set image deployment/orders-api orders-api="$(cat image-ref.txt)"
kubectl --context orders-staging -n orders-staging \
  rollout status deployment/orders-api --timeout=5m
kubectl --context orders-staging -n orders-staging get pods
# Direct-CD rollback only; confirm DB compatibility and incident approval.
kubectl --context orders-staging -n orders-staging rollout undo deployment/orders-api
```

배포 계정은 필요한 네임스페이스 리소스와 동작(예: deployment get/watch/patch, 진단용 pod/event 읽기)만 부여한다. 최초 리소스 구성은 별도 권한 담당자가 수행한다. kubeconfig 또는 단기 인증정보는 보호된 저장소에 보관하고 네트워크 접근을 제한한다. GitOps에서는 reconciler와 충돌하지 않도록 선언 상태 커밋을 되돌린다.

## 장애 진단 및 데이터
롤아웃·Pod 이벤트·Readiness·로그·지표를 확인한다. ImagePullBackOff는 인증/다이제스트, CrashLoopBackOff는 실행 명령·설정·로그, Pending은 용량·taint·스토리지 확인이 우선이다. DB 스키마는 expand-contract 방식으로 변경한다. 애플리케이션 롤백이 DB 쓰기를 취소하지 않으므로 위험한 마이그레이션 전 백업 복원을 검증한다.

## Official references / 공식 출처
- [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
- [Probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/)
- [RBAC good practices](https://kubernetes.io/docs/concepts/security/rbac-good-practices/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** CrashLoopBackOff·readiness 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | namespace·RBAC·image digest·probe 확인 |
| 개발/통합·운영 진단 | kubectl describe pod POD, kubectl logs POD --previous -c CONTAINER |
| 장애 시 완화·복구 | 원인 해결 또는 승인된 이전 manifest; DB schema 호환 확인 |
| 종료 및 검수 | rollout status와 실제 업무 성공률 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
