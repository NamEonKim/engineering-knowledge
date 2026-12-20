# Prometheus·Grafana·Alertmanager 설치·메뉴·명령어

[English](02-prometheus-grafana-alertmanager.md) · [Index / 목차](README.ko.md)

## 환경별 구성
Linux VM: 검증 릴리스 바이너리 또는 서명 패키지 설치, 전용 계정·파일 권한·systemd·TSDB 볼륨·보존 설정. Windows/macOS: 아래 Desktop 실습 또는 지원 네이티브 릴리스. Kubernetes: 검토된 Prometheus Operator/kube-prometheus-stack 차트, 저장소·수집 권한·자원·사설 ingress·네임스페이스 분리. 클라우드 관리형 Prometheus/Grafana는 비용·데이터 위치·연동 적합성 확인. 베어메탈/VMware는 Linux node_exporter, Windows windows_exporter, 승인된 vSphere/SNMP exporter를 배치하고 TCP/인증 범위를 제한한다.

## 로컬 작동 구성

```yaml
# prometheus.yml (local lab)
global:
  scrape_interval: 15s
scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ['localhost:9090']
```


```yaml
# compose.yaml (lab; replace image tags with reviewed digest pins)
services:
  prometheus:
    image: prom/prometheus:latest
    ports: ["127.0.0.1:9090:9090"]
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - prom_data:/prometheus
  grafana:
    image: grafana/grafana:latest
    ports: ["127.0.0.1:3000:3000"]
    volumes: ["grafana_data:/var/lib/grafana"]
volumes:
  prom_data:
  grafana_data:
```


```bash
docker compose config
docker compose up -d
docker compose ps
docker compose exec prometheus promtool check config /etc/prometheus/prometheus.yml
curl -fsS http://localhost:9090/-/ready
curl -G -fsS http://localhost:9090/api/v1/query --data-urlencode 'query=up'
docker compose logs --tail 50 prometheus grafana
# Keep data by default:
docker compose down
```

localhost:9090 및 localhost:3000 접속. Grafana 초기 기본 로그인은 즉시 변경하고 외부 노출 금지. Connections > Data sources > Add Prometheus에서 http://prometheus:9090 (컨테이너 서비스 DNS)을 입력하고 Save & test. 이 구성에는 추가 대상 등록 전 서버/앱 지표가 없다.

## Prometheus/Grafana 메뉴
| 화면 | 기능 |
|---|---|
| Prometheus Query/Graph | 시계열·레이블·비율 조회 |
| Status > Targets | 수집 대상·오류·상태 |
| Alerts / Rules | 대기/발화 규칙·평가 |
| Grafana Dashboards | 패널·폴더·변수 필터 |
| Explore | 즉석 지표·로그·트레이스 탐색 |
| Connections > Data sources | 데이터 URL·인증·검색 설정 |
| Alerting > Alert rules | 평가 및 대기 기간 |
| Contact points / Notification policies | 알림 목적지·라우팅·채널 검증 |
| Administration | 조직·사용자·역할, 에디션별 차이 |
| Alertmanager | 그룹 경보·Silence, 유지보수 시간 제한 |

## PromQL 및 경보 예제

```promql
up == 0
# Linux node exporter, if configured:
100 * (1 - avg by(instance)(rate(node_cpu_seconds_total{mode="idle"}[5m])))
100 * (1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)
# Application-specific HTTP instrumentation, check actual metric names:
sum(rate(http_requests_total{status=~"5.."}[5m]))
  / sum(rate(http_requests_total[5m]))
histogram_quantile(0.95, sum by(le)(rate(http_request_duration_seconds_bucket[5m])))
```


```yaml
groups:
  - name: availability
    rules:
      - alert: TargetDown
        expr: up == 0
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Scrape target unavailable"
          runbook_url: "https://runbooks.example.com/target-down"
```

규칙 파일을 저장하고 prometheus.yml의 rule_files에 추가, promtool check rules 실행. alerting에 Alertmanager 대상 설정. 서비스/환경별 그룹·중복제거·상위 장애에 의한 하위 경보 억제·호출/ITSM 전달을 구성한다. 수신 인증정보는 비밀관리 시스템으로 제공. 승인된 endpoint에서 amtool alert query 및 amtool silence query. 격리 실습 exporter를 중지해 pending→firing→resolved와 티켓/알림 확인. 지표 부재는 별도 absent/품질 규칙으로 처리하며 건강 상태로 간주하지 않는다. 사용자·요청 ID를 지표 레이블에 넣지 않는다.

## Kubernetes 차트 예제
검토 후 정확한 차트 버전과 영속 볼륨/보존/인증 설정이 포함된 values를 준비한다.

```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm search repo prometheus-community/kube-prometheus-stack --versions
helm show values prometheus-community/kube-prometheus-stack --version CHART_VERSION
helm upgrade --install monitoring prometheus-community/kube-prometheus-stack \
  --version CHART_VERSION -n monitoring --create-namespace -f approved-values.yaml --wait
kubectl -n monitoring get pods,svc,pvc
helm -n monitoring status monitoring
```
CHART_VERSION과 approved-values.yaml은 실제 환경 입력값이다. port-forward 전 실제 Service 이름을 확인하고 ServiceMonitor/PodMonitor 선택자·권한 범위를 구성한다.

## Official references / 공식 출처
- [Prometheus first steps](https://prometheus.io/docs/introduction/first_steps/)
- [Grafana installation](https://grafana.com/docs/grafana/latest/setup-grafana/installation/)
- [Grafana fundamentals](https://grafana.com/tutorials/grafana-fundamentals/)
- [Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** scrape 실패·label cardinality 폭증

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | target 인증·service discovery·retention 예산 설정 |
| 개발/통합·운영 진단 | up, scrape duration, prometheus_tsdb_head_series, alert routing 확인 |
| 장애 시 완화·복구 | 고카디널리티 label 통제, 단절 target 수정; 데이터 삭제 피함 |
| 종료 및 검수 | scrape 회복·알림 전달·메모리 예산 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
