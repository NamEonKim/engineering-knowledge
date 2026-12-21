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
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import {Component,inject} from "@angular/core";
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import {AsyncPipe} from "@angular/common";
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import {ReactiveFormsModule,FormControl} from "@angular/forms";
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import {HttpClient} from "@angular/common/http";
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import {debounceTime,distinctUntilChanged,switchMap,startWith,catchError,of,map} from "rxjs";
// DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
type Row={id:number;amountMinor:number};
// DOC: framework/decorator metadata가 class/lifecycle/route/불변 data 계약 연결.
@Component({selector:"app-orders",standalone:true,imports:[ReactiveFormsModule,AsyncPipe],
 template:`<label>Search <input [formControl]="q"></label>
 @if (state$ | async; as state) {
  <p role="alert">{{state.error}}</p>
  <table><tbody>@for(row of state.items; track row.id){
   <tr><td>{{row.id}}</td><td>{{row.amountMinor}}</td></tr>
  }</tbody></table>
 }`})
// DOC: 클래스/interface 정의, 내부 메서드·필드는 해당 타입 소속.
export class OrdersComponent {
 // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
 private http=inject(HttpClient);
 // DOC: 반응 state/control 초기화, framework 업데이트.
 q=new FormControl("",{nonNullable:true});
 // DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
 state$=this.q.valueChanges.pipe(startWith(""),debounceTime(300),distinctUntilChanged(),
   // DOC: endpoint·선택 취소/timeout 비동기 HTTP 요청.
   switchMap(q=>this.http.get<{items:Row[]}>("/api/orders",{params:{q}}).pipe(
     // DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
     map(res=>({items:res.items,error:""})),
     // DOC: 응답/비동기 오류 확인 후 결과 제공.
     catchError(()=>of({items:[] as Row[],error:"Request failed"})))));
// DOC: 현재 class/function/expression scope 종료.
}
```

### 공식 자료

- https://angular.dev/guide/http
- https://material.angular.io/components/table/overview


## TypeScript Axios로 검색·페이징·상세·파일·XLSX 직접 구현

승인 버전 axios 설치·lock. src/shared/api/screenApi.ts에 배치. 실습 API: GET /api/orders?page=1&size=25&q=...&sort=id&direction=asc, GET /api/orders/{id}, POST /api/documents multipart file, GET /api/documents/{id}/content, GET /api/orders/export(필터 전체, 제한), POST /api/orders/import multipart XLSX. 운영 서버 모든 인자 및 세션 검증, 쿠키 인증 쓰기 CSRF 헤더. 실습 비밀 전송 없음.

```typescript
// 프로젝트 의존 axios default import.
import axios from "axios";
// 공통 응답 DTO, 금액 최소단위 안전 정수.
export type Order = { id: number; customer: string; day: string; amountMinor: number };
// 허용 필드·1기반 페이지·정렬 enum, 런타임 서버 확인.
export type Filters = {
  page: number;
  size: number;
  q: string;
  sort: "id" | "customer" | "day" | "amountMinor";
  direction: "asc" | "desc";
};
// 페이지 전 total envelope.
export type PageResult = { items: Order[]; total: number };
// 기본 요청 값, 상태 업데이트 시 복사.
export const initialFilters: Filters = {
  page: 1,
  size: 25,
  q: "",
  sort: "id",
  direction: "asc",
};
// 상대 base·15초 ms timeout·JSON accept, 브라우저 비밀 없음.
const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: { Accept: "application/json" },
});
// 선택 AbortSignal 취소, Promise DTO 반환.
export async function getPage(filters: Filters, signal?: AbortSignal): Promise<PageResult> {
  // GET 두번째 config, params URL query 인코딩, signal 전달.
  const res = await api.get<PageResult>("/orders", { params: filters, signal });
  // 런타임 검증, TS generic만으로 HTTP 검증 아님.
  if (
    !Array.isArray(res.data.items) ||
    !Number.isSafeInteger(res.data.total) ||
    res.data.total < 0 ||
    !res.data.items.every(isOrder)
  )
    throw new Error("invalid response");
  // AxiosResponse 전체가 아닌 data 반환.
  return res.data;
  // 페이지 함수 종료.
}
// type predicate로 unknown 좁히기.
function isOrder(v: unknown): v is Order {
  // null/기본형 제외.
  if (typeof v !== "object" || v === null) return false;
  // 실제 DTO 단언 대신 unknown 필드 접근.
  const x = v as Record<string, unknown>;
  // 필수 응답 필드 모두 검증.
  return (
    typeof x.id === "number" &&
    Number.isSafeInteger(x.id) &&
    typeof x.customer === "string" &&
    typeof x.day === "string" &&
    typeof x.amountMinor === "number" &&
    Number.isSafeInteger(x.amountMinor)
  );
  // 검증 함수 종료.
}
// 정수 주문 ID 및 선택 취소 인자.
export async function getDetail(id: number, signal?: AbortSignal): Promise<Order> {
  // 잘못된 ID 지역 거부, 서버 객체 인가.
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("id");
  // 상세 GET 취소 및 unknown 응답.
  const { data } = await api.get<unknown>("/orders/" + id, { signal });
  // 검증 후 반환 타입 좁히기.
  if (!isOrder(data)) throw new Error("invalid detail");
  return data;
  // 상세 함수 종료.
}
// 브라우저 File 객체, multipart form helper.
function form(file: File) {
  // 실습 1 MiB 제한, 서버 독립 검증.
  if (file.size < 1 || file.size > 1024 * 1024) throw new Error("demo file limit");
  // 필드명·바이트·파일명 append, boundary 자동.
  const fd = new FormData();
  fd.append("file", file, file.name);
  return fd;
  // multipart helper 종료.
}
// 선택 진행률 callback 및 abort signal.
export async function uploadFile(
  file: File,
  signal?: AbortSignal,
  onProgress?: (percent: number) => void,
) {
  // POST FormData, config 진행률 loaded/total 알려진 경우.
  const res = await api.post<{ id: string; status: string }>("/documents", form(file), {
    signal,
    onUploadProgress: (e) => {
      if (e.total) onProgress?.(Math.round((e.loaded / e.total) * 100));
    },
  });
  // 응답 문서 ID 검증, 운영 격리 상태 폴링.
  if (typeof res.data.id !== "string") throw new Error("invalid document");
  return res.data;
  // 업로드 종료.
}
// 제한 다운로드 Blob 및 안전 고정 파일명.
function saveBlob(blob: Blob, filename: string) {
  // 임시 로컬 object URL, 원격 URL 아님.
  const url = URL.createObjectURL(blob);
  // 링크 생성·다운로드 시작·임시 DOM 제거.
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  // 브라우저 시작 뒤 object URL 해제.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  // 다운로드 helper 종료.
}
// 문서 ID는 metadata 키, 파일 경로 아님.
export async function downloadFile(id: string) {
  // ID path component 인코딩, blob 응답으로 JSON 파싱 금지.
  const r = await api.get("/documents/" + encodeURIComponent(id) + "/content", {
    responseType: "blob",
  });
  // 안전 고정 파일명, 운영 검증 Content-Disposition 처리 가능.
  saveBlob(r.data, "document");
  // 다운로드 종료.
}
// 필터 query 내보내기, 서버 제한 전체 결과 조회.
export async function exportXlsx(filters: Filters) {
  // GET export, XLSX 바이트, 서버 제한.
  const r = await api.get("/orders/export", { params: filters, responseType: "blob" });
  // CSV 확장자 변경 아닌 실제 XLSX.
  saveBlob(r.data, "orders.xlsx");
  // 내보내기 종료.
}
// 선택 workbook import, 확장자 확인 UX만.
export async function importXlsx(file: File) {
  // 조기 불일치 거부, backend 실제 내용·수식 검증.
  if (!file.name.toLowerCase().endsWith(".xlsx")) throw new Error("XLSX required");
  // workbook POST, 서버 행 검증·트랜잭션.
  const { data } = await api.post<{ imported: number }>("/orders/import", form(file));
  // 등록 건수 반환, 성공 후 새로고침.
  return data;
  // 가져오기 종료.
}
// pointer 이벤트, callback setter, 현재 px 폭.
export function beginResize(
  e: PointerEvent,
  onWidth: (width: number) => void,
  current: number,
  element?: HTMLElement,
) {
  // pointer capture로 handle 밖에서도 드래그.
  const target = element ?? (e.currentTarget as HTMLElement);
  const start = e.clientX;
  target.setPointerCapture(e.pointerId);
  // 80~600px 제한 후 다음 폭 전달.
  const move = (p: PointerEvent) =>
    onWidth(Math.max(80, Math.min(600, current + p.clientX - start)));
  // 끝/취소 handler 제거, 누수 방지.
  const end = () => {
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerup", end);
    target.removeEventListener("pointercancel", end);
  };
  // pointer 생명주기 등록, pointerup/cancel capture 해제.
  target.addEventListener("pointermove", move);
  target.addEventListener("pointerup", end);
  target.addEventListener("pointercancel", end);
  // 리사이즈 helper 종료.
}
```




## 화면 CSS 직접 작성 — 반응형 grid·가로세로 스크롤·modal·컬럼

src/shared/styles/grid.css. app shell/feature entry에서 한 번 import. .order-screen 범위로 selector 제한, CSS 변수/token, CSS module 또는 Angular encapsulation 사용; 전역 table/* reset 지양. Vue scoped CSS 로컬 selector, 공유 전역 CSS 명시 import. Flutter는 CSS 대신 ThemeData/BoxConstraints.

```css
/* CSS 변수·grid layout, min-width 0으로 부모 flex/grid 안 축소. */
.order-screen {
  --gap: 12px;
  --border: #cbd5e1;
  color: #1f2937;
  display: grid;
  gap: var(--gap);
  min-width: 0;
}
/* 좁은 화면 controls flex wrap. */
.order-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--gap);
}
/* font 상속 및 여백, 라벨 유지. */
.order-toolbar input,
.order-toolbar select,
.order-toolbar button {
  font: inherit;
  padding: 8px;
}
/* 하나의 scroll 컨테이너가 내용 초과 시 가로·세로 스크롤. */
.order-scroll {
  max-height: 440px;
  max-width: 100%;
  overflow: auto;
  border: 1px solid var(--border);
}
/* fixed layout colgroup 폭 적용, min-width 가로 스크롤 유발. */
.order-table {
  width: 100%;
  min-width: 680px;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
}
/* 셀 포맷·말줄임, 상세/타이틀 전체 값 노출. */
.order-table th,
.order-table td {
  padding: 10px;
  border-bottom: 1px solid var(--border);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: left;
}
/* 스크롤 내 헤더 고정, 불투명 배경. */
.order-table th {
  position: sticky;
  top: 0;
  background: #f1f5f9;
  z-index: 1;
}
/* sticky 요소 absolute 리사이즈 handle 기준. */
.order-table th {
  position: sticky;
}
/* 헤더 끝 handle, pointer 드래그, 해당 handle touch scroll 방지. */
.order-resize {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 10px;
  cursor: col-resize;
  touch-action: none;
}
/* 키보드 포커스 표시·outline 제거 금지. */
.order-table button:focus-visible,
.order-toolbar button:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}
/* 페이징 컨트롤 반응형 wrap. */
.order-pages {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
/* native dialog 화면 상대 최대폭. */
.order-detail {
  max-width: min(92vw, 560px);
  padding: 24px;
  border: 1px solid var(--border);
  border-radius: 8px;
}
/* 모달 backdrop, native showModal 배경 비활성. */
.order-detail::backdrop {
  background: rgb(0 0 0 / 45%);
}
/* 고대비 오류, 색상 단독 아닌 텍스트·alert role. */
.order-error {
  color: #991b1b;
}
/* 작은 화면 컨트롤·높이 변경, 컬럼 스크롤 유지. */
@media (max-width: 600px) {
  .order-toolbar {
    align-items: stretch;
  }
  .order-scroll {
    max-height: 360px;
  }
}
```

키보드 폭 조절 대안 range input을 각 예제에 제공, pointer handle은 보조. semantic table header·명시 label. 대량은 서버 페이징 및 grid 지원시 row virtualization.


## Angular standalone component·API 상태·업무 grid

Angular 17+ FormsModule·app proxy. Angular HttpClient 대안 provideHttpClient() 및 HttpParams.set; get<T>(url,{params,observe:"body"}), post(url,FormData,{reportProgress:true,observe:"events"}); switchMap 이전 HTTP 구독 해제. 예제 브라우저 공통 계약 위해 Axios 사용. 클릭 UI는 서버 인가 대체 불가.

```typescript
// component decorator·DOM·생명주기 interface.
import { Component, ElementRef, ViewChild, OnInit, OnDestroy } from "@angular/core";
// ngModel 양방향 바인딩.
import { FormsModule } from "@angular/forms";
// 공통 API·DTO import.
import {
  getPage,
  getDetail,
  uploadFile,
  downloadFile,
  exportXlsx,
  importXlsx,
  beginResize,
  initialFilters,
  type Filters,
  type Order,
} from "../../shared/api/screenApi";
// standalone·FormsModule, 상대 CSS, inline template literal 시작.
@Component({
  selector: "app-orders",
  standalone: true,
  imports: [FormsModule],
  styleUrls: ["../../shared/styles/grid.css"],
  template: ` <!-- feature root 및 toolbar. -->
    <section class="order-screen">
      <h2>Orders</h2>
      <div class="order-toolbar">
        <!-- 모델 단방향 + change 새 문자열 이벤트. -->
        <label>Search<input [ngModel]="filters.q" (ngModelChange)="search($event)" /></label>
        <!-- ngValue 숫자 option, 문자열 변환 오류 방지. -->
        <label
          >Size<select [ngModel]="filters.size" (ngModelChange)="setSize($event)">
            <option [ngValue]="10">10</option>
            <option [ngValue]="25">25</option>
            <option [ngValue]="50">50</option>
          </select></label
        >
        <!-- 폭 양방향 모델, export handler. -->
        <label>Width<input type="range" min="80" max="600" [(ngModel)]="width" /></label
        ><button (click)="download(true)">Export XLSX</button>
        <!-- 파일 change·문서 활성 조건. -->
        <label>Excel<input type="file" accept=".xlsx" (change)="files($event, true)" /></label
        ><label
          >Document<input
            type="file"
            accept=".png,.txt"
            (change)="files($event, false)" /></label
        ><button [disabled]="!doc" (click)="download(false)">Download</button>
      </div>
      <!-- Angular 문자열 escape·상태. -->
      <p role="status">{{ loading ? "Loading" : notice }}</p>
      <p role="alert" class="order-error">{{ error }}</p>
      <!-- 폭 px 바인딩, 공통 스크롤. -->
      <div class="order-scroll">
        <table class="order-table">
          <colgroup>
            <col style="width:90px" />
            <col [style.width.px]="width" />
            <col style="width:150px" />
            <col style="width:150px" />
            <col style="width:100px" />
          </colgroup>
          <!-- 정렬 이벤트·헤더 pointer resize. -->
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">
                <button (click)="sort()">Customer</button
                ><span
                  class="order-resize"
                  aria-hidden="true"
                  (pointerdown)="resize($event)"
                ></span>
              </th>
              <th scope="col">Day</th>
              <th scope="col">Amount</th>
              <th scope="col">Detail</th>
            </tr>
          </thead>
          <!-- Angular17+ @for id 추적·escape. -->
          <tbody>
            @for (row of rows; track row.id) {
              <tr>
                <td>{{ row.id }}</td>
                <td [title]="row.customer">{{ row.customer }}</td>
                <td>{{ row.day }}</td>
                <td>{{ row.amountMinor }}</td>
                <td><button (click)="show(row.id)">Open</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <!-- disabled 바인딩 및 마지막 페이지 getter. -->
      <div class="order-pages">
        <button [disabled]="filters.page <= 1 || loading" (click)="page(-1)">Previous</button
        ><span>{{ filters.page }} / {{ lastPage }}</span
        ><button [disabled]="filters.page * filters.size >= total || loading" (click)="page(1)">
          Next
        </button>
      </div>
      <!-- dialog template ref·조건 상세·native popup 닫기. -->
      <dialog #dialog class="order-detail" (close)="detail = null">
        <h3>Order detail</h3>
        @if (detail) {
          <p>{{ detail.customer }} — {{ detail.amountMinor }}</p>
        }
        <form method="dialog"><button>Close</button></form>
      </dialog>
    </section>`,
})
// 컴포넌트 lifecycle interface 구현.
export class OrdersComponent implements OnInit, OnDestroy {
  // 타입 상태 기본값, 전역 변경 없음.
  filters: Filters = { ...initialFilters };
  rows: Order[] = [];
  total = 0;
  loading = false;
  error = "";
  notice = "";
  width = 220;
  doc = "";
  detail: Order | null = null;
  // template ref 조회, view 생성 뒤 클릭 가능.
  @ViewChild("dialog") dialog!: ElementRef<HTMLDialogElement>;
  // 최신 요청·타이머 private 수명.
  private request?: AbortController;
  private detailRequest?: AbortController;
  private timer?: ReturnType<typeof setTimeout>;
  // template 마지막 페이지 getter.
  get lastPage() {
    return Math.max(1, Math.ceil(this.total / this.filters.size));
  }
  // 초기 component 조회.
  ngOnInit() {
    this.load();
  }
  // 타이머·진행 요청 정리.
  ngOnDestroy() {
    clearTimeout(this.timer);
    this.request?.abort();
    this.detailRequest?.abort();
  }
  // 검색 조건 갱신·페이지 초기화·조회.
  search(q: string) {
    this.filters = { ...this.filters, q, page: 1 };
    this.load();
  }
  // 타입 page size 변경.
  setSize(size: number) {
    this.filters = { ...this.filters, size, page: 1 };
    this.load();
  }
  // 상대 페이지 이동.
  page(delta: number) {
    this.filters = { ...this.filters, page: this.filters.page + delta };
    this.load();
  }
  // 허용 정렬·방향 toggle.
  sort() {
    const f = this.filters;
    this.filters = {
      ...f,
      sort: "customer",
      direction: f.sort === "customer" && f.direction === "asc" ? "desc" : "asc",
      page: 1,
    };
    this.load();
  }
  // pointer callback 폭 픽셀 대입.
  resize(e: PointerEvent) {
    beginResize(e, (n) => (this.width = n), this.width);
  }
  // debounce 및 이전 취소, 낡은 결과 방지, 기본 zone Angular에서 상태 갱신.
  load() {
    clearTimeout(this.timer);
    this.request?.abort();
    const c = new AbortController();
    this.request = c;
    this.loading = true;
    this.error = "";
    this.timer = setTimeout(async () => {
      try {
        const p = await getPage(this.filters, c.signal);
        if (!c.signal.aborted) {
          this.rows = p.items;
          this.total = p.total;
        }
      } catch {
        if (!c.signal.aborted) {
          this.error = "Load failed";
          this.rows = [];
          this.total = 0;
        }
      } finally {
        if (!c.signal.aborted) this.loading = false;
      }
    }, 250);
  }
  // 인가 상세, 최신 요청 우선, native dialog.
  async show(id: number) {
    this.detailRequest?.abort();
    const c = new AbortController();
    this.detailRequest = c;
    try {
      const item = await getDetail(id, c.signal);
      if (!c.signal.aborted) {
        this.detail = item;
        if (!this.dialog.nativeElement.open) this.dialog.nativeElement.showModal();
      }
    } catch {
      if (!c.signal.aborted) this.error = "Detail failed";
    }
  }
  // multipart import/upload, 진행률, 성공 후 조회.
  async files(e: Event, excel: boolean) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      if (excel) {
        const r = await importXlsx(file);
        this.notice = "Imported " + r.imported;
        this.load();
      } else {
        const r = await uploadFile(file, undefined, (n) => (this.notice = "Upload " + n + "%"));
        this.doc = r.id;
        this.notice = r.status;
      }
    } catch {
      this.error = "Upload failed";
    }
  }
  // 공통 모듈 필터 XLSX/객체 다운로드.
  async download(excel: boolean) {
    try {
      if (excel) await exportXlsx(this.filters);
      else await downloadFile(this.doc);
    } catch {
      this.error = "Download failed";
    }
  }
  // 컴포넌트 종료.
}
```

OnPush/zoneless Angular는 비동기 callback 후 signal 또는 markForCheck 사용, Angular HttpClient RxJS takeUntilDestroyed 적용. Angular Material MatTable+MatPaginator/MatSort pageIndex+1, 서버 total 별도.


## 기업 그리드·차트·UI 컴포넌트 생태계



### 업무 그리드와 차트 구현
컬럼 스키마(field/title/type/format/editor), 고유 행 키, 빈값/로딩/오류, 페이지 크기 제한, 선택·정렬·필터. 제한된 데이터 client-side, 대량·권한 필터 server-side. 가상 스크롤은 DOM 비용만 줄이며 네트워크 크기는 별도. 그룹·피벗 상용 기능 가능. 전체 엑셀은 화면 DOM 대신 서버 비동기 작업. 키보드·포커스·스크린리더·반응형 폭·컬럼 라벨.

GET /api/orders?page=1&size=25&sort=created_at&direction=desc → items,total. 대량 변경 데이터는 created_at,id 고유 tie-breaker 포함 keyset 커서. count 비용 크므로 근사치는 정확값으로 표시 금지. 차트 GET /api/orders/summary?from=2026-01-01&to=2026-02-01 → 일별 bucket,count,amountMinor; from 포함/to 미포함. 서버 업무 타임존 집계, 없는 날짜 0 채움 계약, 모르는 값은 빈값. 추세 line, 비교 bar, 구성 stacked; 그룹 많으면 파이 지양. 차트 dispose/resize/downsampling.

### 장애 대응
합계 불일치: 필터·권한·공통 API 계약; 페이지 중복: 안정 정렬·커서; 느린 화면: DOM과 DB 분리 프로파일·인덱스/explain; 차트 날짜 이동: 타임존·bucket; 이전 요청: 취소·generation guard; 메모리: widget/observer/구독 해제. 접근성 및 동일 권한으로 export 테스트.




## 문서 업로드·다운로드·리포트·API/DB 연동



### 아키텍처와 선택
웹/모바일 파일 선택 → FormData 또는 서명 업로드 → API 권한 → 격리 오브젝트 저장소 → 체크섬/악성코드 검사 → 메타데이터 트랜잭션 → READY → 권한 스트리밍/단기 서명 다운로드. 대용량 multipart/resumable, part checksum·만료·정리. 바이너리는 객체 저장소(작고 제한된 트랜잭션 요구는 BLOB 가능), 메타데이터 DB. 파일명·확장자·MIME·클라이언트 tenant 불신. 매 객체 접근 인가, 파일명 정제, 미신뢰 콘텐츠 attachment. 경로 탈출·zip 폭탄·매크로·SVG 활성 콘텐츠·CSV 수식 삽입 방지. actor/action/object 감사, 본문 로그 금지.

### HTTP 계약
| 메서드/경로 | 입력 | 출력 |
|---|---|---|
| POST /api/documents | multipart file+title, Idempotency-Key | 202: id,status=QUARANTINED |
| GET /api/documents/{id} | 권한 주체 | 메타데이터, 상태 |
| GET /api/documents/{id}/content | 권한 주체, 선택 Range | 200/206 stream, Content-Type, Content-Disposition |
| DELETE /api/documents/{id} | 권한·version | 204 또는 409 보존/충돌 |
| POST /api/reports | 허용 필터, CSV/XLSX/PDF | 202 job id |
| GET /api/reports/{id} | 소유자 또는 역할 | QUEUED/RUNNING/READY/FAILED |
| GET /api/orders | page,size,sort,direction,q | items,total |
| GET /api/orders/summary | from,to,timezone | 집계 items |

격리→검사→ready/rejected; 보고서 queued→running→ready/failed, 취소/보존. 업로드 멱등키 tenant+key 및 요청 fingerprint, 같은 키 다른 입력 충돌. 객체저장소와 SQL 커밋 원자성 없음; outbox 재조정으로 고아 객체/행 복구. Range 구현 시 정확한 Content-Range. chunk 스트리밍 및 길이 알면 설정, 힙 전체 파일 로딩 금지. 보고서 quota/동시성/snapshot, 생성 시각 표시. PDF는 통제 템플릿·임의 외부 URL 금지, XLSX Apache POI/openpyxl/streaming writer·수식 이스케이프, CSV 라이브러리로 quoting.

### 백엔드와 DB 연동
Spring MultipartFile + service + MyBatis mapper/JPA repository, InputStream 격리 스트리밍, 무제한 getBytes 금지. JDBC/JPA native SQL DB별 집계·DTO projection; @Version 또는 UPDATE WHERE version. Node busboy+pg, Python FastAPI UploadFile+SQLAlchemy 바인딩, ASP.NET Core IFormFile 크기 제한+EF Core, Go multipart reader+database/sql. 게이트웨이/앱 본문 제한, 객체 권한, worker 기한. tenant 인증 주체로부터 도출. 브라우저 DB 직접 접근 금지.

DB 스키마:


### 구현 예제

```sql
CREATE TABLE document (
  id varchar(64) PRIMARY KEY, tenant_id varchar(64) NOT NULL,
  object_key varchar(256) NOT NULL UNIQUE, original_name varchar(255) NOT NULL,
  sha256 char(64) NOT NULL, size_bytes bigint NOT NULL CHECK(size_bytes >= 0),
  status varchar(20) NOT NULL CHECK(status IN ('QUARANTINED','READY','REJECTED')),
  version bigint NOT NULL, created_at timestamp NOT NULL
);
CREATE INDEX doc_tenant_status ON document(tenant_id,status,created_at);
-- Bind parameters; tenant comes from authenticated principal.
SELECT object_key, original_name FROM document
WHERE id = :id AND tenant_id = :tenant AND status = 'READY';
-- For grid: allowlist sort field/direction before constructing SQL.
SELECT id, created_at, amount_minor FROM orders
WHERE tenant_id = :tenant
ORDER BY created_at DESC, id DESC
LIMIT :size OFFSET :offset;
-- PostgreSQL example; adapt timestamp and dialect to business timezone contract.
SELECT CAST(created_at AT TIME ZONE 'Asia/Seoul' AS date) AS bucket,
       COUNT(*) AS count, SUM(amount_minor) AS amount_minor
