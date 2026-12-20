# 기업 규모별 ERP 도입 및 구축 전략

[English version](08-erp-implementation-strategy.md)

[목차](README.ko.md) · [비교](02-odoo-vs-sap.ko.md) · [ROI](09-erp-cost-optimization-and-roi.ko.md)

## 기업 규모별 후보

아래 인원 기준은 법적 중소기업 분류나 제품 한계가 아니라 계획 예시입니다. 40명 규제 제조사가 400명 서비스기업보다 복잡할 수 있습니다.

| 규모 | 후보 | 우선 범위 | 가상 구축 기간 |
|---|---|---|---|
| 1~10명 | Odoo Online/Community, 현지 회계 서비스 | 견적·송장·현금·품목 | 2~8주 |
| 10~50명 | Odoo Enterprise/Online, Business One | 영업·구매·재고·승인 | 1~4개월 |
| 50~300명 | Odoo.sh, Business One, SAP Cloud ERP | 재무·물류·HR 연동 | 3~9개월 |
| 300~1,000명 | SAP Cloud ERP, 검증된 Odoo, Private | 다지점·구매·재무·통제 | 6~15개월 |
| 1,000~10,000명 | SAP Cloud ERP/Private, Two-tier | 전사 표준·단계별 적용 | 9~24개월 |
| 10,000명 이상 | 글로벌 SAP 템플릿·Two-tier | 글로벌 회계·제조·SCM | 다년간 |

소기업은 반복 입력·수작업 제거, 성장 기업은 구매 통제·재고 및 결산 개선, 제조사는 자재추적·생산계획, 글로벌 기업은 법인 표준화·연결보고에 집중합니다. 실제 기간은 법인 수, 데이터·통합 복잡성, 변화 수용도에 좌우됩니다.

## 단계별 구축

SAP Activate의 Discover, Prepare, Explore, Realize, Deploy, Run을 참고한 일반적 단계이며 Odoo에 Activate 사용이 강제되지 않습니다.

| 단계 | 산출물 | 단계 승인 |
|---|---|---|
| Discover | 사업성, 기준 KPI, 범위, 후보 | PoC 예산 |
| Prepare | RACI·일정·샌드박스·데이터 현황 | 팀·환경 준비 |
| Explore | Fit-to-Standard, 업무 흐름, Gap 목록 | 업무 책임자 승인 |
| Realize | 설정·개발·통합·이전 리허설·SIT | 핵심 결함 해결 |
| Deploy | UAT·교육·Cutover·대사·Rollback | Go/No-go |
| Run | Hypercare·SLA·릴리스·효과 측정 | 운영 인수 |

## Fit-Gap 원칙

표준 설정 → 업무 변경 → 지원 확장/API → 필요한 경우만 커스터마이징. 각 Gap의 비용, 발생빈도, 규제, 보안, 업그레이드 영향을 평가합니다. 구매 임계값은 표준 결재, 한국 급여 미지원은 현지 시스템 연동, 특수 피킹은 Barcode/EWM/WMS 검증, 낡은 커스텀 필드는 필요성이 없으면 폐기합니다.

## 데이터 이전 및 운영 전환

마스터 데이터와 책임자를 정의하고 중복을 제거하며 계정·코드·단위를 매핑합니다. 마스터 → 미결 주문 → 재고 및 회계 잔액 순서로 이전하고 과거 자료는 통제된 아카이브로 유지할 수 있습니다. 최소 두 번 리허설하여 레코드 수, 품목/창고 재고, AR/AP, 시산표, 은행 잔액을 대사합니다. 업무 승인된 시점에 동결하고 변경분을 반영합니다. 이미 외부에서 실행된 거래를 고려하는 복구 계획을 준비합니다.

## RACI와 변화관리

CFO/COO 및 부서장은 업무, CTO/아키텍트는 설계, 데이터 책임자는 품질, 보안 책임자는 접근, 프로젝트 스폰서는 Cutover, 재무/HR 책임자는 현지 규제에 A(Accountable) 역할을 담당합니다. 각 실무 책임자와 수행자를 R(Responsible)로 지정합니다. 메뉴 암기가 아닌 역할별 실습 교육을 하고 채택률, 예외, SLA, 장애, 실현 효과를 추적합니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```mermaid
flowchart LR
  D[Discover] --> P[Prepare] --> E[Explore] --> R[Realize] --> G[Deploy] --> O[Run]
  R -->|Feedback| E
  O -->|Improvement| D
```

## 공식 참고 자료

- [SAP Activate methodology](https://learning.sap.com/courses/discovering-sap-activate-implementation-tools-and-methodology/describing-the-methodology-structure_d959f6fc-ebfc-4143-94b3-6b83a6339b8b)
- [Odoo documentation](https://www.odoo.com/documentation/19.0/)
- [SAP Cloud ERP](https://www.sap.com/products/erp/s4hana.html)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** cutover 후 잔액·재고 불일치

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | dry-run·freeze window·go/no-go·rollback 계획 수립 |
| 개발/통합·운영 진단 | migration 건수·control totals·예외 목록 대조 |
| 장애 시 완화·복구 | go-live 중지 또는 승인된 cutover rollback; 쓰기 재개 통제 |
| 종료 및 검수 | 업무/재무 담당자 대사 승인과 핵심 거래 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
