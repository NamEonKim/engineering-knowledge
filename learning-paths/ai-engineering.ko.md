# AI 엔지니어링: 학습 및 실무 진입점

[English](ai-engineering.md) · [전체 경로](README.ko.md)

## Intro / 선수 지식
Python·데이터 계약·API·ML 평가. [기초](../foundations/README.ko.md), [시스템 연결 구조](../start-here/01-system-lifecycle.ko.md)에서 시작한다.

## 시스템과 연결
데이터 수집 → 검색/학습 → 모델 서빙 → 정책/피드백.

## 단계별 목표
- Foundation: 도구 준비 및 읽기 전용 확인, 기본 개념 설명.
- Professional: 대상 기술로 작은 기능을 만들고 빌드/테스트/실행 증거 확보. 아래 문서에서 설치/구조를 찾는다.
- Senior: recall@k·근거 답변율·지연·토큰·GPU 메모리를 측정하고 인가/인젝션·드리프트·대체 경로를 검증한다.
- Staff/Principal: 대안·장애 범위·비용·팀 소유권을 ADR로 비교하고 복구 및 호환성 시험 결과를 남긴다.
- Enterprise Architect: 업무 KPI/SLO·보안 승인·전환 전략·담당자와 투자 효과를 연결한다.

## 전체 기존 문서 (기준 커밋)
- [멀티 에이전트 소프트웨어 개발 가이드](../ai-engineering/agent-orchestration/multi-agent-development-guide.ko.md)
- [AI 솔루션 도입 및 LLM 엔지니어링 가이드](../ai-engineering/llm/ai-solution-adoption-and-llm-engineering-guide.ko.md)
- [Unity Gateway를 통해 Codex와 GitHub MCP 연결하기 (Windows)](../ai-engineering/mcp/unity-gateway-codex-github-mcp-setup.ko.md)
- [NVIDIA 엔터프라이즈 AI 생태계: 기술 및 업무 분류](../ai-engineering/nvidia/01-nvidia-ecosystem-overview.ko.md)
- [CUDA 및 GPU 프로그래밍: 개발 실무](../ai-engineering/nvidia/02-cuda-and-gpu-programming.ko.md)
- [GPU 인프라: AI Enterprise, Kubernetes 및 CI/CD](../ai-engineering/nvidia/03-gpu-infrastructure-and-kubernetes.ko.md)
- [AI 모델 학습, NeMo 및 분산 파인튜닝](../ai-engineering/nvidia/04-ai-model-training-and-nemo.ko.md)
- [NVIDIA NIM: 모델 배포 및 API 개발](../ai-engineering/nvidia/05-nim-and-llm-deployment.ko.md)
- [TensorRT, TensorRT-LLM, Triton 및 Dynamo: 운영 추론](../ai-engineering/nvidia/06-tensorrt-and-triton.ko.md)
- [RAPIDS 데이터 엔지니어링: cuDF, cuML 및 GPU ETL](../ai-engineering/nvidia/07-rapids-data-engineering.ko.md)
- [기업용 Agentic AI, RAG, NeMo 및 MCP](../ai-engineering/nvidia/08-agentic-ai-and-rag.ko.md)
- [Omniverse, OpenUSD 및 산업용 디지털 트윈](../ai-engineering/nvidia/09-omniverse-and-digital-twin.ko.md)
- [Isaac Robotics, Physical AI 및 엣지 배포](../ai-engineering/nvidia/10-isaac-robotics-and-physical-ai.ko.md)
- [NVIDIA 산업별 실제 기업 도입 사례](../ai-engineering/nvidia/11-industry-use-cases.ko.md)
- [기업 규모별 NVIDIA 도입 전략 및 개발·운영 체계](../ai-engineering/nvidia/12-enterprise-adoption-strategy.ko.md)
- [ERP 통합: SAP·Odoo·NIM 및 RAG](../ai-engineering/nvidia/13-erp-and-enterprise-integration.ko.md)
- [NVIDIA AI TCO·ROI·보안·거버넌스](../ai-engineering/nvidia/14-tco-roi-security-and-governance.ko.md)
- [NVIDIA 엔터프라이즈 AI 및 GPU 컴퓨팅 핸드북](../ai-engineering/nvidia/README.ko.md)
- [RAG 아키텍처, 방법론, 평가](../ai-engineering/rag/rag-architecture-and-evaluation.ko.md)
- [Vector DB 선택·개발·연동 가이드](../ai-engineering/vector-databases/vector-database-guide.ko.md)

다음: [테스트](../testing/README.ko.md), [실습](../hands-on-labs/README.ko.md), [표준 템플릿](../templates/README.ko.md).

## 추가 Vector DB 실무

[RDBMS 차이·제품별 쿼리·검증 실습](../ai-engineering/vector-databases/02-vector-db-practical.ko.md)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** LLM 품질과 검색 품질 혼동

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 고정 dataset·embedding·model 버전과 평가 기준 |
| 개발/통합·운영 진단 | retrieval recall, grounded answer, latency를 별도 측정 |
| 장애 시 완화·복구 | 원인 계층만 변경하고 canary 평가 |
| 종료 및 검수 | ACL·relevance·cost 동시 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md) · [Vector DB 제품별 장애와 검수](../ai-engineering/vector-databases/03-vector-failure-modes.ko.md)
