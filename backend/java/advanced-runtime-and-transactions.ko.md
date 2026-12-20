# Java 고급 런타임·트랜잭션 진단

[English](advanced-runtime-and-transactions.md) · [Spring Boot](spring-boot/spring-boot-practical-guide.ko.md)

선수 지식: JDK, Spring 트랜잭션, SQL, [용량 설계](../../architecture/02-resilience-capacity.ko.md). 승인된 테스트 JVM에서 `jcmd -l`로 PID를 확인한 뒤 `jcmd PID VM.flags`, `jcmd PID GC.heap_info`, `jcmd PID Thread.print`를 실행한다. 테스트 JFR: `jcmd PID JFR.start name=lab settings=profile duration=30s filename=lab.jfr`. PID 교체 필요. 프로파일링의 오버헤드·민감 정보 위험을 평가한다. 할당률, pause, runnable/blocked, 외부 풀 대기를 비교한다. 큰 힙만으로 누수를 확정할 수 없다. GC 후 반복 live set/retained size를 분석하며 heap dump는 비밀값 및 저장소 위험 때문에 승인 후 사용한다.

## 동시성과 트랜잭션
DB 커넥션 풀 20개, 평균 커넥션 점유 100ms면 이론 상한 약 200 거래/초(오버헤드·경합 전)다. 가상 스레드는 DB 연결을 늘리지 않는다. DB/서비스 경계에서 동시성을 제한한다. Spring 트랜잭션 프록시는 통상 외부 호출을 가로채고 직접 self-invocation은 가로채지 않는다. 롤백 규칙은 예외/설정에 따라 달라진다. 긴 DB 거래 중 외부 API를 호출하지 않고 내구성 있는 멱등/아웃박스를 고려한다. 실제 대상 DB 버전으로 경쟁·롤백을 시험한다.

## Staff/Principal
부하 기준선으로 GC pause 목표·CPU·메모리를 비교하고 p99를 route/버전별로 분류한다. 유행만으로 reactive/virtual thread를 선택하지 않는다. 서비스 경계·호환 migration·성능 게이트·BOM·패치 정책·담당자·감사 접근·복구 시험을 정의한다. [주문 실습](../../hands-on-labs/README.ko.md)은 언어 중립 트랜잭션 예제다.
