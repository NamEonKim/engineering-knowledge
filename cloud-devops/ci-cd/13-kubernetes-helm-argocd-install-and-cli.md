# Kubernetes, Helm and Argo CD installation and operating console

[한국어](13-kubernetes-helm-argocd-install-and-cli.ko.md) · [Index / 목차](README.md)

## Local, server and cloud environments
| Platform | Install / access |
|---|---|
| Windows / WSL2 | Install Docker Desktop plus supported kubectl, minikube or kind binaries; winget/chocolatey or official binary, verify checksum. |
| macOS | Homebrew kubectl/minikube/helm/argocd or signed official binaries; choose arm64/amd64. |
| Linux VM | Signed kubectl binary or repository; minikube/kind for lab; for production kubeadm or supported distribution with HA, containerd, CNI, CSI and backup. |
| AWS EKS / Azure AKS / Google GKE | Provision managed cluster using company IaC; install cloud CLI, obtain scoped kubeconfig, private connectivity; node pools and identity policy. |
| Private VMware / bare metal | Validate VM sizing, supported OS and CNI, load balancer/VIP, storage class, DNS/NTP, registry mirror, firewall, etcd backup/restore. |

kubectl client and server must be compatible. Local example uses minikube; kind alternative: kind create cluster --name demo after installing kind and container runtime; never confuse contexts.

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

For kubeadm, cluster-init.yaml is an environment-specific reviewed configuration, not provided by this example. Do not copy admin.conf to CI. Use dedicated RBAC and short-lived credentials. Kubernetes is API/CLI-first; optional UI (Headlamp or provider console) menus typically include Cluster/Nodes, Workloads/Deployments/Pods, Service/Ingress, Config/Secrets (restricted), Storage/PVC, Events, RBAC; verify labels by installed UI. Metrics via kubectl top require metrics API. Never use a local lab dashboard's admin token in production.

## Helm lifecycle
Install approved Helm for OS; helm version; helm repo add approved https://YOUR-APPROVED-CHART-REPO; helm repo update; helm search repo approved; helm show values approved/orders; helm template orders approved/orders --version CHART_VERSION -f values-staging.yaml; helm lint ./chart. After validation: helm upgrade --install orders ./chart -n orders-staging -f values-staging.yaml --wait --timeout 5m. Inspect helm list -n orders-staging, helm history orders -n orders-staging, helm status orders -n orders-staging. For direct Helm CD only, helm rollback orders REVISION -n orders-staging --wait after approval. Use Git revert for GitOps.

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

Change initial password and configure SSO; use trusted TLS/ingress in production. Install CLI via OS-specific verified release. Initial app configuration is guide 06. Applications: sync/health/resource tree, diff, history; Settings > Repositories: read credentials; Clusters: authorized destinations; Projects: source, destination and resource allowlists; Accounts/SSO: roles; Events/logs: failures. UI labels vary. Do not click delete/prune/force sync without evaluating resource deletion.

## Official references / 공식 출처
- [Kubernetes tools](https://kubernetes.io/docs/tasks/tools/)
- [kubeadm](https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/)
- [Argo CD getting started](https://argo-cd.readthedocs.io/en/stable/getting_started/)
- [Helm documentation](https://helm.sh/docs/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** wrong kube context or failed Helm release

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify context and access before install |
| Development/integration and diagnosis | inspect release, events and conditions |
| Mitigation and recovery | review dry-run before rollback; recover CRDs/data separately |
| Exit and acceptance | verify Helm, pods and service request |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
