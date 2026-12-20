# Angular Frontend Professional Guide

[English](angular_professional_guide.md)

## 보존된 기존 심화 원문

## Angular 시니어 프론트엔드 엔지니어 면접 가이드

> Angular 애플리케이션 아키텍처, standalone 컴포넌트, 의존성 주입, Signals와 RxJS, 백엔드 연동, 장단점, 면접 질문을 다루는 시니어 수준 가이드입니다.

## 1. Angular의 설계와 애플리케이션 모델

Angular는 컴포넌트 모델, 의존성 주입, 라우팅, 폼, HTTP 클라이언트, 테스트 지원, 빌드 도구를 통합 제공하는 TypeScript 프레임워크입니다. 선택을 애플리케이션에 맡기는 UI 라이브러리와 달리 강한 규칙과 폭넓은 공식 구성요소를 제공합니다.

최신 Angular 애플리케이션은 대체로 standalone 컴포넌트·디렉티브·파이프를 사용합니다. Angular 19부터 standalone 컴포넌트가 기본값이며, 기존 애플리케이션에는 NgModule 구성이 남아 있을 수 있고 점진적으로 마이그레이션할 수 있습니다. [Angular 컴포넌트 구조](https://angular.dev/guide/components)

시니어 지원자는 다음 주제를 설명할 수 있어야 합니다.

- 컴포넌트 트리, 템플릿, 입력/출력, 디렉티브, 파이프, 콘텐츠 프로젝션
- 계층형 의존성 주입과 프로바이더 범위
- 라우터, 라우트 단위 지연 로딩, 가드/리졸버, 라우트 데이터
- 반응형 폼과 유효성 검사 경계
- 동기 반응형 상태를 위한 Signals와 비동기 스트림/조합을 위한 RxJS
- Angular CLI/빌드 설정, 환경 설정, 테스트, SSR/하이드레이션, 배포

## 2. 컴포넌트, 의존성 주입, 변경 감지

### Standalone 컴포넌트와 기능 경계

Standalone 컴포넌트는 템플릿이 사용하는 의존성을 `imports`에 직접 선언하므로 의존성이 더 명확해지고 NgModule 보일러플레이트를 줄일 수 있습니다. 기존 코드베이스와 상호 운용하는 상황에서는 NgModule도 여전히 유효합니다. 안정된 애플리케이션을 이점 없이 다시 작성하지 말고, 마이그레이션을 계획하고 검증해야 할 아키텍처 변경으로 다루세요.

라우트와 도메인 중심으로 기능을 구성하고, 큰 기능 영역은 지연 로딩하며, 템플릿을 읽기 쉽게 유지하고 의존성을 명시하세요. 화면 표현, API 조율, 비즈니스 규칙, 폼 생명주기를 한 컴포넌트에 몰아넣지 않습니다.

### 의존성 주입

Angular DI는 의존성을 생성하고 전달하며, 테스트 대체를 지원하고 인젝터 계층에 걸쳐 프로바이더 범위를 설정합니다. 서비스는 보통 API 접근, 도메인 작업 또는 여러 컴포넌트가 공유하는 상태를 담당합니다.

시니어 수준에서 점검할 질문:

- 프로바이더 범위가 애플리케이션, 라우트/기능, 컴포넌트 하위 트리, 테스트 중 어디인가?
- 저장하는 상태의 수명과 서비스 수명이 일치하는가? 루트 싱글턴이 SSR 요청별 사용자 상태를 실수로 소유하지 않는가?
- 의존성이 안정적인 추상화인가, 아니면 불필요한 인터페이스/간접 참조인가?
- 프레임워크 전체를 모킹하지 않고 기능 경계를 대체해 테스트할 수 있는가?
- 순환 의존성이나 서비스 로케이터 패턴이 소유권 문제를 감추고 있지 않은가?

지원되는 주입 컨텍스트에서는 `inject()`로 의존성을 얻을 수 있고, 생성자 주입도 널리 쓰입니다. 일관된 팀 규칙을 정하고 생명주기와 범위를 명확히 하세요. [Angular 의존성 주입](https://angular.dev/essentials/dependency-injection)

### 변경 감지, Signals, Zoneless Angular

Angular Signals는 값이 읽히는 위치를 추적하고 상태가 바뀌면 소비자에게 알립니다. Signal, computed 값, 입력, effect는 목적이 서로 다릅니다. 계산 가능한 상태는 파생 상태로 유지하고, effect는 Signal을 인식하지 않는 API와 동기화할 때 사용합니다. [Angular Signals](https://angular.dev/guide/signals)

시니어 면접에서 알아둘 변경 감지 개념:

- **OnPush:** 컴포넌트 하위 트리를 확인해야 하는 경우를 줄이며, 불변 입력과 명시적 반응 알림에 잘 맞습니다.
- **Signals:** 템플릿에서 사용하는 동기 상태의 세밀한 의존성 추적을 제공합니다.
- **RxJS:** 비동기 스트림, 취소, 조합, 이벤트 시퀀스를 모델링합니다.
- **Zone 기반 스케줄링:** 과거에는 Zone.js로 비동기 활동을 관찰하고 확인 작업을 예약했습니다.
- **Zoneless:** Angular v21 이상은 기본적으로 zoneless 변경 감지를 사용합니다. Signal 업데이트, 바인딩된 이벤트 리스너, `markForCheck` 같은 API가 알림을 제공합니다. 이전 버전이나 명시적으로 설정된 앱은 Zone.js를 쓸 수 있습니다. [Zoneless 변경 감지 API](https://angular.dev/api/core/provideZonelessChangeDetection)

Signals와 RxJS를 양자택일로 보지 마세요. Signals는 UI/애플리케이션 상태 읽기와 파생 값 계산을 단순화할 때 사용하고, 취소·시간 기반 연산자·WebSocket·복잡한 이벤트 조합에는 RxJS가 유용합니다. 상호 운용과 상태 소유권 경계를 분명히 정하세요.

## 3. RxJS와 비동기 작업

RxJS `Observable`은 구독할 수 있는 스트림의 정의이며 연산자로 값을 변환·조합합니다. Promise와 같지 않으며 구독 생명주기가 중요합니다.

시니어 수준 RxJS 결정 사항:

- 평탄화 연산자를 의도에 맞게 고릅니다. `switchMap`은 이전 내부 작업을 취소/교체하고, `concatMap`은 순서대로 대기시키며, `mergeMap`은 동시 실행하고, `exhaustMap`은 작업 중 새 입력을 무시합니다.
- 오류 처리 위치를 명확히 하세요. 장기 실행 스트림 바깥에서 오류를 잡으면 스트림 전체가 끝날 수 있습니다. 이후 이벤트도 계속 처리해야 한다면 요청별 내부 스트림에서 오류를 잡습니다.
- 구독은 컴포넌트/서비스 수명에 맞춰 종료합니다. `async` 파이프나 생명주기 인식 정리 패턴을 사용하세요.
- 중첩 구독을 피하고 스트림을 선언적으로 조합해 취소와 오류를 추적할 수 있게 합니다.
- `shareReplay`를 사용할 때는 캐시 수명, 초기화 동작, 오류 처리를 결정하세요. 값과 구독을 보유할 수 있습니다.
- 의도적으로 공유하지 않는 이상 여러 구독이 중복 HTTP 요청을 일으키지 않도록 합니다.
- 파이프라인을 읽기 쉽게 유지하세요. 상태 전이를 감추는 복잡한 체인보다 이름 붙인 함수 몇 개가 디버깅하기 쉬울 수 있습니다.

## 4. 백엔드 연동

### 일반적인 요청 경로

```text
Angular 컴포넌트 / 라우트
  → 파사드 또는 기능 서비스
  → HttpClient (인터셉터, 타입 지정 DTO)
  → HTTPS API (REST, GraphQL, RPC 게이트웨이)
  → 백엔드 서비스
```

`HttpClient`는 Angular의 공식 HTTP API입니다. 타입 지정 요청/응답 API, 인터셉터, RxJS 기반 조합을 지원합니다. 타입은 컴파일 시점의 계약이지 임의의 서버 응답을 런타임에 검증하지는 않습니다. [Angular HTTP 클라이언트](https://angular.dev/guide/http)

### REST, GraphQL, BFF

- **REST:** 리소스 중심 API와 HTTP 의미, 상태 코드, 캐시 동작, 페이지네이션, 명시적 스키마를 사용합니다.
- **GraphQL:** 스키마에서 필요한 필드를 선택해 과다/과소 조회를 줄일 수 있습니다. 쿼리 비용/깊이 제한, 리졸버 수준 권한 검사, 캐시 전략이 필요합니다.
- **BFF(Backend for Frontend):** API 집계, UI별 데이터 구성, 비밀 보호, 서버 세션 관리에 유용할 수 있습니다. 운영 책임이 늘어나므로 범용 잡동사니 서비스가 되지 않도록 합니다.
- OpenAPI나 스키마에서 API 클라이언트/타입을 생성하면 일관성이 좋아질 수 있습니다. 필요한 신뢰 경계에서는 런타임 검증도 추가합니다.

### HttpClient와 인터셉터

인터셉터는 상관관계 ID, 인증 헤더, 타임아웃 정책, 텔레메트리 같은 공통 처리를 담당할 수 있습니다. 동작을 예측 가능하게 유지하고 전역 인터셉터에 기능별 비즈니스 규칙을 넣지 마세요.

- 모든 요청을 무조건 재시도하지 않습니다. 안전한/멱등 읽기와 쓰기를 구분하고 일시적 오류에 제한된 지수형 백오프와 지터를 사용합니다.
- 기본적으로 토큰, 개인정보, 전체 요청/응답 본문을 기록하지 않습니다.
- 요청을 복제하거나 오류를 처리할 때 원래 요청 의미를 보존합니다.
- 인증 갱신 로직이 재귀 인터셉터 루프를 만들거나 갱신 요청을 중복 실행하지 않도록 합니다.
- 유효성 검사, 인증, 인가, 속도 제한, 오프라인/네트워크 실패, 서버 오류를 구분합니다.

### 인증과 브라우저 보안

- `HttpOnly`, `Secure`, 적절한 `SameSite` 설정을 가진 세션 쿠키는 JavaScript의 자격 증명 접근을 줄일 수 있지만 CSRF 방어와 올바른 교차 사이트 설정이 필요합니다.
- Bearer 토큰을 쓰면 저장 위치, 갱신, 만료, 폐기, XSS 노출을 명확히 정하세요. 로컬 저장소가 장기 비밀에 안전하다고 가정하지 않습니다.
- 인가 권한의 주체는 백엔드입니다. Angular 라우트 가드와 UI 숨김은 API 리소스를 보호하는 보안 통제가 아닙니다.
- 서버에서 CORS를 좁게 설정합니다. CORS는 브라우저 정책이지 인증이 아닙니다.
- 쿠키 인증 상태 변경에는 CSRF 방어를 적용하고, 안전한 템플릿·필요한 경우의 정화·Content Security Policy로 XSS를 방어합니다.
- 브라우저에 전달되는 환경 파일이나 번들에 서비스 비밀 자격 증명을 넣지 않습니다.

### 폼과 API 경계

Reactive Forms는 명시적인 폼 모델과 유효성 검사 상태를 제공하므로 복잡한 워크플로와 테스트 가능한 폼 로직에 유용합니다. 프런트엔드 검증은 사용자 편의를 위한 것이며 모든 입력은 백엔드에서 다시 검사해야 합니다. 큰 폼에서는 dirty/pristine 의미, 비동기 검증, 서버 필드 오류, 제출 멱등성을 정의하세요.

## 5. SSR, 성능, 프로덕션 품질

Angular는 클라이언트 렌더링, 서버 사이드 렌더링(SSR), 정적 사전 렌더링(SSG)을 지원하며, 하이드레이션으로 서버 렌더 HTML을 인터랙티브하게 만들 수 있습니다. SEO, 첫 콘텐츠 표시 시간, 개인화, 운영 비용에 따라 라우트별 전략을 선택하세요. [Angular 렌더링 전략](https://angular.dev/guide/routing/rendering-strategies)

시니어 SSR 점검 사항:

- 서버와 클라이언트 출력이 하이드레이션 불일치 없이 충분히 결정적이어야 합니다.
- SSR 중 플랫폼 가드나 적절한 추상화 없이 브라우저 전용 API에 접근하지 않습니다.
- 사용자별 데이터와 캐시는 요청 단위로 분리해 서버 요청 간 상태가 유출되지 않도록 합니다.
- 서버 전용 비밀이 브라우저 직렬화 경계를 넘지 않게 합니다.
- 서버 렌더 CPU, 캐시 변형, 쿠키/인증 경계, 백엔드 호출 확산을 고려합니다.
- SSR에는 안전한 HTTP 백엔드를 사용합니다. Angular 문서는 기본 fetch 백엔드를 권장하고 SSR 환경의 XHR을 경고합니다. [HttpClient 설정](https://angular.dev/guide/http/setup)

### 성능 개선 절차

1. 사용자 관점 목표를 정하고 라우트 번들, 상호작용 지연, API 시간, 렌더링, Core Web Vitals를 측정합니다.
2. 브라우저 도구와 Angular DevTools로 변경 감지 빈도, 큰 목록, DOM 크기, 긴 작업을 확인합니다.
3. 초기 작업을 줄이는 효과가 있을 때 라우트 기능을 지연 로드하고 중요하지 않은 코드를 늦춥니다.
4. 측정 결과 도움이 되는 경우 OnPush, Signals, 메모이제이션된 파생 값, 가상 스크롤을 사용합니다.
5. 이미지/폰트, 캐시, API 페이로드를 최적화하고 프런트엔드 CPU와 백엔드 지연을 구분합니다.
6. 저사양 기기와 느린 네트워크에서도 검증합니다.

### 테스트와 운영

- 서비스, 검증기, 순수 변환, RxJS 파이프라인을 단위 테스트합니다.
- 사용자 동작, 렌더링, 접근성 의미를 컴포넌트 테스트합니다.
- 제어된 백엔드/모의 시설로 HttpClient 동작을 테스트하고 실제 API 스키마와 계약/통합 테스트를 포함합니다.
- 로그인, 토큰 갱신, 라우트 가드, 오류, 폼 제출 등 주요 흐름을 브라우저 테스트합니다.
- 상관관계 ID가 있는 구조화 로그와 트레이스를 사용하고 개인정보·자격 증명 유출을 막습니다.
- 번들 크기, 접근성, 오류율, Web Vitals를 프로덕션 품질 신호로 다룹니다.

## 6. Angular의 강점과 절충점

### 강점

- 라우팅, DI, HTTP, 폼, 빌드 도구, 테스트 규칙을 공식 통합 프레임워크가 제공합니다.
- TypeScript 중심 설계와 명시적 의존성 연결은 대규모 팀과 장기 운영 애플리케이션에 적합합니다.
- Signals는 세밀한 반응형 상태를 제공하고 최신 Angular v21 이상은 기본 zoneless 변경 감지를 지원합니다.
- RxJS는 복잡한 비동기 데이터 흐름과 이벤트 조합에 강력합니다.
- Standalone 컴포넌트는 모듈 보일러플레이트를 줄이고 컴포넌트 의존성을 드러냅니다.
- 일관된 규칙, DI, 폼, 통합 플랫폼이 필요한 대규모 기업 애플리케이션에 잘 맞습니다.
- 라우트 요구에 따라 CSR, SSR, SSG 전략을 선택할 수 있습니다.

### 절충점

- 최소 UI 라이브러리보다 더 많은 프레임워크 개념과 규칙을 익혀야 합니다.
- RxJS 연산자, 구독, 오류 경계를 팀이 일관되게 다루지 않으면 유지보수가 어려워질 수 있습니다.
- DI 범위와 싱글턴 수명은 특히 SSR/멀티 테넌트 환경에서 상태 소유권을 감출 수 있습니다.
- 구형 앱에는 NgModule, Zone.js 가정, 이전 패턴과 최신 standalone/Signals API가 혼재해 마이그레이션 비용이 발생할 수 있습니다.
- 강한 규칙은 작거나 독특한 위젯에는 무겁게 느껴질 수 있습니다.
- Signals, RxJS, 폼, 변경 감지의 중복 상태 패턴을 막으려면 팀 지침이 필요합니다.

## 7. 시니어 Angular 면접 질문

### Q1. Signals와 RxJS 중 무엇을 선택하나요?

**좋은 답변:** 템플릿에서 읽는 동기 상태와 파생 값에는 Signals를 사용하고, 비동기 스트림, 취소, 이벤트 조합, 타이밍, 다중 소스 조율에는 RxJS를 사용합니다. 경계를 정의하고 불필요한 상호 변환을 피합니다. 생명주기, 오류, 스트림 공유/캐시 여부를 설명합니다.

### Q2. `switchMap`, `concatMap`, `mergeMap`, `exhaustMap`을 백엔드 사례로 설명하세요.

**좋은 답변:** `switchMap`은 최신 검색 우선처럼 이전 요청을 취소할 때, `concatMap`은 순서가 필요한 쓰기 작업을 직렬화할 때, `mergeMap`은 제한된 병렬 작업에, `exhaustMap`은 제출 중 중복 트리거를 무시할 때 적합합니다. 내부 HTTP 요청의 취소 지원과 안전한 서버 의미를 설명합니다.

### Q3. 루트 제공 서비스의 위험은 무엇인가요?

**좋은 답변:** 보통 애플리케이션 수명 동안 공유되므로 변경 가능한 사용자/세션 상태가 라우트 이후에도 남을 수 있고, SSR에서 요청 간 공유는 안전하지 않을 수 있습니다. 상태 수명에 맞는 범위를 선택하고 사용자별 SSR 상태를 요청 단위로 관리하며 동시 사용자 테스트를 합니다.

### Q4. NgModule 앱을 standalone 컴포넌트로 어떻게 옮기나요?

**좋은 답변:** Angular 호환성과 빌드/테스트 기준선을 확인한 다음 기능 단위로 점진 마이그레이션합니다. 의존성을 명시하고 라우팅/지연 로딩을 갱신하며 안전한 경우에만 모듈을 제거합니다. 프로바이더 범위, 테스트, 번들 동작을 검증하고 측정된 이점 없이 전면 재작성하지 않습니다.

### Q5. Zoneless 변경 감지에서는 무엇이 달라지나요?

**좋은 답변:** Angular가 비동기 작업 추적을 통한 Zone.js 스케줄링에 의존하지 않으므로 Signal, 바인딩 이벤트, 입력, `markForCheck` 같은 지원 메커니즘으로 상태 변경을 알려야 합니다. 기존 `NgZone` 가정과 테스트가 수동 강제 감지에만 의존하는지 확인하고 대상 버전/설정을 검증합니다.

### Q6. 인터셉터로 인증 토큰을 갱신할 때 어떻게 처리하나요?

**좋은 답변:** 범위가 분명한 인증 처리를 중앙화하고 재귀 갱신 호출을 막습니다. 동시 401 요청은 한 번의 갱신으로 조율하고, 실패 동작을 정의하며, 요청 멱등성을 보존하고 자격 증명을 기록하지 않습니다. 인가는 계속 백엔드가 강제합니다.

### Q7. Angular 라우트에 SSR과 CSR 중 무엇을 선택하나요?

**좋은 답변:** SEO, 첫 콘텐츠 시간, 개인화, 데이터 최신성, 캐시 가능성, 서버 용량, 배포 복잡성을 평가합니다. 빌드 시점 콘텐츠는 SSG, 초기 HTML이 필요한 요청별 콘텐츠는 SSR, 이점이 작고 인증된 내부 화면은 CSR을 고려합니다. 라우트별 영향을 측정합니다.

### Q8. `HttpClient.get<User>()`의 타입은 서버가 유효한 `User`를 반환했다는 증거가 아닌 이유는 무엇인가요?

**좋은 답변:** 제네릭은 TypeScript 컴파일 시점의 주장일 뿐 JSON은 런타임에서 신뢰할 수 없는 데이터입니다. 스키마 정확성/보안이 중요하면 런타임 검증을 하고, 생성 계약 및 통합 테스트를 활용하며 호환성 정책에 따라 필드 누락/추가/잘못된 값을 처리합니다.

## 8. 면접 준비 체크리스트

- 변경 감지와 API 지연을 구분한 성능 조사 사례를 설명합니다.
- DI/프로바이더 범위 결정과 그것이 보장한 상태 수명을 설명합니다.
- 프로덕션 RxJS 파이프라인의 취소/오류 처리 사례를 설명합니다.
- Signals의 역할과 대상 Angular가 zoneless인지 설명합니다.
- NgModule에서 standalone으로의 마이그레이션 또는 기능 경계 결정을 설명합니다.
- SSR/하이드레이션 절충점과 필요한 경우 요청 격리를 설명합니다.
- 인증, 인가, CORS, CSRF, 인터셉터가 전체 흐름에서 어떻게 작동하는지 설명합니다.
- Angular 기능과 백엔드 계약/제3자 패키지의 책임을 구분합니다.

## 참고 자료

- [Angular 컴포넌트 가이드](https://angular.dev/guide/components)
- [Angular 의존성 주입 가이드](https://angular.dev/essentials/dependency-injection)
- [Angular Signals 가이드](https://angular.dev/guide/signals)
- [Angular HTTP 클라이언트 가이드](https://angular.dev/guide/http)
- [Angular HTTP 클라이언트 설정](https://angular.dev/guide/http/setup)
- [Angular 렌더링 전략 가이드](https://angular.dev/guide/routing/rendering-strategies)
- [Angular Zoneless 변경 감지 API](https://angular.dev/api/core/provideZonelessChangeDetection)

---

*시니어 면접 학습 가이드입니다. Angular API와 기본값은 바뀔 수 있으므로 대상 Angular 버전과 마이그레이션 상태에서 동작을 확인하세요.*

## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** dependency injection·change detection 오류

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | Node/Angular CLI/TypeScript 지원 조합과 lock 확인 |
| 개발/통합·운영 진단 | ng build, browser console, Angular DevTools로 provider·render 원인 확인 |
| 장애 시 완화·복구 | provider scope·subscription lifecycle 수정, 이전 asset 복귀 |
| 종료 및 검수 | route·폼·권한·성능 회귀 테스트 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)

## Angular Professional — 폼·RxJS·데이터 화면

지원 Angular CLI 설치, ng new orders, ng add @angular/material. bootstrap providers provideHttpClient, 컴포넌트 imports ReactiveFormsModule/AsyncPipe. FormControl<T> 유형, valueChanges·Validators·RxJS switchMap 이전 HTTP 구독 해제, 내부 catchError로 스트림 유지. HttpInterceptor 승인 인증/trace, 무조건 재시도 금지. MatTable/MatSort/MatPaginator 서버 연결, 원격 페이지 client 필터 금지. signal 로컬 상태, Observable 비동기 스트림. OnPush·row id 추적, async pipe/takeUntilDestroyed 구독 정리. injector/CORS/중복 구독/change detection 진단.

### 구현 예제

```typescript
import {Component,inject} from "@angular/core";
import {AsyncPipe} from "@angular/common";
import {ReactiveFormsModule,FormControl} from "@angular/forms";
import {HttpClient} from "@angular/common/http";
import {debounceTime,distinctUntilChanged,switchMap,startWith,catchError,of,map} from "rxjs";
type Row={id:number;amountMinor:number};
@Component({selector:"app-orders",standalone:true,imports:[ReactiveFormsModule,AsyncPipe],
 template:`<label>Search <input [formControl]="q"></label>
 @if (state$ | async; as state) {
  <p role="alert">{{state.error}}</p>
  <table><tbody>@for(row of state.items; track row.id){
   <tr><td>{{row.id}}</td><td>{{row.amountMinor}}</td></tr>
  }</tbody></table>
 }`})
export class OrdersComponent {
 private http=inject(HttpClient);
 q=new FormControl("",{nonNullable:true});
 state$=this.q.valueChanges.pipe(startWith(""),debounceTime(300),distinctUntilChanged(),
   switchMap(q=>this.http.get<{items:Row[]}>("/api/orders",{params:{q}}).pipe(
     map(res=>({items:res.items,error:""})),
     catchError(()=>of({items:[] as Row[],error:"Request failed"})))));
}
```

### 공식 자료

- https://angular.dev/guide/http
- https://material.angular.io/components/table/overview
