# Prometheus, Grafana and Alertmanager installation and usage

[한국어](02-prometheus-grafana-alertmanager.ko.md) · [Index / 목차](README.md)

## Environment setup
Linux VM: download verified release binaries or signed distribution packages; configure dedicated service identity, file ownership, systemd, TSDB volume and retention. Windows/macOS: use Docker Desktop lab below, or supported native Grafana and Prometheus release binaries. Kubernetes: choose reviewed Prometheus Operator/kube-prometheus-stack chart with storage, scrape permissions, resource requests, private ingress and namespace separation. Cloud: managed Prometheus/Grafana if cost, data location and integrations fit. Bare-metal/VMware: install node_exporter on Linux, windows_exporter on Windows and supported vSphere/SNMP exporters on controlled pollers. Register each endpoint with approved service discovery; restrict scrape inbound network and credentials.

## Local working configuration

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

Open localhost:9090 and localhost:3000. Grafana initial default login should be changed immediately; no external exposure. In Grafana Connections > Data sources > Add Prometheus, set URL http://prometheus:9090 (container service DNS), Save & test. No node/application data in this minimal config until additional scrape targets are configured.

## Prometheus UI and Grafana menus
| View | Function |
|---|---|
| Prometheus query UI / Graph | Query instant/range series; check labels and rates. |
| Status > Targets | Scrape health/error and configured target identity. |
| Alerts / Rules | Pending/firing rules and evaluation. |
| Grafana Dashboards | Create/import panels, folders, variable filters. |
| Explore | Ad hoc metrics/logs/traces; query inspector. |
| Connections > Data sources | Source URL, auth, query settings; admin-only. |
| Alerting > Alert rules | Evaluation and pending duration. |
| Alerting > Contact points / Notification policies | Receivers and routing; test channel. |
| Administration | Users, organizations and roles; features depend on edition. |
| Alertmanager | Active grouped alerts and silences; use time-limited maintenance silences. |

## PromQL and alert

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

Store rule file, add rule_files to prometheus.yml and verify with promtool check rules; configure Alertmanager endpoint under alerting. Alertmanager route groups by service/environment, deduplicates, inhibits downstream alerts when parent is down and sends via configured on-call/ITSM receiver. Configure receiver secret through secure deployment, not Git. Use amtool alert query and amtool silence query against authorized endpoint. Test by stopping an isolated demo exporter, observe pending→firing→resolved, check notification and ticket. Missing series requires explicit absent/data-quality rules; do not interpret missing telemetry as healthy. Avoid high-cardinality user IDs or request IDs in metric labels.

## Kubernetes chart example
After review, choose an exact chart version, configure persistent volumes/retention and credentials in reviewed values.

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
CHART_VERSION and approved-values.yaml are required inputs. Inspect actual Service names before port-forwarding; configure ServiceMonitor/PodMonitor selectors and role scope.

## Official references / 공식 출처
- [Prometheus first steps](https://prometheus.io/docs/introduction/first_steps/)
- [Grafana installation](https://grafana.com/docs/grafana/latest/setup-grafana/installation/)
- [Grafana fundamentals](https://grafana.com/tutorials/grafana-fundamentals/)
- [Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** scrape failure or cardinality explosion

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | set auth, discovery and retention budget |
| Development/integration and diagnosis | inspect up, scrape duration, series count and routing |
| Mitigation and recovery | remove unbounded label, fix target; avoid deleting data |
| Exit and acceptance | verify scrape recovery, alert receipt and memory budget |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
