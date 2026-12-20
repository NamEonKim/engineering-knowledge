# ERP API 통합, 이벤트 및 AI 자동화

[English version](11-erp-integration-and-automation.md)

[목차](README.ko.md) · [Odoo 개발](05-odoo-development.ko.md) · [SAP 개발](06-sap-abap-development.ko.md)

## 연동 원칙

데이터별 원천 시스템, 식별자, 스키마, 오류 책임자 및 재무 대사를 정의합니다. 직접 DB 접근보다 공식 지원 API를 사용합니다.

| 유형 | 사례 | 통제 |
|---|---|---|
| 동기 API | 고객/주문 조회 | 타임아웃, 안전한 재시도 |
| 비동기 이벤트 | 출고·입고 통지 | 멱등성, 스키마 버전, 재처리 |
| 배치 | 은행 명세서, 급여 분개 | 합계, 체크섬, 대사 |
| 사람 승인 | 예외 처리 | 승인자·감사 |

Spring Boot 게이트웨이, Kafka/큐, 소비자와 매핑, DLQ, 대사 저장소를 설계합니다. 원천 앱을 제어할 때 Transactional Outbox를 사용할 수 있고, 그렇지 않으면 지원되는 체크포인트·이벤트 방식으로 처리합니다. 외부 ERP/은행에서 정확히 한 번 처리되는 것을 브로커만으로 보장할 수 없습니다.

## Odoo JSON-2

19.0의 JSON-2 API는 호스팅 환경에서 대상 Custom 플랜의 외부 API 권한이 필요합니다. /doc에서 해당 DB의 모델/메서드/필드를 검증합니다. 예제는 환경변수에서 URL·API Key·DB를 불러오고 res.partner의 회사 연락처 20개만 조회합니다. XML-RPC/JSON-RPC 레거시 엔드포인트는 공식 제거 일정을 확인하고 전환합니다. 변경 요청을 무조건 재시도하지 않고 멱등성을 설계하며 별도 호출은 별도 트랜잭션임을 고려합니다.

## SAP API

SAP Business Accelerator Hub에서 정확한 에디션, 릴리스, 통신 시나리오·인증을 확인합니다. Communication Arrangement 또는 대상 프라이빗/온프레미스 인터페이스를 설정합니다. Integration Suite를 사용할 수 있으며 IDoc/BAPI/RFC는 대상 환경에서 지원될 때만 이용합니다. OData 예제는 실제 서비스 메타데이터 및 토큰에 맞게 구성합니다. 쓰기 요청의 CSRF, ETag/If-Match, 배치 및 API별 규칙을 적용합니다.

## AI 에이전트

송장 OCR·매칭 제안, 권한 기반 자연어 분석, 수요예측 보조, 공급업체 요약 및 지원 분류에 AI를 적용합니다. SAP Joule/BTP AI, 외부 LLM 및 MCP 도구는 계약·데이터 권한을 확인합니다.

문서 및 검색 결과는 프롬프트 인젝션 가능성이 있는 신뢰하지 않는 입력입니다. LLM 결과는 제안으로만 간주하고 별도의 정책 계층이 공급업체, 금액, 통화, 주문, 중복, 권한, 신뢰도를 검사합니다. 조회·제안·실행 계정을 분리하고 지급 실행, 은행계좌 변경, 사용자 자신의 결재, 급여 변경은 AI 단독으로 수행하지 않습니다. 민감한 데이터 전달을 최소화하며 외부 모델의 데이터 보관 위치를 검토합니다.

대시보드에서 p95 응답시간, 오류율, 큐 대기, 중복, DLQ, 대사 차이, 모델 오탐률, 사람 승인율, 검증된 비용 효과를 측정합니다. 429, 타임아웃, 부분 장애, 스키마 변경, 재처리 및 문서 오염을 테스트합니다.

## 동일 API 및 AI 계약 예제

아래 Python, curl, JSON 및 Mermaid 예제는 테스트 환경에서만 사용합니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```mermaid
flowchart LR
  W[Web or mobile client] --> G[Spring Boot integration gateway]
  G --> E[ERP released API]
  G --> Q[Kafka or durable queue]
  Q --> C[Consumer and mapping]
  C --> P[Payroll, CRM, MES or bank]
  Q --> DLQ[Dead-letter queue]
  C --> R[Reconciliation and audit]
  E --> R
```

### 예제 2

```python
import os
import requests

base = os.environ["ODOO_URL"].rstrip("/")
headers = {
    "Authorization": "bearer " + os.environ["ODOO_API_KEY"],
    "Content-Type": "application/json",
    "X-Odoo-Database": os.environ["ODOO_DB"],
}
response = requests.post(
    f"{base}/json/2/res.partner/search_read",
    headers=headers,
    json={"domain": [["is_company", "=", True]],
          "fields": ["id", "name"], "limit": 20},
    timeout=(5, 20),
)
response.raise_for_status()
partners = response.json()
```

### 예제 3

```bash
curl --fail --silent --show-error \
  -H "Authorization: Bearer ${SAP_ACCESS_TOKEN}" \
  -H "Accept: application/json" \
  "${SAP_ODATA_SERVICE_URL}/Requests?\$top=10"
```

### 예제 4

```mermaid
flowchart TD
  U[Authenticated user] --> A[AI orchestrator]
  A --> R[Permission-filtered retrieval]
  R --> L[LLM or classifier]
  L --> P[Structured proposed action]
  P --> V[Policy and schema validation]
  V -->|Read-only| O[Authorized query]
  V -->|Financial or HR write| H[Human approval]
  H -->|Approved| X[Controlled ERP API]
  H -->|Rejected| N[No mutation]
  O --> Z[Audit and metrics]
  X --> Z
```

### 예제 5

```json
{
  "action": "propose_supplier_invoice",
  "supplier_id": "DEMO-42",
  "purchase_order_id": "PO-DEMO-100",
  "amount": "150000",
  "currency": "KRW",
  "source_document_id": "DEMO-SCAN-7",
  "requires_human_approval": true
}
```

## 공식 참고 자료

- [Odoo JSON-2 external API](https://www.odoo.com/documentation/19.0/developer/reference/external_api.html)
- [Odoo legacy RPC API](https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html)
- [SAP Business Accelerator Hub](https://api.sap.com/)
- [SAP Integration Suite](https://www.sap.com/products/technology-platform/integration-suite.html)
- [SAP AI](https://www.sap.com/products/artificial-intelligence.html)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** API 타임아웃 뒤 중복 출고·청구

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | idempotency key·업무 거래 ID·retry 정책 확정 |
| 개발/통합·운영 진단 | 상대 시스템 처리 결과·DLQ·correlation ID 확인 |
| 장애 시 완화·복구 | 확정 전 맹목적 재시도 금지; 대사 후 멱등 재처리 |
| 종료 및 검수 | 네트워크 실패 주입 후 중복 0 및 금액 일치 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
