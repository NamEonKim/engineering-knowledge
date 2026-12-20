# 아키텍처와 분산 시스템

[English](README.md) · [시작하기](../start-here/README.ko.md)

## 도입 및 선수 지식
아키텍처는 다이어그램 자체가 아니라 데이터 소유권·서비스 경계·장애·변경 비용에 관한 중요한 결정의 집합이다. [OS/네트워크 기초](../foundations/README.ko.md), [DB 트랜잭션](../database/database_professional_guide.ko.md), [시스템 연결 흐름](../start-here/01-system-lifecycle.ko.md)을 먼저 이해한다.

## 참조 문제: 재고 예약
재고가 충분할 때만 주문을 승인하고 동일 요청으로 두 번 차감하지 않는다. 초기에는 하나의 DB 트랜잭션 안에서 모듈형 모놀리스로 구현한다. 재고 서비스의 독립 운영이 필요해지면 예약 상태 머신, 만료, 보상 해제, 조정 작업, 아웃박스를 설계한다. HTTP 타임아웃은 실패 확정이 아니라 결과 미확정이다.

| 패턴 | 동작 원리 | 실패 대응/판단 |
|---|---|---|
| 낙관적 락 | UPDATE ... WHERE version = expected | 영향 행 수 확인; 경합 시 제한 재시도 |
| 비관적 락 | 트랜잭션 내 SELECT FOR UPDATE | 락 순서 통일; 락 보유 중 네트워크 호출 금지 |
| Transactional outbox | 업무 row와 이벤트를 한 DB 거래로 커밋 | 중복 발행 가능; 소비자 inbox 고유 event ID |
| Saga | 로컬 커밋과 업무 보상 처리 | 보상 실패 가능; 조정 큐 |
| CQRS | 쓰기 권위와 파생 읽기 모델 분리 | 최신성 표시·정합성 검증; 이벤트 소싱 필수 아님 |

## Staff 수준 설계
안정된 시스템에서 초당 400건, 평균 체류 0.15초라면 Little's Law에 따라 평균 동시 처리량은 60건이다. 이는 커넥션 풀 크기의 정답이 아니다. 분포·포화·DB 안전 동시 처리량을 측정한다. 전체 deadline 700ms 예시: edge 50ms, 서비스 100ms, 하위 시스템 400ms, 여유 150ms. 재시도는 잔여 시간·공유 retry budget 안에 제한하고 지터와 멱등성을 적용한다. 3개 계층에서 각 3회 시도하면 하위 요청이 최대 27회로 증폭될 수 있다.

C4 Context/Container/Deployment를 작성하고 의존 방향, API 버전, 테넌트 인가, 에러 버짓, 비용, 담당자를 정한다. 오래된 읽기 결과, 네트워크 부분 실패, 중복 소비, 발행-ack 사이 프로세스 종료, 신구 버전 공존을 테스트한다.

## Principal / 전사 아키텍트
모놀리스와 MSA를 독립 배포·팀 인지부하·장애 격리·계약 호환성·운영 비용으로 비교한다. [ADR](../templates/README.ko.md)에 대안과 재검토 수치를 남긴다. 장애 전파 범위를 모델링하고 RPO/RTO 기준 복원 훈련을 실시하며, HTTP 가용성과 실제 업무 정합성을 따로 추적한다.

[트랜잭션 실습](../hands-on-labs/README.ko.md)과 [아키텍처 리뷰](../start-here/03-architecture-review.ko.md)로 진행한다.

- [복원력·용량 심화](02-resilience-capacity.ko.md)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** NFR 누락으로 설계가 운영 요구 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 가용성·지연·용량·복구·보안 요구 합의 |
| 개발/통합·운영 진단 | 실측 및 failure-mode review에서 가정 반증 |
| 장애 시 완화·복구 | ADR 재평가·작은 단계와 가역 변경으로 전환 |
| 종료 및 검수 | 부하·복구·데이터 무결성 검수 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