FROM orders
WHERE tenant_id=:tenant AND created_at >= :from AND created_at < :to
GROUP BY 1 ORDER BY 1;
```


### 공식 자료

- https://swagger.io/specification/
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Disposition
- https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html


### 장애 대응 및 검수

413: gateway/app 제한 비교; 415: 지원 파일/실제 시그니처; 429: quota; 스캔 대기: worker backlog·DLQ; 403/404: 객체별 tenant/role 검사; 다운로드 잘림: Content-Length/Range/proxy timeout; DB 행만 존재: outbox 재조정; 리포트 합계 불일치: snapshot/timezone/필터. 실제 파일 대신 합성 문서로 검증. 멀티테넌트 교차 접근, 중복 요청, 파일 삭제 보존 정책, 대용량 메모리, 네트워크 단절, 악성 입력, CSV 수식, 접근성 테스트. 복구 전 데이터/객체 체크섬 확인.

### OpenAPI 및 Swagger UI

`openapi.yaml` 계약을 사내 Swagger UI로 게시하고 고정 schema에서 TypeScript/Java client 생성, CI 호환성 검사. Try it out은 호출자의 테스트 인증 사용; 운영 변경 요청 비활성화 또는 RBAC 제한. multipart 최소 계약:

```yaml
openapi: 3.0.3
info: {title: Document API, version: 1.0.0}
paths:
  /api/documents:
    post:
      operationId: uploadDocument
      security: [{bearerAuth: []}]
      parameters:
        - in: header
          name: Idempotency-Key
          required: true
          schema: {type: string}
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              required: [file]
              properties:
                file: {type: string, format: binary}
                title: {type: string, maxLength: 255}
      responses:
        '202':
          description: Accepted for scanning
          content:
            application/json:
              schema:
                type: object
                required: [id, status]
                properties:
                  id: {type: string}
                  status: {type: string, enum: [QUARANTINED]}
        '403': {description: Forbidden}
        '409': {description: Idempotency conflict}
        '413': {description: File size exceeds limit}
