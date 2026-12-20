# ERP 시스템 아키텍처, SAP HANA 및 클라우드 운영

[English version](07-erp-system-architecture.md)

[목차](README.ko.md) · [ABAP](06-sap-abap-development.ko.md) · [보안](10-erp-security-and-governance.ko.md)

## 시스템 구성

| 계층 | Odoo 자체 호스팅 | SAP S/4HANA Private/On-premise |
|---|---|---|
| 진입 | TLS 프록시/LB | Web Dispatcher 또는 지원 방식 |
| 애플리케이션 | Python Worker/Cron | ABAP 서버 및 중앙 서비스 |
| DB | PostgreSQL | HANA |
| 파일 | DB와 일관된 filestore | 제품별 콘텐츠 저장소 |
| 관측 | Worker/DB/Job 지표 | SAP 모니터링/HANA 관리 |
| HA | 앱 다중화, PostgreSQL HA, 파일 일관성 | 지원되는 앱 HA, HANA 시스템 복제 |

관리형 클라우드는 DB·OS 관리자 권한과 책임 범위가 다릅니다. SLA·데이터 위치·백업·복구·종료 조건을 계약에서 확인합니다.

## SAP HANA란?

HANA는 인메모리 다중 모델 관계형 데이터 플랫폼입니다. S/4HANA는 HANA 위에서 동작하는 ERP이고 SAP HANA Cloud는 별도의 관리형 DB 제품입니다. HANA Cloud와 S/4HANA를 동일 제품으로 간주하거나 임의 교체할 수 없습니다. ECC는 지원 범위에서 여러 DB를 사용했지만 S/4HANA는 HANA를 요구합니다.

| 항목 | SAP HANA | PostgreSQL |
|---|---|---|
| 저장 | 컬럼 스토어 기본, 로우 스토어도 지원 | 기본 로우 기반 Heap |
| 실행 | 인메모리, 병렬 처리 | 버퍼 및 디스크 기반 |
| 내구성 | 데이터/Redo Log 볼륨, Savepoint | WAL 및 영속 데이터 파일 |
| 분석 | 컬럼 압축, 스캔 및 집계 | 인덱스, SQL 집계, 복제/외부 분석 |
| 확장 | SQLScript, Calculation View, ABAP CDS | SQL, PL/pgSQL, ORM |
| 운영 | 메모리, Delta Merge, Expensive Statements, 복제 | Vacuum, Bloat, 인덱스, WAL |

인메모리는 RAM만 사용한다는 뜻이 아닙니다. 영속 저장과 복구 로그가 필수입니다. 모든 쿼리에서 PostgreSQL보다 빠르다고 단정할 수 없으며 실제 트랜잭션·분석 혼합 부하를 검증합니다.

## SQLScript 실습

승인된 독립 개발 스키마에서 DEMO_SALES 컬럼 테이블을 생성하고 회사 1000의 두 행(12만원, 3만원)을 삽입합니다. 집계 결과는 15만원입니다. 서로 다른 통화를 환율 정의 없이 합산하지 않습니다. DEMO_TOTALS 프로시저는 회사 코드를 입력받아 통화별 합계를 반환합니다. SAP ERP 표준 스키마에서는 실행하지 않습니다.

플랜 분석 시 필터/프로젝션 Pushdown, 카디널리티, 메모리 및 고비용 SQL을 확인합니다. 지원 도구와 권한으로 측정하고 과도한 JOIN·루프·컬럼 로드를 피합니다. ABAP Cloud에서는 공개 API/CDS 기반 접근을 우선합니다.

## HA/DR 및 백업

예시 RPO 15분, RTO 4시간은 가상의 업무 목표이고 구현 검증이 필요합니다. HANA System Replication의 모드, 지연, 장애전환·복귀, Fencing, 지원 클러스터 및 백업 보관을 평가합니다. 복제는 논리적 손상도 전달할 수 있으므로 백업을 대체하지 않습니다. Odoo는 PostgreSQL과 같은 시점의 filestore를 복원하고 첨부파일·장부 합계를 검증합니다.

