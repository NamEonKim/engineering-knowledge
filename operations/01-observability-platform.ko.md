# 01. 엔터프라이즈 모니터링·관측·AI 관제 도입 가이드

[English](01-observability-platform.md) · [운영 목차](README.ko.md)

## 1. 왜 로그만으로 장애를 알 수 없는가

- **Metrics:** 에러율, 처리량, p95/p99 지연, 포화도, 큐 backlog, DB 연결 풀 사용량 등 추세와 경보용 시계열.
- **Logs:** 개별 요청/이벤트의 구조화된 사실. 요청 ID, trace ID, 환경, 배포 버전, 에러 분류를 포함하되 패스워드·토큰·개인정보는 제외/마스킹합니다.
- **Traces:** 여러 서비스를 통과한 요청의 span·시간·오류·의존성 관계. 샘플링은 비용/정확도 균형.
- **Profiles:** CPU/메모리/락·힙 병목의 코드 수준 분석.
- **Events:** 배포, 장애, 감사, 설정 변경의 맥락.

```mermaid
flowchart LR
 Apps[Java Go Python Web K8s] --> OTel[OpenTelemetry SDK/Collector]
 OTel --> Metrics[Prometheus / Metrics]
 OTel --> Logs[Loki / OpenSearch / ELK]
 OTel --> Traces[Tempo / Jaeger]
 Metrics --> Dashboard[Grafana / Alertmanager]
 Logs --> Dashboard
 Traces --> Dashboard
 Dashboard --> NOC[NOC/On-call ITSM]
 NOC --> AI[AI triage with evidence]
 AI --> Human[Approval-gated actions]
```

위 그래프는 **논리적인 참조 구성**입니다. SDK/Collector가 어떤 데이터 종류를 내보내는지, Prometheus가 scrape하는지 remote write하는지, 제품 간 연결은 구체적 설정에 따라 달라집니다.

## 2. 기존 대기업에서 흔히 사용해 온 구성 패턴

운영조직의 실제 제품 사용 여부를 특정 기업 이름으로 단정하지 않고 **대표 아키텍처 유형**으로 구분합니다.

| 접근 | 대표 도구/서비스 | 주요 용도 | 주의할 점 |
|---|---|---|---|
| 인프라/NOC 중심 | Zabbix, Nagios, PRTG | 서버/네트워크/포트·SNMP 감시 | 앱 내부 요청 연계 부족 |
| 메트릭·쿠버네티스 | Prometheus, Alertmanager, Grafana | SLI, K8s, 경보, 용량 | 고카디널리티·보관 비용 |
| 로그 분석/SIEM | Elastic Stack, OpenSearch, Splunk | 로그 검색, 감사, 탐지 | 개인정보·비용·스키마 품질 |
| 트레이스/APM | OpenTelemetry, Jaeger, Tempo, Datadog, Dynatrace, New Relic | 분산 추적과 서비스 의존성 | 계측·샘플링·에이전트 영향 |
| 클라우드 네이티브 | CloudWatch, Azure Monitor, Google Cloud Observability | 관리형 텔레메트리와 알림 | 락인·계정/지역 경계 |
| 업무 운영/ITSM | ServiceNow, Jira Service Management, PagerDuty | 사고·변경·온콜·에스컬레이션 | 중복 알림/프로세스 부채 |

도구 선택은 조직의 망분리, 인프라·애플리케이션 비중, 로그 보관 기간, 지역 규제, 라이선스와 운영 인력을 기준으로 합니다.

## 3. 처음 설치할 때의 순서

1. 서비스 인벤토리와 담당자, SLO 및 주요 사용자 여정(로그인/주문/결제)을 정의합니다.
2. **가장 작은 파일럿:** Spring Boot Actuator/Micrometer + OpenTelemetry → 승인된 Collector → 메트릭·로그·트레이스 백엔드 → Grafana/ITSM.
3. 개발·스테이징에서 먼저 트레이스 전파와 로그 상관관계를 확인합니다. 고카디널리티 레이블(개별 userId, 원문 URL, sessionId)을 메트릭에 넣지 않습니다.
4. 알림은 CPU 임계치 하나만으로 구성하지 않고 **사용자 영향 SLO의 빠른/느린 소모율, 비정상 에러율, 가용성**으로 설계합니다.
5. 보존/접근 통제: 데이터 분류, TLS, RBAC/SSO, 익명화, 보존기간, 삭제, 백업, 리전.
6. 수집 시스템의 수집 지연, drop, 큐/메모리 사용량, 저장소 포화, alert delivery 자체도 모니터링합니다.