components:
  securitySchemes:
    bearerAuth: {type: http, scheme: bearer}
```

RFC 9457 API 오류를 필드별 화면 메시지로 연결, trace ID 유지, 202/409 별도 상태 테스트. API 버전과 프론트 배포 독립; 선택 필드 추가 후 필수화.


## 기업 업무 화면 이벤트: 페이지 인입·메뉴·검색·대시보드

route/filter 상태·데이터 수명·선택·UI 전용 상태·업무 action 분리. 페이지 인입 route ID/URL filter 파싱 → 인가 조회 → widget 1회 초기화, 이탈 시 요청/timer/listener/chart 해제. 메뉴 업무 → 주문 → 상세: 안정 ID, parentId, route, permission key; 가시 2~3단계, breadcrumb·키보드·접기·deep link. cycle/orphan 검사, 메뉴 숨김은 API 인가 아님.

로컬 API GET /api/search?q=Kim&customer=Kim&customer=Lee&start=2026-01-01&end=2026-01-31&page=1&size=25&sort=id&direction=asc&mode=sql. multi select customer 반복, 날짜 ISO 업무 날짜(실습 양끝 포함). 응답 items,total,series(day,count,amountMinor),mode. chart/count는 현재 page가 아닌 전체 인가·필터 결과. Elastic/vector/hybrid 미도입 상태 실습 501; 가짜 결과 금지.

- SQL 정확/접두어: tenant/필터 bind, tenant/customer/id 또는 tenant/day/id 복합 B-tree, prefix collation/index 호환. contains scan 가능, PostgreSQL trigram/FTS 검토·EXPLAIN·p95·count 비용 측정.
- Elasticsearch: 서버 bool.filter tenant/date + multi_match field, 한글 analyzer/mapping, refresh 지연, PIT+search_after deep paging. 브라우저 index credential 금지.
- Vector DB: backend query embedding 모델·차원·metric 동일, topK/tenant metadata filter, 순위·score·출처, SQL 전체 count와 다름.
- Hybrid: lexical/vector rank 결합(RRF)·제한 topK rerank, 양쪽 tenant filter·deadline/저하 모드.
- 자동완성: 최소 입력 길이·IME guard·250~400ms debounce·abort+epoch·tenant/filter/version cache·쓰기 무효화. SQL/Elastic cursor/vector topK 페이지 의미 다름.
- 대시보드: KPI 집계 API·bar 비교·line 추세·chart click filter·독립 오류/로딩·시간대/스냅샷 시간. 현재 DOM 페이지 합산 금지. ResizeObserver/프레임워크 크기 hook·scroll throttle·가상화·point 제한·키보드/라벨.
- 리포트: POST /api/reports → 202 job ID, GET /api/reports/{id} backoff polling·이탈 취소·READY 인가 binary URL. 공통 filter 모델 및 metadata/audit, private bucket, 브라우저 DB credential 금지.
공식: https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-multi-match-query · https://www.elastic.co/docs/reference/query-languages/querydsl



ng add @angular/material, MatTable/MatSort/MatPaginator 서버 페이지 명시. Angular HttpClient provideHttpClient·RxJS switchMap은 framework-native Axios 대안, 아래 HttpClient. /api proxy 설정.


### Angular 클래스·FormGroup·HttpClient·chart

```typescript
// component metadata/lifecycle DI.
import {
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnInit,
  OnDestroy,
  inject,
} from "@angular/core";
// native HTTP·불변 params.
import { HttpClient, HttpParams } from "@angular/common/http";
// 타입 form 이벤트/module.
import { FormBuilder, ReactiveFormsModule } from "@angular/forms";
// Material table module.
import { MatTableModule } from "@angular/material/table";
// Paginator module/event DTO.
import { MatPaginatorModule, type PageEvent } from "@angular/material/paginator";
// 정렬 directive/event.
import { MatSortModule, type Sort } from "@angular/material/sort";
// 반응 요청 pipeline.
import { catchError, debounceTime, Subject, switchMap, of } from "rxjs";
// subscription component lifecycle.
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
// Chart.js 연동.
import { Chart, registerables } from "chart.js";
// chart 등록 1회.
Chart.register(...registerables);
// grid DTO.
type Row = { id: number; customer: string; day: string; amountMinor: number };
// 일별 집계 DTO.
type Point = { day: string; count: number; amountMinor: number };
// HTTP 응답 envelope.
type Result = { items: Row[]; total: number; series: Point[] };
// standalone import·외부 template.
@Component({
  selector: "app-advanced-orders",
  standalone: true,
  imports: [ReactiveFormsModule, MatTableModule, MatSortModule, MatPaginatorModule],
  templateUrl: "./advanced-orders.html",
})
// 페이지 lifecycle interface.
export class AdvancedOrdersComponent implements OnInit, AfterViewInit, OnDestroy {
  // HttpClient DI·bootstrap provideHttpClient.
  private http = inject(HttpClient);
  // DestroyRef 자동 구독 취소.
  private destroy = inject(DestroyRef);
  // non-nullable 타입 FormBuilder.
  private fb = inject(FormBuilder).nonNullable;
  // typed reactive form·multi 배열.
  filters = this.fb.group({
    q: "",
    mode: "sql",
    customers: this.fb.control<string[]>([]),
    combo: "",
    start: "",
    end: "",
  });
  // MatPaginator 0기반·폭 px.
  page = 0;
  size = 25;
  sort = "id";
  direction = "asc";
  width = 220;
  // 데이터/UI 상태.
  rows: Row[] = [];
  points: Point[] = [];
  total = 0;
  error = "";
  busy = false;
  detail: Row | null = null;
  // Material 컬럼 배열.
  columns = ["customer", "day", "amountMinor"];
  // Subject 검색 trigger.
  private reload$ = new Subject<void>();
  // view init 후 #chart ref.
  @ViewChild("chart") canvas!: ElementRef<HTMLCanvasElement>;
  // native 상세 dialog ref.
  @ViewChild("detailDialog") dialog!: ElementRef<HTMLDialogElement>;
  // component 소유 chart.
  private chart?: Chart<"bar", number[], string>;
  // 페이지 인입 hook.
  ngOnInit() {
    // form 변경 emit·page reset·조회.
    this.filters.valueChanges.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      this.page = 0;
      this.reload();
    });
    // debounce·새 요청 시 이전 HTTP observable 취소.
    this.reload$
      .pipe(
        debounceTime(300),
        switchMap(() => {
          // 로딩·오류 초기화.
          this.busy = true;
          this.error = "";
          // 타입 form 값·multi array.
          const f = this.filters.getRawValue();
          // HttpParams 불변·반환 인스턴스·페이지 변환.
          let params = new HttpParams()
            .set("q", f.q)
            .set("mode", f.mode)
            .set("start", f.start)
            .set("end", f.end)
            .set("page", this.page + 1)
            .set("size", this.size)
            .set("sort", this.sort)
            .set("direction", this.direction);
          // multi select 반복 key.
          for (const c of f.customers) params = params.append("customer", c);
          // combo 필터 추가.
          if (f.combo) params = params.append("customer", f.combo);
          // 타입 GET·개별 오류 복구, 바깥 stream 유지.
          return this.http.get<Result>("/api/search", { params }).pipe(
            catchError(() => {
              this.error = "Search unavailable";
              return of({ items: [], total: 0, series: [] });
            }),
          );
          // 최신 결과만·destroy 자동 정리.
        }),
        takeUntilDestroyed(this.destroy),
      )
      .subscribe((data) => {
        this.rows = data.items;
        this.total = data.total;
        this.points = data.series;
        this.busy = false;
        this.draw();
      });
    // 첫 조회 trigger.
    this.reload();
    // init 종료.
  }
  // DOM mount·canvas 준비.
  ngAfterViewInit() {
    // chart 클릭 calendar form patch·조회.
    this.chart = new Chart(this.canvas.nativeElement, {
      type: "bar",
      data: { labels: [], datasets: [{ label: "Orders", data: [] }] },
      options: {
        onClick: (_, elements) => {
          const p = this.points[elements[0]?.index];
          if (p) this.filters.patchValue({ start: p.day, end: p.day });
        },
      },
    });
    // view 이전 응답 렌더.
    this.draw();
    // view init 종료.
  }
  // chart 종료·RxJS 자동 해제.
  ngOnDestroy() {
    this.chart?.destroy();
  }
  // 검색 버튼 trigger.
  reload() {
    this.reload$.next();
  }
  // 전체 form·page 초기화.
  reset() {
    this.filters.reset();
    this.page = 0;
    this.reload();
  }
  // paginator 타입 인자.
  onPage(event: PageEvent) {
    this.page = event.pageIndex;
    this.size = event.pageSize;
    this.reload();
  }
  // MatSort active/direction·빈값 기본.
  onSort(event: Sort) {
    this.sort = event.active || "id";
    this.direction = event.direction || "asc";
    this.page = 0;
    this.reload();
  }
  // 컬럼 폭 clamp.
  onResize(px: number) {
    this.width = Math.max(80, Math.min(600, px));
  }
  // scroll 좌표·무거운 로직 rAF throttle.
  onScroll(event: Event) {
    const e = event.currentTarget as HTMLElement;
    e.dataset.pos = e.scrollLeft + "," + e.scrollTop;
  }
  // 타입 HTTP 상세·modal·destroy 취소, 연속 click switchMap 추가.
  open(id: number) {
    this.http
      .get<Row>("/api/orders/" + id)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (r) => {
          this.detail = r;
          if (!this.dialog.nativeElement.open) this.dialog.nativeElement.showModal();
        },
        error: () => (this.error = "Detail unavailable"),
      });
  }
  // label/data chart 갱신·집계 API.
  private draw() {
    if (!this.chart) return;
    this.chart.data.labels = this.points.map((p) => p.day);
    this.chart.data.datasets[0].data = this.points.map((p) => p.count);
    this.chart.update("none");
  }
  // component class 종료.
}
```


### Angular Material template: 이벤트·calendar·컨트롤·페이지

```html
<!-- breadcrumb route depth. -->
<nav aria-label="Breadcrumb">Operations / Orders</nav>
<!-- reactive form group submit. -->
<form [formGroup]="filters" (ngSubmit)="reload()">
  <!-- text control valueChanges. -->
  <input formControlName="q" aria-label="Search" />
  <!-- 단일 select form. -->
  <select formControlName="mode" aria-label="Engine">
    <option>sql</option>
    <option>elastic</option>
    <option>vector</option>
    <option>hybrid</option>
  </select>
  <!-- multi select 배열. -->
  <select multiple formControlName="customers" aria-label="Customers">
    <option>Kim</option>
    <option>Lee</option>
  </select>
  <!-- 편집 native combo/list. -->
  <input
    formControlName="combo"
    list="angular-customers"
    aria-label="Customer combo"
  /><datalist id="angular-customers">
    <option value="Kim"></option>
    <option value="Lee"></option>
  </datalist>
  <!-- ISO date calendar. -->
  <input type="date" formControlName="start" aria-label="From" /><input
    type="date"
    formControlName="end"
    aria-label="To"
  />
  <!-- submit·reset action. -->
  <button type="submit">Search</button><button type="button" (click)="reset()">Reset</button>
  <!-- form 종료. -->
