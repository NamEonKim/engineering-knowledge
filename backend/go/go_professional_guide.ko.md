# Go Backend Professional Guide

[English](go_professional_guide.md)

## 보존된 기존 심화 원문

## Go 백엔드 시니어 엔지니어 면접 가이드

> Go 백엔드 엔지니어링을 위한 심층 면접 가이드입니다. 언어/런타임 기초, 동시성, 메모리 관리, 서비스 설계, 성능, 신뢰성, 절충점, Java와의 비교를 다룹니다.

## 1. 시니어 엔지니어 답변의 구성

시니어 답변은 구현 선택을 관측 가능한 결과와 연결합니다. 다음을 설명하세요.

1. **워크로드:** 요청률, 페이로드 크기, 지연 목표, 동시성, 데이터량, 장애 유형
2. **제약:** CPU, 메모리, DB 연결 수, 하위 서비스 할당량, 네트워크, 일관성 요구사항
3. **설계:** 소유권 경계, 고루틴 수명, 역압, 오류 처리
4. **근거:** 프로파일, 트레이스, 부하 테스트, 프로덕션 지표, 롤백 기준
5. **절충점:** 무엇이 단순해지고 무엇이 비싸지는지, 어떤 조건에서 결정을 다시 검토할지

“Go가 더 빠르다”, “고루틴 동시성은 공짜다” 같은 답을 피하세요. 조건, 측정값, 운영 결과를 명시합니다.

## 2. Go 언어와 런타임 기초

### 컴파일과 배포 모델

Go 소스는 Go 툴체인으로 대상 OS/아키텍처용 네이티브 실행 파일로 컴파일됩니다. 실행 파일에는 Go 런타임, 가비지 컬렉터, 스케줄러가 포함됩니다. 배포가 단순해질 수 있지만 “단일 바이너리”가 “런타임 고려사항 없음”을 의미하지는 않습니다. 설정, 인증서, DNS, libc/cgo, CPU 아키텍처, OS 호환성, 컨테이너 동작을 고려해야 합니다.

시니어가 다룰 주제:

- 모듈, `go.mod`, 의존성 버전, 재현 가능한 빌드, vendoring 정책, 공급망 통제
- 크로스 컴파일과 대상 `GOOS`/`GOARCH`. cgo는 이식성을 바꾸고 네이티브 의존성을 도입할 수 있음
- 빌드 태그, 생성 코드, 링커 플래그가 재현성/디버깅에 미치는 영향
- 고루틴 스택은 동적으로 커지지만 고루틴도 메모리와 런타임 스케줄링 자원을 사용함
- Escape analysis는 컴파일러의 결정이지 소스 차원의 보장이 아님. 값이 어디에 할당되는지 추측하지 말고 진단과 프로파일을 확인

### 값, 포인터, 슬라이스, 맵, 인터페이스

- Go는 값을 값으로 전달합니다. 슬라이스 값은 backing array 포인터와 길이/용량을 포함하므로 슬라이스를 복사하면 descriptor는 복사되지만 배열 데이터는 복사되지 않습니다.
- 같은 backing array를 공유하는 슬라이스는 서로의 쓰기를 관찰할 수 있습니다. append는 기존 배열을 재사용하거나 새 배열을 할당하므로 용량과 별칭(aliasing)을 고려합니다.
- 맵은 참조와 유사한 descriptor지만 동시 읽기/쓰기에는 동기화가 필요합니다. 맵 자체는 동시성 프리미티브가 아닙니다.
- 인터페이스는 메서드를 구현하면 암묵적으로 만족됩니다. 결합도를 낮추지만 너무 넓은 인터페이스는 의존성을 감추고 API를 이해하기 어렵게 만들 수 있습니다.
- nil 인터페이스와 typed nil 포인터를 담은 인터페이스는 서로 다른 값입니다. 혼란스러운 nil 검사의 원인이 됩니다.
- 대체 가능성을 높일 때는 소비 지점에서 작은 인터페이스를 정의합니다. 모든 구체 타입에 기본적으로 인터페이스를 만들지 않습니다.

### 오류와 panic

Go는 오류를 값으로 반환하는 방식이 일반적입니다. 호출자는 오류를 처리하거나 전달하거나 의도적으로 분류해야 합니다. `%w`로 감싸면 `errors.Is`/`errors.As`로 원인을 확인할 수 있습니다. 오류 메시지는 각 계층에서 중복 정보를 과도하게 붙이지 않으면서 작업 맥락을 제공해야 합니다.

- 호출자가 안정된 기계 판독 분류를 필요로 하면 sentinel 또는 typed error를 사용합니다.
- 제어 흐름을 위해 오류 문자열을 파싱하지 않습니다.
- `panic`은 프로그래머 오류나 복구 불가능한 불변 조건에 사용하고 요청 수준의 일반 오류 처리에는 사용하지 않습니다.
- 프로그램이 요청 경계에서 오류 맥락을 기록하고 실패를 안전하게 격리할 수 있는 의도된 경계에서만 recover합니다. 복구가 공유 상태를 안전하게 만들어 주지는 않습니다.
- 오류 반환 시 일부 작업이 끝났을 수 있는지, 어떻게 정리할지 정의합니다.

