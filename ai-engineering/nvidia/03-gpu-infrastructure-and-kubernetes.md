# GPU Infrastructure: AI Enterprise, Kubernetes and CI/CD

[한국어 버전](03-gpu-infrastructure-and-kubernetes.ko.md) · [Handbook index](README.md)

## Infrastructure choices
| Option | Fit | Tradeoffs |
|---|---|---|
| Hosted API | MVP/small demand | No driver management; network and data terms |
| Managed cloud GPU | Variable training or serving | Elasticity; idle cost and quota |
| Self-managed GPU servers | Steady load, private data | Hardware lifecycle, power, cooling, support |
| DGX/HGX cluster | High-scale multi-node workloads | Fabric/storage/sizing and specialist operations |
| Edge Jetson | Near-camera/robot inference | Constrained power, memory and hardware support |

AI Enterprise is a supported platform covering application and infrastructure layers. Verify the current support matrix, subscription/consumption terms, GPU count and model licenses; it is not the same as renting a GPU. Virtualized workloads require vendor-supported hypervisor/vGPU configurations. Evaluate bare-metal vs virtualization for isolation and network performance.

## Kubernetes design
GPU Operator automates driver (when configured), Container Toolkit, device plugin, feature discovery and DCGM metrics. The device plugin exposes extended GPU resources; requests/limits schedule GPUs rather than CPU-like fraction by default. MIG partitions selected supported GPUs into hardware instances; time-slicing shares access but does not provide the same memory/fault isolation. Configure namespaces, quotas, taints, node pools and network policies. Network Operator and RDMA can be appropriate for multi-node training after fabric validation.

## Deployment sequence
1. Verify driver, container runtime, node OS, CUDA and K8s compatibility with the release-specific support matrix. Use an isolated test cluster; do not install a second operator over a provider-managed GPU stack.
2. Add the official chart repository and pin a validated chart release. Configure driver ownership explicitly (pre-installed vs operator).
3. Observe pods, GPU allocatable resources and device validation; use a small official image tagged by your approved release.
4. Separate inference and training pools and enforce queues/quotas. For model servers store model cache on approved volumes; readiness must wait for loaded weights.
5. Configure TLS, ingress auth, image verification, monitoring and autoscaling based on queue depth/TTFT/latency as well as node metrics.
6. Test drain, node loss, OOM, scheduling and scaling. Use a controller or job for repeatable workloads, not a long-lived debug Pod.

## Repository layout, library and delivery
Helm and IaC: infra/terraform/, deploy/helm/, envs/dev|stage|prod/, policies/, dashboards/, tests/. Python service: src/, tests/, pyproject.toml, lockfile, Dockerfile. Use platform-approved Terraform providers and pin chart versions/images by digest; do not commit Terraform state or API keys. Separate application and platform owners.

CI: PR lint, YAML/Helm render, IaC validate, SAST and dependency scans; build signed OCI image, record SBOM and digest; GPU acceptance on private isolated runner, publish only from reviewed branches. CD: GitOps or approved Helm upgrade to staging, canary load test, promote same digest, rollback charts/models; never grant public fork PRs access to GPU runners or secrets. See [governance](14-tco-roi-security-and-governance.md).

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

~~~bash
# Lab only: set a version approved by the target platform support matrix.
helm repo add nvidia https://helm.ngc.nvidia.com/nvidia
helm repo update
helm upgrade --install gpu-operator nvidia/gpu-operator   -n gpu-operator --create-namespace --version "$GPU_OPERATOR_VERSION" --wait
kubectl get pods -n gpu-operator
kubectl get nodes -o custom-columns=NAME:.metadata.name,GPU:.status.allocatable
~~~
~~~yaml
# Render/replace the image with a compatible immutable CUDA image before applying.
apiVersion: batch/v1
kind: Job
metadata:
  name: gpu-smoke
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: gpu
          image: nvcr.io/nvidia/cuda:REPLACE_WITH_APPROVED_TAG
          command: ["nvidia-smi"]
          resources:
            limits:
              nvidia.com/gpu: 1
~~~
~~~mermaid
flowchart LR
  DEV[Git PR] --> CI[Lint scan build SBOM]
  CI --> GPU[Protected GPU acceptance runner]
  GPU --> REG[Signed immutable image]
  REG --> STG[Staging and canary]
  STG --> PROD[Reviewed production rollout]
  PROD --> OBS[DCGM and service SLOs]
  OBS --> RB[Rollback decision]
~~~

## Official references

- [GPU Operator documentation](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/)
- [GPU Operator installation](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/26.7/getting-started.html)
- [MIG configuration](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/gpu-operator-mig.html)
- [Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html)
- [AI Enterprise licensing](https://docs.nvidia.com/ai-enterprise/planning-resource/licensing-guide/licensing/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** GPU pod pending or device plugin failure

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check node detection, operator and allocatable GPU |
| Development/integration and diagnosis | inspect pod/node events, operator logs and taints |
| Mitigation and recovery | correct scheduling constraints, approve isolating affected node |
| Exit and acceptance | test GPU computation and resource release |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
