# Java Backend Professional Guide

[English](java_professional_guide.md)

## 보존된 기존 심화 원문

## Java 백엔드 시니어 엔지니어 면접 가이드

> Java 백엔드 엔지니어링을 위한 심층 면접 가이드입니다. 언어/JVM 기초, 동시성, 성능, 신뢰성, 아키텍처, 절충점, Go와의 비교를 다룹니다.

## 1. 시니어 엔지니어 답변의 구성

시니어 답변은 구현 선택을 관측 가능한 결과와 연결합니다. 다음을 설명하세요.

1. **워크로드:** 요청률, 페이로드 크기, 지연 목표, 동시성, 데이터량, 장애 유형
2. **제약:** CPU, 메모리, DB 연결 수, 하위 서비스 할당량, 네트워크, 일관성 요구사항
3. **설계:** 격리 경계, 동시성 모델, 데이터 소유권, 역압, 오류 처리
4. **근거:** 프로파일, 트레이스, 부하 테스트, 프로덕션 지표, 롤백 기준
5. **절충점:** 무엇이 단순해지고 무엇이 비싸지는지, 어떤 조건에서 결정을 다시 검토할지

“Java가 더 빠르다”, “마이크로서비스가 더 잘 확장된다” 같은 답을 피하세요. 조건, 측정값, 운영 결과를 명시합니다.

## 2. Java 런타임과 실행 모델

### 소스, 바이트코드, JVM

Java 소스는 JVM 바이트코드로 컴파일됩니다. JVM은 클래스를 로드·검증·링크하고 메서드를 해석 실행하거나 JIT(Just-In-Time) 컴파일합니다. 핫 코드는 런타임 프로파일 정보로 최적화된 기계어로 컴파일될 수 있습니다. 바이트코드/API 수준의 이식성을 제공하면서 구현별 최적화도 가능하게 합니다.

시니어가 다룰 주제:

- 클래스 로딩, class loader, linking, 초기화, 장기 실행 애플리케이션 서버의 class-loader 누수
- 워밍업과 tiered compilation: cold-start 동작은 steady-state 처리량과 다를 수 있음
- JIT 가정과 deoptimization: 관측 동작이 바뀌면 추측 최적화가 무효화될 수 있음
- 힙, 스레드 스택, metaspace, direct/native buffer, code cache, 네이티브 할당은 프로세스 메모리의 서로 다른 부분
- 컨테이너 메모리 한도에는 non-heap/native 메모리와 스레드 스택도 포함되므로 설정된 힙보다 Java 프로세스가 더 많은 메모리를 사용할 수 있음

### 가비지 컬렉션과 메모리 소유권

Java는 자동 메모리 관리를 사용합니다. JVM 명세는 특정 collector를 강제하지 않으며 동작/조정은 JVM 구현과 워크로드에 따라 다릅니다. GC 루트에서 도달 가능한 객체는 살아 있고, 도달 불가능한 객체는 회수될 수 있습니다. 수동 수명 관리를 줄이지만 메모리 누수를 없애지는 않습니다. 캐시, static 필드, listener, thread-local, 무제한 큐의 참조가 객체를 계속 살려 둘 수 있습니다.

시니어 수준 GC 추론:

- **할당률**, **live set 크기**, **힙 점유**, **pause/지연 분포**를 구분합니다. 할당률이 높으면 live set이 작아도 GC 작업이 증가할 수 있습니다.
- collector 플래그를 바꾸기 전에 allocation profiling, GC 로그, 힙 히스토그램/dump, JFR, 요청 트레이스로 진단합니다.
- 컨테이너 메모리에 맞춰 힙을 설정하고 네이티브 메모리, metaspace, 스택, direct buffer, agent, 안전 여유를 둡니다.
- 큰 힙은 수집 빈도를 줄일 수 있지만 메모리 압력을 높이고 일부 수집 작업을 길게 만들 수 있습니다. 객체 수명과 할당 패턴 관리가 계속 필요합니다.
- 자원 관리를 finalizer에 맡기지 않습니다. 소켓, 파일, DB 자원은 try-with-resources와 `AutoCloseable`로 결정적으로 정리합니다.
- 역압과 제한 큐가 중요합니다. 큐에 작업을 보관하는 것도 객체 그래프를 보유하는 것입니다.

### Java Memory Model (JMM)

JMM은 스레드 간 동작의 가시성과 순서 보장을 정의합니다. happens-before 관계로 순서가 보장되지 않는 충돌 접근은 데이터 경쟁입니다. “내 컴퓨터에서 된다”는 정확성 근거가 아닙니다. 컴파일러와 CPU의 재정렬이 버그를 드러낼 수 있습니다.

주요 happens-before 관계:

- monitor(`synchronized`)를 나간 동작은 같은 monitor에 다음으로 진입한 동작보다 먼저 일어납니다.
- volatile 쓰기는 해당 필드의 이후 읽기보다 먼저 일어납니다.
- `Thread.start()` 전에 한 동작은 시작된 스레드의 동작보다 먼저 일어납니다.
- 한 스레드의 동작은 다른 스레드가 해당 스레드의 `join()`에서 성공적으로 돌아오기 전에 일어납니다.
- 올바르게 생성된 불변 객체와 final 필드에는 중요한 보장이 있지만 변경 상태의 안전한 게시(safe publication)는 여전히 필요합니다.

JMM을 정확성 추론에 사용하고 `volatile`을 여기저기 붙이는 이유로 삼지 않습니다. `volatile`은 필드 가시성과 순서를 보장하지만 `count++` 같은 복합 연산을 원자화하지는 않습니다.

