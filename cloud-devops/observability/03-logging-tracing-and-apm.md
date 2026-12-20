# Central logs, OpenTelemetry and APM

[한국어](03-logging-tracing-and-apm.ko.md) · [Index / 목차](README.md)

## Deploy by environment
| Target | Setup |
|---|---|
| Local VM/Desktop | Use official Loki single-binary/Docker guide and Grafana Alloy for log shipping; use Elastic quickstart for separate Elasticsearch/Kibana demo; protect ports. |
| Linux/Windows estates | Install approved Elastic Agent/Alloy/OTel collectors where supported; configure Windows Event Log, journald or app file receivers; assign read-only access, rotation handling. |
| Kubernetes | Deploy log agent DaemonSet and OTel Collector agent/gateway with Helm and restricted RBAC; use stdout/stderr and metadata enrichment. |
| Enterprise | Separate ingestion zone, tenant IDs, TLS, buffering, object storage or search cluster, retention/deletion, HA, DR test; authenticate Loki at gateway because it has no built-in auth layer. |

Instrument Java with OTel Java agent, Python with OTel SDK/auto-instrumentation, Node with OTel SDK. Use consistent service.name, deployment.environment.name, service.version and trace identifiers; preserve request context across HTTP/message queues. No payloads, passwords or employee IDs in telemetry. Sampling controls volume but may miss rare failures; review error/slow trace retention.

## Collector lab

```yaml
# otel-collector.yaml (local demonstration; debug output only)
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
processors:
  batch: {}
exporters:
  debug:
    verbosity: basic
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [batch]
      exporters: [debug]
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [debug]
    logs:
      receivers: [otlp]
      processors: [batch]
      exporters: [debug]
```


```bash
docker run --rm --name otel-lab \
  -p 127.0.0.1:4317:4317 -p 127.0.0.1:4318:4318 \
  -v "$PWD/otel-collector.yaml:/etc/otelcol/config.yaml:ro" \
  otel/opentelemetry-collector:latest --config=/etc/otelcol/config.yaml
# in a different shell; use verified java agent JAR:
OTEL_SERVICE_NAME=orders-api \
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318 \
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf \
java -javaagent:opentelemetry-javaagent.jar -jar orders-api.jar
```

Download approved binaries/image digests before use. Debug exporter shows telemetry in console only; production routes to trace/metric/log backends with TLS/auth, memory limiter and bounded queues. Do not log real sensitive payloads; restrict endpoints to trusted sources. Configure backend export per vendor docs.

## Dashboard/queries
Grafana Connections > Loki or Tempo: set authorized backend URL; Explore chooses Loki for logs, Tempo for traces; select interval and service label; copy trace ID to correlated view. Elastic Kibana Discover searches log fields/time range; Observability > Applications/APM lists services, transactions, errors and dependencies; Dashboards summarizes; Fleet manages agents; Stack Management configures data views/roles/lifecycle policies. Exact navigation differs by version. Query examples:

```text
# Loki LogQL (labels depend on ingestion)
{app="orders-api",environment="staging"} |= "ERROR"
sum by(app)(count_over_time({environment="staging"} |= "ERROR" [5m]))
# Elastic Kibana KQL (requires mapped fields)
service.name : "orders-api" and log.level : "error"
trace.id : "TRACE_ID"
```

APM investigation: compare slow endpoint p95/p99, open trace timeline, identify slow span, correlate DB/cache/downstream signals, inspect release time and structured logs. A long span indicates location of latency, not proof of root cause. Validate with capacity metrics and controlled experiment.

## Official references / 공식 출처
- [OpenTelemetry Collector quick start](https://opentelemetry.io/docs/collector/quick-start/)
- [Loki local install](https://grafana.com/docs/loki/latest/setup/install/local/)
- [Loki data source](https://grafana.com/docs/grafana/latest/datasources/loki/)
- [Elastic APM](https://www.elastic.co/docs/solutions/observability/apm)
- [Elastic logs](https://www.elastic.co/docs/solutions/observability/logs)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** broken trace or excessive logging cost

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify telemetry contract, propagation, redaction and sampling |
| Development/integration and diagnosis | inspect trace propagation, exporter errors, queue and ingestion |
| Mitigation and recovery | redact sensitive fields, tune sampling and restore config |
| Exit and acceptance | verify end-to-end trace and absence of secrets |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
