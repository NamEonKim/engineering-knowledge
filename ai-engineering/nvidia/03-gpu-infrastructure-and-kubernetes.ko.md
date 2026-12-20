# GPU 인프라: AI Enterprise, Kubernetes 및 CI/CD

[English version](03-gpu-infrastructure-and-kubernetes.md) · [목차](README.ko.md)

## 인프라 유형
| 방식 | 적합 환경 | 고려점 |
|---|---|---|
| Hosted API | MVP, 저수요 | 드라이버 불필요·데이터 계약 |
| 클라우드 GPU | 수요 변동 학습/추론 | 탄력성·유휴비용·쿼터 |
| 자체 GPU 서버 | 지속적 부하·민감데이터 | 하드웨어·전력·냉각·지원 |
| DGX/HGX 클러스터 | 대규모 멀티노드 | 패브릭·스토리지·운영인력 |
| Jetson | 카메라/로봇 엣지 | 전력·메모리·호환성 |

AI Enterprise는 애플리케이션·인프라 계층을 지원하며 GPU 대여와 다릅니다. 지원 매트릭스, GPU 수 기반 라이선스, 구독/소비 계약, 모델 사용권을 검토합니다. 가상화는 지원되는 Hypervisor/vGPU 구성을 사용하고 격리·네트워크 성능을 검증합니다.

## Kubernetes 구조
GPU Operator는 환경에 따라 드라이버, Container Toolkit, Device Plugin, Feature Discovery, DCGM 지표를 관리합니다. Device Plugin의 extended resource를 통해 GPU를 요청합니다. 지원 GPU의 MIG는 하드웨어 인스턴스 분할이며 Time-slicing은 같은 메모리/장애 격리를 제공하지 않습니다. 네임스페이스, 쿼터, Taint, 노드풀, 네트워크 정책을 적용합니다. 멀티노드 학습은 패브릭 검증 후 Network Operator/RDMA를 고려합니다.

## 도입 절차
1. 드라이버·CUDA·OS·런타임·K8s 버전 매트릭스를 확인하고 테스트 클러스터를 사용합니다. CSP가 이미 운영하는 GPU 스택에 Operator를 이중 설치하지 않습니다.
2. 공식 Helm Chart를 등록하고 검증된 버전을 고정합니다. 사전 설치 드라이버와 Operator 관리 방식을 명시합니다.
3. Pod, GPU allocatable, 검증 결과를 확인하고 승인된 공식 이미지로 테스트합니다.
4. 추론/학습 노드풀과 쿼터 및 큐를 구분하고 모델 캐시 볼륨 및 readiness를 설정합니다.
5. TLS·인증·이미지 검증·모니터링·큐 및 TTFT 기반 확장을 구성합니다.
6. 노드 drain, 장애, OOM, 스케줄, 확장 및 Failover를 테스트합니다. 디버그 Pod 대신 Job 또는 Controller로 운영합니다.

## Git·의존성·CI/CD
infra/terraform/, deploy/helm/, envs/dev|stage|prod/, policies/, dashboards/, tests/ 및 Python src/, pyproject.toml, lockfile, Dockerfile을 관리합니다. Provider와 Chart·이미지 digest를 고정하고 Terraform 상태 및 키는 Git에 넣지 않습니다.

PR에서 lint, Helm render, IaC validate, SAST·의존성 검사를 실행합니다. OCI 이미지와 SBOM을 생성하고 서명·digest 기록 후 전용 격리 GPU runner에 인수 테스트합니다. CD는 GitOps/Helm staging → Canary 부하 테스트 → 동일 digest 운영 승인 → 문제 시 모델/Chart 롤백. 공개 fork PR에는 GPU runner와 시크릿을 노출하지 않습니다. [거버넌스](14-tco-roi-security-and-governance.ko.md) 참조.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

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

## 공식 참고 자료

- [GPU Operator documentation](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/)
- [GPU Operator installation](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/26.7/getting-started.html)
- [MIG configuration](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/gpu-operator-mig.html)
- [Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html)
- [AI Enterprise licensing](https://docs.nvidia.com/ai-enterprise/planning-resource/licensing-guide/licensing/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** GPU Pod Pending·device plugin 장애

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 노드 GPU 인식, GPU Operator 버전 및 allocatable nvidia.com/gpu 확인 |
| 개발/통합·운영 진단 | kubectl describe pod, kubectl describe node, operator 로그와 taint 확인 |
| 장애 시 완화·복구 | 스케줄링 조건 수정, 문제가 있는 노드 격리 계획 승인 |
| 종료 및 검수 | GPU 요청 Pod에서 테스트 연산과 자원 회수 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