참고: [Java 언어 명세 17장: 스레드와 락](https://docs.oracle.com/en/java/javase/26/docs/specs/jls/jls-17.html)

## 3. 동시성과 병렬성

### 플랫폼 스레드, executor, 작업 소유권

플랫폼 스레드는 OS 스레드에 대응합니다. 요청마다 스레드 하나를 만드는 방법은 보통 수준의 동시성에서 가능하지만 스택/OS 자원을 사용합니다. 일반 서버 워크로드는 executor와 제한 스레드 풀로 동시성과 자원 사용을 통제할 수 있습니다.

시니어 설계 질문:

- 작업은 CPU-bound인가 I/O-bound인가? 큰 스레드 풀도 CPU-bound 작업을 사용 가능한 CPU 이상으로 병렬 실행시키지는 않습니다.
- executor 큐가 제한되어 있는가? 무제한 큐는 과부하를 메모리 증가와 극단적 지연으로 바꿀 수 있습니다.
- 풀이 포화될 때 거부, 부하 제거, 블로킹, 제한 대기 중 무엇을 하는가?
- CPU용 풀에서 블로킹 호출을 하는가? 별도 풀이 필요할 수 있습니다.
- 요청 deadline과 취소가 모든 블로킹 의존성까지 전달되는가?
- 스레드 수와 별개로 DB 연결/하위 서비스 할당량 같은 희소 자원이 제한되는가?

### 가상 스레드

가상 스레드는 Java 런타임이 더 적은 carrier/platform 스레드 위에 스케줄링하는 경량 `Thread` 인스턴스입니다. 블로킹 I/O 대기 시간이 긴 고동시성 작업에 유용합니다. 스레드당 작업(thread-per-task) 프로그래밍으로 처리량을 높이고 코드를 단순화하는 것이 목적입니다. CPU-bound 코드를 빠르게 만들거나 하위 DB의 연결 용량을 늘리지는 않습니다. [Oracle Java 26 Core Libraries Guide: 가상 스레드](https://docs.oracle.com/en/java/javase/26/core/java-core-libraries-developer-guide.pdf)

실무 영향:

- 적합한 블로킹 워크로드에는 가상 스레드 풀링보다 작업당 가상 스레드를 고려합니다. 세마포어나 연결 풀로 실제 희소 자원을 제한합니다.
- 블로킹 라이브러리와 네이티브 호출을 조사합니다. 모든 블로킹 작업이 carrier를 같은 방식으로 해제하지는 않습니다.
- 많은 가상 스레드가 생길 수 있을 때 thread-local을 비싼 객체 캐시로 쓰지 않습니다. 작업별 thread-local 메모리가 배수로 늘 수 있습니다.
- CPU 집약 작업 동시성은 CPU 병렬성에 맞게 제한합니다.
- 스레드 생성이 저렴해도 요청 한도, 타임아웃, 역압을 유지합니다.

### 동기화 프리미티브

- `synchronized`: 상호 배제와 monitor 기반 가시성을 제공합니다. 단순하고 좋은 시작점입니다.
- `volatile`: 개별 읽기/쓰기의 가시성/순서를 제공하지만 복합 연산은 원자화하지 않습니다.
- `java.util.concurrent` lock, atomic, semaphore, latch, 동시성 컬렉션: 의미가 문제에 맞을 때 유용하지만 설계를 자동으로 정확하게 만들지는 않습니다.
- `CompletableFuture`: 비동기 단계 조합에 사용합니다. executor 선택, 예외 전파, 취소, context 전파를 생각해야 합니다.
- Structured concurrency는 관련 동시 작업의 수명과 취소/오류 처리를 명확히 표현하는 방향입니다. 특정 API를 도입하기 전 대상 JDK에서 상태와 사용 가능성을 확인하세요.

### 흔한 동시성 실패

- **교착:** 일관되지 않은 락 순서 또는 락을 쥔 채 대기
- **기아:** 불공정 스케줄링, 자원 포화, 우선순위 역전으로 작업이 진행하지 못함
- **스레드 풀 고갈:** 블로킹 작업이 자기 의존성 완료에 필요한 worker까지 모두 점유
- **Thundering herd:** 공유 이벤트 뒤 다수 요청이 동시에 재시도/기동
- **갱신 손실/오래된 읽기:** 잘못된 동기화 또는 트랜잭션 격리
- **무제한 동시성:** DB나 하위 API에 한꺼번에 너무 많은 요청 전달
- **컨텍스트 유실:** 비동기 작업에 trace ID, 보안 컨텍스트, deadline, 트랜잭션 컨텍스트가 전달되지 않음

## 4. 백엔드 설계와 데이터 관리

### 요청 생명주기와 자원 경계

요청별로 파싱, 인증, 비즈니스 로직, DB 접근, 원격 호출, 직렬화, 대기열이 시간/자원을 어디서 사용하는지 식별합니다. 각 의존성 예산과 종단 간 deadline을 강제합니다. 호출자 timeout만 적용하고 하위 작업이 자원을 계속 쓰게 두면 부족합니다.

### 트랜잭션과 영속성

- 트랜잭션 경계는 짧게 두고 원격 서비스 호출 중 DB 잠금을 잡고 있지 않습니다.
- 실제 DB의 격리 수준과 dirty/non-repeatable/phantom read, write skew 같은 현상을 이해합니다.
- 적절하면 충돌 탐지에 낙관적 잠금/version 컬럼을 사용하고, 경합과 정확성이 비용을 정당화할 때만 비관적 잠금을 씁니다.
- 재시도는 안전하게 설계합니다. timeout 후 결과가 불확실할 때 멱등성/멱등 키/유일 제약 없이 쓰기를 재시도하면 중복될 수 있습니다.
- 연결 풀을 엄격한 자원 한도로 취급하고 DB 용량과 측정 동시성에 맞게 조정합니다. 연결 수뿐 아니라 대기 시간도 관찰합니다.
- DB 상태와 메시지 발행을 안정적으로 조정해야 하면 outbox/inbox 패턴 등을 사용합니다. 분산 트랜잭션은 기본 해법이 아닙니다.
- ORM이 최적 SQL을 만든다고 가정하지 말고 접근 패턴으로 인덱스/쿼리를 설계하고 실행 계획과 운영 cardinality를 봅니다.

### API와 서비스 복원력

- 명시적인 요청/응답 계약, 유효성 검사, 안정된 오류 의미, 하위 호환 진화를 사용합니다.
- 실패 유형에 맞춰 deadline, 제한된 지터 재시도, circuit breaking, bulkhead, 속도 제한, load shedding을 적용합니다.
- 일시 가능성이 높은 실패만 재시도하고 여러 서비스 계층의 재시도 증폭을 막습니다.
- 여러 번 제출될 수 있는 명령은 멱등하게 만듭니다.
- 이벤트 시스템은 브로커/설계로 보장되지 않는 한 중복/순서 변경 전달을 예상합니다. 소비자를 멱등하게 만들고 필요한 키 순서를 정의합니다.
- liveness와 readiness를 구분합니다. 프로세스가 살아 있어도 안전하게 요청을 받을 준비는 안 됐을 수 있습니다.

### 프레임워크와 추상화

Java 생태계에는 의존성 주입, 웹 서비스, 영속성, 메시징, 검증, 관측 가능성을 위한 성숙한 프레임워크가 있습니다. 프레임워크는 개발을 빠르게 하지만 생명주기, 프록시, reflection, 설정, 시작 동작을 추가합니다. 시니어는 추상화가 무엇을 하는지, 무엇을 감추는지, 아래 계층을 어떻게 디버깅하는지 설명합니다.

## 5. 성능 엔지니어링과 프로덕션 운영

### 최적화 전 측정

1. 처리량, p95/p99 지연, 오류율, CPU, 메모리, 요청당 비용 중 목표를 정의합니다.
2. 프로덕션 형태의 워크로드와 데이터 분포를 재현합니다.
3. 메트릭으로 포화 자원을 찾고 트레이스로 느린 구간을 확인합니다.
4. 상황에 따라 JFR, async-profiler, JVM/GC 로그, 힙 분석, DB 실행 계획을 사용합니다.
5. 중요한 요소 하나를 바꿔 같은 워크로드를 재실행하고 정확성과 tail latency를 검증합니다.

흔한 병목에는 lock 경합, 과도한 할당, 직렬화, 나쁜 쿼리 계획, 연결 풀 대기, 잦은 서비스 왕복, GC 압력, 큐 적체, 비효율적 batch가 있습니다. 작은 인메모리 함수만 벤치마크해 종단 간 서비스 성능을 예측할 수 없습니다.

### 관측 가능성

- **메트릭:** 요청률, 오류율, 지연 히스토그램, 포화도, 큐 깊이, 풀 대기, GC, 힙, 스레드 상태, 의존성 상태
- **로그:** 구조화, 상관관계, 제한된 양, 비밀/민감 정보 제거
- **트레이스:** 동기/비동기 경계 전파로 의존성 지연과 fan-out 식별
- **SLO:** 사용자 관점 신뢰성 목표와 error budget으로 릴리스/복원력 결정 안내
- **운영 준비:** 대시보드, 조치 가능한 임계값 경보, 런북, 안전한 롤아웃/롤백, 인시던트 학습

## 6. 시니어 면접 보안 주제

- 가능한 경우 최소 권한 서비스 ID와 단기 자격 증명을 사용하고 비밀을 커밋하지 않습니다.
- 입력을 검증하고 UI/게이트웨이뿐 아니라 리소스/동작 수준에서 인가를 강제합니다.
- 매개변수화 쿼리와 맥락에 맞는 출력 인코딩을 사용하고 직렬화/역직렬화 경계를 공격 표면으로 취급합니다.
- 민감 데이터를 전송/저장 중 보호하고 키 교체를 관리하며 로그/트레이스 노출을 최소화합니다.
- 의존성과 기본 이미지를 패치하고 필요한 경우 SBOM을 생성/검토합니다.
- DoS 위험을 줄이도록 타임아웃, 요청 크기, 동시성, 압축 해제 한도를 설정합니다.
- 인증(누구인가?)과 인가(무엇을 할 수 있나?)를 분리합니다.

## 7. Java의 강점과 절충점

### 장점

- 성숙한 JVM, JIT, 프로파일링, 진단, 프로덕션 운영 생태계
- 강한 정적 타입, 풍부한 표준 라이브러리, 성숙한 동시성 프리미티브
- DB, 메시징, HTTP, 보안, 테스트, 관측 가능성의 폭넓은 기업 생태계
- 명시적인 계약과 확립된 프레임워크가 이점인 대규모 코드베이스/팀에 적합
- 지원 JDK의 가상 스레드는 고동시성 블로킹 I/O를 직접적이고 읽기 쉬운 모델로 제공
- 크로스 플랫폼 바이트코드/런타임 모델과 많은 경험 인력

### 비용과 한계

- 짧은 수명/메모리 제한 워크로드에서 JVM 시작, 워밍업, 메모리 사용량, 운영 조정이 중요할 수 있습니다.
- 프레임워크와 의존성 그래프가 빌드 복잡성, 시작 시간, 디버깅 범위를 키울 수 있습니다.
- GC는 live set, 할당, pause/지연 관리를 필요로 합니다. 자동 메모리 관리는 누수를 막지 않습니다.
- 플랫폼 스레드 동시성은 매우 높은 블로킹 동시성에서 비쌀 수 있습니다. 가상 스레드는 일부 워크로드를 돕지만 하위 병목은 없애지 않습니다.
- 언어/프레임워크 기능으로 같은 문제를 푸는 방식이 여러 가지여서 일관성과 유지보수 관리가 필요합니다.
- 과도한 추상화/ORM은 쿼리 동작과 트랜잭션 경계를 감출 수 있습니다.

## 8. Java와 Go: 공통점과 차이

### 공통점

- 두 언어 모두 정적 타입과 GC가 있으며 네트워크 서비스에 널리 쓰입니다.
- 동시성, HTTP 서비스, DB 접근, 구조화 테스트, 프로파일링, 프로덕션 관측을 지원합니다.
- 데이터 소유권, 동기화, 취소, 재시도, 자원 한도, 오류 의미를 명시적으로 결정해야 합니다.
- 언어만으로 서비스가 빠르고 신뢰성 있게 되지는 않습니다. 아키텍처, 워크로드, 라이브러리, 배포, 측정이 중요합니다.
- 마이크로서비스, 모놀리스, 이벤트 중심 시스템, 클라우드 네이티브 워크로드 모두에 적합할 수 있습니다.

### 실무 차이

| 영역 | Java | Go |
|---|---|---|
| 런타임 | JIT 컴파일과 JVM 런타임의 JVM 바이트코드 | Go 툴체인이 만든 네이티브 실행 파일에 런타임/GC 포함 |
| 동시성 모델 | 플랫폼 스레드, executor, 동기화 API, 최신 JDK의 가상 스레드 | 고루틴, 채널, mutex, OS 스레드 위 런타임 스케줄러 |
| 일반적인 블로킹 I/O | 작업별 스레드가 자연스러울 수 있고 가상 스레드로 다수 블로킹 작업 확장 가능 | 고루틴으로 동시 블로킹 스타일을 가볍게 작성하고 네트워킹이 런타임 스케줄러와 통합 |
| 타입 추상화 | 클래스, 상속, 제네릭, 인터페이스, 어노테이션, reflection을 널리 사용 | 구조체 조합/암묵적 인터페이스 구현 중심이며 적절한 자료구조용 제네릭 제공 |
| 오류 처리 | 설계에 따라 예외를 사용하며 언어에 checked exception 존재 | 명시적으로 반환하는 오류 값과 wrapping/검사 관례 |
| 생태계 | 광범위하고 성숙한 기업 생태계와 다양한 프레임워크 | 집중된 표준 라이브러리/도구, 상대적으로 작은 언어 표면과 관례 |
| 성능 고려 | JIT 워밍업, 힙/GC, 할당, 스레드 모델, 프레임워크 오버헤드 | 할당/escape, GC, 스케줄러, syscall, 데이터 복사, 바이너리/런타임 크기 |
| 일반적인 강점 | 대규모 기업 시스템, 풍부한 도메인 모델/프레임워크, 폭넓은 JVM 진단 | 네트워크 서비스, 인프라 도구, 단순 배포, 빠른 빌드, 간명한 동시 서비스 |

어느 언어가 항상 빠르다고 주장하지 마세요. 시작 시간, 워밍업, tail latency, CPU, 메모리, 의존성 동작, 운영 비용을 포함해 대표 워크로드로 벤치마크합니다.

## 9. 시니어 Java 면접 질문

### Q1. 평균 지연은 그대로인데 p99가 증가하면 어떻게 진단하나요?

**좋은 답변:** 라우트/의존성별 지연 히스토그램, 큐 깊이, 풀 대기, 스레드 상태, GC/할당, CPU throttling, 트레이스를 확인합니다. 페이로드, 테넌트, 하위 시스템별로 나눕니다. 프로덕션 형태 테스트로 p50/p95/p99를 비교합니다. 스레드만 늘리면 대기열/하위 경합이 악화될 수 있습니다. 부하 제거, 풀 한도, 롤백 같은 완화와 후속 근본 원인 조사를 설명합니다.

### Q2. `volatile`은 무엇을 보장하고 무엇은 보장하지 않나요?

**좋은 답변:** JMM에서 해당 필드의 읽기/쓰기 가시성과 순서를 보장하며 쓰기에서 이후 읽기로 happens-before 관계를 만듭니다. 증가 연산처럼 복합 동작을 원자화하거나 여러 필드 불변 조건을 보호하거나 배타 접근이 필요한 상황에서 lock을 대체하지는 않습니다.

### Q3. 언제 가상 스레드를 선택하나요?

**좋은 답변:** 블로킹 I/O 대기 비중이 크고 단순한 thread-per-request 코드가 가치 있는 고동시성 작업에 사용합니다. CPU 작업을 가속하거나 DB/하위 용량을 늘릴 것으로 기대하지 않습니다. 연결/동시성을 제한하고 deadline을 전달하며 네이티브/블로킹 라이브러리 동작, carrier 사용량, tail latency를 측정합니다.

### Q4. 메모리 누수와 정상적인 힙 증가를 어떻게 구분하나요?

**좋은 답변:** 안정 부하에서 GC 후 live set, 할당률, 힙 점유, 프로세스 RSS를 봅니다. 시간별 힙 덤프/히스토그램과 dominator 경로를 비교하고 캐시, static 참조, listener, 큐, thread-local 보유를 찾습니다. Collector가 재사용하도록 커밋 메모리를 유지할 수 있으므로 힙 크기만으로 판단하지 않습니다.

### Q5. 금융 거래의 중복 재시도를 어떻게 방지하나요?

**좋은 답변:** 업무 작업에 연결된 idempotency key를 정하고 트랜잭션으로 유일성을 강제하며 결과/상태를 영속화해 재요청에는 기존 결과를 돌려줍니다. 적절한 오류만 제한 재시도하고 deadline을 전파하며 결과 불확실성을 대사할 방법을 둡니다. 클라이언트가 재시도하지 않을 것에 의존하지 않습니다.

### Q6. 스레드 풀을 늘리면 처리량이 왜 감소할 수 있나요?

**좋은 답변:** CPU 과다 구독, context switching, 락 경합, 유용한 동시성 이상으로 DB 부하, 긴 대기열, tail latency 악화를 유발할 수 있습니다. 실제 병목을 측정하고 CPU 작업, DB 연결, 하위 요청 한도를 별도로 강제합니다.

### Q7. DB 쓰기와 메시지 발행을 어떻게 조율하나요?

**좋은 답변:** 단순한 이중 쓰기를 피합니다. 트랜잭셔널 outbox는 같은 DB 트랜잭션에서 비즈니스 상태와 이벤트 레코드를 커밋하고 relay가 발행하며 소비자는 멱등해야 합니다. 순서, 중복 전달, outbox 정리, 지연 모니터링, 재생/대사를 설명합니다.

### Q8. 마이크로서비스보다 모듈형 모놀리스가 나은 때는 언제인가요?

**좋은 답변:** 도메인 경계/팀 소유권이 진화 중이고 독립 확장/배포가 아직 필요 없으며 네트워크 운영 복잡성이 이점보다 큰 경우입니다. 추출을 가능하게 하도록 모듈 경계와 소유권을 보존합니다. 독립 배포, 확장, 격리, 팀 자율성이 측정 가능한 가치를 만들 때 서비스로 나눕니다.

## 10. 면접 준비 체크리스트

- 탐지부터 완화, 근본 원인, 예방까지 프로덕션 인시던트 하나를 설명합니다.
- 기준선, 워크로드, 결과, 절충점이 있는 측정 성능 개선 사례를 준비합니다.
- happens-before 또는 소유권 관점의 동시성 버그를 설명합니다.
- 호환성을 보존한 스키마/API 진화를 설명합니다.
- 용량 한도와 각 한도 도달 시 서비스 동작을 설명합니다.
- 과거 아키텍처 선택이 맥락상 타당했던 이유와 바꿀 근거를 설명합니다.
- 대상 JDK, 프레임워크, GC, 가상 스레드 동작은 실제 운영 환경에서 확인합니다.

## 참고 자료

- [Java 언어 명세 17장: 스레드와 락](https://docs.oracle.com/en/java/javase/26/docs/specs/jls/jls-17.html)
- [Java Virtual Machine 명세, Java SE 26](https://docs.oracle.com/en/java/javase/26/docs/specs/jvms26.pdf)
- [Oracle Java 26 Core Libraries Developer Guide: 가상 스레드](https://docs.oracle.com/en/java/javase/26/core/java-core-libraries-developer-guide.pdf)
- [Oracle Java 21 가상 스레드 가이드](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)

---

*시니어 면접 학습 가이드입니다. 실제 시스템에 배포할 JDK/프레임워크 버전의 공식 문서를 확인하세요.*

## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** GC 지연·thread pool 고갈

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | JDK·빌드 toolchain·컨테이너 메모리 제한 검증 |
| 개발/통합·운영 진단 | jcmd PID Thread.print 및 JFR/GC 로그로 대기 원인 확인 |
| 장애 시 완화·복구 | 동시성 제한과 backpressure; heap 증설 전 누수 검증 |
| 종료 및 검수 | 부하에서 p99·GC pause·queue depth·오류율 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)

## Java — 언어·표준 API·기업 코딩

### 시작하기와 선수 지식

JDK 21 이상, Orders.java 저장 후 `java Orders.java`. 예상 12.50. JVM/JDK/빌드 도구/JDBC 선수 학습.

### 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `int, long, double, boolean, Integer, String, BigDecimal` | 기본형과 박싱 참조 구분; 금액은 문자열 기반 BigDecimal. |
| `static final int LIMIT=10; static int count;` | 클래스 상수와 공유 가변 구분; final 참조는 깊은 불변 아님. |
| `private int id; int getId(); void setId(int id); record Order(...)` | JavaBean getter/setter; record는 id()이며 얕은 불변. |
| `Integer.parseInt(String) -> int; Long.parseLong(String); String.valueOf(Object)` | NumberFormatException 처리; 캐스트 전 범위 확인. |
| `int[]; List<T>; ArrayList<T>.add(T) -> boolean; get(int) -> T` | 배열 고정, ArrayList 분할상환 상수 append·임의 접근. |
| `Map<K,V>; HashMap<K,V>.put(K,V) -> V; getOrDefault(K,V)` | HashMap 순서 없음/null 허용; 동시 접근은 ConcurrentHashMap, null 불가. |
| `Set<T>; HashSet<T>; TreeMap<K,V>; ArrayDeque<T>` | 중복 제거, 정렬 맵 로그시간, 덱. 범용 tuple 대신 record. |
| `Stream<T>.filter(Predicate<T>); map(Function<T,R>); reduce(...)` | 지연 파이프라인 1회성, 병렬 스트림 공유 상태 변경 금지. |
| `Optional<T>.orElseGet(Supplier<T>) -> T` | 부재 및 지연 기본값; 엔티티 필드 기본 타입 아님. |
| `if, switch, for, enhanced for, while, do while` | switch 표현식 yield/arrow, 향상 반복으로 인덱스 오류 방지. |
| `try/catch/finally; try (var resource=...)` | checked/unchecked 예외, AutoCloseable 자원 해제. |
| `CompletableFuture<T>; ExecutorService` | 동시성·문맥 제한; 타임아웃과 취소는 실제 작업 지원 필요. |

### 코딩 실습

```java
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import java.util.*;
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import java.math.BigDecimal;
// DOC: 타입 주문/요청 VO 선언·필드 데이터 계약.
class Orders {
  // DOC: 타입 주문/요청 VO 선언·필드 데이터 계약.
  record Order(int id, BigDecimal amount) {}
  // DOC: 프로그램 진입점, 초기화·예제 실행.
  public static void main(String[] args) {
    // DOC: 문자열 입력 숫자 ID 변환, 타입/범위 검사 후 사용.
    int id = Integer.parseInt("42");
    // DOC: 명시 요소 타입의 순서 있는 주문 컬렉션 초기화.
    List<Order> rows = new ArrayList<>();
    // DOC: 전달 key/value 또는 pointer로 요소 삽입·변경.
    rows.add(new Order(id, new BigDecimal("12.50")));
    // DOC: 반복 선형검색 대신 key-value index 생성.
    Map<Integer, Order> index = new HashMap<>();
    // DOC: 제한 컬렉션/stream 반복, 현재 요소 바인딩.
    for (Order o : rows) index.put(o.id(), o);
    // DOC: callback 컬렉션 변환/필터, 반복 중 입력 변경 지양.
    BigDecimal total = rows.stream().map(Order::amount)
        // DOC: 행을 금액 타입에 맞춰 total 집계.
        .reduce(BigDecimal.ZERO, BigDecimal::add);
    // DOC: 해당 값 접근 전 key 존재 검사.
    if (index.containsKey(id)) System.out.println(total);
  // DOC: 현재 class/function/expression scope 종료.
  }
// DOC: 현재 class/function/expression scope 종료.
}
```

### 고급 구현 및 장애 대응

JDBC PreparedStatement, 명시적 트랜잭션 경계, Spring 프록시 및 DTO. projection/entity graph로 N+1 방지. thread dump·JFR·할당 분석으로 교착/지연/힙 진단; executor/연결풀 별도 제한.

### 공식 참조

- https://dev.java/learn/
- https://docs.oracle.com/en/java/javase/21/docs/api/

## Java 고급 런타임·트랜잭션 진단

[English](java_professional_guide.md) · [Spring Boot](spring-boot/spring_boot_professional_guide.ko.md)

선수 지식: JDK, Spring 트랜잭션, SQL, [용량 설계](../../architecture/02-resilience-capacity.ko.md). 승인된 테스트 JVM에서 `jcmd -l`로 PID를 확인한 뒤 `jcmd PID VM.flags`, `jcmd PID GC.heap_info`, `jcmd PID Thread.print`를 실행한다. 테스트 JFR: `jcmd PID JFR.start name=lab settings=profile duration=30s filename=lab.jfr`. PID 교체 필요. 프로파일링의 오버헤드·민감 정보 위험을 평가한다. 할당률, pause, runnable/blocked, 외부 풀 대기를 비교한다. 큰 힙만으로 누수를 확정할 수 없다. GC 후 반복 live set/retained size를 분석하며 heap dump는 비밀값 및 저장소 위험 때문에 승인 후 사용한다.

### 동시성과 트랜잭션

DB 커넥션 풀 20개, 평균 커넥션 점유 100ms면 이론 상한 약 200 거래/초(오버헤드·경합 전)다. 가상 스레드는 DB 연결을 늘리지 않는다. DB/서비스 경계에서 동시성을 제한한다. Spring 트랜잭션 프록시는 통상 외부 호출을 가로채고 직접 self-invocation은 가로채지 않는다. 롤백 규칙은 예외/설정에 따라 달라진다. 긴 DB 거래 중 외부 API를 호출하지 않고 내구성 있는 멱등/아웃박스를 고려한다. 실제 대상 DB 버전으로 경쟁·롤백을 시험한다.

### Staff/Principal

부하 기준선으로 GC pause 목표·CPU·메모리를 비교하고 p99를 route/버전별로 분류한다. 유행만으로 reactive/virtual thread를 선택하지 않는다. 서비스 경계·호환 migration·성능 게이트·BOM·패치 정책·담당자·감사 접근·복구 시험을 정의한다. [주문 실습](../../hands-on-labs/README.ko.md)은 언어 중립 트랜잭션 예제다.

### 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** transaction proxy 미적용·lock 장기화

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | transaction boundary·propagation·isolation·pool 설정 검토 |
| 개발/통합·운영 진단 | thread dump·SQL transaction age·rollback log·self-invocation 테스트 |
| 장애 시 완화·복구 | 경계 분리·짧은 transaction, 이전 호환 artifact 적용 |
| 종료 및 검수 | rollback·동시 요청·outbox 원자성 검증 |


## 계층별 구현 규칙과 자료구조 선택

Controller는 HTTP 요청 DTO 검증·인증 tenant 추출, ServiceImpl은 업무 규칙·트랜잭션, Repository는 SQL 바인딩. Entity 영속 상태, VO 불변 업무 값, DTO 전송 형태. 일부 기업 VO=화면 객체이므로 규칙 명시.

| 구문 / 자료구조 | 적용 이유 및 주의점 |
|---|---|
| public / private / final / static | 접근 범위, 참조 재대입 금지, 클래스 멤버; final 내부 객체 불변 아님. |
| record / interface / implements | record 접근자, interface 계약, implements 구현. |
| int[] / Order[] | 고정 길이·인덱스 접근, 기본형 배열 박싱 방지. |
| List<T> / ArrayList<T> | 인터페이스 vs 동적 배열, add 분할상환 O(1), get O(1), 중간 삽입 O(n). |
| Map<K,V> / HashMap<K,V> / LinkedHashMap | 기대 O(1) 조회, HashMap 순서 미보장, LinkedHashMap 삽입순서. |
| for / enhanced for / while / stream | 인덱스·행 반복·제한 커서·순수 변환, 공유 변경 금지. |
| BigDecimal / long / Math.addExact | 정확 소수 또는 최소 단위 정수, 오버플로 검증. |
| Optional<T> / throws | 조회 부재 표현, controller advice 예외 변환. |

공식 문서: https://dev.java/learn/ · https://docs.spring.io/spring-framework/reference/web/webmvc.html


## 실행 가능한 주문 계층별 코드

OrderLayers.java 저장 후 java OrderLayers.java. JDK 단독 Controller 경계 실습이며 Spring 서버 아님. tenant는 인증 adapter 인자. 고객별 집계 후 정렬·페이징.

```java
// 컬렉션·Comparator·Objects import; 운영은 명시 import 권장.
import java.util.*;
// 소스 파일 직접 실행, 실습 기본 package.
class OrderLayers {
  // 요청 DTO: 0기반 페이지 및 검색어.
  record Query(int page, int size, String q) {}
  // VO: 화폐 최소 단위, 불변 record.
  record Money(long minor) {
    // compact 생성자 불변조건 검증.
    Money {
      if (minor < 0)
        throw new IllegalArgumentException("negative");
    }
    // 값 객체 종료.
  }
  // tenant 범위 내부 행.
  record Row(String tenant, String customer, Money amount) {}
  // 응답 DTO 내부 tenant/VO 숨김.
  record Item(String customer, long amountMinor) {}
  // 페이지 envelope, 페이지 전 total.
  record Page(List<Item> items, int total) {}
  // 영속 계약에 인증 tenant 전달.
  interface Repository {
    List<Row> findByTenant(String tenant);
  }
  // 업무 인터페이스 응답 DTO 반환.
  interface Service {
    Page search(String tenant, Query request);
  }
  // stateless 구현, final 클래스, 계약 구현.
  static final class ServiceImpl implements Service {
    // private 생성자 주입 참조.
    private final Repository repo;
    // this 필드와 매개변수 구분, null 거부.
    ServiceImpl(Repository repo) {
      this.repo = Objects.requireNonNull(repo);
    }
    // 신뢰 tenant 및 요청 DTO로 public 구현.
    public Page search(String tenant, Query request) {
      // 단락 OR 입력 검증 후 정수 연산.
      if (request.page() < 0 || request.page() > 1000 || request.size() < 1
          || request.size() > 100)
        throw new IllegalArgumentException("page");
      // null 확인 및 공백 제거.
      String q = Objects.requireNonNull(request.q()).strip();
      // 요청 지역 해시맵, 고객 키, 기대 O(1) 조회.
      Map<String, Long> totals = new HashMap<>();
      // 향상 for 단일 행 순회.
      for (Row row : repo.findByTenant(tenant)) {
        // 추가 tenant 검증, continue 불일치 건너뜀.
        if (!row.tenant().equals(tenant) || !row.customer().contains(q))
          continue;
        // merge(key,value,BiFunction) 삽입 또는 checked 합산.
        totals.merge(row.customer(), row.amount().minor(), Math::addExact);
        // 기대 O(n) 집계, 그룹 k 메모리.
      }
      // 정렬용 동적 응답 리스트.
      List<Item> ordered = new ArrayList<>();
      // entrySet 직접 순회 후 DTO 추가.
      for (var e : totals.entrySet()) ordered.add(new Item(e.getKey(), e.getValue()));
      // 메서드 참조 고객 기준 결정적 정렬 O(k log k).
      ordered.sort(Comparator.comparing(Item::customer));
      // 0기반 offset을 끝 위치로 제한.
      int from = Math.min(ordered.size(), request.page() * request.size());
      // 끝 인덱스 미포함, 마지막 페이지 제한.
      int to = Math.min(ordered.size(), from + request.size());
      // subList view를 불변 응답 리스트로 복사, 전체 그룹 total.
      return new Page(List.copyOf(ordered.subList(from, to)), ordered.size());
      // 검색 메서드 종료.
    }
    // 구현체 종료.
  }
  // DB 구현이 아닌 서비스 인터페이스 주입.
  record Controller(Service service) {
    // HTTP adapter 인증 tenant와 바인딩 query 인자 전달.
    Page get(String principalTenant, int page, int size, String q) {
      // DTO 생성, 업무 위임.
      return service.search(principalTenant, new Query(page, size, q));
      // Controller 메서드 종료.
    }
    // Controller 종료.
  }
  // 진입점, 명령행 String 배열.
  public static void main(String[] args) {
    // 타 tenant 포함 fixture 람다로 방어 검증.
    Repository repo = t
        -> List.of(new Row("a", "Kim", new Money(100)), new Row("a", "Kim", new Money(200)),
            new Row("b", "Kim", new Money(999)));
    // 세 계층 연결·첫 페이지 호출.
    Page p = new Controller(new ServiceImpl(repo)).get("a", 0, 10, "Kim");
    // 집계 및 격리 검증.
    if (p.total() != 1 || p.items().get(0).amountMinor() != 300)
      throw new AssertionError(p);
    // 검증 성공 출력.
    System.out.println("Java order layers OK");
    // main 종료.
  }
  // 클래스 종료.
}
```

대량 데이터는 SQL GROUP BY, tenant_id=? 바인딩, 안정 ORDER BY/LIMIT/OFFSET; 그룹 count 별도. 전체 DB 행 메모리 로딩 운영 금지.


## Spring MVC adapter·DTO·JDBC 매개변수

Spring Boot 폴더: controller/OrderController.java, service/OrderService.java, service/impl/OrderServiceImpl.java, dto/OrderQuery.java, vo/Money.java, repository/OrderRepository.java, config/SecurityConfig.java. 앞선 계약을 public package 클래스로 분리. 아래는 Web/JDBC/Security 및 앱 정의 인증 TenantPrincipal·DTO·서비스 전제의 부분 코드.

```java
// 라우팅·매개변수 바인딩 annotation.
// 타입 지정 리스트 반환.
import java.util.List;
// prepared 인자 바인딩 및 행 매핑 도구.
import org.springframework.jdbc.core.JdbcTemplate;
// 보안 컨텍스트 인증 principal 주입.
import org.springframework.security.core.annotation.AuthenticationPrincipal;
// 영속 컴포넌트 스캔 표시.
import org.springframework.stereotype.Repository;
import org.springframework.web.bind.annotation.*;
// message converter DTO JSON 직렬화.
@RestController
// 클래스 공통 route prefix.
@RequestMapping("/api/orders")
// HTTP 경계, 업무 로직 아님.
class OrderController {
  // 인터페이스 의존.
  private final OrderService service;
  // Spring 컨테이너 생성자 주입.
  OrderController(OrderService service) {
    this.service = service;
  }
  // GET 메서드 처리.
  @GetMapping
  // 사용자 정의 인증 principal, 인증 설정 별도.
  OrderPage list(@AuthenticationPrincipal TenantPrincipal principal,
      // 정수 query 기본 0, 잘못된 형식 400.
      @RequestParam(defaultValue = "0") int page,
      // 기본 25, 서비스 100 제한.
      @RequestParam(defaultValue = "25") int size,
      // 선택 리터럴 검색, 서비스 길이 검증.
      @RequestParam(defaultValue = "") String q) {
    // 인증 tenant만 사용, DTO 생성·위임.
    return service.search(principal.tenantId(), new OrderQuery(page, size, q));
    // action 종료.
  }
  // Controller 종료.
}
// 컴포넌트 스캔 영속 bean.
@Repository
// SQL adapter.
class JdbcOrders {
  // 설정 template 주입, 연결 풀 관리.
  private final JdbcTemplate jdbc;
  // 생성자 주입.
  JdbcOrders(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }
  // 호출 전 서비스 페이징 검증.
  List<OrderRow> find(String tenant, int limit, int offset) {
    // 고정 SQL 자리표시자 바인딩(PostgreSQL 계열).
    return jdbc.query(
        "SELECT id,amount_minor FROM orders WHERE tenant_id=? ORDER BY id LIMIT ? OFFSET ?",
        // RowMapper ResultSet/행 번호, 인자 순서대로 바인딩.
        (rs, i)
            -> new OrderRow(rs.getLong("id"), rs.getLong("amount_minor")),
        tenant, limit, offset);
    // 조회 종료.
  }
  // Repository 종료.
}
```

OrderQuery·OrderRow·OrderPage record, OrderService interface와 @Service 구현, 필요 @Transactional, ControllerAdvice 400. TenantPrincipal은 인증 검증 매핑, 클라이언트 tenant 헤더 불신. MyBatis #{value} 바인딩, 문자열 치환 금지.


## Spring Boot 요청 DTO·ServiceImpl·6개 HTTP 기능

adapter 예제: Spring Web·Validation·Security·JDBC·Apache POI. ScreenService 주입 계약, 아래 repository/workbook 조각으로 구현. Principal 인증 검증에서 매핑, 요청 body에서 받지 않음. gateway/Spring multipart 제한.

```java
// 불변 요청 DTO record, page>=1,size<=100,sort allowlist.
record SearchDto(String q, int page, int size, String sort, String direction) {}
// 응답 불변 VO record, 최소단위 정수, JPA entity 아님.
record OrderVo(long id, String customer, String day, long amountMinor) {}
// List 순서, 페이징 전 count.
record PageVo(java.util.List<OrderVo> items, long total) {}
// 객체 ID/상태, 내부 경로 미반환.
record UploadVo(String id, String status) {}
// 서비스 6개 연산·checked IO 계약, 구현체 트랜잭션/인가 범위 책임.
interface ScreenService {
  PageVo page(String tenant, SearchDto q);
  OrderVo detail(String tenant, long id);
  UploadVo upload(String tenant, MultipartFile file) throws java.io.IOException;
  byte[] download(String tenant, String id) throws java.io.IOException;
  byte[] export(String tenant, SearchDto q) throws java.io.IOException;
  int importXlsx(String tenant, MultipartFile file) throws java.io.IOException;
}
// Spring JSON default·API prefix.
@RestController
@RequestMapping("/api")
// Controller HTTP→service, SQL/스토리지 비밀 없음.
class ScreenController {
  // 인터페이스 생성자 주입·final.
  private final ScreenService service;
  ScreenController(ScreenService service) {
    this.service = service;
  }
  // query→DTO, 인증 principal tenant.
  @GetMapping("/orders")
  PageVo page(@AuthenticationPrincipal AppPrincipal p, @ModelAttribute SearchDto q) {
    return service.page(p.tenant(), q);
  }
  // path long 변환·tenant/id 조회.
  @GetMapping("/orders/{id}")
  OrderVo detail(@AuthenticationPrincipal AppPrincipal p, @PathVariable long id) {
    return service.detail(p.tenant(), id);
  }
  // file part·service 크기/내용 검증.
  @PostMapping(value = "/documents", consumes = "multipart/form-data")
  UploadVo upload(@AuthenticationPrincipal AppPrincipal p,
      @RequestParam("file") MultipartFile file) throws java.io.IOException {
    return service.upload(p.tenant(), file);
  }
  // 인가 READY byte·바이너리 타입.
  @GetMapping("/documents/{id}/content")
  ResponseEntity<byte[]> download(@AuthenticationPrincipal AppPrincipal p,
      @PathVariable String id) throws java.io.IOException {
    return attachment(service.download(p.tenant(), id), "document", "application/octet-stream");
  }
  // 제한 workbook byte·올바른 MIME·안전 파일명.
  @GetMapping("/orders/export")
  ResponseEntity<byte[]> export(@AuthenticationPrincipal AppPrincipal p,
      @ModelAttribute SearchDto q) throws java.io.IOException {
    return attachment(service.export(p.tenant(), q), "orders.xlsx",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }
  // commit 행 수 JSON Map.
  @PostMapping(value = "/orders/import", consumes = "multipart/form-data")
  java.util.Map<String, Integer> load(@AuthenticationPrincipal AppPrincipal p,
      @RequestParam("file") MultipartFile file) throws java.io.IOException {
    return java.util.Map.of("imported", service.importXlsx(p.tenant(), file));
  }
  // 제한 바이너리 응답·파일명 상수, 사용자 원문 헤더 금지.
  private static ResponseEntity<byte[]> attachment(byte[] bytes, String name, String mime) {
    return ResponseEntity.ok()
        .header("Content-Disposition", "attachment; filename=" + name)
        .contentType(MediaType.parseMediaType(mime))
        .body(bytes);
  }
  // Controller 종료.
}
```

필수 import org.springframework.web.bind.annotation.*, org.springframework.web.multipart.MultipartFile, org.springframework.http.*, org.springframework.security.core.annotation.AuthenticationPrincipal; AppPrincipal 앱 정의. DTO binder/service 기본값 page 1,size 25,sort id,direction asc,q 빈값; ControllerAdvice 검증 400·tenant 조회 누락 404. 대량 StreamingResponseBody/인가 presigned URL.


## Java 서비스 내부: JDBC bind·비공개 객체·Apache POI

ScreenServiceImpl 메서드 구현 조각. 검증 DTO·주입 JdbcTemplate·private Path root·repository metadata 메서드. JPA Pageable 고정 Sort enum·tenant specification; MyBatis #{value} bind 및 choose 식별자, 사용자 dollar 치환 금지.

```java
// Map 허용 컬럼만, null 거부.
var order =
    java.util.Map
        .of("id", "id", "customer", "customer", "day", "day", "amountMinor", "amount_minor")
        .get(q.sort());
// SQL 구성 전 정렬·범위·페이지 검증.
if (order == null || !java.util.Set.of("asc", "desc").contains(q.direction()) || q.page() < 1
    || q.page() > 10000 || q.size() < 1 || q.size() > 100)
  throw new IllegalArgumentException("filter");
// PostgreSQL 부분 문자열·allowlist·안정 정렬, count/export 동일 조건.
var sql = "SELECT id,customer,day,amount_minor FROM orders WHERE tenant=? AND "
          + "POSITION(LOWER(?) IN LOWER(customer))>0 ORDER BY "
    + order + " " + q.direction() + ",id ASC LIMIT ? OFFSET ?";
// JdbcTemplate RowMapper ResultSet·순서 bind·List 정렬.
var items = jdbc.query(sql,
    (rs, n)
        -> new OrderVo(rs.getLong(1), rs.getString(2), rs.getString(3), rs.getLong(4)),
    tenant, q.q(), q.size(), (q.page() - 1) * q.size());
// 페이지 전 count, 동일 tenant/검색.
var total = jdbc.queryForObject(
    "SELECT COUNT(*) FROM orders WHERE tenant=? AND POSITION(LOWER(?) IN LOWER(customer))>0",
    Long.class, tenant, q.q());
// 크기/타입/scan 정책 후 UUID 생성.
String key = java.util.UUID.randomUUID().toString();
// try-with-resources stream close, private root, 원래 파일명 금지, copy 전 제한.
try (var in = file.getInputStream()) {
  java.nio.file.Files.copy(in, root.resolve(key));
}
// OOXML workbook·binary stream 자동 close.
try (var book = new org.apache.poi.xssf.usermodel.XSSFWorkbook();
    var out = new java.io.ByteArrayOutputStream()) {
  // 헤더 순서·0기반 cell index.
  var sheet = book.createSheet("Orders");
  var header = sheet.createRow(0);
  header.createCell(0).setCellValue("customer");
  header.createCell(1).setCellValue("day");
  header.createCell(2).setCellValue("amountMinor");
  // 제한 List 반복·문자열은 text, formula 아님, 금액 정확 범위.
  int n = 1;
  for (var row : exportRows) {
    var r = sheet.createRow(n++);
    r.createCell(0).setCellValue(row.customer());
    r.createCell(1).setCellValue(row.day());
    r.createCell(2).setCellValue(row.amountMinor());
  }
  // 실제 XLSX byte 직렬화(export 반환).
  book.write(out);
  byte[] xlsx = out.toByteArray();
  // 자원 종료.
}
// ZIP 안전 검사·제한 XLSX 열기, WorkbookFactory 다른 형식도 가능해 별도 확인.
try (var in = file.getInputStream();
    var book = org.apache.poi.ss.usermodel.WorkbookFactory.create(in)) {
  // 값 읽기 전 formula 검사, 전체 행 검증 후 저장.
  for (var row : book.getSheetAt(0)) {
    for (var cell : row) {
      if (cell.getCellType() == org.apache.poi.ss.usermodel.CellType.FORMULA)
        throw new IllegalArgumentException("formula");
    } /* Validate exact header, types, ISO day, amounts and collect immutable DTOs. */
  }
  // import workbook 종료, 검증 후 트랜잭션 JDBC batch.
}
```

각각 메서드 본문 조각이며 단일 컴파일 메서드 아님. import @Transactional service jdbc.batchUpdate("INSERT INTO orders(tenant,customer,day,amount_minor) VALUES(?,?,?,?)", listOfObjectArrays). upload PENDING→hash/scan→READY·실패 보상, download tenant/id/READY 조회 후 Files.newInputStream/S3 getObject. POI ZIP 정책 및 수식·external link·정확 컬럼/행 필수.
