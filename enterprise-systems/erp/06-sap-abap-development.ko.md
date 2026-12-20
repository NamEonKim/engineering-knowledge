# SAP 개발: ABAP, CDS, RAP, Fiori와 HANA

[English version](06-sap-abap-development.md)

[목차](README.ko.md) · [Odoo 개발](05-odoo-development.ko.md) · [HANA 아키텍처](07-erp-system-architecture.ko.md)

## 기술 스택

ABAP(Advanced Business Application Programming)은 SAP ABAP 애플리케이션 플랫폼 언어로 객체지향 및 절차형 프로그래밍을 지원합니다. ABAP SQL은 DB 접근, CDS는 의미 기반 데이터 모델, RAP는 업무 객체 동작과 서비스 공개, SAPUI5/Fiori elements는 UI를 담당합니다. HANA는 데이터베이스이며 ABAP 실행환경 자체가 아닙니다.

| 계층 | 기술 | 책임 |
|---|---|---|
| UI | Fiori elements/SAPUI5 | 업무 화면 |
| 서비스 | OData V4/RAP | 허용된 업무 기능 API |
| 로직 | ABAP/RAP Behavior | 검증·권한·트랜잭션 |
| 모델 | ABAP CDS | 의미·관계·어노테이션 |
| 저장 | HANA | SQL 처리와 저장 |
| 외부 확장 | SAP BTP, CAP Java/Node.js | 독립 업무 서비스 |

## 개발 환경 구축

SAP BTP ABAP Environment 또는 승인된 S/4HANA 개발 테넌트를 확보합니다(무료·체험 환경 제공 여부는 현재 사용권에 따름). Eclipse ADT 연결 후 개발 권한, Z/Y 고객 네임스페이스 패키지, 변경/전송 책임을 설정합니다. 오브젝트 활성화, ABAP Unit, ATC를 수행하고 승인된 전송으로 배포합니다. 운영 시스템 직접 개발은 금지합니다.

ABAP Cloud는 공개 API 및 지원 언어 기능만 사용합니다. BAdI, BAPI, RFC 등 기존 인터페이스는 프라이빗/온프레미스 환경에 따라 사용할 수 있으나 공개 클라우드에서 일반적으로 허용된다고 가정하면 안 됩니다.

## 실습 1: 결재 정책 ABAP 클래스

ADT에서 ZCL_ERP_APPROVAL_RULE 클래스를 만듭니다. 0 이하 INVALID, 100만원 미만 MANAGER, 100만~1000만원 MANAGER_FINANCE, 초과 EXECUTIVE를 반환하는 가상 정책입니다. 반환 레벨은 실제 워크플로 권한을 강제하는 것이 아닙니다. 운영에서는 정책 유효일, 회사, 환율, 요청자/승인자 분리를 적용합니다. 로컬 테스트 클래스 ltc_rule로 경계값을 검증합니다.

## 실습 2: CDS/RAP 읽기 전용 서비스

1. ADT에 고객 테이블 ZERP_REQ 및 샘플 데이터를 만듭니다.
2. CDS root view entity ZI_ERPRequest를 작성합니다.
3. #CHECK 어노테이션만으로 권한이 생성되지 않으므로 적절한 CDS DCL 및 업무 역할 권한을 추가합니다.
4. Service Definition ZUI_ERP_REQUEST와 OData V4 서비스 바인딩을 생성·활성화·공개합니다. 메타데이터 및 UI 바인딩인 경우 Fiori List Report 미리보기를 테스트합니다.
5. 트랜잭션 변경형 RAP은 동작 정의(저장 테이블, 잠금, 권한, 작업), 구현(검증/액션), Projection, 서비스 바인딩, 필요 시 draft 처리가 추가로 필요합니다. 본 예제는 읽기 전용입니다.

## HANA 최적화

ABAP에서 전 데이터를 받아 반복 처리하지 않고 ABAP SQL/CDS로 필터링·집계합니다. 필요한 열만 조회하고 쿼리 계획·메모리·응답시간을 현실적인 데이터 규모에서 측정합니다. AMDP(SQLScript)를 사용할 수 있는 환경에서도 CDS/ABAP SQL 우선입니다. SAP 표준 테이블을 직접 수정하지 않습니다.

## 개발 도구

ADT, SAP Business Application Studio 또는 지원 VS Code 도구, ABAP Unit, ATC, CDS, CTS/gCTS/클라우드 전송, SAP Business Accelerator Hub를 제품 및 환경에 맞게 사용합니다.