## 4. Kubernetes 및 서비스 관측 기본 명령

```bash
kubectl config current-context
kubectl -n orders-dev get pods -o wide
kubectl -n orders-dev top pods
kubectl -n orders-dev describe pod <pod-name>
kubectl -n orders-dev logs <pod-name> --since=15m --timestamps
kubectl -n orders-dev get events --sort-by=.lastTimestamp
```

`kubectl top`에는 metrics-server 또는 동등한 Metrics API 제공자가 필요합니다. `<pod-name>`은 실제 Pod로 바꾸십시오. 운영 권한·데이터 노출과 kubectl context를 점검한 후 조회합니다.

## 5. 메트릭과 SLO의 실제 계산

HTTP 성공률 SLI = 성공 요청 / 전체 유효 요청. 요청 종류, 4xx 처리, 측정 위치와 데이터 누락 정책을 문서화합니다. 예를 들어 30일 동안 유효 요청 1,000,000개에서 SLO 99.9%면 **허용 실패 요청은 1,000개**입니다. 이것이 장애 1,000건이라는 의미는 아닙니다. 대시보드에는 성공률, p95 latency, saturation, 트래픽, 배포 태그, 외부 의존성, 고객 비즈니스 지표를 한 화면에서 상관 분석할 수 있게 배치합니다.

## 6. AI 관제 도입 단계

- **단계 0: 데이터 품질.** 로그 스키마, CMDB/서비스 카탈로그, 변경 이력, 토폴로지, 사고 티켓의 시각과 소유권을 일치시킵니다.
- **단계 1: 알림 풍부화.** 배포 이벤트, 증상, trace, 인접 서비스와 Runbook을 검색(RAG)해 근거 링크를 제시합니다.
- **단계 2: 권고.** AI가 가설·우선순위·신뢰도·누락 근거·안전한 읽기 전용 명령을 제안하고 엔지니어가 확인합니다.
- **단계 3: 통제된 자동화.** 사전 승인된 저위험 조치만 allowlist, RBAC, 최소 권한, 범위 제한, dry-run, 승인, 감사, 자동 중단, 되돌림으로 수행합니다.
- **단계 4: 지속 검증.** 오탐/미탐, 잘못된 근본원인 추정, 평균 확인·복구 시간, 업무 영향, 토큰·관측 비용, 보안 이벤트를 측정합니다.

**금지 기본값:** LLM에게 범용 `kubectl`/SSH 관리자 권한을 제공하지 않습니다. 운영 데이터·고객정보를 승인되지 않은 외부 모델에 보내지 않습니다. 원인 분석을 검증되지 않은 추정 하나로 확정하지 않습니다.

## 7. 실패 시나리오

알림 폭주 → 중복 그룹화·상관관계·route 변경 이력. 무응답 → Alertmanager/notification path 테스트. trace 누락 → context propagation·sampling 확인. Prometheus 과부하 → cardinality, scrape/retention, remote write backlog. AI 환각 → 실제 지표/로그/Runbook 링크로 근거 강제 및 사람 승인.

## 공식 문서

- [OpenTelemetry](https://opentelemetry.io/docs/)
- [Prometheus](https://prometheus.io/docs/introduction/overview/)
- [Grafana](https://grafana.com/docs/)
- [Google SRE Workbook](https://sre.google/workbook/)
- [Kubernetes Observability](https://kubernetes.io/docs/concepts/cluster-administration/observability/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 수집기 장애와 실제 서비스 장애 혼동

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 독립 synthetic probe와 telemetry pipeline SLO 정의 |
| 개발/통합·운영 진단 | 수집 queue/drop·target up·사용자 요청 경로 분리 확인 |
| 장애 시 완화·복구 | collector 이전 설정 복구, 서비스 변경은 별도 증거 필요 |
| 종료 및 검수 | 독립 probe와 metrics/logs/traces 회복 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