격리 환경의 복구 훈련에서 최근 주문, 재고, GL, 지급 파일 및 인터페이스 재처리 상태를 대사합니다. HANA는 인증된 인프라와 제품별 사이징 기준을 따릅니다. 임의 Kubernetes 배포가 공식 지원을 보장하지 않습니다.

## 의사결정 기록

ADR에는 요구, 대안, 선택 근거와 결과를 기록합니다. 예를 들어 한국 급여는 외부 전문 시스템에서 수행하고 승인된 분개만 ERP로 전달해 민감한 원본 데이터 접근을 분리합니다.

## 아키텍처와 SQL 예제

아래는 개념 다이어그램 및 동일 SQLScript 실습입니다. 실제 HANA 데이터베이스에서 실행 검증되지 않았습니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```mermaid
flowchart TB
  U[Employees and service clients] --> ID[SSO and ingress]
  ID --> ERP[ERP application tier]
  ERP --> DB[(Transactional database)]
  ERP --> FS[Documents and attachments]
  ERP --> Q[Integration gateway or event broker]
  Q --> EXT[Bank, CRM, MES, WMS, payroll]
  ERP --> ANA[Governed analytics]
  DB --> B[Encrypted backup and recovery]
  FS --> B
  ERP --> OBS[Metrics, logs, traces]
  Q --> OBS
```

### 예제 2

```mermaid
flowchart LR
  A[ABAP application and CDS] --> Q[SQL optimizer and execution engines]
  Q --> C[Column store: main and delta]
  Q --> R[Row store]
  C --> P[Persistence: data volumes]
  R --> P
  Q --> L[Redo log volumes]
  P --> B[Backup catalog and backups]
  L --> B
  L --> S[Secondary HANA system]
```

### 예제 3

```sql
CREATE COLUMN TABLE DEMO_SALES (
  ORDER_ID INTEGER PRIMARY KEY,
  COMPANY_CODE NVARCHAR(4) NOT NULL,
  AMOUNT DECIMAL(15,2) NOT NULL,
  CURRENCY NVARCHAR(3) NOT NULL
);
INSERT INTO DEMO_SALES VALUES (1, '1000', 120000, 'KRW');
INSERT INTO DEMO_SALES VALUES (2, '1000', 30000, 'KRW');

SELECT COMPANY_CODE, CURRENCY, SUM(AMOUNT) AS TOTAL
FROM DEMO_SALES
GROUP BY COMPANY_CODE, CURRENCY;
```

### 예제 4

```sql
CREATE PROCEDURE DEMO_TOTALS (
  IN P_COMPANY NVARCHAR(4),
  OUT TOTALS TABLE (CURRENCY NVARCHAR(3), TOTAL DECIMAL(38,2))
)
LANGUAGE SQLSCRIPT SQL SECURITY INVOKER READS SQL DATA AS
BEGIN
  TOTALS = SELECT CURRENCY, CAST(SUM(AMOUNT) AS DECIMAL(38,2)) AS TOTAL
           FROM DEMO_SALES
           WHERE COMPANY_CODE = :P_COMPANY
           GROUP BY CURRENCY;
END;
```

## 공식 참고 자료

- [What is SAP HANA?](https://www.sap.com/products/data-cloud/hana/what-is-sap-hana.html)
- [SAP HANA Master Guide](https://help.sap.com/docs/SAP_HANA_PLATFORM/eb3777d5495d46c5b2fa773206bbfb46)
- [HANA table types](https://help.sap.com/docs/hana-cloud-database/sap-hana-cloud-sap-hana-database-performance-guide-for-developers/choosing-appropriate-table-type)
- [HANA SQLScript plan analysis](https://help.sap.com/docs/hana-cloud-database/sap-hana-cloud-sap-hana-database-performance-guide-for-developers/explain-plan-for-call)
- [Odoo administration](https://www.odoo.com/documentation/19.0/administration.html)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** ERP 핵심과 외부 서비스 간 데이터 불일치

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | system of record·event 계약·업무키·장애 경계 정의 |
| 개발/통합·운영 진단 | correlation ID·outbox backlog·원장 대사 확인 |
| 장애 시 완화·복구 | 연계 일시 중단·멱등 재처리·보정 거래 승인 |
| 종료 및 검수 | 양 시스템 총계·상태·중복 0 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
