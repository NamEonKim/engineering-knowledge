# 대기업 모니터링 역사·통합관제·솔루션 종류

[English](01-enterprise-monitoring-history-and-landscape.md) · [Index / 목차](README.ko.md)

## 전통 관제에서 현대 관제로
전통 데이터센터는 물리 서버·스위치·스토리지·가상화·DB·배치별로 모니터링했다. 에이전트가 CPU/디스크/프로세스를 수집하고 SNMP polling/trap, syslog, 합성 가용성 검사를 활용했다. NOC 근무자가 화면을 상시 확인하고 전화나 ITSM 티켓으로 담당팀에 전파했다. IBM Tivoli Monitoring/Netcool OMNIbus는 공식 문서로 확인되는 기업 이벤트 통합 사례다. Nagios/Zabbix/SolarWinds/OpenView 계열은 전통 솔루션 유형 예시이지 특정 기업 사용 사실을 주장하는 것은 아니다.

```mermaid
flowchart LR
  H[Hosts network storage] --> P[Agents SNMP traps syslog]
  A[Applications DB] --> P
  P --> E[Event manager and dashboards]
  E --> N[NOC operator]
  N --> T[ITSM ticket]
  T --> L[App network DB teams]
  L --> R[Resolution and change record]
  R --> E
```

현대 분산 서비스는 애플리케이션 지표, 구조화 로그, 요청 트레이스, 의존성 그래프, 배포 메타데이터를 추가한다. 관측성은 알려진 임계치 초과뿐 아니라 예상하지 못한 현상의 이유를 탐색한다. SRE는 지연·트래픽·오류·포화를 중시하며 NOC는 24시간 중앙 협업에 여전히 유용하다. SOC는 보안 관제이며 권한 및 전파 체계를 분리한다.

## 솔루션 분류
| 유형 | 제품 예시 | 관측 목적 |
|---|---|---|
| 인프라/NMS | Zabbix, Nagios, IBM Netcool, PRTG | 서버·망·스토리지 상태 |
| APM | Dynatrace, Datadog, New Relic, Elastic APM, Pinpoint | 느린 거래·서비스·DB |
| 지표/시각화 | Prometheus, Grafana | 비율·자원·SLO |
| 로그검색 | Elastic Stack, Splunk, Loki | 사건 내용과 시점 |
| 트레이스 | OpenTelemetry, Jaeger, Tempo | 병목 호출 구간 |
| 클라우드 | CloudWatch, Azure Monitor, Cloud Monitoring | 클라우드 및 하이브리드 |
| ITOM/ITSM | ServiceNow, Jira Service Management | 이벤트·티켓·자산·변경 |
| SIEM/SOAR | Sentinel, Splunk 보안 제품 | 보안 탐지·대응 |
| AIOps | 벤더 AI 또는 커스텀 상관분석 | 경보 그룹·원인 후보·조치 추천 |

OpenTelemetry는 수집/계측 표준이며 장기 저장소가 아니다. Grafana는 시각화·알림, Prometheus는 시계열, Alertmanager는 경보 라우팅, Loki는 로그, Tempo/Jaeger는 추적 저장/검색. 호환성·보존·수집량·연동·인력·데이터 위치로 선정한다.

## 관제 대시보드 계층
경영진: 가용성과 핵심 비즈니스 거래 및 SLA 영향. NOC: 진행 장애, 심각도, 토폴로지, 지역별 상태, 경보 확인. 엔지니어: 지연/오류/포화, 로그/트레이스, 배포 다이제스트. SOC: 분리된 SIEM. 모든 임계치를 호출하지 말고 실행 가능한 알림에 담당자·런북·티켓을 연결한다.

## Official references / 공식 출처
- [IBM Tivoli Netcool integration](https://www.ibm.com/docs/en/tivoli-monitoring/6.3.0.2?topic=components-netcoolomnibus-integration)
- [Google SRE monitoring](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Elastic observability](https://www.elastic.co/docs/solutions/observability)
- [Azure Monitor](https://learn.microsoft.com/en-us/azure/azure-monitor/overview)
- [CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 여러 관제 도구 알림 중복·사각지대

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 서비스 inventory·소유자·기존 metric/event mapping |
| 개발/통합·운영 진단 | 동일 장애의 시간·service ID로 이벤트 대조 |
| 장애 시 완화·복구 | 중복 라우팅 제거, 이관 기간 기존 경보 병행 |
| 종료 및 검수 | 합성 장애가 올바른 온콜에 1회 전달 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
