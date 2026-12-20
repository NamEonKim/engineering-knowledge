# NVIDIA 엔터프라이즈 AI 및 GPU 컴퓨팅 핸드북

[English](README.md)

2026년 12월 공식 문서 기준. 개발자와 솔루션 아키텍트, 플랫폼/SRE, 기업 도입 담당자를 위한 14개 기술 문서 및 목차입니다. 기술별 언어·프레임워크·라이브러리 및 Git·CI/CD, 실제 기업 사례·업무 통제를 연결합니다. 예제는 가상 데이터로 작성된 실습이며 모든 제품은 대상 릴리스와 계약을 검증해야 합니다.

## 학습 목차

| 문서 | 다른 언어 |
|---|---|
| [NVIDIA 엔터프라이즈 AI 생태계: 기술 및 업무 분류](01-nvidia-ecosystem-overview.ko.md) | [English](01-nvidia-ecosystem-overview.md) |
| [CUDA 및 GPU 프로그래밍: 개발 실무](02-cuda-and-gpu-programming.ko.md) | [English](02-cuda-and-gpu-programming.md) |
| [GPU 인프라: AI Enterprise, Kubernetes 및 CI/CD](03-gpu-infrastructure-and-kubernetes.ko.md) | [English](03-gpu-infrastructure-and-kubernetes.md) |
| [AI 모델 학습, NeMo 및 분산 파인튜닝](04-ai-model-training-and-nemo.ko.md) | [English](04-ai-model-training-and-nemo.md) |
| [NVIDIA NIM: 모델 배포 및 API 개발](05-nim-and-llm-deployment.ko.md) | [English](05-nim-and-llm-deployment.md) |
| [TensorRT, TensorRT-LLM, Triton 및 Dynamo: 운영 추론](06-tensorrt-and-triton.ko.md) | [English](06-tensorrt-and-triton.md) |
| [RAPIDS 데이터 엔지니어링: cuDF, cuML 및 GPU ETL](07-rapids-data-engineering.ko.md) | [English](07-rapids-data-engineering.md) |
| [기업용 Agentic AI, RAG, NeMo 및 MCP](08-agentic-ai-and-rag.ko.md) | [English](08-agentic-ai-and-rag.md) |
| [Omniverse, OpenUSD 및 산업용 디지털 트윈](09-omniverse-and-digital-twin.ko.md) | [English](09-omniverse-and-digital-twin.md) |
| [Isaac Robotics, Physical AI 및 엣지 배포](10-isaac-robotics-and-physical-ai.ko.md) | [English](10-isaac-robotics-and-physical-ai.md) |
| [NVIDIA 산업별 실제 기업 도입 사례](11-industry-use-cases.ko.md) | [English](11-industry-use-cases.md) |
| [기업 규모별 NVIDIA 도입 전략 및 개발·운영 체계](12-enterprise-adoption-strategy.ko.md) | [English](12-enterprise-adoption-strategy.md) |
| [ERP 통합: SAP·Odoo·NIM 및 RAG](13-erp-and-enterprise-integration.ko.md) | [English](13-erp-and-enterprise-integration.md) |
| [NVIDIA AI TCO·ROI·보안·거버넌스](14-tco-roi-security-and-governance.ko.md) | [English](14-tco-roi-security-and-governance.md) |

## 활용 방법

- 경영진/컨설턴트: 01·11·12·14부터 읽고 ERP 통합은 13을 참조합니다.
- AI 개발자: 02·04·05·06·07·08, 제조/로봇 개발자: 09·10, 인프라는 03·12를 활용합니다.
- [ERP 한국어 가이드](../../enterprise-systems/erp/README.ko.md), [저장소 목차](../../README.md).

**주의:** 실제 GPU, SAP, Odoo, K8s 및 로봇 환경의 실행 검증은 별도로 필요합니다. 기업 사례는 NVIDIA 공개 자료이며 비용/ROI는 가정입니다. 버전 고정 예제의 REPLACE 및 환경변수는 실제 승인 값으로 채우십시오.

## 공식 참고 자료

- [NVIDIA Docs](https://docs.nvidia.com/)
- [NVIDIA Developer](https://developer.nvidia.com/)
- [NGC Catalog](https://catalog.ngc.nvidia.com/)
- [NVIDIA AI Enterprise](https://docs.nvidia.com/ai-enterprise/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** GPU 제품군 선택 오류

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 워크로드·드라이버 호환·GPU 메모리와 지원계약 확인 |
| 개발/통합·운영 진단 | 작은 end-to-end benchmark로 병목과 비용 측정 |
| 장애 시 완화·복구 | 범위 재설계 후 검증된 컨테이너/장비 조합 선택 |
| 종료 및 검수 | 대표 데이터 성능·전력·지원 제약 검수 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
