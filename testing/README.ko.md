# 엔지니어링 검증과 테스트 전략

[English](README.md) · [실습](../hands-on-labs/README.ko.md)

커버리지 수치보다 업무 불변식부터 정의한다. TDD는 red(실패하는 행동 테스트), green(최소 구현), refactor(행동 보존)이다. 단위 테스트는 도메인 규칙, 통합 테스트는 실제 DB 또는 근거 있는 대체품, 계약 테스트는 생산자/소비자 호환성, E2E는 핵심 사용자 여정을 검증한다. 부하 테스트는 실제 도착 패턴과 발생기 병목을 구분하고 지연 백분위·오류를 기록한다. 장애 주입은 격리 환경에서 테스트 작업자 종료나 의존성 차단을 수행한다.

| 테스트 | 입력 | 기대 결과 |
|---|---|---|
| 정상 주문 | 고유 키, 충분한 재고 | 재고 한 번 감소 |
| 재시도 | 동일 키와 payload | 기존 ID 반환, 추가 변경 없음 |
| 충돌 | 동일 키·다른 수량 | 409, 재고 불변 |
| 경쟁 | 마지막 재고에 두 요청 | 정확히 한 건 성공 |
| 복구 | 동일 DB로 앱 재시작 | 기존 주문 유지 |

루트에서 `python -m unittest discover -s hands-on-labs -p 'test_*.py' -v` 실행. 표준 라이브러리 실습은 의도적으로 작은 모델이며 SQLite의 단일 writer 동작은 PostgreSQL 성능이나 격리 수준을 증명하지 않는다.

Staff: 테스트 시간·flakiness 예산과 복원 증거 기반 변경 게이트. 신뢰된 릴리스 runner 분리, 외부 PR에는 배포 비밀 금지. Principal: 위험별 게이트 포트폴리오, 증적 감사, 개선 담당자 할당. [아키텍처 리뷰](../start-here/03-architecture-review.ko.md) 참조.


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** flaky test·실제 장애를 놓치는 mock

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | deterministic data·시간·dependency boundary·test pyramid 정의 |
| 개발/통합·운영 진단 | 실패 seed·trace·외부 dependency와 반복 실행 비교 |
| 장애 시 완화·복구 | 원인별 test isolation 및 contract/integration 보강 |
| 종료 및 검수 | 반복 통과·negative tests·mutation 또는 fault drill 증거 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)

## 성능 테스트

JMeter 가이드와 한국어판은 [성능 테스트 색인](performance/README.ko.md)을 참조한다.
