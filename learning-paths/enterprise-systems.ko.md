# 엔터프라이즈 시스템: 학습 및 실무 진입점

[English](enterprise-systems.md) · [전체 경로](README.ko.md)

## Intro / 선수 지식
업무 프로세스·SQL·API·내부 통제. [기초](../foundations/README.ko.md), [시스템 연결 구조](../start-here/01-system-lifecycle.ko.md)에서 시작한다.

## 시스템과 연결
ERP 마스터 데이터 → workflow → 회계 → 분석/AI 통합.

## 단계별 목표
- Foundation: 도구 준비 및 읽기 전용 확인, 기본 개념 설명.
- Professional: 대상 기술로 작은 기능을 만들고 빌드/테스트/실행 증거 확보. 아래 문서에서 설치/구조를 찾는다.
- Senior: 업무분리·정합성 조정·전환·전표 멱등성·현지화를 검증하고 fit-gap·총비용을 검토한다.
- Staff/Principal: 대안·장애 범위·비용·팀 소유권을 ADR로 비교하고 복구 및 호환성 시험 결과를 남긴다.
- Enterprise Architect: 업무 KPI/SLO·보안 승인·전환 전략·담당자와 투자 효과를 연결한다.

## 전체 기존 문서 (기준 커밋)
- [ERP 기초와 전사 운영 모델](../enterprise-systems/erp/01-erp-fundamentals.ko.md)
- [Odoo와 SAP ERP 제품 및 기술 비교](../enterprise-systems/erp/02-odoo-vs-sap.ko.md)
- [ERP 업무 프로세스와 실무 사용법](../enterprise-systems/erp/03-business-process-management.ko.md)
- [ERP 대시보드와 경영 분석](../enterprise-systems/erp/04-erp-dashboard-and-analytics.ko.md)
- [Odoo 개발: Python, ORM, XML, Owl](../enterprise-systems/erp/05-odoo-development.ko.md)
- [SAP 개발: ABAP, CDS, RAP, Fiori와 HANA](../enterprise-systems/erp/06-sap-abap-development.ko.md)
- [ERP 시스템 아키텍처, SAP HANA 및 클라우드 운영](../enterprise-systems/erp/07-erp-system-architecture.ko.md)
- [기업 규모별 ERP 도입 및 구축 전략](../enterprise-systems/erp/08-erp-implementation-strategy.ko.md)
- [ERP 경제성: TCO, ROI 및 비용 절감](../enterprise-systems/erp/09-erp-cost-optimization-and-roi.ko.md)
- [ERP 보안, 내부통제 및 거버넌스](../enterprise-systems/erp/10-erp-security-and-governance.ko.md)
- [ERP API 통합, 이벤트 및 AI 자동화](../enterprise-systems/erp/11-erp-integration-and-automation.ko.md)
- [기업 사례와 한국 ERP 현지화](../enterprise-systems/erp/12-enterprise-case-studies.ko.md)
- [전사적 자원관리(ERP): Odoo와 SAP 기술 가이드](../enterprise-systems/erp/README.ko.md)

다음: [테스트](../testing/README.ko.md), [실습](../hands-on-labs/README.ko.md), [표준 템플릿](../templates/README.ko.md).


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 인터페이스는 정상인데 회계 대사 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | business key·전표 상태·cutover 기준 합의 |
| 개발/통합·운영 진단 | 원천과 ERP control totals 비교 |
| 장애 시 완화·복구 | 실패 batch 격리 및 승인된 보정 |
| 종료 및 검수 | 업무 owner 대사 승인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)


## 기업 협업 및 문서 관리

- [Jira, Confluence, Microsoft 365, ServiceNow, 문서 관리·도입](../enterprise-systems/collaboration/README.ko.md)