참고: [Effective Go: 오류와 인터페이스](https://go.dev/doc/effective_go)

## 3. 메모리 관리와 가비지 컬렉션

Go는 추적형 가비지 컬렉터를 사용합니다. 값이 고루틴 스택에 남을지 힙으로 escape할지는 컴파일러와 런타임이 결정합니다. 결정은 컴파일러 버전과 코드 형태에 따라 바뀔 수 있으므로 최적화 결과를 계약처럼 취급하지 말고 측정합니다.

시니어 수준 메모리 분석:

- 할당률, 살아 있는 힙, 힙 목표치, GC CPU, RSS, 메모리 한계 여유를 각각 추적합니다.
- 적은 수의 참조가 큰 객체 그래프 전체를 살려 둘 수 있습니다. 작은 subslice가 큰 backing array를 붙잡을 수 있으므로 큰 배열의 수명을 실질적으로 줄일 때 장기 보유할 작은 부분을 복사합니다.
- 빠르게 사라지는 객체라도 할당 churn이 크면 GC 작업이 증가할 수 있습니다. `inuse_space`뿐 아니라 `alloc_space`도 프로파일링합니다.
- `GOGC`나 메모리 한계를 바꾸기 전에 대표 부하에서 `pprof` 힙 프로파일, 실행 트레이스, 런타임 지표와 힙 프로파일을 확인합니다.
- 컨테이너 메모리 한도에는 힙, 고루틴 스택, 런타임 메타데이터, 네이티브/cgo 메모리, mmap 파일, 일시적 피크를 고려합니다.
- `sync.Pool`은 임시 객체 캐시를 위한 최선 노력 기능이지 영속 저장소나 정확성을 보장하는 수단이 아닙니다. GC가 풀 항목을 비울 수 있고 풀링은 복잡성을 높이거나 큰 버퍼를 붙잡을 수 있습니다.
- 분명한 근거와 소유권/수명 규칙 없이 `unsafe`나 수동 객체 재사용을 도입하지 않습니다.

공식 GC 가이드는 GC CPU와 메모리의 절충점, 할당률과 살아 있는 힙의 중요성을 설명합니다. Go 버전 범위가 있으므로 배포된 Go 릴리스에서 동작을 확인하세요. [Go 가비지 컬렉터 가이드](https://go.dev/doc/gc-guide)

## 4. 동시성: 고루틴, 채널, 동기화

### 고루틴과 스케줄러

고루틴은 Go 런타임이 관리하고 OS 스레드 위에 스케줄링하는 경량 실행 단위입니다. 많은 동시 작업을 작성하기 편리하지만 비용이 0은 아닙니다. 누수된 고루틴, 제한 없는 fan-out, 막힌 채널 작업, 무제한 큐는 메모리를 소진하거나 유용한 작업을 굶길 수 있습니다.

시니어가 물어볼 사항:

- 각 고루틴을 누가 만들고 누가 중단/대기를 책임지는가?
- 부모 요청이 취소되면 어떻게 되는가?
- 동시성은 제한되어 있는가? 대기열은 어디에 있는가?
- 고루틴이 채널, 락, 네트워크 작업에서 영원히 막힐 수 있는가?
- 호출자가 결과를 더 이상 원하지 않는데도 작업이 계속되는가?
- 자식 고루틴의 오류/panic이 관찰되고 반환되는가?

### 채널과 mutex 중 선택

채널은 통신, 소유권 이전, 조율, 신호 전달에 유용합니다. mutex는 캐시/카운터 같은 공유 상태를 보호하는 데 더 단순한 경우가 많습니다. “통신으로 메모리를 공유한다”는 설계 지침이지 잠금을 금지하는 규칙이 아닙니다.

- rendezvous/역압이 유용하면 unbuffered channel을 사용합니다.
- buffered channel은 용량을 정한 근거와 버퍼가 찼을 때 동작을 정의한 경우에만 사용합니다.
- 채널 닫기는 더 이상 값을 보내지 않는다는 신호입니다. 일반적으로 송신자가 닫기를 소유하고 수행합니다.
- 닫힌 채널에 보내면 panic이 발생합니다. 닫힌 채널을 읽으면 버퍼에 남은 값을 받은 다음 `ok == false`와 함께 zero value를 반환합니다.
- `default`가 있는 `select`는 부주의하게 사용하면 바쁜 루프를 만들 수 있습니다.
- `sync.Mutex`는 하나 이상의 값에 걸친 불변 조건을 보호합니다. 임계 구역을 짧게 유지하고 잠금을 보유한 채 알 수 없거나 막힐 수 있는 코드를 호출하지 않습니다.
- `sync.RWMutex`가 항상 빠른 것은 아닙니다. 경합과 읽기/쓰기 비율을 측정합니다.
- `sync/atomic`은 단순 원자 상태/카운터에 적합하며 복잡한 변경 상태의 명확한 소유권을 대신하지 않습니다.

### 메모리 모델과 데이터 경쟁

Go 메모리 모델은 한 고루틴의 쓰기가 다른 고루틴의 읽기에 보인다고 보장되는 조건을 정의합니다. 고루틴을 시작했다고 임의의 공유 접근이 안전해지는 것은 아닙니다. 정의된 순서 보장이 있는 동기화 프리미티브를 사용하거나 단일 소유자 접근을 확립합니다. 테스트와 대표 워크로드에서 race detector를 실행하되, 해당 실행에서 일어난 경쟁만 찾는다는 점을 기억하세요.

참고: [Go 메모리 모델](https://go.dev/ref/mem)

### 취소와 context

`context.Context`는 API 경계를 넘는 deadline, 취소 신호, 요청 범위 값을 전달합니다. 백엔드 서비스에서는:

- context를 첫 번째 매개변수로 명시적으로 전달하고 장기 수명 구조체에 요청 context를 저장하지 않습니다.
- `context.WithCancel`, `WithTimeout` 등에서 반환된 취소 함수를 호출해 자원을 해제합니다.
- deadline을 데이터베이스, HTTP, RPC 호출까지 전파해 지원되는 하위 작업을 부모 취소로 멈춥니다.
- context 값을 일반 선택 매개변수 가방으로 사용하지 않습니다. 적절한 경우 trace나 보안 주체처럼 API 경계를 넘어야 하는 요청 범위 메타데이터에 사용합니다.
- 취소는 협력적입니다. 호출 함수가 context를 관찰하거나 해당 API를 사용해야 합니다.
- 채널/사용자 정의 작업에서 막힌 고루틴도 취소를 관찰할 수 있게 합니다.

## 5. 백엔드 서비스 설계

### HTTP와 요청 생명주기

Go 표준 `net/http`는 서버와 클라이언트를 위한 충분한 기반을 제공합니다. 시니어 설계에서는 타임아웃, 연결 재사용, 요청/본문 제한, graceful shutdown, 동시성, 하위 의존성 예산을 명시해야 합니다.

- 공개 서버에 필요한 읽기 헤더/읽기/쓰기/유휴 타임아웃을 적절히 설정합니다.
- 요청마다 `http.Client`와 transport를 만들지 말고 재사용하며 연결 풀과 타임아웃을 의도적으로 설정합니다.
- 응답 본문을 항상 닫습니다. 연결 재사용을 위해 본문을 모두 읽는 것이 언제 영향을 주는지, 본문 크기 제한이 언제 필요한지 이해합니다.
- 요청 본문 크기를 제한하고 비싼 처리 전에 Content-Type과 입력을 검증합니다.
- Graceful shutdown에서는 신규 트래픽 수신을 멈추고 제한된 진행 중 작업의 종료를 기다린 뒤 deadline이 되면 강제 종료합니다.
- readiness와 liveness를 구분합니다. 프로세스가 살아 있어도 트래픽을 받을 준비가 안 됐을 수 있습니다.
- 세마포어, 제한된 worker pool, 속도 제한, deadline으로 하위 의존성을 보호합니다.

### 데이터베이스와 트랜잭션

- `database/sql` 풀을 자원 제어기로 취급합니다. DB 용량과 관측 부하를 기준으로 최대 열린/유휴 연결 수와 연결 수명을 설정합니다.
- `*sql.DB`는 동시 사용 가능한 풀 핸들이지 단일 DB 연결이 아닙니다. 트랜잭션에는 `sql.Tx`를 쓰고 범위를 짧게 유지합니다.
- `Rows` 결과를 닫고 반복 조회 후 `Rows.Err()`를 확인합니다.
- 느린 외부 RPC를 호출하는 동안 DB 트랜잭션을 열어 두지 않습니다.
- 언어 수준 동시성이 트랜잭션 이상 현상을 해결하지 않으므로 DB의 격리/잠금 동작을 이해합니다.
- 재시도는 멱등하게 하거나 멱등 키/유일 제약으로 보호합니다. timeout 후에는 쓰기가 커밋됐는지 호출자가 알 수 없을 수 있습니다.
- DB 상태와 메시지 발행을 안정적으로 조정하려면 outbox/inbox 패턴 등을 사용합니다.
- 접근 패턴으로 실행 계획, 인덱스, cardinality, 풀 대기 시간을 확인합니다. 풀 크기를 늘리면 처리량이 좋아지는 대신 DB를 과부하할 수도 있습니다.

### API, 메시징, 복원력

- 안정된 계약, 유효성 검사 규칙, 하위 호환성, 오류 의미를 정의합니다.
- deadline을 전파하고 일시 오류와 안전한 작업에만 지터를 포함한 제한 재시도를 사용합니다.
- 실제 장애 유형을 해결하는 경우 circuit breaker, bulkhead, 속도 제한, load shedding을 적용합니다.
- 모든 서비스 계층에서 재시도하지 않습니다. 재시도 배수로 장애가 증폭될 수 있습니다.
- 더 강한 보장이 문서화되지 않는 한 메시지 전달은 최소 한 번(at-least-once)으로 가정합니다. 소비자를 멱등하게 만들고 순서 요구를 명시합니다.
- 인증과 인가를 분리하고 리소스/동작 수준에서 인가를 강제합니다.
- context 전파가 포함된 구조화 로그, 메트릭, 분산 트레이스를 사용합니다.

### 인터페이스와 패키지 설계

- 패키지 응집도를 높이고 API를 작게 유지합니다. 패키지 순환 의존성과 전역 변경 상태를 피합니다.
- 테스트/대체에 도움이 되면 소비자 가까이에 인터페이스를 정의합니다. 추상화가 가치를 더하지 않으면 구체 의존성을 받습니다.
- 생성자는 필수 의존성을 드러내고 잘못된 설정을 조기에 검증해야 합니다.
- 공개 식별자를 최소화하고 공개 타입의 동시성 안전성을 문서화합니다.
- 생성자가 항상 인터페이스를 반환하도록 하지 말고 계약과 구현 소유권을 분명히 하는 추상화를 고릅니다.
- 제네릭은 타입 안전 알고리즘/자료구조 중 의미 있는 중복을 없앨 때 쓰고 모든 객체 지향 패턴을 흉내 내는 용도로 쓰지 않습니다.

## 6. 성능 엔지니어링과 운영

### 최적화 전 측정

1. 처리량, p95/p99 지연, 오류율, CPU, 메모리, 요청당 비용 중 목표를 정의합니다.
2. 프로덕션 형태의 트래픽, 페이로드, 데이터 분포를 재현합니다.
3. 메트릭/트레이스로 포화 자원과 느린 의존성을 찾습니다.
4. 상황에 따라 CPU/힙 프로파일, 실행 트레이스, `pprof`, 런타임 메트릭, DB 실행 계획을 사용합니다.
5. 중요한 요소 하나를 바꿔 같은 워크로드를 재실행하고 정확성과 tail latency를 검증합니다.

흔한 병목에는 lock 경합, 과도한 할당, 직렬화, 나쁜 쿼리 계획, 연결 풀 대기, 잦은 서비스 왕복, GC 압력, 고루틴 누수, 큐 적체, 데이터 복사가 있습니다. 작은 인메모리 함수의 마이크로벤치마크는 종단 간 서비스 성능을 예측하지 못합니다.

### 관측 가능성

- **메트릭:** 요청률, 오류율, 지연 히스토그램, 포화도, 고루틴 수, 큐 깊이, 풀 대기, GC, 힙, 의존성 상태
- **로그:** 구조화, 상관관계, 제한된 양, 비밀/민감 데이터 제거
- **트레이스:** HTTP/RPC, 큐, 고루틴 사이 context를 전파해 의존성 지연과 fan-out을 찾음
- **SLO:** 사용자 관점 신뢰성 목표와 error budget을 정해 릴리스/복원력 결정을 안내
- **운영 준비:** 대시보드, 조치 가능한 경보, 런북, 안전한 롤아웃/롤백, 인시던트 학습

### 테스트

- 비즈니스 로직과 경계 사례를 단위 테스트합니다. 명료성이 높아지면 table-driven 테스트를 사용합니다.
- DB, HTTP, 메시징 동작 중 가짜 객체로 증명할 수 없는 부분에 통합 테스트를 합니다.
- CI 또는 선택된 테스트에서 `go test -race`를 실행하고 현실적인 동시성 테스트를 추가합니다.
- 파서, 프로토콜 경계, 입력이 많은 코드는 fuzzing을 활용합니다.
- timing sleep에 의존하는 테스트를 피하고 가능하면 채널, 동기화 도구, 제어 가능한 clock을 사용합니다.
- `go test -bench`로 벤치마크와 프로파일을 비교하되 한 번의 실행을 프로덕션 결론으로 취급하지 않습니다.

## 7. 시니어 면접 보안 주제

- 최소 권한 워크로드 ID와 단기 자격 증명을 사용하고 비밀을 커밋하지 않습니다.
- 입력 크기, 중첩, 압축 해제, 동시성, 파싱 시간을 검증/제한합니다.
- 매개변수화 SQL과 맥락에 맞는 출력 인코딩을 사용합니다.
- 전송/저장 데이터를 보호하고 키 교체를 관리하며 민감 정보가 로그/트레이스로 새지 않게 합니다.
- Go 툴체인/의존성을 갱신하고 출처, 라이선스, 취약점 보고서를 검토합니다.
- 외부 HTTP 클라이언트의 TLS 설정, 인증서 검증, 리디렉션, 프록시, 타임아웃을 명확히 합니다.
- `unsafe`, cgo, reflection, 사용자 정의 직렬화는 위험도가 높은 경계로 취급해 주의 깊게 검토합니다.
- 인증(누구인가?)과 인가(무엇을 할 수 있나?)를 구분합니다.

## 8. Go의 강점과 절충점

### 장점

- 작은 언어 표면과 강한 관례가 팀 간 코드 리뷰/온보딩을 일관되게 할 수 있습니다.
- 빠른 컴파일과 단순한 실행 파일 배포는 짧은 피드백 루프와 간단한 컨테이너 이미지를 지원합니다.
- 고루틴은 OS 스레드를 작업마다 직접 관리하지 않고 동시 네트워크 서비스를 작성하기 쉽게 합니다.
- 표준 라이브러리에 HTTP, 테스트, 암호화, 인코딩, 프로파일링 구성요소가 있습니다.
- 적합한 환경에서는 정적 바이너리가 배포/운영을 단순화합니다(cgo, DNS, 인증서, 대상 플랫폼 주의).
- 명시적 오류 반환과 단순 조합은 API 설계가 좋을 때 제어 흐름을 읽기 쉽게 합니다.
- 포매팅, 테스트, race 탐지, 벤치마크, 프로파일링의 내장 도구가 일관된 워크플로를 장려합니다.

### 비용과 한계

- 명시적 오류 검사는 장황할 수 있으며 부주의한 wrapping/무시가 실제 실패를 감춥니다.
- 고루틴은 가볍지만 공짜가 아닙니다. 무제한 fan-out, 막힌 전송, 누수는 메모리를 쓰고 종료를 불안정하게 만듭니다.
- 타이트한 메모리/지연 목표에서는 GC와 할당이 중요합니다. Go는 GC가 없는 언어가 아닙니다.
- Java보다 추상화 메커니즘이 적습니다. 복잡한 도메인 모델이나 프레임워크 중심 기업 관례는 더 명시적이고 수작업인 구조가 필요할 수 있습니다.
- 인터페이스가 지나치게 암묵적/광범위해질 수 있고 패키지 경계는 의도적인 설계가 필요합니다.
- 단일 바이너리도 배포 호환성, 관측 가능성, 설정, 의존성 관리를 없애지 않습니다.
- 특정 워크로드에서는 Java 생태계의 도메인 프레임워크, 라이브러리, 기업 통합이 더 성숙할 수 있습니다.

## 9. Go와 Java: 공통점과 차이

### 공통점

- 두 언어 모두 정적 타입과 GC가 있으며 네트워크 서비스에 널리 쓰입니다.
- 동시성, HTTP 서비스, DB 접근, 구조화 테스트, 프로파일링, 프로덕션 관측을 지원합니다.
- 데이터 소유권, 동기화, 취소, 재시도, 자원 한도, 오류 의미를 명시적으로 결정해야 합니다.
- 언어만으로 서비스가 빠르고 신뢰성 있게 되지는 않습니다. 아키텍처, 워크로드, 라이브러리, 배포, 측정이 중요합니다.
- 마이크로서비스, 모놀리스, 이벤트 중심 시스템, 클라우드 네이티브 워크로드 모두에 적합할 수 있습니다.

### 실무 차이

| 영역 | Go | Java |
|---|---|---|
| 런타임 | Go 툴체인이 만든 네이티브 실행 파일에 런타임/GC 포함 | JVM 바이트코드, JIT 컴파일, JVM 런타임 |
| 동시성 모델 | 고루틴, 채널, mutex, OS 스레드 위 런타임 스케줄러 | 플랫폼 스레드, executor, 동기화 API, 최신 JDK의 가상 스레드 |
| 일반적인 블로킹 I/O | 고루틴으로 동시 블로킹 스타일을 가볍게 작성, 네트워킹이 런타임 스케줄러와 통합 | task별 스레드가 자연스러울 수 있고 가상 스레드로 다수 블로킹 작업 확장 가능 |
| 타입 추상화 | 구조체 조합과 암묵적 인터페이스 구현 중심, 적절한 알고리즘/자료구조를 위한 제네릭 | 클래스, 상속, 제네릭, 인터페이스, 어노테이션, reflection을 널리 사용 |
| 오류 처리 | 명시적으로 반환하는 오류 값과 wrapping/검사 관례 | 설계에 따라 예외를 오류/제어 흐름에 사용, 언어에 checked exception 존재 |
| 생태계 | 집중된 표준 라이브러리/도구, 상대적으로 작은 언어 표면과 관례 | 광범위하고 성숙한 기업 생태계와 다양한 프레임워크 |
| 성능 고려 | 할당/escape, GC, 스케줄러, syscall, 데이터 복사, 바이너리/런타임 크기 | JIT 워밍업, 힙/GC, 할당, 스레드 모델, 프레임워크 오버헤드 |
| 일반적인 강점 | 네트워크 서비스, 인프라 도구, 단순 배포, 빠른 빌드, 간명한 동시 서비스 | 대규모 기업 시스템, 풍부한 도메인 모델/프레임워크, 폭넓은 JVM 진단 |

어느 언어가 항상 빠르다고 주장하지 마세요. 시작 시간, 워밍업, tail latency, CPU, 메모리, 의존성 동작, 운영 비용을 포함해 대표 워크로드로 벤치마크합니다.

## 10. 시니어 Go 면접 질문

### Q1. 요청 fan-out에서 고루틴 누수를 어떻게 막나요?

**좋은 답변:** 모든 자식 고루틴에 소유자와 수명을 정합니다. deadline이 있는 context를 파생하고 송수신이 취소를 인식하게 하며 동시성을 제한하고 오류를 수집합니다. 요청 범위 작업이면 반환 전에 자식 종료를 기다립니다. 하위 API가 context를 따르는지 확인하고 성공 경로만이 아니라 취소 경로도 테스트합니다.

### Q2. 채널과 mutex 중 언제 무엇을 쓰나요?

**좋은 답변:** 통신, 조율, 소유권 이전, 신호 전달에는 채널을 씁니다. 공유 변경 상태/불변 조건 보호가 더 단순하면 mutex를 사용합니다. “통신으로 메모리를 공유한다”는 지침이지 락 금지 규칙이 아닙니다. 소유권, 막힘, 용량, 닫기 책임, 종료 방식을 설명합니다.

### Q3. Go 맵은 동시 접근에 안전한가요?

**좋은 답변:** 동시 쓰기가 없을 때만 동시 읽기가 안전합니다. 동시 읽기/쓰기 또는 쓰기/쓰기는 동기화가 필요합니다. mutex나 한 고루틴에 소유권을 주는 방식으로 보호할 수 있습니다. `sync.Map`은 특정 접근 패턴용이므로 의미를 이해한 뒤 선택합니다. race detector를 실행하되 불변 조건을 직접 추론합니다.

### Q4. 예상치 못한 메모리 증가를 어떻게 조사하나요?

**좋은 답변:** 힙 사용/할당 프로파일, RSS, 고루틴 수, GC 지표, 컨테이너 한도, 트래픽 형태를 비교합니다. 참조 유지, 작은 슬라이스가 살려 둔 큰 배열, 무제한 큐, 버퍼 보유, 고루틴 누수를 확인합니다. 대표 부하에서 프로파일을 얻고 문제가 할당 churn, live data, 비힙 메모리 중 어디인지 파악한 후 GC를 조정합니다.

### Q5. `context.Context`는 무엇을 해결하고 무엇은 해결하지 않나요?

**좋은 답변:** API 경계를 넘어 취소, deadline, 요청 범위 메타데이터를 전달합니다. 취소는 협력적이므로 모든 호출자/블로킹 작업이 이를 관찰해야 합니다. 임의 고루틴을 자동으로 멈추거나 완료된 부작용을 롤백하거나 명시적인 매개변수/자원 소유권을 대체하지 않습니다.

### Q6. HTTP 서비스 graceful shutdown은 어떻게 설계하나요?

**좋은 답변:** 인스턴스를 unready로 표시하고 새 작업 수신을 중단하며 deadline으로 서버를 종료합니다. 제한된 진행 작업을 마무리하고 백그라운드 소비자를 중지하며 소유 고루틴을 취소/대기하고 자원을 닫습니다. deadline 이후 강제 종료하고 로드밸런서/오케스트레이터 타이밍을 애플리케이션 종료와 맞춥니다.

### Q7. `MaxOpenConns`를 늘리면 왜 성능이 나빠질 수 있나요?

**좋은 답변:** DB 동시 처리 용량을 넘어 락 경합, CPU 포화, 대기열, tail latency를 키울 수 있습니다. 풀을 admission control로 봅니다. 풀 대기 시간과 DB CPU/락/쿼리 지연을 비교하고 부하의 동시성 모델에 맞춰 측정으로 조정합니다.

### Q8. 중복 전달 상황에서 이벤트 소비자를 어떻게 안전하게 하나요?

**좋은 답변:** 안정된 이벤트/업무 키를 사용하고 트랜잭션 중복 제거 기록, 유일 제약, 멱등 상태 전이로 처리를 멱등하게 합니다. ack 시점, 재시도/dead-letter 동작, 순서 요구, 재생/대사 방식을 정의합니다. 최소 한 번 전달에서는 중복 처리를 예상해야 합니다.

### Q9. 백엔드에 Go와 Java 중 무엇을 고르나요?

**좋은 답변:** 팀과 실제 워크로드를 비교합니다. 단순 배포, 빠른 빌드, 경량 동시 I/O가 이점인 네트워크/인프라 서비스에는 Go가 맞을 수 있습니다. 기업 프레임워크, 성숙한 도메인 라이브러리, JVM 진단, 기존 플랫폼 경험이 중요하면 Java가 적합할 수 있습니다. 언어 고정관념 대신 대표 프로토타입과 총 운영 비용으로 확인합니다.

## 11. 면접 준비 체크리스트

- 탐지부터 완화, 근본 원인, 예방까지 프로덕션 인시던트 하나를 설명합니다.
- 기준선, 워크로드, 결과, 절충점이 있는 측정 성능 개선 사례를 준비합니다.
- 동시성 버그와 수정의 소유권/메모리 모델 근거를 설명합니다.
- API/스키마 변경에서 호환성을 보존한 방법을 설명합니다.
- 용량 한도와 각 한도 도달 시 서비스 동작을 설명합니다.
- 실제 서비스의 고루틴 수명, 취소 경로, 종료 전략을 설명합니다.
- 과거 아키텍처 선택이 맥락상 타당했던 이유와 바꿀 근거를 설명합니다.
- 실제 운영 Go 버전, 런타임, 의존성, 컨테이너 한도, 대상 플랫폼을 확인합니다.

## 참고 자료

- [Effective Go](https://go.dev/doc/effective_go)
- [Go 메모리 모델](https://go.dev/ref/mem)
- [Go 가비지 컬렉터 가이드](https://go.dev/doc/gc-guide)
- [Go 코드 리뷰 의견](https://go.dev/wiki/CodeReviewComments)
- [Go 동시성 코드 리뷰 가이드](https://go.dev/wiki/CodeReviewConcurrency)
- [Go `net/http` 패키지](https://pkg.go.dev/net/http)
- [Go `database/sql` 패키지](https://pkg.go.dev/database/sql)
- [Go `context` 패키지](https://pkg.go.dev/context)
- [Go `runtime/pprof` 패키지](https://pkg.go.dev/runtime/pprof)
- [Go race detector](https://go.dev/doc/articles/race_detector)

---

*시니어 면접 학습 가이드입니다. 실제 시스템에 배포할 Go 버전과 의존성의 공식 문서를 확인하세요.*

## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** goroutine 누수·context 취소 미전파

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | go version, go.mod/go.sum 및 race test 환경 확인 |
| 개발/통합·운영 진단 | go test -race ./..., pprof goroutine·heap profile 확인 |
| 장애 시 완화·복구 | context deadline과 bounded workers 추가, 이전 배포 복귀 |
| 종료 및 검수 | 부하 종료 후 goroutine·메모리 회복 및 race 0 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)

## Go — 언어·서비스 프로그래밍

### 시작하기와 선수 지식

Go 설치, main.go 저장, `go run main.go`, 결과 최소 화폐 단위 1250. 모듈·인터페이스 선수 학습.

### 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `int, int64, uint, string, bool, float64` | int 플랫폼 폭, string 불변 바이트, range rune 디코딩. |
| `var counter int; const Limit=10; n := 2` | 패키지 변수 공유, := 함수 내부 전용; 가변 전역 지양. |
| `func (o Order) ID() int; func (o *Order) SetID(v int)` | 값 receiver 복사, 포인터 receiver 변경. |
| `strconv.Atoi(string) (int,error); strconv.FormatInt(int64,int) string` | 오류와 범위 확인; 명시적 변환도 잘림 가능. |
| `[3]int; []int; append([]T,...T) []T` | 배열 값, 슬라이스 backing array 참조; append 반환 저장, 소유권 copy. |
| `map[K]V; v,ok := m[k]; delete(m,k)` | ok 미확인 시 누락 zero; nil map 쓰기 불가; 동시 쓰기 보호. |
| `struct; func f() (T,error); container/list.List` | tuple 대신 구조체 또는 다중 반환; 연결 리스트 드묾. |
| `if init; condition; switch; for i:=0; i<n; i++; for k,v:=range m` | 반복 키워드 for만 존재; map 순서 미정. |
| `defer f(); errors.Is(err,target); errors.As(...)` | 반환 시 정리, %w 래핑; 긴 반복 defer 주의. |
| `go f(); chan T; select; context.Context` | goroutine 제한, context 취소, 채널 sender 종료. |

### 코딩 실습

```go
// DOC: 명시 module/namespace/표준 library 의존성 선언.
package main

// DOC: 명시 module/namespace/표준 library 의존성 선언.
import (
	"fmt"
	"strconv"
)

// DOC: 타입 주문/요청 VO 선언·필드 데이터 계약.
type Order struct {
	ID     int
	Amount int64
}

// DOC: 프로그램 진입점, 초기화·예제 실행.
func main() {
	// DOC: 문자열 입력 숫자 ID 변환, 타입/범위 검사 후 사용.
	id, err := strconv.Atoi("42")
	// DOC: 변환 실패·정수 정확도·범위 검사 후 좁히기.
	if err != nil {
		panic(err)
	}
	// DOC: 명시 요소 타입의 순서 있는 주문 컬렉션 초기화.
	rows := []Order{{ID: id, Amount: 1250}}
	// DOC: 반복 선형검색 대신 key-value index 생성.
	index := make(map[int]Order)
	// DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
	var total int64
	// DOC: 행을 금액 타입에 맞춰 total 집계.
	for _, row := range rows {
		index[row.ID] = row
		total += row.Amount
	}
	// DOC: 해당 값 접근 전 key 존재 검사.
	if _, ok := index[id]; ok {
		fmt.Println(total)
	}
	// DOC: 현재 class/function/expression scope 종료.
}
```

### 고급 구현 및 장애 대응

database/sql QueryContext·드라이버별 매개변수, rows.Close defer, rows.Err 검사. context 기한·worker pool 제한·go test -race·pprof goroutine/힙 진단. 취소 sender 대기 누수 방지.

### 공식 참조

- https://go.dev/doc/
- https://pkg.go.dev/std


## 계층별 구현 규칙과 자료구조 선택

Go는 작은 interface·컴포지션·명시 오류 반환. HTTP handler → service interface → struct 구현체 → repo; DTO struct json 태그, VO 생성 함수 검증. Java 상속 모방 금지.

| 구문 / 자료구조 | 적용 이유 및 주의점 |
|---|---|
| var / := / const / type | 명시 선언·지역 추론·상수·타입 정의. |
| [N]T / []T / append | 고정 값 배열 vs backing array 슬라이스, append 재할당 가능, 반환값 저장. |
| map[K]V / v,ok := m[k] | 해시 기대 O(1), comma-ok 누락과 zero 구분. |
| for / range / switch | for 단일 반복, range 값 복사, switch 기본 fallthrough 없음. |
| func / receiver / interface / error | 함수·receiver 메서드·구조 interface·명시 error. |
| context.Context / defer / goroutine | 취소/기한, scope 정리, 제한 동시성. |

공식 문서: https://go.dev/doc/ · https://pkg.go.dev/database/sql · https://pkg.go.dev/net/http


## Go 주문 서비스·HTTP handler·검증

Go SDK에서 go run order_layers.go. net/http httptest 실제 handler in-process 호출, 공개 listener 없음. tenant별 fixture repository.

```go
// 실행 패키지 이름.
package main

// context, JSON, HTTP, recorder, 정렬·파싱·검색 import.
import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sort"
	"strconv"
	"strings"
)

// 요청 DTO 정수 페이지·검색.
type Query struct {
	Page int
	Size int
	Q    string
}

// 소문자 private 필드 VO 생성 보호.
type Money struct{ minor int64 }

// 값/error 반환, 잘못된 금액 zero 값.
func NewMoney(n int64) (Money, error) {
	if n < 0 {
		return Money{}, fmt.Errorf("negative")
	}
	return Money{n}, nil
}

// 내부 repository 행.
type Row struct {
	Customer string
	Amount   Money
}

// 응답 DTO 필드, JSON 태그 응답 키 지정.
type Item struct {
	Customer string `json:"customer"`
	Amount   int64  `json:"amountMinor"`
}

// 항목 slice 및 그룹 count.
type Page struct {
	Items []Item `json:"items"`
	Total int    `json:"total"`
}

// 취소 ctx와 tenant 전달, 행/error 반환.
type Repository interface {
	Rows(context.Context, string) ([]Row, error)
}

// 구조적 서비스 계약.
type Service interface {
	Search(context.Context, string, Query) (Page, error)
}

// 구체 struct repo 주입.
type ServiceImpl struct{ Repo Repository }

// 값 receiver, context 및 DTO 인자.
func (s ServiceImpl) Search(ctx context.Context, tenant string, q Query) (Page, error) {
	// 업무 전 page/size/search 검증.
	if q.Page < 0 || q.Page > 1000 || q.Size < 1 || q.Size > 100 || len(q.Q) > 100 {
		return Page{}, fmt.Errorf("query")
	}
	// 다중 반환 대입, repo 오류 전파.
	rows, err := s.Repo.Rows(ctx, tenant)
	if err != nil {
		return Page{}, err
	}
	// 지역 hash map, 누락 합계 0.
	totals := make(map[string]int64)
	// 인덱스 생략, 값 복사 순회.
	for _, row := range rows {
		// 반복마다 context 취소 검사.
		if err := ctx.Err(); err != nil {
			return Page{}, err
		}
		// 검색 불일치 건너뜀.
		if !strings.Contains(row.Customer, q.Q) {
			continue
		}
		// signed int64 덧셈 오버플로 전 검사; 음수 금지.
		if row.Amount.minor < 0 || totals[row.Customer] > int64(^uint64(0)>>1)-row.Amount.minor {
			return Page{}, fmt.Errorf("overflow")
		}
		// 키별 합산 기대 O(1).
		totals[row.Customer] += row.Amount.minor
		// 집계 반복 종료.
	}
	// 길이 0 용량 k 슬라이스.
	out := make([]Item, 0, len(totals))
	// map 순서 미정, append 반환 슬라이스 재대입.
	for k, v := range totals {
		out = append(out, Item{k, v})
	}
	// 비교 함수 i/j 인덱스로 고객 순서 정렬.
	sort.Slice(out, func(i, j int) bool { return out[i].Customer < out[j].Customer })
	// offset·끝 제한(Go 1.21+ min).
	start := min(len(out), q.Page*q.Size)
	end := min(len(out), start+q.Size)
	// slice view·total 및 nil 오류 반환.
	return Page{out[start:end], len(out)}, nil
	// 서비스 종료.
}

// service와 인증 resolver 함수 주입.
type Controller struct {
	Service Service
	Tenant  func(*http.Request) (string, error)
}

// net/http handler 인터페이스, writer 응답·request 포인터.
func (c Controller) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	// 지원하지 않는 메서드 405.
	if r.Method != "GET" {
		http.Error(w, "method", 405)
		return
	}
	// 인증 tenant resolver, query 사용 금지.
	tenant, err := c.Tenant(r)
	if err != nil {
		http.Error(w, "unauthorized", 401)
		return
	}
	// query page 파싱, 누락/오류 400.
	p, e := strconv.Atoi(r.URL.Query().Get("page"))
	if e != nil {
		http.Error(w, "page", 400)
		return
	}
	// size 동일 파싱.
	z, e := strconv.Atoi(r.URL.Query().Get("size"))
	if e != nil {
		http.Error(w, "size", 400)
		return
	}
	// 서비스 호출 전 입력 범위 확인.
	if p < 0 || p > 1000 || z < 1 || z > 100 || len(r.URL.Query().Get("q")) > 100 {
		http.Error(w, "query", 400)
		return
	}
	// request 취소 전파, 백엔드 오류 일반 500.
	result, err := c.Service.Search(r.Context(), tenant, Query{p, z, r.URL.Query().Get("q")})
	if err != nil {
		http.Error(w, "request failed", 500)
		return
	}
	// 본문 전 content type 설정.
	w.Header().Set("Content-Type", "application/json")
	// JSON 한 값 스트리밍, 운영 쓰기 오류 응답 시작 후 로그.
	_ = json.NewEncoder(w).Encode(result)
	// handler 종료.
}

// 메모리 실습 repository.
type Fixture struct{}

// tenant a fixture, 검증된 상수 생성 오류 무시 실습만.
func (Fixture) Rows(_ context.Context, t string) ([]Row, error) {
	if t != "a" {
		return []Row{}, nil
	}
	a, _ := NewMoney(100)
	b, _ := NewMoney(200)
	return []Row{{"Kim", a}, {"Kim", b}}, nil
}

// 진입점 HTTP 검증 실행.
func main() {
	// in-process 합성 principal resolver, 운영 인증 아님.
	c := Controller{ServiceImpl{Fixture{}}, func(_ *http.Request) (string, error) { return "a", nil }}
	// 응답 recorder와 request 생성, handler 직접 호출.
	w := httptest.NewRecorder()
	c.ServeHTTP(w, httptest.NewRequest("GET", "/api/orders?page=0&size=25&q=Kim", nil))
	// HTTP 직렬화와 합계 검증.
	if w.Code != 200 || !strings.Contains(w.Body.String(), ""+`"amountMinor":300`) {
		panic(w.Body.String())
	}
	// 성공 출력.
	fmt.Println("Go order layers OK")
	// main 종료.
}
```

실제 PostgreSQL driver db.QueryContext(ctx, SQL tenant_id=$1, tenant); defer rows.Close(); rows.Next 반복, rows.Scan(&customer,&minor), rows.Err 확인. 트랜잭션 동일 Tx, 기한 제한. 폴더 internal/{transport/http,service,domain,repository}, cmd/api, migrations, config.


## Go 기능 adapter: net/http·sql.DB·io.Reader·Excelize

net/http Go 1.22+ route 패턴, PostgreSQL driver database/sql, Go toolchain 호환 Excelize v2 lock. 인증 context tenant·검증 SearchDTO·주입 db/storage 메서드 본문 조각; 단일 함수 아님.

```go
// 명시 query struct, strconv.Atoi 범위 검사.
type SearchDTO struct {
	Q               string
	Page, Size      int
	Sort, Direction string
}

// 값 struct, int64 최소단위, API json tag 추가.
type OrderVO struct {
	ID            int64
	Customer, Day string
	AmountMinor   int64
}

// slice 순서 유지·페이지 전 total.
type PageVO struct {
	Items []OrderVO
	Total int64
}

// context 취소·인증 tenant·error 명시 반환 저장소 계약.
type Repository interface {
	Search(context.Context, string, SearchDTO) (PageVO, error)
	Detail(context.Context, string, int64) (OrderVO, error)
	Import(context.Context, string, []OrderVO) error
}

// 메서드·path 라우팅 handler, r.PathValue("id").
mux.HandleFunc("GET /api/orders", h.Search)
mux.HandleFunc("GET /api/orders/{id}", h.Detail)
// 인증 middleware 범위 파일 route.
mux.HandleFunc("POST /api/documents", h.Upload)
mux.HandleFunc("GET /api/documents/{id}/content", h.Download)
// 별도 XLSX route, 화면 grid export만 아님.
mux.HandleFunc("GET /api/orders/export", h.Export)
mux.HandleFunc("POST /api/orders/import", h.Import)
// 공개 이름→고정 SQL 식별자 map, 임의 sort 금지.
allowed := map[string]string{"id": "id", "customer": "customer", "day": "day", "amountMinor": "amount_minor"}
// map 값/존재 두 반환·방향 검사, 페이지 별도 검사.
col, ok := allowed[q.Sort]
if !ok || (q.Direction != "asc" && q.Direction != "desc") {
	return errors.New("sort")
}
// PostgreSQL bind·요청 context·rows defer close.
rows, err := db.QueryContext(ctx, "SELECT id,customer,day,amount_minor FROM orders WHERE tenant=$1 AND POSITION(LOWER($2) IN LOWER(customer))>0 ORDER BY "+col+" "+q.Direction+",id ASC LIMIT $3 OFFSET $4", tenant, q.Q, q.Size, (q.Page-1)*q.Size)
if err != nil {
	return err
}
defer rows.Close()
// Scan 포인터·slice append·iterator 오류 확인.
items := []OrderVO{}
for rows.Next() {
	var v OrderVO
	if err := rows.Scan(&v.ID, &v.Customer, &v.Day, &v.AmountMinor); err != nil {
		return err
	}
	items = append(items, v)
}
if err := rows.Err(); err != nil {
	return err
}
// multipart 전체 제한·file 필드·defer close, handler 후 temp 제거.
r.Body = http.MaxBytesReader(w, r.Body, 1<<20+8192)
file, header, err := r.FormFile("file")
if err != nil {
	http.Error(w, "bad upload", 400)
	return
}
defer file.Close()
// limit+1 읽기·길이 검증, header.Filename 안내 metadata만.
data, err := io.ReadAll(io.LimitReader(file, (1<<20)+1))
if err != nil || len(data) == 0 || len(data) > 1<<20 {
	http.Error(w, "file size", 400)
	return
}
// 생성 ID·비공개 권한, hash/state metadata 및 보상.
id := generatedUUID
if err := os.WriteFile(filepath.Join(privateRoot, id), data, 0600); err != nil {
	return err
}
// tenant/id/READY 먼저 인가 후 private stream, copy 오류.
f, err := os.Open(filepath.Join(privateRoot, authorizedObjectKey))
if err != nil {
	return err
}
defer f.Close()
w.Header().Set("Content-Disposition", "attachment; filename=document")
_, err = io.Copy(w, f)
// workbook·sheet명·typed slice 헤더, 오류 확인.
book := excelize.NewFile()
defer book.Close()
sheet := book.GetSheetName(0)
if err := book.SetSheetRow(sheet, "A1", &[]any{"customer", "day", "amountMinor"}); err != nil {
	return err
}
// 제한 slice 반복·셀 저장, formula API 금지·정확 정수.
for i, v := range exportRows {
	cell := fmt.Sprintf("A%d", i+2)
	if err := book.SetSheetRow(sheet, cell, &[]any{v.Customer, v.Day, v.AmountMinor}); err != nil {
		return err
	}
}
// HTTP writer XLSX, 헤더 송신 후 JSON 오류 불가.
w.Header().Set("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
w.Header().Set("Content-Disposition", "attachment; filename=orders.xlsx")
if err := book.Write(w); err != nil {
	return err
}
// package 검증 후 제한 XLSX reader·압축확장 제한.
imported, err := excelize.OpenReader(bytes.NewReader(data), excelize.Options{UnzipSizeLimit: 8 << 20, UnzipXMLSizeLimit: 2 << 20})
if err != nil {
	return err
}
defer imported.Close()
// 문자열 2차원 slice·헤더/행 검사, GetCellFormula 후 typed parse.
records, err := imported.GetRows(imported.GetSheetName(0))
if err != nil {
	return err
}
if len(records) < 2 || len(records) > 1001 {
	return errors.New("row count")
}
// 전체 행 검증 후 오류 rollback·단일 commit·context DB 취소.
tx, err := db.BeginTx(ctx, nil)
if err != nil {
	return err
}
defer tx.Rollback()
for _, v := range validatedRows {
	if _, err := tx.ExecContext(ctx, "INSERT INTO orders(tenant,customer,day,amount_minor) VALUES($1,$2,$3,$4)", tenant, v.Customer, v.Day, v.AmountMinor); err != nil {
		return err
	}
}
return tx.Commit()
```

사용 import context,database/sql,net/http,strconv,errors,io,os,path/filepath,fmt,bytes,github.com/xuri/excelize/v2. h.* 메서드 및 generatedUUID/authorizedObjectKey/validatedRows/exportRows 앱 정의 입력. 실제 handler 응답 전 오류→HTTP 상태. COUNT/detail 동일 tenant 조건. 대량 cursor/stream, 작은 제한 업로드 외 io.ReadAll 지양.
