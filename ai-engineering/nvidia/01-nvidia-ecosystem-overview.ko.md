# NVIDIA 엔터프라이즈 AI 생태계: 기술 및 업무 분류

[English version](01-nvidia-ecosystem-overview.md) · [목차](README.ko.md)

## 범위 및 기술 분류
NVIDIA는 하드웨어·GPU 가속·모델 개발·추론·기업 운영 소프트웨어를 제공하며 모두 동일한 프레임워크는 아닙니다. 업무 목표별 필요한 계층만 도입합니다. 2026년 12월 공식 문서를 기준으로 제품별 호환성 및 라이선스를 확인합니다.

| 계층 | 기술 | 목적 | 언어/인터페이스 |
|---|---|---|---|
| 하드웨어 | 데이터센터 GPU, DGX/HGX, Jetson | 학습·추론·엣지 | 드라이버·시스템 API |
| 연산 | CUDA, cuBLAS, cuDNN, NCCL | 커널·행렬·신경망·집단통신 | CUDA C++, Python |
| 학습 | PyTorch, NeMo, Megatron Core, Transformer Engine | 모델 학습/튜닝 | Python |
| 추론 | TensorRT, TensorRT-LLM, NIM, Triton, Dynamo | 최적화·서빙 | C++, Python, HTTP/gRPC |
| 데이터 | RAPIDS cuDF, cuML, cuGraph | 데이터프레임·ML·그래프 | Python, CUDA/C++ |
| 플랫폼 | AI Enterprise, NGC, GPU Operator, Container Toolkit, DCGM | 이미지·스케줄링·관측·지원 | YAML, Helm, Linux, API |
| Physical AI | Omniverse, OpenUSD, Isaac, PhysicsNeMo, Cosmos | 디지털 트윈·로봇·물리 및 세계 모델 | Python, C++, USD, ROS 2 |
| 산업별 | Metropolis/DeepStream, cuOpt, MONAI/BioNeMo, DRIVE | 영상·최적화·바이오·자동차 | SDK/API, Python/C++ |

PyTorch는 독립 오픈소스 프레임워크입니다. NIM은 모델을 패키징한 추론 서비스, Triton은 다중 프레임워크 서버, TensorRT는 추론 컴파일러/런타임입니다. AI Enterprise는 지원되는 기술 스택을 제공하며 모델 가중치·구독 계약은 별도로 확인합니다.

## 목적별 선택
사내 문서 검색은 기존 모델/API와 RAG부터 검증하고 보안·비용·SLA 근거가 있을 때 NIM을 직접 운영합니다. 대규모 LLM은 NIM, TensorRT-LLM, vLLM 등을 같은 정확도 및 SLO로 비교합니다. 영상 분류는 학습 모델을 TensorRT로 최적화하고 Triton 또는 자체 앱으로 배포합니다. ETL은 CPU 병목을 측정한 뒤 cuDF를 시험합니다. 제조는 MES 데이터, Omniverse/OpenUSD, Isaac를 연계합니다. HPC는 직접 커널 작성 전 최적화 라이브러리를 활용합니다.

## 기업 선정 기준
데이터 등급, 입력 크기, 최대 동시사용, 메모리, p95/p99 지연시간, 정확도, 하드웨어 호환성, 보안, 운영비, 조직 역량을 비교합니다. CPU/API 기준선과 실제 벤치마크 없이 GPU 구매를 결정하지 않습니다. [인프라](03-gpu-infrastructure-and-kubernetes.ko.md) 및 [도입 전략](12-enterprise-adoption-strategy.ko.md) 참조.

서비스 계약, 모델 레지스트리, 이미지 digest, 재현 환경, 권한, 관측, 롤백을 설계합니다. 아래는 논리 구조이며 모든 제품 설치를 요구하지 않습니다.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

~~~mermaid
flowchart TD
  APP[Business applications ERP CRM MES] --> API[API and policy gateway]
  API --> INF[NIM or Triton or TensorRT-LLM]
  TRAIN[NeMo and PyTorch training] --> REG[Model and artifact registry]
  REG --> INF
  DATA[RAPIDS data engineering] --> TRAIN
  TWIN[Omniverse and Isaac] --> SIM[Physical simulation]
  INF --> K[Kubernetes and GPU Operator]
  TRAIN --> K
  SIM --> K
  K --> GPU[CUDA libraries and GPU hardware]
~~~

## 공식 참고 자료

- [NVIDIA AI Enterprise documentation](https://docs.nvidia.com/ai-enterprise/)
- [CUDA programming guide](https://docs.nvidia.com/cuda/cuda-programming-guide/)
- [NeMo documentation](https://docs.nvidia.com/nemo/)
- [Omniverse OpenUSD](https://docs.omniverse.nvidia.com/dev-guide/latest/dev-usd.html)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 드라이버·런타임 호환 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 공식 GPU/OS/드라이버/컨테이너 지원 조합 확인 |
| 개발/통합·운영 진단 | nvidia-smi와 컨테이너 내 GPU 인식 비교 |
| 장애 시 완화·복구 | 검증된 이미지 digest·드라이버 조합으로 복귀; 무작정 드라이버 갱신 금지 |
| 종료 및 검수 | 작은 GPU 연산과 재부팅 후 인식 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