</form>
<!-- 숫자 range·키보드 폭. -->
<input
  #w
  type="range"
  min="80"
  max="600"
  [value]="width"
  (input)="onResize(w.valueAsNumber)"
  aria-label="Column width"
/>
<!-- 가로세로 scroll event. -->
<div style="overflow: auto; max-height: 400px" (scroll)="onScroll($event)">
  <!-- Material 서버 정렬·부분 페이지 client filter 금지. -->
  <table
    mat-table
    [dataSource]="rows"
    matSort
    (matSortChange)="onSort($event)"
    style="min-width: 800px; table-layout: fixed"
  >
    <!-- 헤더 정렬/폭·행 상세 click. -->
    <ng-container matColumnDef="customer"
      ><th mat-header-cell *matHeaderCellDef mat-sort-header [style.width.px]="width">
        Customer
      </th>
      <td mat-cell *matCellDef="let row">
        <button (click)="open(row.id)">{{row.customer}}</button>
      </td></ng-container
    >
    <!-- 날짜 컬럼. -->
    <ng-container matColumnDef="day"
      ><th mat-header-cell *matHeaderCellDef mat-sort-header>Day</th>
      <td mat-cell *matCellDef="let row">{{row.day}}</td></ng-container
    >
    <!-- 금액 숫자 컬럼. -->
    <ng-container matColumnDef="amountMinor"
      ><th mat-header-cell *matHeaderCellDef mat-sort-header>Amount</th>
      <td mat-cell *matCellDef="let row">{{row.amountMinor}}</td></ng-container
    >
    <!-- sticky 헤더·컬럼 목록. -->
    <tr mat-header-row *matHeaderRowDef="columns; sticky: true"></tr>
    <tr mat-row *matRowDef="let row; columns: columns"></tr>
    <!-- grid 종료. -->
  </table>
  <!-- scroll 종료. -->
