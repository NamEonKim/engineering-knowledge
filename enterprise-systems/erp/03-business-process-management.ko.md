# ERP 업무 프로세스와 실무 사용법

[English version](03-business-process-management.md)

[목차](README.ko.md) · [기초](01-erp-fundamentals.ko.md) · [한국 현지화](12-enterprise-case-studies.ko.md)

실습은 가상 데이터로 수행합니다. Odoo는 버전 19 앱 명칭을, SAP는 제품별 Fiori 역할 및 업무 앱을 기준으로 설명합니다. 회사, 회계기간, 계정, 플랜트/창고, 권한을 먼저 설정합니다.

## 영업 및 수금(O2C)

| 단계 | Odoo | SAP |
|---|---|---|
| 리드 | CRM 기회 등록·영업 담당 배정 | SAP Sales Cloud 또는 외부 CRM |
| 견적 | Sales 고객·품목·단가 등록 | 판매 견적 |
| 주문 | 견적 확정 | 판매주문, 가격·가용성 확인 |
| 배송 | Inventory 배송 예약·피킹·검증 | 출하 문서, 피킹, 출고 전기 |
| 청구 | 송장 생성 및 전기 | 청구 문서 및 회계 반영 |
| 수금 | 지급 등록 및 은행대사 | 입금 전기 및 채권 반제 |

실습: ACME Demo 고객, DEMO-A 품목 100개 보유 후 30개 주문을 등록합니다. 20개 부분출고, 10개 백오더, 2개 반품을 처리하고 재고·송장·대변 메모를 대사합니다.

## 구매, 전자결재 및 지급(P2P)

가상 승인 정책: 100만원 미만 팀장, 100만~1000만원 팀장+재무, 1000만원 초과 임원 추가 승인. 기준 금액·통화·경계·대리권·기한·에스컬레이션을 명확히 정의합니다.

| 단계 | Odoo | SAP |
|---|---|---|
| 요청 | Approvals 또는 RFQ | 구매요청(PR) |
| 결재 | 구매 승인 설정/규칙 | Manage Workflows 조건·수신자 |
| 발주 | RFQ 비교, PO 확정 | 구매주문 |
| 입고 | 실제 수량 입고 검증 | Goods Receipt |
| 송장 | 공급업체 청구 검토 | Invoice Verification 및 허용오차 |
| 지급 | 권한 승인 후 지급·은행 대사 | 지급 제안/지급 실행·반제 |

PO 100개, 입고 95개, 송장 100개를 테스트합니다. 설정된 오차에 따라 차단하거나 예외 결재합니다. 자기 승인, 중복 송장, 승인 후 금액 변경, 대리권 만료, 거절도 테스트합니다. 승인 앱에 표시되는 상태만으로 후속 지급 차단이 보장되지는 않습니다.

## 재고 및 제조

제품·단위·창고·로케이션·평가 방식·보충 규칙을 등록합니다. 실제 입고/검수, 로트와 시리얼, 내부 이동, 예약, 출고, 실사와 차이 승인 및 재무 대사를 수행합니다.

| 작업 | Odoo | SAP |
|---|---|---|
| 내부 이동 | Internal Transfer | Transfer Posting/Stock Transfer |
| 추적 | Lot/Serial | Batch/Serial |
| 보충 | Reordering Rules/Routes | MRP |
| 생산 | BOM/Manufacturing Order | BOM/Routing/Production Order |
| 품질 | Quality Check | QM Inspection |
| 실사 | Inventory Adjustment | Physical Inventory |

제조 실습: 완제품 F 1개당 A 2개와 B 1개 소요, F 10개 계획 시 A 20개와 B 10개 필요(수율 제외). 자재 출고·생산 입고·실적 원가 및 차이를 검증합니다.

## 인사, 근태, 급여(H2R)

