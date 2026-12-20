# ERP 기초와 전사 운영 모델

[English version](01-erp-fundamentals.md)

[목차](README.ko.md) · [제품 비교](02-odoo-vs-sap.ko.md) · [업무 프로세스](03-business-process-management.ko.md)

## ERP의 목적

ERP는 영업, 구매, 재고, 생산 및 회계의 거래를 일관된 업무 데이터와 재무 기록으로 연결합니다. 부서별 엑셀에서 같은 정보를 반복 입력하는 대신 마스터 데이터와 거래 상태를 공유합니다. 모든 시스템을 ERP로 대체할 필요는 없습니다.

| 시스템 | 책임 | 대표 데이터 |
|---|---|---|
| ERP | 주문·재고·조달·회계 | 판매주문, 구매주문, 분개 |
| CRM | 고객 및 영업 관계 | 리드, 기회, 활동 |
| MES | 제조 실행 | 작업지시, 설비 이벤트, 생산 실적 |
| WMS | 물류 실행 | 보관 위치, 피킹 작업 |
| HCM | 인력 관리 | 직원, 직무, 보상 |
| BI | 분석 및 계획 | KPI, 예측, 시맨틱 모델 |

## 조직 구조 및 마스터 데이터

| 개념 | Odoo | SAP S/4HANA |
|---|---|---|
| 법인 회계 단위 | Company | Company Code |
| 물리적 운영 단위 | Warehouse/Location | Plant/Storage Location |
| 영업 조직 | Sales Team/Company | Sales Organization/Distribution Channel/Division |
| 구매 조직 | 구매 담당자/회사 | Purchasing Organization/Group |
| 원가 책임 | Analytic Account/Plan | Cost Center/Profit Center |
| 거래처 | Contact/Partner | Business Partner |
| 품목 | Product Template/Variant | Material/Product Master |

개념적 대응이며 데이터 마이그레이션 시 1:1 매핑을 의미하지 않습니다. 품목·세금 분류·공급업체 식별자는 마스터 데이터이며, 견적·주문·송장·입출고는 거래 데이터입니다. 데이터 책임자와 변경 승인, 중복 관리, 유효일을 정의합니다.

## 회계 거래 예시

100개를 개당 1만원에 매입하고 30개를 개당 1만5천원에 판매한다고 가정합니다. 세금·할인·배송비는 제외하고 영구재고법 및 출고 원가 인식을 가정합니다.

| 거래 | 차변 | 대변 | 금액(원) |
|---|---|---|---:|
| 입고 | 재고자산 | 미착/미청구 입고 계정 | 1,000,000 |
| 매입 송장 | 미청구 입고 계정 | 매입채무 | 1,000,000 |
| 공급업체 지급 | 매입채무 | 은행 | 1,000,000 |
| 30개 출고 | 매출원가 | 재고자산 | 300,000 |
| 매출 송장 | 매출채권 | 매출 | 450,000 |
| 수금 | 은행 | 매출채권 | 450,000 |

기말 재고는 70개, 70만원이고 매출총이익은 15만원입니다. 실제 분개 시점 및 계정은 제품과 회계정책·재고 평가 설정에 따라 다릅니다.

## 핵심 업무 용어

- O2C(Order-to-Cash): 견적부터 수금까지.
- P2P(Procure-to-Pay): 구매 요청부터 공급업체 지급까지.
- R2R(Record-to-Report): 분개·평가·결산·보고.
- H2R(Hire-to-Retire): 채용·근태·보상·급여·퇴사.
- P2M(Plan-to-Manufacture): 수요계획·MRP·생산·품질·원가.
- GL/AR/AP: 총계정원장/매출채권/매입채무. BOM/MRP: 자재명세서/자재소요계획.
- SoD: 업무 분리. Three-way match: PO·입고·송장 대사. UAT: 사용자 인수 테스트. RPO/RTO: 복구 시점/복구 시간 목표.

프로세스별 책임자, 처리량, 예외율, 재무 영향, 통제 및 목표를 먼저 정합니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```mermaid
flowchart LR
  M[Master data] --> S[Sales order]
  M --> P[Purchase order]
  S --> D[Delivery]
  P --> R[Goods receipt]
  D --> I[Customer invoice]
  R --> B[Supplier invoice]
  I --> L[General ledger]
  B --> L
  L --> K[Financial reporting]
  D --> K
  R --> K
```

## 공식 참고 자료

- [Odoo accounting and invoicing](https://www.odoo.com/documentation/19.0/applications/finance/accounting.html)
- [Odoo sales](https://www.odoo.com/documentation/19.0/applications/sales/sales.html)
- [SAP Cloud ERP](https://www.sap.com/products/erp/s4hana.html)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 마스터 데이터 불일치·중복 거래

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 업무 용어·조직/품목/거래처 키·책임자 합의 |
| 개발/통합·운영 진단 | 업무 원장과 원본 주문의 키·건수·금액 대조 |
| 장애 시 완화·복구 | 마스터 수정 워크플로·승인된 보정 전표 사용 |
| 종료 및 검수 | 구매→재고→회계 일관성 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