</div>
<!-- 서버 full count·event DTO. -->
<mat-paginator
  [length]="total"
  [pageIndex]="page"
  [pageSize]="size"
  [pageSizeOptions]="[10,25,50]"
  (page)="onPage($event)"
></mat-paginator>
<!-- chart view ref. -->
<canvas #chart aria-label="Daily orders"></canvas>
<!-- 오류 메시지. -->
<p role="alert">{{error}}</p>
<!-- 상세 popup·close form. -->
<dialog #detailDialog>
  <p>{{detail?.customer}}</p>
  <form method="dialog"><button>Close</button></form>
</dialog>
```


### 이벤트 검증 체크리스트

인입/이탈·빠른 route 변경·click/double-click·pointerdown/move/up/cancel·Enter/Escape/Tab·focus/blur·compositionstart/end(한글 IME)·input/change/submit/reset·checkbox/multi select·dropdown/combo·날짜 범위 오류/빈값·첫/마지막 페이지·정렬 양방향·폭 min/max·가로세로 scroll/가상화·loading/error/empty/stale·chart drill-down/resize·upload progress/cancel·download·import/export·dashboard 전체 합계·tenant 일치. API 단위 테스트만으로 프레임워크/런타임 UI E2E 통과 가정 금지.


### Angular Router route·입력 이벤트 메서드

```typescript
// standalone component 의존성.
import { Component, DestroyRef, inject, OnInit } from "@angular/core";
// route stream·navigate·nested link/outlet.
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from "@angular/router";
// 생명주기 자동 unsubscribe.
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
// nested route link/outlet.
@Component({
  selector: "app-order-route",
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: "<a routerLink='/orders'>Orders</a><router-outlet></router-outlet>",
})
// route 메서드.
export class OrderRoute implements OnInit {
  // ActivatedRoute 상태.
  private route = inject(ActivatedRoute);
  // Router 서비스.
  private router = inject(Router);
  // 생명주기 취소.
  private destroy = inject(DestroyRef);
  // 클래스 UI 상태.
  value = "";
  focused = false;
  // 인입/parameter stream·누수 방지.
  ngOnInit() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroy)).subscribe((p) => {
      const id =
        p.get("id"); /* validate id; use switchMap with HTTP detail in real component */
    });
  }
  // route segment 배열·ID.
  goDetail(id: number) {
    void this.router.navigate(["/orders", id]);
  }
  // focus event.
  onFocus() {
    this.focused = true;
  }
  // blur trim.
  onBlur() {
    this.focused = false;
    this.value = this.value.trim();
  }
  // Escape 초기화.
  onKey(e: KeyboardEvent) {
    if (e.key === "Escape") this.value = "";
  }
  // route class 종료.
}
```


메뉴 depth는 검증 route tree, Angular Material MatSidenav·MatNavList·MatExpansionPanel/MatTree, routerLink/routerLinkActive·@for stable ID. route guard redirect 가능, API 별도 인가.


## 리포트 생성 버튼, 비동기 상태 조회 및 XLSX 다운로드 실습

로컬 `hands-on-labs/professional-screen/server.py` 를 실행한다. POST /api/reports는 검증된 검색조건으로 최대 1,000개의 테넌트 범위 전체 행을 스냅샷하여 작업을 등록하고 202 및 id를 반환한다. GET /api/reports/{id}에서 QUEUED/RUNNING/READY/FAILED 상태를 확인하고, READY일 때 GET /api/reports/{id}/content에서 XLSX를 받는다. 동일한 Idempotency-Key와 동일한 필터는 같은 작업을 반환하며 다른 필터는 409를 반환한다. 화면 이탈 시 로컬 폴링만 중단한다(서버 작업 취소와 구분). 최대 16개 작업의 메모리 기반 실습이며 서버 재시작 시 소멸한다. CSV/PDF, 지속성 큐, 실제 인증·권한·보존 기간은 별도 운영 구현이 필요하다. Elastic/vector 모드 리포트는 연결되지 않은 SQL 리포트로 대체하지 않는다.

### 공통 API 클래스·DTO와 상태 폴링 메서드

다음 파일을 화면 컴포넌트와 같은 모듈 경로에 저장한다.
`report-client.ts`

```typescript
// Report request DTO accepts explicit filters only; tenant is server-derived.
export type ReportFilters = {
  format: "XLSX";
  q: string;
  customers?: string[];
  start?: string;
  end?: string;
  sort?: "id" | "customer" | "day" | "amountMinor";
  direction?: "asc" | "desc";
};
// Poll response DTO; READY is the only downloadable state.
export type ReportStatus = "QUEUED" | "RUNNING" | "READY" | "FAILED";
type Job = { id: string; status: ReportStatus };

