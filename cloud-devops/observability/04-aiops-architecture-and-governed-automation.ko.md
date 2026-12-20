# AI 관제·AIOps 아키텍처·자동 장애 대응

[English](04-aiops-architecture-and-governed-automation.md) · [Index / 목차](README.ko.md)

## 기업 AI 관제 도입 방식
AIOps는 수집 데이터 정규화·이벤트 통합·이상탐지·서비스 토폴로지·장애 업무 흐름을 결합한다. 통계/ML은 기준선을 추정하고 그래프 분석은 영향 후보를 찾으며 LLM은 증적 요약 및 승인 런북 검색에 활용한다. 서로 다른 역할이다. Dynatrace Intelligence의 원인 분석/비서 기능, ServiceNow ITOM의 운영 인텔리전스/업무 흐름이 제품 예시다. 벤더 기능이 고객 ROI나 안전한 완전 자동화를 증명하지 않는다. 기존 Grafana/Elastic/ITSM에 자체 분석 계층을 추가할 수도 있다.

```mermaid
flowchart LR
  S[Servers network vSphere ERP K8s] --> C[Agents exporters OTLP SNMP]
  C --> M[Metrics logs traces]
  M --> E[Event normalization]
  E --> G[Service topology CMDB]
  G --> A[Correlation anomaly scoring]
  A --> T[ITSM incident]
  A --> H[Operator AI assistant]
  H --> P{Policy approval}
  P -->|Approved| R[Runbook executor]
  P -->|Denied| T
  R --> V[Verify SLO and audit]
  V --> T
```

## 이벤트 계약과 데이터 흐름
event_id, UTC timestamp, 서비스 ID, 환경, 심각도, signal, source, trace_id, change_id, 증적 URL을 정규화하고 서명/스키마 검증. CMDB/서비스 그래프에 오너·중요도·의존성·배포 버전 기록. 중복 제거, 시간창 그룹, 유지보수/배포 반영, 계절성 기준선 추정, 토폴로지·시간 기반 원인/영향 후보 산정. 원본과 결정 이력을 보존하며 AI 결과만으로 중요 경보 억제 금지.

```python
from collections import defaultdict
from statistics import median
from datetime import datetime, timedelta, timezone

def candidates(history, current, min_samples=12):
    """Illustrative robust baseline; not production alert policy."""
    if len(history) < min_samples:
        return None
    center = median(history)
    mad = median(abs(x - center) for x in history)
    if mad == 0:
        return None  # use explicit domain threshold/fallback, not divide by zero
    return 0.6745 * (current - center) / mad

def group_events(events, window_minutes=5):
    """Dedup same service/env/signal within aligned time buckets."""
    groups = defaultdict(list)
    for e in events:
        t = datetime.fromisoformat(e["timestamp"])
        if t.tzinfo is None:
            raise ValueError("timezone required")
        t = t.astimezone(timezone.utc)
        bucket = int(t.timestamp()) // (window_minutes * 60)
        key = (e["service"], e["environment"], e["signal"], bucket)
        groups[key].append(e["event_id"])
    return groups
```

중앙값 절대편차와 고정 버킷(경계 중복 가능) 예제다. 운영에는 계절성 모델·결측 처리·이벤트 시간창·확장·검증·신뢰도·대체 임계치가 필요하다. 과거 장애 재현으로 검증하고 정밀도/재현율·중대 장애 누락·알림 감소·MTTD/복구 시간을 추적한다.

## LLM/RAG 및 자동 조치 통제
승인된 버전별 런북, 토폴로지, 비식별 장애 이력을 색인하고 사용자 권한 범위만 검색한다. 로그·외부 티켓은 신뢰하지 않는 데이터이며 지시문으로 실행하지 않는다. 모델 출력은 장애 ID, 증거 ID 포함 가설, 신뢰도, 영향, 제안 런북 ID, 전제조건으로 구조화한다. 불확실성 명시 및 담당자 전파. 도구 게이트웨이는 작업/대상 허용목록, 행위자 인증, 변경창, 승인, 상태/동시성 검증을 수행한다. 임의 셸·무제한 Kubernetes 수정·비밀 접근·자기 권한 상승 금지. 읽기 분석 계정과 제한 실행 계정을 분리하고 제안/거부/실행을 감사한다.

## 성숙도 단계
1. 읽기 전용: 복제 텔레메트리와 오프라인 장애 재생, 운영 쓰기 금지.
2. Copilot: 사람이 요약·원인 후보를 확인하고 티켓 보강.
3. 추천: 승인 런북, 사전검증·롤백 제안.
4. 제한 자동화: 멱등적 저위험 조치만 제한 범위에서 실행, 속도 제한·킬스위치·사후검증.
5. 신뢰도 검증·독립 승인·지속 리뷰 후 확대. ERP 급여/지급/DB 장애조치 같은 고위험 업무는 사람 승인 유지.

예: 배포 후 5xx 증가→다이제스트/SLO 비교→변경 이력 및 트레이스 연결→이전 건강 이미지 revert 제안→독립 승인→GitOps revert→오류율/지연/업무 거래 검증. 미복구 시 중단 및 전파. 시간상 근접만으로 원인을 확정하지 않는다.

## Official references / 공식 출처
- [Dynatrace Intelligence](https://docs.dynatrace.com/latest/intelligence)
- [ServiceNow ITOM](https://www.servicenow.com/products/it-operations-management.html)
- [Google SRE incident response](https://sre.google/workbook/incident-response/)
- [OpenTelemetry](https://opentelemetry.io/docs/collector/quick-start/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 오탐으로 자동 복구가 장애 확대

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 자동화 허용 목록·승인·dry-run·rollback·kill switch 정의 |
| 개발/통합·운영 진단 | 추천 근거·confidence·blast radius·변경 이력 검토 |
| 장애 시 완화·복구 | 실행 중지, 사람 통제 복귀, 승인된 원상복구 |
| 종료 및 검수 | 오탐 시나리오·권한 거부·복구 시험 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
