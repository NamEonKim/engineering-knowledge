# 복원력과 용량 설계: 증거 중심 아키텍처

[English](02-resilience-capacity.md) · [아키텍처](README.ko.md)

## Intro·선수 지식
[시스템 흐름](../start-here/01-system-lifecycle.ko.md), [기초](../foundations/README.ko.md), [운영](../operations/README.ko.md)을 먼저 읽는다. 월 유효 요청 100만건 SLO 99.9%는 실패 1,000건을 허용한다. 독립적이고 직렬인 네 의존성의 가용성이 각각 99.9%면 결합은 약 99.60%다(동일 측정 기준·독립 가정; 장애 상관관계가 있으면 단순 곱은 부적절).

## Deadline·과부하
초당 600건, 평균 지연 200ms 가정 시 Little's Law에 따라 평균 처리 중 요청 약 120건. 유입 700/s, 완료 500/s이면 적체는 초당 200건 증가하고 빈 2,000건 큐는 약 10초 만에 가득 찬다(비율 일정 가정). DB 연결 같은 희소 자원을 동시성 제한과 admission control로 보호한다. 무제한 적체보다 의도적으로 429/503을 반환한다. 전체 1초 deadline의 예: edge 100ms, 앱 200ms, 의존성 500ms, 여유 200ms. 타임아웃은 취소 보장이 아니므로 멱등성과 결과 조회가 필요하다. 제한된 일시적 실패만 지터·서킷브레이커와 함께 재시도한다. fallback으로 공유 의존성이 포화되지 않게 한다.

## 데이터 복구·변경
호환되는 열 확장 → 신구 읽기 가능 코드 배포 → 제한 배치 백필 → 쓰기 전환 → 정합성 검증 → 과거 클라이언트 종료 후 제거. RPO 5분/RTO 30분은 복원 시험으로 증명한다. 복제본은 백업이 아니다. 격리망에서 암호화 스냅샷 및 WAL 복원 후 마지막 업무 커밋과 앱 readiness를 확인하고 시간 기록.

## 검증
[동시성 실습](../hands-on-labs/README.ko.md) 뒤 비운영 부하 시험을 실시한다: 일정 도착률, 대표 payload, warm-up, 정상, 급증, 복구. RPS, p50/p95/p99, 업무 성공률, DB 풀 대기, 큐 깊이, CPU throttling, DB I/O, 재시도·발생기 포화를 함께 기록한다. 한 번에 변수 하나만 바꾼다. Principal은 병목이 독립 확장 가능한 경우에만 scale-out을 승인한다. DB 포화 상황에서 API Pod 증가로 장애가 확대될 수 있다.


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** retry storm·queue runaway

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 부하 모델·timeouts·retry budget·queue 상한 설정 |
| 개발/통합·운영 진단 | arrival/service rate·queue age·error budget·downstream saturation 확인 |
| 장애 시 완화·복구 | 부하 제한·circuit breaker·retry jitter, degraded mode 승인 |
| 종료 및 검수 | 포화 해소와 정상화 후 backlog 처리 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
