# 기업용 Agentic AI, RAG, NeMo 및 MCP

[English version](08-agentic-ai-and-rag.md) · [목차](README.ko.md)

## RAG 및 에이전트 구조
RAG는 권한이 있는 원문을 검색해 추론에 제공하며 모델을 학습하는 방식이 아닙니다. 문서 Embedding/벡터·Metadata Index/권한 Filter/Retrieval/Rerank/근거 응답으로 구성합니다. NeMo Retriever, 지원되는 NIM Embedding 및 Reranking, Guardrails를 활용할 수 있으나 접근제어 및 서버 액션 검증을 대체하지 않습니다.

**제품 수명 주의:** 공식 NeMo Agent Toolkit 문서는 2026년 10월 Deprecated, 연말 EOL을 명시하며 최신 Migration Guide는 지원 종료로 안내합니다. 신규 시스템에는 NeMo Relay(미들웨어·관측·거버넌스), Fabric(에이전트 실행 인터페이스), Helix(평가·최적화·Hardening) 이전 대안을 확인합니다. 릴리스 상태를 체크하며 과거 고객 사례의 Toolkit과 신규 개발 권장을 구분합니다.

| 계층 | 예시 | 언어 |
|---|---|---|
| Gateway | Spring Boot/FastAPI | Java/Python |
| Ingestion | 문서 Parser, Embedding | Python |
| Retrieval | Vector DB, RBAC | Python/SQL/API |
| Reasoning | NIM 또는 승인된 모델 | HTTP |
| Orchestration | Agent Framework, MCP | Python/TypeScript |
| Control | 정책 서비스, Guardrails, 감사 | Python/Java |

## 개발과 검증
승인된 문서만 적재하고 문서 ID·버전·등급·ACL·Citation을 Chunk에 유지합니다. 생성 이후만 필터링하지 말고 검색 전 권한을 검증합니다. 문서와 Tool 결과는 신뢰하지 않는 입력이며 비밀·민감정보를 불필요하게 프롬프트로 전달하지 않습니다. 좁은 Tool schema, 타입·권한·자원범위·호출 제한·JSON 검증을 서버에서 적용합니다. 지급·자기 결재를 AI에게 직접 실행시키지 않습니다.

Recall@k, 출처 정확도, 근거 응답, 거절/유보, 지연, 성공 워크플로 비용, 무권한 검색(보안 테스트 0건)을 측정합니다. 프롬프트 인젝션, 도구 오류, 루프·타 사용자 권한·불명확 의도를 검증합니다. 단계·시간·비용 한도 및 수동 대체 처리를 설정합니다.

## 저장소와 CI/CD
apps/agent/, tools/, retrieval/, policies/, evals/fixtures/, tests/, prompts/ 버전, pyproject.toml 및 lockfile. TypeScript는 package.json/lockfile, Java는 Maven/Gradle Wrapper/BOM을 활용합니다. 실제 문서 및 벡터는 별도 보관하고 API·SDK·Prompt Hash·Embedding revision·Index schema를 고정합니다. Embedding 교체 시 재인덱싱, CI golden query·보안·Mock, staging 품질과 Canary, 모델·Index·정책 호환 롤백을 수행합니다. 최신 지원 범위의 Relay 등 관측 도구를 활용합니다.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

~~~python
# Framework-neutral authorization example; no external service or private data.
from dataclasses import dataclass
@dataclass(frozen=True)
class Chunk:
    id: str
    tenant: str
    text: str
    roles: frozenset[str]

def authorize(chunks, tenant, role):
    return [c for c in chunks if c.tenant == tenant and role in c.roles]

def make_context(chunks, tenant, role):
    # Production: constrain retrieval at the index, then verify again.
    return [{"source": c.id, "untrusted_text": c.text}
            for c in authorize(chunks, tenant, role)]

docs = [Chunk("A","company-a","Inventory policy",frozenset(["ops"])),
        Chunk("B","company-b","Payroll policy",frozenset(["hr"]))]
assert make_context(docs,"company-a","ops") == [
    {"source":"A","untrusted_text":"Inventory policy"}]
assert make_context(docs,"company-a","hr") == []
~~~
~~~mermaid
flowchart TD
  U[Authenticated user] --> Q[Authorization and budget]
  Q --> R[Permission-filtered retrieval]
  R --> L[NIM LLM and citations]
  L --> P{Proposed action}
  P -->|Read| V[Read-only approved tool]
  P -->|Write| H[Independent human approval]
  H --> S[Policy and transaction validation]
  S --> E[ERP API]
  V --> A[Audit and evaluation]
  E --> A
~~~

## 공식 참고 자료

- [NeMo Guardrails](https://docs.nvidia.com/nemo/guardrails/latest/home)
- [NeMo Agent Toolkit migration](https://docs.nvidia.com/nemo/agent-toolkit/latest/resources/migration-guide.html)
- [NeMo Relay ecosystem](https://docs.nvidia.com/nemo/relay/about-nemo-relay/ecosystem)
- [Enterprise RAG reference architecture](https://docs.nvidia.com/reference-architectures/enterprise-rag-deployment-guide/enterprise-ra-overview)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 검색 누락·도구 환각

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 임베딩 모델·인덱스와 tool contract 고정 |
| 개발/통합·운영 진단 | 검색 recall@k와 답변 groundedness 분리 측정, trace의 도구 인자 확인 |
| 장애 시 완화·복구 | 검색 버전 복귀, 위험 도구 읽기 전용 전환 |
| 종료 및 검수 | ACL 음성 테스트·근거 없는 답변 거절 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
