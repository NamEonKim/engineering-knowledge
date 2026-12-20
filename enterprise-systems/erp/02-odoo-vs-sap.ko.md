# Odoo와 SAP ERP 제품 및 기술 비교

[English version](02-odoo-vs-sap.md)

[목차](README.ko.md) · [아키텍처](07-erp-system-architecture.ko.md) · [도입 전략](08-erp-implementation-strategy.ko.md)

## 제품 구분

Odoo Community는 적용 라이선스 범위에서 오픈소스이며 Enterprise는 유료 기능·서비스를 제공합니다. SAP Business One은 중소기업용 독립 제품이고 S/4HANA와 기술 스택이 다릅니다. SAP Cloud ERP는 표준화된 공개 클라우드, SAP Cloud ERP Private은 더 넓은 조정 범위를 갖는 프라이빗 클라우드 제품입니다. S/4HANA 온프레미스도 별도 선택지입니다.

| 구분 | Odoo 19 | SAP S/4HANA |
|---|---|---|
| 서버 | Python/ORM | ABAP OO, ABAP SQL, CDS, RAP |
| DB | PostgreSQL | SAP HANA |
| UI | JavaScript/Owl, QWeb/XML | SAPUI5, Fiori elements |
| 확장 | Add-on, 상속, 대상 플랜의 Studio | Key-user, ABAP Cloud, SAP BTP |
| API | JSON-2 및 레거시 RPC | 공개 OData/REST, 이벤트, 일부 레거시 인터페이스 |
| 분석 | List/Pivot/Graph/Spreadsheet | Embedded Analytics, Fiori, SAC |
| 도입 | Online, Odoo.sh, 자체 호스팅 | Public/Private Cloud, On-premises |
| 강점 | 모듈형 통합, 상대적 구현 유연성 | 복잡한 조직·산업별 프로세스, 파트너 생태계 |
| 위험 | 커스텀 모듈 부채, 현지화와 성능 검증 | 구축 복잡성, 라이선스 및 이전 비용 |

Odoo Online에서는 임의 Python 서버 모듈을 설치할 수 없으므로 Odoo.sh 또는 자체 호스팅을 고려합니다. SAP 공개 클라우드는 공개 API와 지원 확장 방식만 사용해야 합니다. 프라이빗/온프레미스에서도 신규 개발은 Clean Core를 권장합니다. Business One은 일반적으로 Service Layer/SDK를 사용하며 ABAP 전용 시스템이 아닙니다.

## 업무 모듈 대응

| 업무 | Odoo | SAP |
|---|---|---|
| 재무·원가 | Accounting/Analytic | FI/CO |
| 영업 | Sales/CRM | SD/Sales Cloud |
| 구매·승인 | Purchase/Approvals | MM/Flexible Workflow/Ariba |
| 재고 | Inventory/Barcode | Inventory Management/EWM |
| 제조·품질·설비 | Manufacturing/Quality/Maintenance | PP/QM/Asset Management |
| 인사·근태 | Employees/Attendance/Time Off | HCM/SuccessFactors |
| 급여 | Payroll(지원 국가) | HCM Payroll/ECP(지원 범위) |
| 분석 | Dashboard | Fiori/Embedded Analytics/SAC |

별도 라이선스, 활성화 및 국가별 지원이 필요할 수 있습니다. 급여는 ERP를 구매한다고 자동 포함되지 않습니다.

## 평가 기준

| 기준 | 가중치 | 검증 증거 |
|---|---:|---|
| 업무 적합성 | 25% | 반품·예외 포함 O2C/P2P 실습 |
| 현지화 | 15% | 한국 세무·인사 검수 |
| 통합 | 15% | API와 재시도·대사 |
| 보안 | 15% | 역할·법인 격리 |
| TCO | 15% | 5년 계약 가정 |
| 확장성 | 10% | 업그레이드 호환 |
| 사용자 채택 | 5% | 핵심 업무 완료율 |

각 항목 1~5점 평가 후 가중치를 적용합니다. 필수 법정 기능 미충족, 복구 목표 미달, 데이터 반출 불가, 데이터 보관 요건 불충족은 총점이 높아도 탈락 사유입니다. 공급업체에 계약상 사용권, 환경, 통합 비용, 지원 SLA, 업그레이드 일정, 종료 시 데이터 이전을 확인합니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```mermaid
flowchart TD
    A[Assess business scope] --> B{Standard processes sufficient?}
    B -->|Yes| C[Evaluate Odoo Online and SAP Cloud ERP]
    B -->|No| D{Need complex regulated or global core?}
    D -->|Yes| E[Evaluate SAP private or on-premises]
    D -->|No| F[Evaluate Odoo.sh or self-managed]
    C --> G[Validate country scope and TCO]
    E --> G
    F --> G
    G --> H[Run scripted proof of fit]
    H --> I[Approve business case or reconsider]
```

## 공식 참고 자료

- [Odoo Online restrictions](https://www.odoo.com/documentation/19.0/administration/odoo_online.html)
- [Odoo hosting](https://www.odoo.com/documentation/19.0/administration/hosting.html)
- [Odoo pricing](https://www.odoo.com/pricing)
- [SAP Cloud ERP](https://www.sap.com/products/erp/s4hana.html)
- [SAP Cloud ERP Private](https://www.sap.com/products/erp/s4hana-private-edition.html)
- [SAP Business One](https://www.sap.com/products/erp/business-one.html)
- [ABAP Cloud FAQ](https://pages.api.community.sap.com/topics/abap/abap-cloud-faq)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 제품 선택 후 현지 회계·통합 요구 미충족

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 필수 기능·라이선스·지원 기간·현지화 검수표 작성 |
| 개발/통합·운영 진단 | 동일 실제 업무 시나리오를 양 시스템에서 실행 |
| 장애 시 완화·복구 | fit-gap 재검토, 과도한 customization 대신 대안 검토 |
| 종료 및 검수 | 업무 책임자·감사·운영팀 수용 기준 충족 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
