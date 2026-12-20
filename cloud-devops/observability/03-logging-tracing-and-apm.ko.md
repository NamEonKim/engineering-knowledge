# 중앙 로그·OpenTelemetry·APM 설치 및 활용

[English](03-logging-tracing-and-apm.md) · [Index / 목차](README.ko.md)

## 환경별 설치
| 환경 | 구성 |
|---|---|
| 로컬 VM/Desktop | 공식 Loki 단일 바이너리/Docker 설치 및 Alloy 로그 전송. Elastic 별도 Elasticsearch/Kibana 실습. 포트 보호. |
| Linux/Windows | 지원되는 Elastic Agent/Alloy/OTel collector를 승인 설치하고 Windows 이벤트·journald·앱 파일 수집, 읽기 권한·로그 회전 처리. |
| Kubernetes | 로그 DaemonSet, OTel agent/gateway Helm 배포, 최소 RBAC, stdout/stderr와 메타데이터 보강. |
| 기업 | 수집망 분리·테넌트·TLS·버퍼·객체 저장소/검색 클러스터·보존/삭제·HA·DR 복구. Loki에는 내장 인증이 없으므로 게이트웨이 인증 적용. |

Java OTel Java agent, Python SDK/자동 계측, Node SDK를 활용한다. service.name·deployment.environment.name·service.version·trace ID를 통일하고 HTTP/메시지 큐 문맥 전파. 본문·비밀번호·직원 ID 로그 금지. 샘플링은 비용을 줄이지만 희귀 장애를 놓칠 수 있어 오류/지연 트레이스 보존을 검토한다.

## Collector 실습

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

검증된 바이너리/이미지 다이제스트 사용. debug exporter는 콘솔 출력만 한다. 운영은 TLS/인증 기반 지표·로그·추적 저장소로 전송하고 memory limiter·제한 큐를 구성한다. 민감 데이터 출력 금지 및 신뢰 수집원 제한. 벤더 문서에 따라 exporter 설정.

## 메뉴와 조회
Grafana Connections에서 Loki/Tempo의 승인 URL 등록, Explore에서 로그/트레이스와 시간·서비스 필터 선택, trace ID로 상관 화면 이동. Kibana Discover는 로그 필드/시간 검색, Observability > Applications/APM은 서비스·거래·오류·의존 관계, Dashboards는 요약, Fleet은 에이전트, Stack Management는 data view/권한/수명주기. 버전별 메뉴 차이.

```text
# Loki LogQL (labels depend on ingestion)
{app="orders-api",environment="staging"} |= "ERROR"
sum by(app)(count_over_time({environment="staging"} |= "ERROR" [5m]))
# Elastic Kibana KQL (requires mapped fields)
service.name : "orders-api" and log.level : "error"
trace.id : "TRACE_ID"
```

느린 엔드포인트 p95/p99 비교→trace 타임라인→느린 span 확인→DB/캐시/하위 서비스 지표→배포 시각 및 구조화 로그 대조. 긴 span은 지연 위치이며 원인 확정은 아니다. 용량 지표 및 검증된 실험으로 확인한다.

## Official references / 공식 출처
- [OpenTelemetry Collector quick start](https://opentelemetry.io/docs/collector/quick-start/)
- [Loki local install](https://grafana.com/docs/loki/latest/setup/install/local/)
- [Loki data source](https://grafana.com/docs/grafana/latest/datasources/loki/)
- [Elastic APM](https://www.elastic.co/docs/solutions/observability/apm)
- [Elastic logs](https://www.elastic.co/docs/solutions/observability/logs)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** trace 단절·로그 비용 폭주

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | OTel contract·trace propagation·redaction·sampling 정책 |
| 개발/통합·운영 진단 | trace ID 전파, exporter drop/error·queue·ingest 확인 |
| 장애 시 완화·복구 | 민감 필드 필터링, sampling 조절, collector 설정 복원 |
| 종료 및 검수 | 대표 요청 trace 연결 및 비밀 미수집 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