// Runtime validation at the HTTP boundary, not merely a TypeScript cast.
function parseJob(value: unknown): Job {
  if (!value || typeof value !== "object")
    throw new Error("Invalid job response");
  const job = value as Record<string, unknown>;
  // Reject unexpected IDs and statuses before constructing an API path.
  if (
    typeof job.id !== "string" ||
    !/^[0-9a-f-]{36}$/.test(job.id) ||
    !["QUEUED", "RUNNING", "READY", "FAILED"].includes(String(job.status))
  ) {
    throw new Error("Invalid job response");
  }
  return { id: job.id, status: job.status as ReportStatus };
}

// Request helper propagates HTTP errors; credentials remain same-origin.
async function json(path: string, init: RequestInit): Promise<unknown> {
  const response = await fetch(path, { credentials: "same-origin", ...init });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}

// Abort-aware delay: remove listener whether the timer fires or is cancelled.
function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason);
      return;
    }
    const stop = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      resolve();
    }, ms);
    signal.addEventListener("abort", stop, { once: true });
  });
}

// Class isolates API mechanics from component state and prevents duplicate POST retries.
export class ReportClient {
  async createAndWait(
    filters: ReportFilters,
    idempotencyKey: string,
    signal: AbortSignal,
    onStatus: (status: ReportStatus) => void,
  ): Promise<string> {
    // Bound the overall wait, including network calls, to 60 seconds.
    const deadline = AbortSignal.any([signal, AbortSignal.timeout(60_000)]);
    // POST once; if user retries an ambiguous response, reuse the same key.
    let job = parseJob(
      await json("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(filters),
        signal: deadline,
      }),
    );
    const path = "/api/reports/" + encodeURIComponent(job.id);
    // Only poll the accepted ID; bound delay and total waiting time.
    let delay = 250;
    while (true) {
      onStatus(job.status);
      if (job.status === "READY") return path + "/content";
      if (job.status === "FAILED") throw new Error("Report failed");
      await wait(delay, deadline);
      delay = Math.min(2000, delay * 2);
      const update = parseJob(await json(path, { signal: deadline }));
      if (update.id !== job.id) throw new Error("Mismatched report ID");
      job = update;
    }
  }
}

