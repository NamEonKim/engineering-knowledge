# Kubernetes deployment, networking and rollback

[한국어](05-kubernetes-deployment-and-rollback.ko.md) · [Index](README.md)

## Runtime bootstrap
For a lab use a local cluster; for production choose managed or supported self-managed Kubernetes, provision node pools, CNI, DNS, CSI storage, registry authentication, ingress/Gateway and TLS. Separate production and nonproduction using clusters or strong tenancy controls. Use namespaces, quotas, Pod Security admission, network policies where CNI supports them and scoped RBAC. No CI cluster-admin.

## Deployment and Service example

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

Replace the placeholder with a real published digest before applying. Configure Spring Boot Actuator probes (management.endpoint.health.probes.enabled=true) and restrict external management exposure. Size resources using load tests; add PodDisruptionBudget, topology spread and HPA as required. Readiness controls service traffic; liveness should not depend on transient external services. Startup protects slow initialization. A rolling update is not a guarantee of zero downtime.

## Direct CD update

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

The deployment identity needs only the required namespace resources/verbs (e.g., get/watch/patch deployments and read pods/events for diagnostics). Bootstrap resources with a separately authorized operator. Store kubeconfig or short-lived identity in a protected secret store and restrict network path. For GitOps, revert the desired-state commit instead of competing with the reconciler.

## Diagnosis and data safety
Check rollout status, pod events, readiness, logs and metrics. ImagePullBackOff: registry authentication/digest; CrashLoopBackOff: startup command/config/logs; Pending: capacity, taints or storage. For database schema changes use expand-contract migrations; application rollback does not undo database writes. Validate backups and restore before risky migrations.

## Official references / 공식 출처
- [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
- [Probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/)
- [RBAC good practices](https://kubernetes.io/docs/concepts/security/rbac-good-practices/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** crash loop or readiness failure

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check namespace, RBAC, digest and probes |
| Development/integration and diagnosis | inspect pod events and previous container logs |
| Mitigation and recovery | fix cause or restore approved manifest after schema compatibility check |
| Exit and acceptance | check rollout status and business success |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
