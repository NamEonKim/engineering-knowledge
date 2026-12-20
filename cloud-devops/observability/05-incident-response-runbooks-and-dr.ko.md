# 장애 대응 프로세스·명령어·복구 및 DR

[English](05-incident-response-runbooks-and-dr.md) · [Index / 목차](README.ko.md)

## 장애 등급 및 역할(예시, SLA 조정)
| 등급 | 영향 | 대응 |
|---|---|---|
| SEV1 | 핵심 업무 중단/데이터 무결성 위험 | 즉시 사고 지휘·온콜·공지·경영 전파 |
| SEV2 | 주요 부분 장애 | 오너/NOC·진단 시간 제한·악화 시 격상 |
| SEV3 | 제한 영향/우회 가능 | 티켓 및 계획 수정 |
| SEV4 | 참고/비긴급 | 기록·검토 |

사고 지휘자는 조율, 운영 담당자는 승인 조치, 공지 담당자는 이해관계자 전파, 기록자는 UTC 타임라인/증거 기록. 보안/개인정보 사건은 SOC 및 전문 절차로 대응하고 증거 훼손 금지. 사용자 영향 복구를 우선하며 사후에는 비난 대신 원인과 재발 방지를 분석한다.

```mermaid
flowchart TD
  A[Alert or user report] --> B[Declare severity and owner]
  B --> C[Capture evidence and stop promotion]
  C --> D[Check blast radius and changes]
  D --> E{Known safe mitigation?}
  E -->|Yes| F[Approve and mitigate]
  E -->|No| G[Escalate and investigate]
  G --> D
  F --> H{SLO and business verification}
  H -->|Failed| G
  H -->|Recovered| I[Close and postmortem]
  I --> J[Action owner and deadline]
```

## 읽기 전용 진단 명령

```bash
# Read-only triage: Linux
date -Is; uptime; free -h; df -h; df -i
ss -lnt
journalctl -u orders-api --since "15 minutes ago" --no-pager
# Kubernetes: set explicit approved context and namespace
kubectl config current-context
kubectl -n orders-prod get deploy,pods,svc -o wide
kubectl -n orders-prod get events --sort-by=.metadata.creationTimestamp
kubectl -n orders-prod describe pod POD_NAME
kubectl -n orders-prod logs POD_NAME -c orders-api --tail=200
kubectl -n orders-prod logs POD_NAME -c orders-api --previous --tail=200
kubectl -n orders-prod rollout history deployment/orders-api
kubectl -n orders-prod top pods
# Docker host
docker ps -a; docker stats --no-stream
docker logs --since 15m CONTAINER_NAME
```

CPU load와 코어 수·가용 메모리·디스크/inode·리스닝 포트·서비스 로그·K8s 이벤트/재시작/readiness·이전 로그·자원( Metrics API 필요 )을 확인한다. 자리표시자 교체. 로그에 있는 기업 기밀을 공개 AI에 붙여넣지 않는다. Windows: Get-Service, Get-WinEvent -LogName System -MaxEvents 30, Get-Counter '\Processor(_Total)\% Processor Time'. 적절한 권한 사용.

## 증상별 런북
| 증상 | 사전 검증 | 통제된 완화 |
|---|---|---|
| 배포 후 5xx | 다이제스트·오류·지연·하위 서비스·DB 호환 | 승격 중단, 승인 후 GitOps revert 또는 직접 CD 이전 이미지 |
| Pod Pending | 이벤트·쿼터·자원·taint·PVC | 플랫폼팀 용량/스케줄 조정, 무조건 자원요청 제거 금지 |
| CrashLoop | 이전 로그·초기화·설정·probe·종료 코드 | 설정 수정/승인 이미지, 재시작 반복 금지 |
| 디스크 가득 참 | df -h/-i·볼륨 소유·증가량 | 승인 확장/보존 정리, DB 파일 삭제 금지 |
| DB 지연 | 풀·쿼리 대기·락·복제·백업 | DBA 승인 쿼리 완화/확장/페일오버, 임의 세션 종료 금지 |
| 네트워크/DNS | 이름해석·TLS 만료·경로·정책·영역 차이 | 네트워크팀 승인 설정 revert, 광범위 방화벽 우회 금지 |
| 큐 적체 | 지연·소비율·오류·멱등성 | 승인 한도 확장, 결제 메시지 무검증 재처리 금지 |
| 관제 자체 장애 | collector·scrape·인증·저장소·별도 가용성 검사 | 관측 복원, 데이터 부재를 정상으로 간주 금지 |

작업 전 컨텍스트·변경 ID·승인자·전제조건·롤백·영향 확인. 사용자 거래·오류·지연·데이터 정합성·알림 정상화 검증 및 서비스별 관찰 기간 유지. DR은 RTO(복구 목표 시간), RPO(허용 데이터 손실 구간), 보호된 불변 백업, 장애 도메인 분리, 복원 시험. DB 백업은 Kubernetes 선언 별도. 무과실 사후 분석에 영향·타임라인·검증된 원인/기여요소·개선 과제·오너/기한을 남긴다. MTTD/MTTA/복구 소요시간의 시작·종료를 정의하고 평균 뿐 아니라 백분위수와 중대 장애 누락을 측정한다.

## Official references / 공식 출처
- [Google SRE incident response](https://sre.google/workbook/incident-response/)
- [Google SRE monitoring](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Kubernetes debug](https://kubernetes.io/docs/tasks/debug/)
- [Prometheus Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 복구했으나 데이터 손실·RTO 초과

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | RPO/RTO·백업 복원 시험·incident commander 역할 정의 |
| 개발/통합·운영 진단 | synthetic probe와 사업 대사·복구 지점·타임라인 비교 |
| 장애 시 완화·복구 | 승인된 DR 절차, 쓰기 재개 전 무결성 검증 |
| 종료 및 검수 | 실측 RPO/RTO와 데이터 정확성 기록 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
