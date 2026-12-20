# Java 고급 런타임·트랜잭션 진단

[English](advanced-runtime-and-transactions.md) · [Spring Boot](spring-boot/spring-boot-practical-guide.ko.md)

선수 지식: JDK, Spring 트랜잭션, SQL, [용량 설계](../../architecture/02-resilience-capacity.ko.md). 승인된 테스트 JVM에서 `jcmd -l`로 PID를 확인한 뒤 `jcmd PID VM.flags`, `jcmd PID GC.heap_info`, `jcmd PID Thread.print`를 실행한다. 테스트 JFR: `jcmd PID JFR.start name=lab settings=profile duration=30s filename=lab.jfr`. PID 교체 필요. 프로파일링의 오버헤드·민감 정보 위험을 평가한다. 할당률, pause, runnable/blocked, 외부 풀 대기를 비교한다. 큰 힙만으로 누수를 확정할 수 없다. GC 후 반복 live set/retained size를 분석하며 heap dump는 비밀값 및 저장소 위험 때문에 승인 후 사용한다.

## 동시성과 트랜잭션
DB 커넥션 풀 20개, 평균 커넥션 점유 100ms면 이론 상한 약 200 거래/초(오버헤드·경합 전)다. 가상 스레드는 DB 연결을 늘리지 않는다. DB/서비스 경계에서 동시성을 제한한다. Spring 트랜잭션 프록시는 통상 외부 호출을 가로채고 직접 self-invocation은 가로채지 않는다. 롤백 규칙은 예외/설정에 따라 달라진다. 긴 DB 거래 중 외부 API를 호출하지 않고 내구성 있는 멱등/아웃박스를 고려한다. 실제 대상 DB 버전으로 경쟁·롤백을 시험한다.

## Staff/Principal
부하 기준선으로 GC pause 목표·CPU·메모리를 비교하고 p99를 route/버전별로 분류한다. 유행만으로 reactive/virtual thread를 선택하지 않는다. 서비스 경계·호환 migration·성능 게이트·BOM·패치 정책·담당자·감사 접근·복구 시험을 정의한다. [주문 실습](../../hands-on-labs/README.ko.md)은 언어 중립 트랜잭션 예제다.


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** transaction proxy 미적용·lock 장기화

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | transaction boundary·propagation·isolation·pool 설정 검토 |
| 개발/통합·운영 진단 | thread dump·SQL transaction age·rollback log·self-invocation 테스트 |
| 장애 시 완화·복구 | 경계 분리·짧은 transaction, 이전 호환 artifact 적용 |
| 종료 및 검수 | rollback·동시 요청·outbox 원자성 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
