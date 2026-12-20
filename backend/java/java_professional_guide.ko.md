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
import java.util.*;
import java.math.BigDecimal;
class Orders {
  record Order(int id, BigDecimal amount) {}
  public static void main(String[] args) {
    int id = Integer.parseInt("42");
    List<Order> rows = new ArrayList<>();
    rows.add(new Order(id, new BigDecimal("12.50")));
    Map<Integer, Order> index = new HashMap<>();
    for (Order o : rows) index.put(o.id(), o);
    BigDecimal total = rows.stream().map(Order::amount)
        .reduce(BigDecimal.ZERO, BigDecimal::add);
    if (index.containsKey(id)) System.out.println(total);
  }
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
