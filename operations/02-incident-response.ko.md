# 02. 장애 대응: 탐지 → 판단 → 완화 → 복구 → 학습

[English](02-incident-response.md) · [운영 목차](README.ko.md)

## 1. 사고 대응 원칙

목표는 '원인 보고서 작성'이 아니라 **안전한 사용자 영향 최소화**입니다. 사고 중 임의 실험과 동시 변경을 통제하며, 근본원인 분석은 서비스 안정화 이후 수행합니다. 사고 총괄(incident commander), 기술 담당(operations lead), 대외 커뮤니케이션, 기록 담당을 지정합니다. 작은 팀에서는 한 사람이 겸임할 수 있습니다.

## 2. 심각도와 최초 15분(예시)

| 등급 | 판단 기준(조직별 조정) | 첫 행동 |
|---|---|---|
| SEV1 | 광범위한 핵심 기능 불능, 심각한 데이터/보안 위험 | 비상 채널, 즉시 대응·의사결정권자 |
| SEV2 | 중요한 기능의 큰 품질 저하, 일부 고객 영향 | 온콜 소집, 트래픽/변경 상황 확인 |
| SEV3 | 제한된 영향, 우회 가능 | 담당자 할당과 일정 기반 수정 |

**0~5분:** 알림 확인, 시간·서비스·영향 지역·사용자·최근 배포를 적고 담당 지정. **5~10분:** 대시보드에서 에러율, p95/p99, 요청량, 포화도, 의존성, 큐 지연을 확인. **10~15분:** 영향 완화를 위해 가장 안전한 동작(문제 릴리스 트래픽 축소, 기능 플래그 중지, 읽기 전용 전환 등)을 승인·수행. 실제 소요 시간은 사고별로 다릅니다.

## 3. 진단 명령 — 우선 읽기 전용

```bash
kubectl config current-context
kubectl -n orders-prod get deploy,pods,svc
kubectl -n orders-prod get events --sort-by=.lastTimestamp
kubectl -n orders-prod describe deployment orders-api
kubectl -n orders-prod logs deployment/orders-api --all-containers --since=15m --tail=200
kubectl -n orders-prod rollout history deployment/orders-api
```

**운영 컨텍스트 검증과 승인 없이 변경 명령을 실행하지 않습니다.** 로그에 개인정보/토큰이 포함될 수 있으므로 공유 범위를 통제합니다.

## 4. 증상별 진단 트리

| 현상 | 확인 순서 | 우선 완화 | 주의 |
|---|---|---|---|
| 5xx 폭증 | 배포 시각, ingress, 앱 로그, upstream, DB | 문제 트래픽 우회/릴리스 중단 | 무조건 전체 재시작 금지 |
| 지연 급증 | p99, saturation, CPU throttling, GC, 풀, 락 | 부하 제어, 안전한 scale | scale이 DB 포화를 악화할 수 있음 |
| Pod Pending | scheduler events, quotas, PVC, node | 용량/요청량 재조정 | 원인 없이 요청/limit 상향 금지 |
| CrashLoopBackOff | 이전 컨테이너 로그, probe, OOM | 문제 버전 롤백 검토 | 재시작만 반복 금지 |
| Kafka lag | 처리율, consumer rebalance, DLQ, downstream | 소비자 처리량 복구 | 무분별한 재처리 금지 |
| DB 장애 | 연결/locks/replica lag, 디스크, 백업 | 쓰기 제한 또는 failover 검토 | 데이터 무결성·RPO 확인 |
| 인증 장애 | DNS/TLS/IdP 상태, 키 회전 | 정상 키/경로 복구 | TLS 검증 비활성화 금지 |

## 5. 변경과 롤백

Kubernetes GitOps 배포라면 배포 Git을 되돌리고 sync 정책·서명 상태를 확인합니다. `kubectl rollout undo`와 수동 수정을 사용하려면 승인된 긴급 변경 절차가 필요하며 GitOps가 값을 다시 되돌릴 수 있습니다. **DB/메시지/외부 API 부작용은 이미지 롤백으로 자동 복구되지 않습니다.** 데이터 복원이나 재처리는 별도의 계획과 승인, 검증을 요구합니다.

## 6. 커뮤니케이션 템플릿

- 탐지 시각/타임존·관측 지표·고객 영향.
- 확인된 사실과 가설 구분.
- 현재 완화 상태와 다음 갱신 시점.
- 사고 종료 선언 근거(핵심 SLI 정상, 백로그 처리, 데이터 일관성).
- 사후 분석: 타임라인, 기여 요인, 탐지 공백, 개선 작업/담당/기한. 사람을 비난하지 않습니다.

## 7. 장애 종료 체크리스트

고객 영향 정상화, 에러 버짓 영향 계산, 데이터 정합성 재조정, 알림/대시보드 보정, 장애 재현 및 회귀 테스트, 원인분석과 재발방지 승인, Runbook 업데이트를 확인합니다.

[관측 시스템](01-observability-platform.ko.md) · [Kubernetes 배포](../cloud-devops/ci-cd/11-zero-to-production.ko.md) · [운영 로그 명령](../troubleshooting/devops-log-commands.ko.md)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 다수 담당자가 동시에 변경해 원인 추적 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | incident commander·변경 승인·타임라인·소통 채널 정의 |
| 개발/통합·운영 진단 | 변경 전후 SLI와 작업 ID·원인 가설 기록 |
| 장애 시 완화·복구 | 한 번에 가역 변경; 실패 시 중단하고 escalation |
| 종료 및 검수 | 사업 기능·데이터 대사 및 postmortem action owner 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
