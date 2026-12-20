# ERP 대시보드와 경영 분석

[English version](04-erp-dashboard-and-analytics.md)

[목차](README.ko.md) · [업무 프로세스](03-business-process-management.ko.md) · [ROI](09-erp-cost-optimization-and-roi.ko.md)

## UI와 분석 차이

Odoo는 앱별 폼·리스트·Kanban·그래프·피벗을 제공하며 대상 에디션의 Dashboard는 Spreadsheet 기반 분석과 필터를 지원합니다. My Dashboard는 일반 뷰 기반입니다. SAP Fiori는 업무 역할과 태스크 중심이며 Launchpad 구성은 제품·역할별로 다릅니다. S/4HANA Embedded Analytics는 CDS 기반 분석을 제공하고 SAC는 별도 계약과 통합을 통해 BI·계획을 확장합니다. Fiori와 SAC는 동일 제품이 아닙니다.

| 사용자 | Odoo | SAP |
|---|---|---|
| 영업 | CRM Kanban, 견적 목록 | 영업 역할, 주문/CRM 앱 |
| 결재자 | 승인 요청 및 활동 | My Inbox 등 대상 업무 앱 |
| 창고 | Barcode 작업 | Warehouse Task 및 예외 앱 |
| 재무 | 시산표·분개·분석 계정 | 재무 및 Embedded Analytics |
| 경영진 | Spreadsheet Dashboard | Fiori 분석과 SAC |

## KPI 데이터 사전

| 지표 | 계산 | 책임자 |
|---|---|---|
| 매출 | 전기 매출−환불/대변 | 재무 |
| 매출총이익률 | (매출−원가)/매출×100 | 컨트롤러 |
| DSO | 평균 채권/신용매출×기간 일수 | 채권 담당 |
| 재고회전율 | 연환산 매출원가/평균 재고액 | 공급망 |
| 재고 정확도 | 허용오차 이내 실사 라인/전체 | 창고 |
| OTIF | 정시·정량 주문/대상 주문 | 물류 |
| 승인 소요시간 | 결정−제출 시간 중앙값 | 구매 |
| 급여 예외율 | 예외 명세서/검토 명세서 | HR |
| 월마감 기간 | 기간말~승인 마감 일수 | CFO |

취소, 백오더, 내부거래, 환율, 시간대, 분모 0, 누락 데이터 기준을 정의합니다. 주문금액과 전기 매출을 혼동하지 않습니다.

## 구축 실습

Odoo: Sales Reporting에서 회사·기간·영업 담당자로 피벗을 구성하고 주문 상태·통화·금액 의미를 검증합니다. 지원 에디션에서 Spreadsheet로 삽입하고 차트 및 글로벌 기간 필터를 추가한 뒤 Dashboard로 등록합니다. 구매·창고도 동일하게 적용하며 급여 화면은 별도 권한으로 분리합니다.

SAP: 해당 시스템의 표준 Fiori 분석 앱 및 업무 역할을 확인하고 CDS 측정값·차원·환율을 재무와 검증합니다. 추가 분석은 공개된 뷰/쿼리로 구성하며 SAC가 범위에 포함된 경우 지원되는 Live/Import 연결, 모델 및 권한을 설정합니다. 사용자별 드릴다운 권한과 GL 합계를 비교합니다.

운영 DB에 제한 없는 분석 쿼리를 수행하지 않습니다. 마지막 성공 갱신 시점과 데이터 지연 목표를 표시하고 HR·급여 내보내기와 스냅샷 공유에 대한 통제를 추가합니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```mermaid
flowchart TB
  D[Executive overview: company, period and currency]
  D --> A[Cash and working capital]
  D --> B[Revenue and margin]
  D --> C[Inventory and service]
  D --> E[Workforce and compliance]
  A --> A1[Overdue AR and cash forecast]
  B --> B1[Revenue vs target and margin by product]
  C --> C1[Stockout, turnover, on-time delivery]
  E --> E1[Payroll exceptions and approvals overdue]
```

### 예제 2

```mermaid
flowchart LR
  E[Transactional ERP] --> A[Supported analytics or API extract]
  A --> M[Governed semantic model]
  M --> O[Operational dashboard]
  M --> BI[Executive BI and planning]
  F[Financial reconciliation] --> M
  S[Role and entity access] --> O
  S --> BI
```

## 공식 참고 자료

- [Odoo Dashboards](https://www.odoo.com/documentation/19.0/applications/productivity/dashboards.html)
- [Build and customize dashboards](https://www.odoo.com/documentation/19.0/applications/productivity/dashboards/build_and_customize_dashboards.html)
- [Inventory dashboards](https://www.odoo.com/documentation/19.0/applications/inventory_and_mrp/inventory/warehouses_storage/reporting/dashboards.html)
- [SAP Fiori](https://www.sap.com/products/technology-platform/fiori.html)
- [SAP Analytics Cloud](https://www.sap.com/products/data-cloud/cloud-analytics/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 대시보드 집계가 원장과 다름

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 지표 정의·회계기간·타임존·환율·권한 기준 확정 |
| 개발/통합·운영 진단 | 원천 합계와 ETL watermark·중복·누락 대조 |
| 장애 시 완화·복구 | 오류 배치 격리 및 재실행; 잘못된 지표 공개 중단 |
| 종료 및 검수 | 원장 합계·사용자 권한·freshness 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