// Same-origin download path only; server authorizes again and sets attachment.
export function downloadReport(path: string): void {
  if (!/^\/api\/reports\/[0-9a-f-]{36}\/content$/.test(path)) {
    throw new Error("Invalid report path");
  }
  const anchor = document.createElement("a");
  anchor.href = path;
  anchor.download = "report.xlsx";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}
```
### 프레임워크 컴포넌트 및 등록 방법
`report-button.component.ts`

```typescript
import { Component, DestroyRef, inject, input, signal } from "@angular/core";
import {
  ReportClient,
  downloadReport,
  type ReportFilters,
} from "./report-client";

// Standalone component exposes filter input and independent report state.
@Component({
  selector: "app-report-button",
  standalone: true,
  template: `
    <button [disabled]="busy()" (click)="start()">Generate report</button>
    <button [disabled]="!busy()" (click)="stop()">Stop waiting</button>
    <output aria-live="polite">{{ status() }}</output>
  `,
})
export class ReportButtonComponent {
  filters = input.required<ReportFilters>();
  status = signal("");
  busy = signal(false);
  private active?: AbortController;
  private retry = { fingerprint: "", key: "" };

  constructor() {
    // Tie request cancellation to route/component teardown.
    inject(DestroyRef).onDestroy(() => this.active?.abort());
  }

