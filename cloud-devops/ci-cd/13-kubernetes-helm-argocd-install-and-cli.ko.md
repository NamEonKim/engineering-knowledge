# Kubernetes·Helm·Argo CD 설치·메뉴·명령어

[English](13-kubernetes-helm-argocd-install-and-cli.md) · [Index / 목차](README.ko.md)

## 환경별 설치
| 환경 | 방식 |
|---|---|
| Windows/WSL2 | Desktop, 지원 kubectl/minikube/kind 공식 바이너리 또는 winget 등 승인 패키지, 체크섬 확인. |
| macOS | Homebrew 또는 검증 바이너리로 kubectl/minikube/helm/argocd 설치, CPU에 맞는 아키텍처 선택. |
| Linux VM | 서명된 kubectl 저장소/바이너리, 실습용 minikube/kind; 운영은 kubeadm 또는 지원 배포판, HA·containerd·CNI·CSI·백업. |
| EKS/AKS/GKE | 기업 IaC로 관리형 클러스터 구성, 클라우드 CLI, 제한 kubeconfig, 전용망, 노드풀/ID 정책. |
| VMware/베어메탈 | VM 자원, OS/CNI 지원, 로드밸런서/VIP, 스토리지 클래스, DNS/NTP, 레지스트리 미러, 방화벽, etcd 복구 검증. |

kubectl 버전 호환 확인. minikube 실습 대신 kind 설치 후 kind create cluster --name demo 가능. 컨텍스트를 혼동하지 않는다.

```bash
# Install kubectl, minikube or kind via the official OS-specific guide first.
kubectl version --client
minikube start --driver=docker
kubectl config current-context
kubectl get nodes -o wide
kubectl create namespace demo
kubectl -n demo create deployment web --image=nginx:alpine --replicas=2
kubectl -n demo expose deployment web --port=80
kubectl -n demo rollout status deploy/web
kubectl -n demo get deploy,pods,svc -o wide
kubectl -n demo describe deployment web
kubectl -n demo logs deployment/web --tail=50
kubectl -n demo port-forward svc/web 8080:80
# Separate terminal: curl -fsS http://localhost:8080/
# Ctrl-C port-forward; then explicitly delete demo resources only:
kubectl -n demo delete svc/web deploy/web
```


```bash
# New, dedicated Linux nodes: after preparing compatible containerd,
# kernel networking, swap policy, signed Kubernetes package repo and packages.
# These commands are cluster-bootstrap operations, not on existing clusters.
sudo kubeadm config images pull
# Run only on intended control-plane with approved kubeadm config:
sudo kubeadm init --config cluster-init.yaml
# Install chosen compatible CNI; worker join uses short-lived generated token.
kubectl get nodes
kubectl get pods -A
```

cluster-init.yaml은 환경별 검토 설정이 필요한 예시이며 제공하지 않는다. admin.conf를 CI에 복사하지 않고 최소 RBAC와 단기 인증을 사용한다. Kubernetes는 API/CLI 중심이다. 선택적 Headlamp/클라우드 콘솔은 Cluster/Nodes(노드), Workloads/Deployments/Pods(실행 상태), Service/Ingress(통신), Config/Secrets(제한된 설정), Storage/PVC(영속화), Events(장애), RBAC(권한) 메뉴 등을 제공한다. 실제 UI 버전 확인. kubectl top은 metrics API 필요. 실습 관리자 토큰 운영 사용 금지.

## Helm 사용
OS별 승인 Helm 설치 후 helm version; helm repo add approved https://YOUR-APPROVED-CHART-REPO; helm repo update; helm search repo approved; helm show values approved/orders; helm template orders approved/orders --version CHART_VERSION -f values-staging.yaml; helm lint ./chart. 검증 후 helm upgrade --install orders ./chart -n orders-staging -f values-staging.yaml --wait --timeout 5m. helm list/history/status로 릴리스 조회. 직접 Helm CD에서만 승인 후 helm rollback orders REVISION -n orders-staging --wait. GitOps는 Git revert 사용.

## Argo CD

```bash
# Lab: install the reviewed pinned upstream manifest saved locally.
kubectl create namespace argocd
kubectl apply -n argocd -f argocd-install-reviewed.yaml
kubectl -n argocd rollout status deploy/argocd-server
kubectl -n argocd port-forward svc/argocd-server 8443:443
# Separate terminal; configure trust for lab cert per official guide.
argocd admin initial-password -n argocd
argocd login localhost:8443
argocd app list
argocd app get orders-staging
argocd app diff orders-staging
# Authorized reviewed app only:
argocd app sync orders-staging
argocd app wait orders-staging --health --sync --timeout 300
```

초기 비밀번호 변경, SSO 설정, 운영 TLS/Ingress 적용. CLI는 OS별 검증된 릴리스 사용. 최초 앱 구성은 06 가이드 참고. Applications: 동기화·상태·리소스 트리·diff·이력. Settings > Repositories: 읽기 인증. Clusters: 승인 목적지. Projects: 허용 소스/목적지/리소스. Accounts/SSO: 역할. Events/logs: 실패 진단. 버전별 명칭 차이. delete/prune/force sync는 리소스 삭제 영향 검토 후 사용.

## Official references / 공식 출처
- [Kubernetes tools](https://kubernetes.io/docs/tasks/tools/)
- [kubeadm](https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/)
- [Argo CD getting started](https://argo-cd.readthedocs.io/en/stable/getting_started/)
- [Helm documentation](https://helm.sh/docs/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 잘못된 kube context·Helm release 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | kubectl config current-context, kubectl auth can-i get pods -n NAMESPACE |
| 개발/통합·운영 진단 | helm status RELEASE -n NAMESPACE, kubectl get events -n NAMESPACE, Argo CD conditions |
| 장애 시 완화·복구 | dry-run 검토 후 승인 rollback; CRD·DB 변경은 별도 복구 |
| 종료 및 검수 | helm 상태·Pod·서비스 실제 호출 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
