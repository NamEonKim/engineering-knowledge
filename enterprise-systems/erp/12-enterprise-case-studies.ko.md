# 기업 사례와 한국 ERP 현지화

[English version](12-enterprise-case-studies.md)

[목차](README.ko.md) · [업무](03-business-process-management.ko.md) · [ROI](09-erp-cost-optimization-and-roi.ko.md)

사례, 수치, 목표는 가상의 설계 예시이며 실제 고객 실적이나 특정 공급업체의 성과를 의미하지 않습니다.

## A. 15명 서비스기업

엑셀로 견적·송장·근태를 관리하고 급여는 외부에서 처리하는 기업. Odoo 표준 CRM/Sales/Project 및 대상 회계 기능을 검토하고 필요하면 국내 회계/급여 서비스를 유지합니다. 3명 파일럿, 활성 고객 및 미결 송장 이전, 3개월 측정, 독립 지급 승인을 적용합니다.

| KPI | 기존 | 목표 |
|---|---:|---:|
| 견적 처리 | 2일 | 4시간 |
| 중복 입력 | 월 40시간 | 15시간 |
| 송장 지연률 | 15% | 5% |

## B. 150명 유통기업

창고 2개, 재고 오차 및 분리된 발주/회계. Odoo Enterprise/Odoo.sh와 SAP Business One을 평가하고 조직 복잡성이 필요로 하면 SAP Cloud ERP도 고려합니다. 한국 전자세금계산서 및 은행 연동을 검증합니다. 09의 가상 경제성 모형 적용.

| KPI | 기존 | 목표 |
|---|---:|---:|
| 재고 정확도 | 92% | 98% |
| 승인 중앙값 | 48시간 | 8시간 |
| 결산 | 10일 | 5일 |
| OTIF | 85% | 95% |

1차 마스터·회계·재고·구매, 2차 바코드·영업연동·분석, 3차 인사·급여 및 예외 자동화. 데이터 품질과 업무 개선을 함께 적용합니다.

## C. 3,000명 한국 제조기업

다공장 생산, 로트 추적, 원가 및 해외법인. SAP Cloud ERP/Private의 표준 범위 적합성을 비교하고 MES의 실시간 설비/생산 실행을 유지하며 ERP는 작업지시·자재·원가를 담당합니다. 소규모 해외법인은 연결보고와 통제를 검수한 경우 Two-tier ERP를 검토합니다. 한 공장·제품군부터 실증하고 로트 계보, 제조 원가 차이, 내부거래, 마감, 복구를 검증한 뒤 단계별 확대합니다.

## 한국 현지화 검수표

한국어 화면과 법정 현지화는 다릅니다. 확인한 Odoo 19 급여 현지화 국가 목록에는 한국이 없었고 한국 회계 현지화는 master 문서에 기술되어 있으나 모든 기능이 19.0에 출시됐다는 보장은 아닙니다. SAP는 일정 제품·릴리스에서 한국 HCM 및 세금계산서 기능을 문서화하지만 모든 공개 클라우드/계약에 포함된다는 의미는 아닙니다.

| 검수 항목 | 요구 증거 |
|---|---|
| 계정과목, 원화/환율 | 현지 회계 책임자가 합계와 보고서 확인 |
| 부가가치세·전자세금계산서 | 발행, 전송, 수신, 수정 및 대사 |
| 원천징수 | 적용 분류·유효일·보고 검증 |
| 4대보험 | 직원/사업주 부담금 및 예외·법정 연동 |
| 급여·연말정산 | 병행 급여, 소급 변경, 연간 정산 |
| 은행이체 | 지급 파일/API·중복·실패 검수 |
| 한국어 문서 | 법정 양식 및 인코딩 |
| 개인정보 | PIPA 및 권한·보존·위탁·이전 |

한국 세무 및 노무·개인정보 전문가와 현행 법령을 검토하며 변하는 세율을 하드코딩하지 않습니다. 법률·세무 자문이 아닌 엔지니어링 검수표입니다.

## 현지 급여 연동

HR은 직원·근태 원천, 한국 급여 시스템은 법정 계산, 재무는 지급 배치 승인, ERP는 법인/원가센터별 급여비용·채무 집계 분개, 자금 담당은 승인된 은행 이체, 회계는 은행 응답과 급여배치를 대사합니다. 원본 명세서는 제한된 급여 시스템에서 보관합니다. 의무 보고·지급 취소·원천징수 대사를 증명하지 못하면 대체 시스템 운영 전환을 승인하지 않습니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```mermaid
flowchart TB
  HQ[Group ERP template: finance and procurement]
  HQ --> P1[Plant A production and inventory]
  HQ --> P2[Plant B production and inventory]
  P1 --> M1[MES A]
  P2 --> M2[MES B]
  HQ --> S[Subsidiary ERP]
  S --> C[Group consolidation]
  HQ --> C
  HQ --> W[Local payroll and tax services]
```

## 공식 참고 자료

- [Odoo fiscal localizations](https://www.odoo.com/documentation/19.0/applications/finance/fiscal_localizations.html)
- [Odoo 19 payroll localizations](https://www.odoo.com/documentation/19.0/applications/hr/payroll/payroll_localizations.html)
- [Odoo South Korea master documentation (not a release guarantee)](https://www.odoo.com/documentation/master/applications/finance/fiscal_localizations/south_korea.html)
- [SAP S/4HANA HCM Local Version for South Korea](https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/f7eb7ec9090d4b67ad7245884ecce021/99f7d153c9684608e10000000a174cb4.html)
- [SAP S/4HANA Tax Invoices in South Korea (FI-CA scope)](https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/b2d44c1091094b5a810c2a879ee95522/84790837f13647d39063668d7b77f365.html)
- [National Tax Service](https://www.nts.go.kr/english/main.do)
- [Four Social Insurance Information Center](https://www.4insure.or.kr/)
- [Korea Personal Information Protection Commission](https://www.pipc.go.kr/eng/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 다른 기업 사례의 KPI가 재현되지 않음

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 업무 규모·규제·기존 시스템·데이터 품질 차이 기록 |
| 개발/통합·운영 진단 | 동일 분모·기간·대조군으로 현지 PoC 결과 비교 |
| 장애 시 완화·복구 | 단계별 범위·가설 수정; 실패한 PoC 확대 금지 |
| 종료 및 검수 | 현지 기준에 대한 측정과 담당자 승인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