  async start() {
    if (this.active) return;
    const fingerprint = JSON.stringify(this.filters());
    if (this.retry.fingerprint !== fingerprint || !this.retry.key) {
      this.retry = { fingerprint, key: crypto.randomUUID() };
    }
    const controller = new AbortController();
    this.active = controller;
    this.busy.set(true);
    try {
      const path = await new ReportClient().createAndWait(
        JSON.parse(fingerprint) as ReportFilters,
        this.retry.key,
        controller.signal,
        (state) => {
          if (!controller.signal.aborted) this.status.set(state);
        },
      );
      if (!controller.signal.aborted) {
        downloadReport(path);
        this.retry.key = "";
        this.status.set("Report downloaded");
      }
    } catch {
      if (!controller.signal.aborted)
        this.status.set("Report failed; retry safely");
    } finally {
      if (this.active === controller) {
        this.active = undefined;
        if (!controller.signal.aborted) this.busy.set(false);
      }
    }
  }

  // Stop local polling; no false claim that a backend task was cancelled.
  stop() {
    this.active?.abort();
    this.active = undefined;
    this.busy.set(false);
    this.status.set("Stopped waiting; server job may continue");
  }
}
```

```typescript
// Add ReportButtonComponent to the parent's standalone imports array.
// In the parent template bind its input, e.g.:
// <app-report-button [filters]="reportFilters()" />
// The parent's computed signal converts current filters into a typed DTO.
reportFilters = computed<ReportFilters>(() => ({
  format: "XLSX",
  q: this.filters.controls.q.value,
  customers: this.filters.controls.customers.value,
  start: this.filters.controls.start.value,
  end: this.filters.controls.end.value,
}));
```

검증: 준비/실행/실패/재시도/화면 이탈과 테넌트 격리, 다운로드 응답 및 실제 저장 파일 검증. Flutter의 실제 SDK 빌드와 플랫폼별 파일 저장은 별도로 테스트한다.


### SQL / Elasticsearch / Vector DB 검색 어댑터 연결

화면 이벤트 코드는 기존 `mode` 파라미터를 사용한다. 인증된 API 서버가 mode 별 어댑터를 선택하고, SQL은 bind parameter와 인덱스, Elasticsearch는 text/keyword/date mapping 및 tenant/date filter, Vector DB는 서버 임베딩 모델과 tenant payload filter를 적용한다. Elasticsearch 운영 환경에서는 서버가 신뢰할 수 있는 endpoint와 서비스 계정으로 검색 요청을 전송하고 PIT + search_after를 서명된 cursor로 소유한다. Qdrant 예시는 실제 in-memory collection에서 동작하며 고정된 합성 벡터를 사용한다. Hybrid는 중복된 ID를 RRF로 결합한 후 원본 DB에서 권한을 재검증한다. 외부 Elasticsearch 클러스터 및 embedding API는 이 실습에 연결되어 있지 않으며 화면 API는 미설정 mode에 501을 반환한다. 검색 방식별 total/score/cursor의 의미를 동일하게 가정하지 않는다.

`hands-on-labs/professional-screen/search_adapters.py`

```python
"""Search adapter contracts; SQL screen API stays separate from unconfigured services."""
from datetime import date


def elastic_body(tenant, query, start, end, customers, after=None, size=25):
    # Tenant is derived from authenticated server identity, not a browser parameter.
    if not tenant or len(query) > 100 or not 1 <= size <= 100 or len(customers) > 20:
        raise ValueError("invalid search")
    first = date.fromisoformat(start)
    last = date.fromisoformat(end)
    if first > last or (last-first).days > 365:
        raise ValueError("invalid date range")
    # Mapping contract: tenant_id/customer.keyword are keyword, day is date,
    # order_id is a unique sortable numeric field, customer/body are text.
    filters = [
        {"term": {"tenant_id": tenant}},
        {"range": {"day": {"gte": start, "lte": end}}},
    ]
    if customers:
        filters.append({"terms": {"customer.keyword": list(customers)}})
    must = [{"multi_match": {"query": query, "fields": ["customer", "body"]}}] if query else [
        {"match_all": {}}
    ]
    body = {
        "query": {"bool": {"filter": filters, "must": must}},
        "size": size,
        # Stable tie-breaker for server-owned PIT + search_after cursor.
        "sort": [{"_score": "desc"}, {"order_id": "asc"}],
        "track_total_hits": True,
        "aggs": {"daily": {
            "date_histogram": {"field": "day", "calendar_interval": "day"},
            "aggs": {"amountMinor": {"sum": {"field": "amount_minor"}}},
        }},
    }
    # Decode/validate signed server cursor with PIT, tenant and filter fingerprint first.
    if after is not None:
        if not isinstance(after, list) or len(after) != 2:
            raise ValueError("invalid cursor")
        body["search_after"] = after
    return body


def vector_hits(client, tenant, embedding, customers, top_k=25):
    # The server embeds search text with exactly the indexed model/dimension.
    from qdrant_client import models
    if not tenant or not 1 <= top_k <= 100 or len(customers) > 20:
        raise ValueError("invalid vector search")
    # Apply tenant constraint before nearest-neighbour ranking.
    must = [models.FieldCondition(key="tenant_id", match=models.MatchValue(value=tenant))]
    if customers:
        must.append(models.FieldCondition(key="customer", match=models.MatchAny(any=list(customers))))
    response = client.query_points(
        collection_name="orders",
        query=embedding,
        query_filter=models.Filter(must=must),
        limit=top_k,
        with_payload=True,
    )
    # A vector top-k result is not an exact total of all SQL rows.
    return [point.id for point in response.points]


def reciprocal_rank_fusion(lexical, semantic, top_k=25, k=60):
    # Merge already tenant-filtered lists of IDs; each input is a bounded ranking.
    scores = {}
    for ranking in (lexical, semantic):
        for rank, item in enumerate(dict.fromkeys(ranking), 1):
            scores[item] = scores.get(item, 0.0) + 1.0 / (k + rank)
    # Deterministic tie breaker; re-authorize and hydrate IDs through source database.
    return sorted(scores, key=lambda item: (-scores[item], str(item)))[:top_k]
```