## 코드와 아키텍처 예제

영문판과 동일한 ABAP, CDS, RAP 및 SQL 집계 예제입니다. 실제 SAP 런타임에서 컴파일되지 않았으며 사용 가능한 환경에서 검증해야 합니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```abap
CLASS zcl_erp_approval_rule DEFINITION
  PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    CLASS-METHODS level
      IMPORTING amount TYPE decfloat34
      RETURNING VALUE(result) TYPE string.
ENDCLASS.

CLASS zcl_erp_approval_rule IMPLEMENTATION.
  METHOD level.
    IF amount <= 0.
      result = 'INVALID'.
    ELSEIF amount < 1000000.
      result = 'MANAGER'.
    ELSEIF amount <= 10000000.
      result = 'MANAGER_FINANCE'.
    ELSE.
      result = 'EXECUTIVE'.
    ENDIF.
  ENDMETHOD.
ENDCLASS.
```

### 예제 2

```abap
CLASS ltc_rule DEFINITION FINAL FOR TESTING
  DURATION SHORT RISK LEVEL HARMLESS.
  PRIVATE SECTION.
    METHODS boundaries FOR TESTING.
ENDCLASS.

CLASS ltc_rule IMPLEMENTATION.
  METHOD boundaries.
    cl_abap_unit_assert=>assert_equals(
      act = zcl_erp_approval_rule=>level( 1000000 )
      exp = 'MANAGER_FINANCE' ).
    cl_abap_unit_assert=>assert_equals(
      act = zcl_erp_approval_rule=>level( 10000001 )
      exp = 'EXECUTIVE' ).
    cl_abap_unit_assert=>assert_equals(
      act = zcl_erp_approval_rule=>level( 0 )
      exp = 'INVALID' ).
  ENDMETHOD.
ENDCLASS.
```

### 예제 3

```abap
@EndUserText.label : 'ERP request lab'
@AbapCatalog.enhancement.category : #NOT_EXTENSIBLE
@AbapCatalog.tableCategory : #TRANSPARENT
@AbapCatalog.deliveryClass : #A
@AbapCatalog.dataMaintenance : #RESTRICTED
define table zerp_req {
  key client     : abap.clnt not null;
  key request_id : abap.numc(10) not null;
  description   : abap.char(80);
  status        : abap.char(10);
}
```

### 예제 4

```abap
@EndUserText.label: 'Training request list'
@AccessControl.authorizationCheck: #CHECK
define root view entity ZI_ERPRequest
  as select from zerp_req
{
  key request_id  as RequestID,
      description as Description,
      status      as Status
}
```

### 예제 5

```abap
@EndUserText.label: 'ERP Request Lab Service'
define service ZUI_ERP_REQUEST {
  expose ZI_ERPRequest as Requests;
}
```

### 예제 6

```mermaid
flowchart LR
  UI[Fiori elements] --> O[OData V4 binding]
  O --> S[Service definition]
  S --> B[RAP behavior]
  S --> C[CDS interface and projection]
  B --> C
  C --> H[(HANA)]
```

### 예제 7

```abap
SELECT status, COUNT( * ) AS total
  FROM zerp_req
  GROUP BY status
  INTO TABLE @DATA(counts).
```

## 공식 참고 자료

- [ABAP Cloud FAQ](https://pages.api.community.sap.com/topics/abap/abap-cloud-faq)
- [Learning ABAP and RAP](https://learning.sap.com/courses/learning-the-basics-of-abap-programming/building-an-abap-restful-application_a261627e-555b-4628-aabe-2a6c5134e1a5)
- [Creating an OData V4 RAP service](https://learning.sap.com/courses/getting-started-with-creating-an-sap-fiori-elements-app-based-on-an-odata-v4-rap-service/creating-an-odata-v4-service)
- [SAP HANA Master Guide](https://help.sap.com/docs/SAP_HANA_PLATFORM/eb3777d5495d46c5b2fa773206bbfb46)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** transport 순서 오류·authorization 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | DEV/QAS/PRD transport dependency 및 역할 검토 |
| 개발/통합·운영 진단 | ST22 dump, SM21 system log, SU53 권한 실패 및 transport log 확인 |
| 장애 시 완화·복구 | 정정 transport 또는 승인된 복구; 운영 직접 수정 금지 |
| 종료 및 검수 | QAS 회귀·권한·업무 전표 정확성 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
