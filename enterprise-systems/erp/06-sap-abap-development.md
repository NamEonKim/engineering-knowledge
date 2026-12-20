# SAP Development: ABAP, CDS, RAP, Fiori and HANA

[한국어 버전](06-sap-abap-development.ko.md)

[Handbook index](README.md) · [Odoo development](05-odoo-development.md) · [HANA architecture](07-erp-system-architecture.md)

## 1. Modern SAP development stack

ABAP (Advanced Business Application Programming) is the language of the SAP ABAP application platform. It is strongly typed and supports procedural and object-oriented code. ABAP SQL provides database abstraction; CDS defines semantic data models; RAP defines business-object behavior and service exposure. SAPUI5/Fiori elements render role-based applications. HANA is the database, not the ABAP runtime.

| Layer | Technology | Purpose |
|---|---|---|
| UI | Fiori elements / SAPUI5 | Metadata-driven or custom web app |
| Service | OData V4, RAP | Expose approved business operations |
| Behavior | ABAP, RAP behavior definitions | Validation, authorization, transactional logic |
| Data model | ABAP CDS entities | Semantics, associations, annotations |
| Persistence | SAP HANA | SQL execution, storage, transactions |
| Extensions | SAP BTP, CAP Java/Node.js | Independently deployed business services |

## 2. Development environment

1. Obtain an authorized SAP development tenant (SAP BTP ABAP Environment or suitable S/4HANA development system). Trial/free availability is subject to current entitlements.
2. Install supported Eclipse and ABAP Development Tools (ADT). Connect using a developer role and the provided service credentials.
3. Create a transportable package in the customer namespace (typically Z or Y). Assign change/transport ownership.
4. Create and activate objects, run ABAP Unit and ABAP Test Cockpit (ATC).
5. Promote through approved transport tooling; never develop directly in production.

ABAP Cloud restricts dependencies to released APIs and compliant language features. Classic transactions, BAPIs, RFCs and BAdIs may be relevant in private/on-premise landscapes but are not universally allowed in public cloud. Verify release contracts in ADT.

## 3. Pure ABAP business rule and unit test

Original example for ADT: create global class `ZCL_ERP_APPROVAL_RULE`. Values are fictional KRW thresholds expressed as whole won.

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

Local test class, in the ADT test classes source:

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

For production, separate policy, currency conversion and effective dates from the rule. Authorization must consider the requester and approver; calculation alone does not enforce workflow.

## 4. RAP read-only service lab

Create database table `ZERP_REQ` in ADT using the following illustrative DDL. Use a sandbox and maintain sample rows via approved test-data mechanisms.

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

Create CDS view entity `ZI_ERPRequest`.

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

Before exposing the service, define appropriate CDS DCL and application/business-role authorization for the entity; `#CHECK` alone does not create an access restriction. Add UI annotations/metadata extension if generating Fiori elements.

Service definition `ZUI_ERP_REQUEST`:

```abap
@EndUserText.label: 'ERP Request Lab Service'
define service ZUI_ERP_REQUEST {
  expose ZI_ERPRequest as Requests;
}
```

In ADT, create an OData V4 service binding, activate and publish in the sandbox. Verify the service metadata and preview list report if using a UI binding. This intentionally exposes no write behavior. For a managed transactional RAP application, add a behavior definition (persistent table, locking, authorization, operations), behavior implementation (validations/actions), projection, appropriate service binding and draft handling when needed. Use the linked official tutorial rather than inventing production behavior.

```mermaid
flowchart LR
  UI[Fiori elements] --> O[OData V4 binding]
  O --> S[Service definition]
  S --> B[RAP behavior]
  S --> C[CDS interface and projection]
  B --> C
  C --> H[(HANA)]
```

## 5. HANA-aware ABAP performance

Prefer filtering and aggregation in ABAP SQL/CDS instead of loading all rows and looping in ABAP. Example in an authorized class method:

```abap
SELECT status, COUNT( * ) AS total
  FROM zerp_req
  GROUP BY status
  INTO TABLE @DATA(counts).
```

Return only relevant columns, use sensible filters, verify execution plans, avoid repeated SELECT in loops, and measure under realistic load. ABAP Managed Database Procedures (AMDP) can encapsulate SQLScript when supported and justified; use CDS/ABAP SQL first for portability and maintainability. Do not bypass released SAP business interfaces or directly update SAP standard tables.

## 6. Tooling comparison

| Concern | SAP approach |
|---|---|
| Backend IDE | Eclipse ADT |
| UI | SAP Business Application Studio / supported VS Code tooling |
| Static checks | ATC |
| Unit tests | ABAP Unit |
| Metadata | CDS annotations |
| Delivery | CTS, gCTS or cloud transport approaches as supported |
| Integration | SAP Business Accelerator Hub, communication arrangements and released APIs |

## Official references

- [ABAP Cloud FAQ](https://pages.api.community.sap.com/topics/abap/abap-cloud-faq)
- [Learning ABAP and RAP](https://learning.sap.com/courses/learning-the-basics-of-abap-programming/building-an-abap-restful-application_a261627e-555b-4628-aabe-2a6c5134e1a5)
- [Creating an OData V4 RAP service](https://learning.sap.com/courses/getting-started-with-creating-an-sap-fiori-elements-app-based-on-an-odata-v4-rap-service/creating-an-odata-v4-service)
- [SAP HANA Master Guide](https://help.sap.com/docs/SAP_HANA_PLATFORM/eb3777d5495d46c5b2fa773206bbfb46)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** transport ordering or authorization failure

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | review transport order and roles |
| Development/integration and diagnosis | inspect dumps, system logs, auth failure and transport logs |
| Mitigation and recovery | use corrective transport or approved recovery, no direct prod edit |
| Exit and acceptance | verify QAS regression, access and transaction correctness |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
