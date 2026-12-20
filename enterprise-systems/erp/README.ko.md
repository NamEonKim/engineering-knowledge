# 전사적 자원관리(ERP): Odoo와 SAP 기술 가이드

[English version](README.md)

소프트웨어 엔지니어, 솔루션 아키텍트, ERP 컨설턴트, 업무 책임자 및 기술 리더를 위한 실무 지식 문서입니다.

**기준:** Odoo 19.0, SAP S/4HANA 및 SAP Cloud ERP(공개·프라이빗 클라우드), 별개 중소기업 제품인 SAP Business One. 2026년 12월 기준 공식 자료를 참조했습니다. 기능은 제품·버전·국가·라이선스·활성화 범위에 따라 다릅니다.

## 학습 목차

| 문서 | 학습 목표 |
|---|---|
| [01 ERP 기초](01-erp-fundamentals.ko.md) | 조직, 마스터 데이터, 거래와 회계 연결 |
| [02 Odoo vs SAP](02-odoo-vs-sap.ko.md) | 제품과 배포 모델 비교 |
| [03 업무 프로세스](03-business-process-management.ko.md) | 영업·구매·전자결재·재고·인사·급여·회계 실습 |
| [04 대시보드와 분석](04-erp-dashboard-and-analytics.ko.md) | KPI, Odoo Dashboard, SAP Fiori/SAC |
| [05 Odoo 개발](05-odoo-development.ko.md) | Python/ORM/XML 모듈 및 테스트 |
| [06 SAP 개발](06-sap-abap-development.ko.md) | ABAP, CDS, RAP, Fiori |
| [07 시스템 아키텍처](07-erp-system-architecture.ko.md) | SAP HANA, SQLScript, HA/DR 및 배포 |
| [08 도입 전략](08-erp-implementation-strategy.ko.md) | 기업 규모별 도입, 데이터 이전, 운영 전환 |
| [09 비용 최적화 및 ROI](09-erp-cost-optimization-and-roi.ko.md) | 3년·5년 TCO 및 경제성 계산 |
| [10 보안 및 거버넌스](10-erp-security-and-governance.ko.md) | 권한, 업무 분리, 개인정보, 감사 |
| [11 통합 및 AI 자동화](11-erp-integration-and-automation.ko.md) | API, 이벤트, AI 에이전트 통제 |
| [12 사례 및 한국 현지화](12-enterprise-case-studies.ko.md) | 국내 기업 도입 시나리오 및 검수 |

## 활용 순서

경영진은 01·02·08·09·12, 기능 컨설턴트는 03·04·10·12, 개발자는 05·06·07·11을 우선 읽습니다. 구축 프로젝트는 08의 단계별 승인 기준과 03의 업무 검수 항목을 활용합니다.

## 저장소 반영

[engineering-knowledge](https://github.com/NamEonKim/engineering-knowledge)의 main 브랜치는 backend, frontend, cloud-devops, ai-engineering, database, tutorials, troubleshooting 등 기술 분야별 폴더와 소문자 kebab-case 파일명을 사용합니다. 영어 문서는 .md, 한국어판은 .ko.md를 사용합니다. enterprise-systems/erp/ 문서는 루트 README 인덱스에서 이 문서와 [영문판](README.md)을 함께 연결합니다. 기존 문서를 덮어쓰지 않습니다.

가상의 비용·기간·KPI·기업 사례를 실제 견적이나 검증된 실적으로 해석하지 마십시오. 실습 코드는 별도 개발 환경에서 검증해야 합니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```markdown
- enterprise-systems/
  - erp/
    - [Enterprise ERP: Odoo & SAP](enterprise-systems/erp/README.md)
```

### 예제 2

```bash
git switch -c docs/enterprise-erp
git add enterprise-systems/erp README.md
git diff --cached --stat
git diff --cached
```

## 공식 참고 자료

- [Odoo 19 documentation](https://www.odoo.com/documentation/19.0/)
- [Odoo source repository](https://github.com/odoo/odoo)
- [SAP Help Portal](https://help.sap.com/)
- [SAP Learning](https://learning.sap.com/)
- [SAP Developers](https://developers.sap.com/)
- [SAP Business Accelerator Hub](https://api.sap.com/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** ERP 일괄 전환 후 업무 중단

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 업무 프로세스·데이터·통합·cutover 책임자 정의 |
| 개발/통합·운영 진단 | 업무별 UAT·대사·migration rehearsal 결과 확인 |
| 장애 시 완화·복구 | 단계별 전환, 검수 실패 시 go-live 보류 |
| 종료 및 검수 | 업무·재무·운영 인수 승인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
