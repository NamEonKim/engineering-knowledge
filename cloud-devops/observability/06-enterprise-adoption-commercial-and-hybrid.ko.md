# 기업별 관제 구축·상용 솔루션·하이브리드 도입

[English](06-enterprise-adoption-commercial-and-hybrid.md) · [Index / 목차](README.ko.md)

## 기업별 구축 방식(예시)
| 조직 | 시작 구성 | 도입 조건 |
|---|---|---|
| 소규모 웹팀 | SaaS 또는 Prometheus/Grafana와 알림 | 온콜 책임자·기본 SLO·예산 |
| 중견 하이브리드 | Zabbix/NMS VM/망 관제 + OTel/Prometheus/Elastic 또는 상용 APM | 서비스 자산·보존·SSO·공통 화면 |
| 대기업 NOC/규제 | 기존 이벤트 매니저 + CMDB/ITSM + 분리 수집기 + AIOps | HA·테넌시·감사·오프라인 보존·승인 자동화 |
| 반도체/제조 | OT/IT 관제망 분리, VMware·네트워크·스토리지·MES/ERP 거래 검사 | 안전 시스템 분리·OT 승인·읽기 관제 |

## 제품 설치 및 메뉴
| 제품 | 온보딩 | 주요 메뉴 및 기능(버전/구독 확인) |
|---|---|---|
| Zabbix | 지원 서버 버전·PostgreSQL/MySQL·프론트·agent/agent2 선택, 공식 OS 패키지 생성기, 해당 버전 DB 초기화, TLS, 구역별 Proxy | Data collection > Hosts(자산·템플릿 연결), Templates(재사용 규칙), Items(수집값), Triggers(조건), Monitoring > Latest data(수치), Problems(발생 장애), Dashboards(위젯), Alerts/Actions(전파), Administration(계정/설정). |
| Dynatrace | 지원 SaaS/관리형 환경과 설치 토큰, 승인 호스트 OneAgent 또는 지원 K8s 배포, 필요시 ActiveGate, ingest/RBAC 검증 | Ingest(수집), Observe(서비스/인프라), Operate(문제/워크플로), Intelligence(원인/AI), Administer(설정/권한). |
| Datadog/New Relic | 테넌트·승인 API 키/에이전트·태그/APM SDK, 데이터 위치·비용·샘플링 검증 | Infrastructure, APM/Services, Logs, Dashboards, Monitors/Alerts, Integrations. |
| AWS CloudWatch | 서비스 지표 활성, 최소 IAM role, EC2 CloudWatch agent 설치/설정(필요시) | Metrics, Alarms, Dashboards, Logs/Logs Insights, Application Signals, 먼저 계정/리전 확인. |
| Azure Monitor | 진단 설정·워크스페이스·지원 AMA 설치·Data Collection Rule·관리 ID | Metrics, Logs, Alerts, Workbooks, Application Insights, Insights; 리소스/구독 확인. |
| ServiceNow ITOM | 모듈 라이선스/활성, 필요한 MID Server, Discovery/CMDB, 이벤트 수집 및 매핑, 시뮬레이션 후 적용 | Event Management > All Events, Event Rules; Service Operations Workspace(경보 보강/필터), Incident/Change, CMDB, Flow Designer/워크플로(승인·조치). |

모든 제품의 자산·서비스 ID를 표준화하고 동일 에이전트 중복 설치/이중 과금과 호스트 부하를 검증한다. Zabbix host=자산, item=측정, trigger=조건, event=상태 변경, action=알림/인가 동작. Linux 템플릿을 연결하고 Latest data 확인, 기간/임계치 검토, 테스트 이벤트 및 acknowledgement 확인. ServiceNow는 이벤트→경보→장애 티켓의 매핑·담당자 검증, 조치 규칙은 권한 확인 후 승인 런북 호출.

```bash
# Zabbix: after installing approved distro/agent packages and configuring TLS
sudo systemctl status zabbix-agent2 --no-pager
sudo journalctl -u zabbix-agent2 -n 50 --no-pager
# From approved poller; replace example address and use configured TLS options
zabbix_get -s HOST_ADDRESS -k agent.ping
# AWS CLI: read-only in selected account/region
aws sts get-caller-identity
aws cloudwatch describe-alarms --state-value ALARM --region ap-northeast-2
aws logs describe-log-groups --region ap-northeast-2
# Azure CLI: authenticated approved subscription
az account show
az monitor metrics list --resource RESOURCE_ID --metric "Percentage CPU"
```

클라우드 명령은 계정별 메타데이터 읽기이며 AWS 리전 및 Azure 리소스별 지표명 확인. Zabbix agent.ping은 지원 passive 모드와 접근권한 필요, 구성한 TLS 옵션 사용 및 검증 해제 금지. 상용 에이전트 설치 명령은 테넌트·토큰·리전·OS별 공식 생성 명령을 사용하며 Git에 비밀을 올리지 않는다.

## 도입 로드맵 및 비용
1~2주: 자산·오너·가용성 약속·기존 경보/장애 기준선·데이터 등급 조사. 3~6주: VM/K8s 대표 서비스 두 개 계측·테스트 경보 전파. 7~12주: 토폴로지/CMDB·SLO 알림·대시보드·온콜, 기존 NOC와 병행 검증. 4~6개월 이후: 서비스 묶음별 확대, 읽기 AI→재현 검증/승인 이후 통제 런북. 기존 알림 제거는 탐지 커버리지 비교와 복귀 절차 확보 이후.

연간 TCO=라이선스/수집비+저장/보존/전송+컴퓨팅+수집기 유지보수+온콜/플랫폼 인력+연동/DR/보안. 로그 GB/일×보존 일수×복제 계수(압축 차이), 활성 시계열·샘플 주기, 초당 span·보존, 지역 전송·검색 비용을 산정한다. 파일럿 전후 비교: 경보량, 조치 가능 비율, 탐지/인지/복구 시간, SEV1 누락, 오탐, 티켓 시간, 서비스당 비용, 운영 부하. 가정 예시: 월 1,000건×6분=100시간. 검증된 중복 알림 40% 감소 시 월 40시간 확보(현금 절감 자동 성립 아님). 중대 탐지 유지·비용 상한·오너 커버리지·롤백 훈련을 완료 조건으로 둔다.

## Official references / 공식 출처
- [Zabbix triggers](https://www.zabbix.com/documentation/current/en/manual/config/triggers)
- [Zabbix monitoring hosts](https://www.zabbix.com/documentation/current/en/manual/web_interface/frontend_sections/monitoring/hosts)
- [Dynatrace docs](https://docs.dynatrace.com/latest/intelligence)
- [AWS CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html)
- [Azure Monitor](https://learn.microsoft.com/en-us/azure/azure-monitor/overview)
- [ServiceNow Event Management setup](https://www.servicenow.com/docs/r/it-operations-management/event-management/c_EMConfiguration.html)
- [ServiceNow event simulation](https://www.servicenow.com/docs/r/it-operations-management/event-management/simulate-event-processing.html)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** SaaS 관제 비용·폐쇄망 전송 제약

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 계약·데이터 경계·보존·네트워크 경로 확인 |
| 개발/통합·운영 진단 | ingest bytes·cardinality·collector queue·월별 비용 추적 |
| 장애 시 완화·복구 | 수집량 정책 조정, 내부 수집 fallback, 계약 검토 |
| 종료 및 검수 | 수집 지속성과 비용 한도·접근 통제 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
