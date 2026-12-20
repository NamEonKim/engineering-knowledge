# ERP 통합: SAP·Odoo·NIM 및 RAG

[English version](13-erp-and-enterprise-integration.md) · [목차](README.ko.md)

## 업무 책임 경계
ERP는 주문·재고·분개·지급의 기준 시스템입니다. AI는 제안/설명만 수행하고 재무 원장을 대체하지 않습니다. [ERP 영문/한국어 가이드](../../enterprise-systems/erp/README.ko.md)의 Odoo·SAP·ABAP·HANA 설명과 연결합니다. 표준 DB 테이블 직접 변경을 금지하고 공개 업무 API를 사용합니다.

| 프로세스 | AI 입력/기술 | 출력 | 통제 |
|---|---|---|---|
| 영업 | 승인 주문 이력·NIM/RAG | 견적 제안·수요 분석 | 영업 승인 |
| 구매 | PO·송장·정책/OCR | 매칭 제안 | 3-way match 및 독립 승인 |
| 재고 | 이동 데이터/RAPIDS·cuML | 발주예측·예외 | 계획 담당 승인 |
| 제조 | MES 센서/Metropolis·Omniverse | 불량 알림·가상 분석 | QA 및 물리 통제 |
| 인사 | 승인 규정/NeMo Retriever | 규정 검색 | 직원 보상정보 노출 금지 |
| 회계 | 집계 원장·검색 | 대사 제안 | Controller 확인, 지급 불가 |

## 설계
Spring Boot/FastAPI Gateway에서 사용자 인증, 법인·Tenant 권한, 호출량, Correlation ID, Schema를 검증합니다. 모델 Gateway는 통제된 네트워크의 NIM을 호출하고 RAG는 권한 내 문서만 검색합니다. Odoo 19 JSON-2 API의 플랜·모델/메서드, SAP Business Accelerator Hub의 공개 OData·통신 시나리오를 확인합니다. S/4HANA는 ERP, HANA는 DB이며 Agent에 DB 직접 접근을 제공하지 않습니다.

읽기 API 및 비동기 이벤트를 우선합니다. 직접 관리하는 원천 앱의 Outbox, Broker 재시도·DLQ, 중복 제거 및 대사를 설계합니다. 제안은 ID·원본 버전·통화·만료·요청자·승인 상태를 갖고 승인 후 실행 직전에 현재 상태·권한·중복을 검증합니다. 송금·계좌 정보·재무 전기·급여 변경은 독립 사람 승인이 필요하며 고위험 고용 결정을 AI로 자동 처리하지 않습니다.

## 개발 및 레포지토리
apps/erp-gateway/src/main/java, clients/odoo/, clients/sap/, ai/agent/, contracts/openapi.yaml, schemas/, events/, tests/{unit,contract,integration}, deploy/, docs/adr/. Java Maven/Gradle Wrapper/BOM, Python lockfile, TypeScript UI lockfile. ABAP은 대상 환경의 고객 패키지/RAP/CDS/ATC/ABAP Unit, Odoo는 Manifest와 명시 의존성을 유지합니다. API와 모델 버전을 별도로 고정하고 Schema 호환성을 관리합니다. CI에서 Mock 계약·가상데이터·권한/중복 테스트, staging에서 Sandbox ERP와 승인된 거래/롤백을 검증합니다. CD는 Canary·감사·불변 이미지·모델/Index 버전 일치로 운영합니다.

## 실습
허가된 NIM 읽기 클라이언트는 가상의 주문 데이터만 입력합니다. 승인 검증 함수는 실제 ERP를 호출하지 않습니다. 승인 누락·자기 결재·만료·통화·중복 ID·타 법인 테스트를 수행합니다. 운영 중복 제거는 트랜잭션 DB 및 Unique Constraint를 사용하며 코드의 메모리 Set은 학습용입니다.

## 운영
ERP 거래 ID, 모델/Prompt/Index 버전, 근거, 사용자, 승인 및 대사 상태를 기록하고 개인정보·금융 원본 프롬프트 저장을 최소화합니다. 원천 지연 및 송장 불일치를 경보하고 추론 장애 시 핵심 주문·회계를 중단하지 않고 수동 처리로 전환합니다.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

~~~python
# Synthetic proposal acceptance logic; never calls ERP or executes payments.
from dataclasses import dataclass
@dataclass(frozen=True)
class Proposal:
    id: str
    tenant: str
    requester: str
    approver: str | None
    approved: bool
    requested_revision: int
    currency: str

def validate(p, actor_tenant, current_revision, completed):
    return (p.tenant == actor_tenant and p.approved and
            bool(p.approver) and p.approver != p.requester and
            p.requested_revision == current_revision and
            p.currency == "KRW" and p.id not in completed)

valid = Proposal("demo-1","company-a","requester","reviewer",True,3,"KRW")
assert validate(valid,"company-a",3,set())
assert not validate(valid,"company-b",3,set())
assert not validate(valid,"company-a",4,set())
assert not validate(valid,"company-a",3,{"demo-1"})
assert not validate(Proposal("demo-2","company-a","same","same",True,3,"KRW"),
                    "company-a",3,set())
~~~
~~~python
# Read-only synthetic query via authorized NIM deployment.
import os
from openai import OpenAI
client = OpenAI(base_url=os.environ["NIM_BASE_URL"],
                api_key=os.getenv("NIM_API_KEY","local-not-secret"),
                timeout=20, max_retries=0)
response = client.chat.completions.create(
    model=os.environ["NIM_MODEL_ID"],
    messages=[{"role":"system","content":"Explain only; never approve transactions."},
              {"role":"user","content":"Demo PO quantity 100; receipt 95; invoice 100. Explain discrepancy."}],
    max_tokens=150
)
print(response.choices[0].message.content)
~~~
~~~mermaid
flowchart TD
  U[Employee and enterprise IAM] --> G[Spring Boot or FastAPI gateway]
  G --> R[Authorized retrieval and read-only ERP API]
  R --> N[NIM inference]
  N --> P[Versioned proposal]
  P --> H[Independent approval]
  H --> V[Server policy, revision and idempotency]
  V --> O[Released Odoo or SAP API]
  O --> A[Document ID, audit and reconciliation]
  A --> F[Finance and process owner]
~~~

## 공식 참고 자료

- [NIM quickstart](https://docs.nvidia.com/nim/large-language-models/get-started/quickstart)
- [Odoo external JSON-2 API](https://www.odoo.com/documentation/19.0/developer/reference/external_api.html)
- [SAP Business Accelerator Hub](https://api.sap.com/)
- [NVIDIA enterprise RAG](https://docs.nvidia.com/reference-architectures/enterprise-rag-deployment-guide/enterprise-ra-overview)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** AI 결과가 ERP 원장에 중복 반영

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | ERP sandbox, API 계약·승인·업무키 정의 |
| 개발/통합·운영 진단 | correlation ID로 요청·응답·ERP 전표 대조 |
| 장애 시 완화·복구 | 자동 쓰기 차단, 승인된 보정 전표 처리 |
| 종료 및 검수 | 전표·재고·승인 로그 대사 및 재시도 중복 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