| 단계 | Odoo | SAP |
|---|---|---|
| 채용 | Recruitment/Employees/계약 | HCM/SuccessFactors |
| 근태 | Attendances/Time Off/Planning | Time Management |
| 급여 계산 | Payroll(지원 국가) 업무 기록·급여 규칙 | HCM Payroll/ECP |
| 검토 | Payslip 예외 검증 | 시뮬레이션 및 급여 승인 |
| 회계 | 급여 분개 | FI/CO 급여 전기 |
| 실제 지급 | 지원 은행 파일/API | 지급 매체/은행 연동 |
| 마감 | 은행 응답·명세서·보고 | 대사·법정 보고·수정 |

한국은 원천징수, 4대보험, 연말정산, 급여이체를 실제 국가 패키지로 검수합니다. 미지원 시 한국 급여 전문 서비스를 연결하고 승인된 집계 분개 및 제한된 대사 자료를 ERP로 전송합니다. 중도입사, 무급휴가, 초과근무, 상여, 소급 변경, 퇴직, 이체 실패, 비정기 급여를 테스트합니다.

## 재무 결산(R2R)

미전기 분개 검토 → 은행·채권·채무 대사 → 재고와 급여 보조원장 대사 → 승인된 감가상각·미지급·환산 → 시산표·재무상태표·손익·세무 검토 → 기간 잠금. 기초+증감=기말, 차대 일치, 보조원장과 GL 일치, 취소 분개 연결을 확인합니다.

## UAT 합격 기준

| ID | 검수 항목 | 합격 조건 |
|---|---|---|
| U01 | 부분출고/반품 | 재고·송장·대변 메모 일치 |
| U02 | PO 허용오차 초과 | 차단 및 예외 감사 |
| U03 | 무권한 재고 수정 | 접근 거부 |
| U04 | 보상 변경 | 유효일 및 이중 승인 |
| U05 | 급여 이체 실패 | 중복 지급/전기 방지 |
| U06 | 마감 후 소급 전기 | 기간 잠금 |
| U07 | 타 법인 접근 | 데이터 접근 거부 |


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```mermaid
flowchart LR
  L[Lead] --> Q[Quote] --> O[Order]
  O --> C{Stock available?}
  C -->|Yes| D[Pick and deliver]
  C -->|No| B[Backorder or replenish] --> D
  D --> I[Invoice] --> R[Receive payment] --> G[Reconcile]
  D --> T[Return] --> N[Credit note]
```

### 예제 2

```mermaid
flowchart TD
  A[Submit request] --> B{Budget and policy check}
  B -->|Fail| X[Reject or return for correction]
  B -->|Pass| C[Manager approval]
  C --> D{Finance approval required?}
  D -->|Yes| E[Finance review]
  D -->|No| F[Authorized PO]
  E -->|Approve| F
  E -->|Reject| X
  F --> G[Receipt]
  G --> H[Invoice matching]
  H --> I{Mismatch?}
  I -->|Yes| J[Block and investigate]
  I -->|No| K[Independent payment approval]
  K --> L[Bank confirmation and reconciliation]
```

### 예제 3

```mermaid
flowchart LR
  H[Employee and contract] --> W[Approved time and leave]
  W --> S[Payroll calculation]
  S --> V[Exception review]
  V --> P[Approved payroll]
  P --> G[GL posting]
  P --> B[Bank payment file or API]
  B --> R[Bank reconciliation]
  G --> R
  P --> T[Statutory reports]
```

## 공식 참고 자료

- [Odoo applications documentation](https://www.odoo.com/documentation/19.0/applications.html)
- [Odoo Sales](https://www.odoo.com/documentation/19.0/applications/sales/sales.html)
- [Odoo Payroll](https://www.odoo.com/documentation/19.0/applications/hr/payroll.html)
- [SAP Flexible Workflow](https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/af9ef57f504840d2b81be8667206d485/10e7e36908184328aab7d5007d9ecb13.html)
- [SAP Help Portal](https://help.sap.com/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 승인 우회·업무 상태 deadlock

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 역할 분리·BPM 상태 및 예외 처리 소유권 정의 |
| 개발/통합·운영 진단 | process instance 상태·승인 trace·대기 시간을 확인 |
| 장애 시 완화·복구 | 업무 담당자 승인 후 재할당/보정 상태 전이 |
| 종료 및 검수 | 정상·반려·취소·재처리 전 경로 테스트 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
