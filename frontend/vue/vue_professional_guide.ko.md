# Vue Frontend Professional Guide

[English](vue_professional_guide.md)

## 보존된 기존 심화 원문

## Vue 시니어 프론트엔드 엔지니어 면접 가이드

> Vue의 반응성/컴포넌트 모델, Composition API, 상태 관리, SSR, 백엔드 연동, 장단점, 면접 질문을 다루는 시니어 수준 가이드입니다.

## 1. Vue의 설계와 핵심 개념

Vue는 사용자 인터페이스를 만드는 점진적 JavaScript 프레임워크입니다. 기존 페이지의 일부를 보강하거나 완전한 애플리케이션 기반으로 사용할 수 있습니다. 단일 파일 컴포넌트(SFC)는 `.vue` 파일에서 템플릿, 스크립트, 스타일을 함께 두며 빌드 도구가 컴파일하는 방식이 일반적입니다.

시니어 지원자는 Vue의 두 API를 모두 이해해야 합니다.

- **Options API:** `data`, `computed`, `methods`, 생명주기 훅 같은 옵션으로 컴포넌트 관심사를 구성합니다. 지원이 유지되며 점진 도입에 접근하기 쉽습니다.
- **Composition API:** `ref`, `reactive`, `computed`, `watch`, composable 같은 함수로 기능별 로직을 구성합니다. 복잡한 컴포넌트에서 로직 재사용과 TypeScript 추론을 확장하기 쉽습니다.
- **`<script setup>`:** SFC에서 Composition API 보일러플레이트를 줄이는 컴파일 시점 문법입니다.
- **Vue 생태계:** Vue 코어는 렌더링/반응성을 다룹니다. 라우팅, 전역 상태, SSR, 앱 스캐폴딩은 필요에 따라 Vue Router, Pinia, Nuxt 같은 상위 프레임워크/도구가 제공합니다.

## 2. 반응성과 렌더링

### 반응형 기본 요소

- `ref(value)`는 반응형 참조를 만듭니다. 스크립트에서는 `.value`로 읽고 갱신하며 템플릿은 일반적인 경우 ref를 자동 언래핑합니다.
- `reactive(object)`는 객체의 반응형 프록시를 반환합니다.
- `computed()`는 추적한 의존성이 바뀔 때 갱신되는 캐시 파생 값을 만듭니다.
- `watch()`와 `watchEffect()`는 반응형 의존성 변경에 따라 부수 효과를 실행합니다. 파생 상태 대체가 아니라 동기화에 사용합니다.
- `toRef`/`toRefs`는 반응형 객체의 속성을 내보낼 때 반응성을 보존할 수 있습니다. 원시값 속성을 직접 구조 분해하면 프록시 추적과 연결이 끊길 수 있습니다.

시니어 고려사항:

- Vue는 반응형 값이 읽히는 위치에서 의존성을 추적하고 값이 바뀌면 업데이트를 발생시킵니다. 어떤 접근이 추적되는지, 구조 분해·클로저·객체 교체가 관계에 어떤 영향을 주는지 이해합니다.
- 파생 값은 파생 상태로 유지합니다. 계산 결과를 따로 저장하면 중복 상태가 생깁니다.
- DOM 업데이트와 동기화할 때 watcher의 생명주기와 flush 의미를 이해합니다. 큰 객체 그래프를 깊게 감시하면 비용이 클 수 있습니다.
- 모든 값을 깊은 반응형 전역 객체 하나에 넣지 않습니다. 기능에 필요한 가장 좁은 소유권 범위를 사용합니다.
- 큰 불변 데이터는 프록시화 비용을 줄이기 위해 shallow 반응성 패턴을 고려할 수 있지만 측정 후 적용합니다.
- 렌더링은 현재 상태로 UI를 설명하는 선언형 방식이며 의존성이 변경되면 Vue가 DOM을 갱신합니다.

### 컴포넌트 통신과 composable

- Props는 부모에서 자식으로 흐르고, emit 이벤트는 자식 동작을 부모로 전달합니다.
- Slot은 컴포넌트가 구조 확장 지점을 만들고 부모가 콘텐츠를 제공하게 합니다.
- `provide`/`inject`는 조상 하위 트리에 의존성을 공유합니다. 전역 결합을 숨기지 않도록 타입 키와 명확한 소유권을 사용합니다.
- Composable(보통 `use...` 함수)은 Composition API로 재사용 가능한 상태 로직을 묶습니다. 컴포넌트별 상태를 반환할지 모듈 수준 공유 상태로 쓸지 정합니다.
- 컴포넌트는 뷰 구성에 집중하고 재사용 도메인/데이터 접근 로직은 필요에 따라 composable/서비스/리포지터리로 옮깁니다.

## 3. 상태 관리와 애플리케이션 아키텍처

### 저장소를 고르기 전에 상태 분류

- **로컬 UI 상태:** 열림/닫힘, 활성 탭, 초안 입력. 컴포넌트 가까이에 둡니다.
- **공유 클라이언트 상태:** 세션 UI나 여러 라우트의 워크플로. 여러 기능이 공유 소유권을 필요로 하면 Pinia 또는 의도적인 저장소를 씁니다.
- **서버 상태:** 최신성, 재시도, 페이지네이션, 무효화가 필요한 원격 레코드. 모든 API 응답을 영구적인 전역 클라이언트 상태로 취급하지 말고 서버 상태/데이터 계층을 씁니다.
- **URL 상태:** 탐색 가능한 필터, 검색어, 페이지네이션은 공유/새로고침 대상이면 라우트 파라미터/query에 둡니다.

Vue는 새 애플리케이션에서 완전한 상태 관리가 필요하면 Pinia를 권장하며 Vuex는 유지보수 모드입니다. [Vue 상태 관리](https://vuejs.org/guide/scaling-up/state-management.html)

시니어 설계 원칙:

- 각 상태의 단일 진실 공급원을 만듭니다.
- 저장소 액션과 불변 조건을 정의해 임의 컴포넌트가 계약 없이 공유 상태를 바꾸지 못하게 합니다.
- 일시적 UI 상태를 저장소에 과도하게 중앙화하지 않습니다.
- SSR에서는 사용자별 변경 가능한 싱글턴 상태를 요청 간 공유하지 않습니다. 요청마다 앱/저장소 인스턴스를 만들고 하이드레이션할 안전한 상태만 직렬화합니다.
- 영속화는 명시적으로 합니다. 클라이언트 영속 상태가 오래되거나 민감 정보를 노출하거나 서버 진실과 충돌할 수 있습니다.

## 4. 백엔드 연동 패턴

### 브라우저에서 백엔드까지

```text
Vue 뷰/컴포넌트
  → composable 또는 기능 데이터 계층
  → API 클라이언트 / 프레임워크 데이터 loader
  → HTTPS API (REST, GraphQL, RPC 게이트웨이)
  → 백엔드 서비스
```

브라우저는 의도된 API 경계를 호출해야 합니다. 운영 데이터베이스에 직접 연결하거나 특권 서비스 자격 증명을 포함하면 안 됩니다.

### REST, GraphQL, BFF

- **REST:** HTTP 메서드/상태 코드, 캐시 의미, 페이지네이션, 명시적 요청/응답 스키마를 가진 리소스 중심 엔드포인트
- **GraphQL:** 타입 스키마와 클라이언트 필드 선택으로 과다/과소 조회를 줄일 수 있습니다. 운영에서는 쿼리 제한/비용 통제, 리졸버 수준 권한, 명확한 캐시 모델이 필요합니다.
- **BFF(Backend for Frontend):** 서비스 집계, 응답 정규화, 비밀 보호, UI 전용 세션을 담당할 수 있습니다. 운영할 서비스가 추가되므로 소유권과 경계를 둡니다.
- OpenAPI/스키마 생성은 TypeScript DTO와 API 클라이언트를 정렬할 수 있지만 정적 생성 타입은 임의 런타임 페이로드를 검증하지 않습니다. 정확성/보안이 필요하면 신뢰 경계에서 검증합니다.

### 인증과 보안

- 브라우저 앱에서 `HttpOnly`, `Secure`, 적절한 `SameSite` 설정의 보안 세션 쿠키를 쓰면 토큰이 JavaScript에 노출되는 것을 막을 수 있습니다. CSRF와 교차 사이트 배포 제약을 고려합니다.
- Bearer 토큰을 쓰면 저장, 만료, 갱신, 폐기, XSS 영향을 명확히 정하고 기본적으로 장기 비밀을 로컬 저장소에 넣지 않습니다.
- 리소스/동작 수준의 인가는 백엔드가 강제해야 합니다. 조건부 렌더링은 UI 동작일 뿐입니다.
- 서버에서 CORS를 좁게 설정하며 CORS는 인증이 아닙니다.
- 쿠키 인증 변경 요청의 CSRF와 안전 렌더링, 출력 인코딩, 적절한 Content Security Policy를 통한 XSS를 방어합니다.
- SSR의 서버 전용 비밀을 HTML이나 클라이언트 번들로 직렬화하지 않습니다.

### 신뢰성 있는 요청 생명주기

- 로딩, 성공, 빈 결과, 부분 결과, 오류 상태를 의도적으로 표현합니다.
- 라우트 변경/새 사용자 의도에서 오래된 요청을 취소하고 이전 응답이 최신 상태를 덮어쓰지 못하게 합니다.
- 타임아웃과 지터를 포함한 제한된 재시도는 적절한 일시 오류에만 사용합니다. 멱등이 아닌 변경을 무작정 재시도하지 않습니다.
- 결제 등 중복 민감 작업에는 멱등성 키나 서버 방어를 사용합니다.
- 캐시 키, 무효화, 페이지네이션, 정렬, 필터를 백엔드 계약에 맞춥니다.
- 인증, 인가, 검증, 속도 제한, 네트워크, 서버 오류를 UX와 텔레메트리에서 구분합니다.
- 자격 증명/민감 페이로드를 기록하지 않고 요청 ID/트레이스로 클라이언트 오류를 연결합니다.

### Vue SSR과 하이드레이션

SSR은 HTML을 서버에서 렌더링하고 브라우저에서 하이드레이션합니다. 관련 콘텐츠의 콘텐츠 표시 시간과 SEO를 개선할 수 있지만 서버 런타임, 배포 복잡도, 서버 렌더 부하가 추가됩니다. 빌드 시점 콘텐츠에는 정적 생성이 더 적합할 수 있습니다. [Vue SSR 가이드](https://vuejs.org/guide/scaling-up/ssr)

시니어 SSR 점검 사항:

- 교차 요청 상태 오염을 막기 위해 요청마다 새 앱, 라우터, 사용자별 저장소를 만듭니다.
- 서버 실행 중 `window`, `document` 같은 브라우저 전용 API에 접근하지 않습니다.
- 서버/클라이언트 마크업이 결정적이어야 합니다. 시간대, 난수, 잘못된 HTML, 데이터 차이가 하이드레이션 불일치를 일으킬 수 있습니다.
- 서버 렌더 fetch와 클라이언트 하이드레이션에 의도적인 데이터/역직렬화 전략을 두어 중복·불일치 요청을 막습니다.
- 인증, 쿠키, 로케일에 따라 출력이 달라지면 캐싱을 신중히 평가합니다.

## 5. 성능, 테스트, 운영

### 성능 접근법

1. 초기 콘텐츠, 상호작용 지연, 라우트 전환, Web Vital 중 사용자 목표를 정합니다.
2. 라우트 번들, 네트워크 폭포, 컴포넌트 업데이트 빈도, DOM 크기, 긴 작업을 측정합니다.
3. 트레이스/요청 시간으로 프런트엔드 렌더 시간과 API 지연/백엔드 작업을 구분합니다.
4. 측정된 병목을 해결할 때만 라우트 지연 로딩, 코드 분할, 이미지/폰트 최적화, SSR/SSG, 캐시를 씁니다.
5. 저사양 기기와 느린 네트워크에서 테스트합니다.

성급한 미세 컴포넌트 최적화를 피합니다. computed와 안정된 컴포넌트 경계를 적절히 사용하고, 깊은 watcher와 큰 반응형 그래프가 불필요한 작업을 만들지 않는지 확인합니다.

### 테스트 전략

- composable과 도메인/데이터 변환을 단위 테스트합니다.
- 사용자 관점 동작, 키보드 의미, emit 상호작용을 컴포넌트 테스트합니다.
- 라우팅, 저장소, API 오류 상태, 사용하는 경우 하이드레이션을 통합 테스트합니다.
- 인증/세션을 포함한 주요 여정을 브라우저 테스트로 검증합니다.
- 네트워크 경계는 필요한 부분만 모킹하고 생성 스키마나 대표 백엔드 계약 검사를 유지합니다.
- 자동 검사와 수동 키보드/스크린리더 검토로 접근성을 검증합니다.

## 6. Vue의 강점과 절충점

### 강점

- 점진 도입: 기존 페이지를 보강하거나 전체 애플리케이션을 구성할 수 있습니다.
- SFC가 템플릿, 로직, 스타일을 명확한 기능 단위로 묶으면서 빌드 시 컴파일 모델을 유지합니다.
- Composition API와 composable로 컴포넌트 간 로직 재사용을 명시적으로 유연하게 구성합니다.
- 접근하기 쉬운 학습 곡선과 간결한 파생 상태/UI 갱신을 제공하는 반응성 시스템
- 라우팅/상태를 위한 Vue Router/Pinia 등 코어 팀의 일관된 생태계 권장사항
- 일부 대안보다 강제적인 프레임워크 의식이 덜하면서 구조와 유연성의 균형을 원하는 팀에 적합
- 첫 렌더/SEO가 필요하면 상위 Vue 프레임워크를 통해 SSR/SSG를 추가할 수 있습니다.

### 절충점

- 명확한 규칙이 없으면 Options API, Composition API, 서로 다른 상태 패턴이 혼재할 수 있습니다.
- 복잡한 TypeScript 코드에서 Proxy/ref 의미와 구조 분해 함정을 팀이 이해해야 합니다.
- SSR은 요청 격리와 하이드레이션 문제를 추가하며 브라우저 전용 가정이 서버 렌더를 깨뜨릴 수 있습니다.
- 일부 시장에서는 React/Angular보다 생태계와 인력 풀이 작을 수 있습니다.
- 라우팅, 서버 데이터 캐시, 폼, 아키텍처는 Vue 코어가 모두 결정하지 않으므로 별도 선택이 필요합니다.
- 전역 반응형 상태는 쉽게 만들 수 있지만 숨은 결합이나 SSR의 요청 간 데이터 유출이 될 수 있습니다.

## 7. 시니어 Vue 면접 질문

### Q1. `ref`, `reactive`, `computed`, `watch`를 언제 사용하나요?

**좋은 답변:** 값/교체 가능한 참조는 `ref`, 객체 형태 상태에는 Proxy 의미가 유용할 때 `reactive`, 순수 캐시 파생 값은 `computed`, 부수 효과나 외부 동기화는 watcher를 사용합니다. `.value`, 구조 분해/반응성 보존, deep-watch 비용, 생명주기 정리를 설명합니다.

### Q2. `reactive()` 속성을 구조 분해하면 왜 예상과 다를 수 있나요?

**좋은 답변:** Proxy가 속성 접근을 추적합니다. 원시값 속성을 구조 분해하면 현재 값이 로컬 바인딩으로 복사되어 이후 Proxy 변경을 따라가지 않습니다. `toRef`/`toRefs`, 원래 객체 보존, 소비자에게 ref를 반환하는 방법을 사용합니다.

### Q3. 언제 Pinia 저장소에 상태를 넣나요?

**좋은 답변:** 멀리 떨어진 기능/라우트에 의미 있는 공유 소유권이나 수명이 있을 때 저장소를 씁니다. 컴포넌트 한정 상태는 로컬에, URL 상태는 라우트에, 원격 캐시/최신성은 서버 상태 계층에 둡니다. 불변 조건이 중요한 경우 액션을 정의하고 임의 변경을 막습니다.

### Q4. SSR에서 사용자 데이터가 요청 간 유출되지 않도록 어떻게 하나요?

**좋은 답변:** 모듈 수준 변경 가능한 사용자별 상태를 피하고 요청마다 새 앱/라우터/저장소를 만들며 캐시를 사용자/권한에 범위 지정합니다. 안전한 상태만 직렬화하고 공유 캐시가 테넌트 경계를 넘지 않게 합니다. 서로 다른 사용자의 동시 요청으로 테스트합니다.

### Q5. 하이드레이션 불일치의 원인은 무엇인가요?

**좋은 답변:** 비결정적 값, 시간대/로케일 차이, 브라우저가 보정한 잘못된 HTML, 요청 상태 차이, 브라우저 전용 분기 때문에 서버와 클라이언트 DOM이 달라질 수 있습니다. 최초 렌더를 결정적으로 하고 필요한 상태를 안전하게 전달하며 클라이언트 전용 동작을 클라이언트 생명주기까지 미룹니다.

### Q6. 콘텐츠 중심 사이트의 초기 표시 지연을 어떻게 줄이나요?

**좋은 답변:** 네트워크, JavaScript, 서버 렌더를 따로 프로파일링합니다. 안정된 페이지에는 정적 생성, 요청별 콘텐츠의 빠른 HTML 표시에는 SSR을 고려합니다. 안전하게 캐시하고 라우트 번들, 이미지/폰트, 하이드레이션 비용을 줄인 뒤 Web Vitals와 백엔드 부하를 검증합니다.

### Q7. composable의 요청과 취소를 어떻게 설계하나요?

**좋은 답변:** 소유권을 명확히 하고 필요한 경우 라우트/요청 컨텍스트를 받으며 사용자 의도가 바뀌면 오래된 요청을 중단하고 낡은 결과를 막으며 로딩/오류를 노출하고 구독을 정리합니다. 사용자 데이터를 SSR 요청 간 공유하는 싱글턴 composable을 피합니다.

### Q8. 프런트엔드/백엔드 계약 변경은 어떻게 조율하나요?

**좋은 답변:** 스키마를 호환 가능하게 진화시키고, 필요하면 DTO/클라이언트 타입을 생성하며 신뢰할 수 없는 입력은 런타임 검증하고 계약/통합 테스트를 추가합니다. 구·신 클라이언트를 지원하는 배포 순서를 정하고 API 오류와 페이지네이션 의미를 명확히 합니다.

## 8. 면접 준비 체크리스트

- 측정 증거가 있는 프로덕션 성능 조사를 설명합니다.
- 소유권을 감추지 않고 재사용을 개선한 composable/컴포넌트 설계를 설명합니다.
- 반응성 버그와 해결 방법을 설명합니다.
- 컴포넌트, Pinia, 서버 캐시, URL 상태 경계를 설명합니다.
- 해당하면 SSR 요청 격리와 하이드레이션 정확성을 설명합니다.
- 인증, 인가, CORS, CSRF, 토큰/세션 선택을 설명합니다.
- 백엔드 통합 테스트와 오래된 요청/중복 쓰기 처리를 설명합니다.
- Vue 코어 기능과 Nuxt/다른 라이브러리 책임을 구분합니다.

## 참고 자료

- [Vue 소개 가이드](https://vuejs.org/guide/introduction.html)
- [Vue 반응성 기본 가이드](https://vuejs.org/guide/essentials/reactivity-fundamentals.html)
- [Vue composable 가이드](https://vuejs.org/guide/reusability/composables.html)
- [Vue 상태 관리 가이드](https://vuejs.org/guide/scaling-up/state-management.html)
- [Vue 서버 사이드 렌더링 가이드](https://vuejs.org/guide/scaling-up/ssr)
- [Vue 성능 가이드](https://vuejs.org/guide/best-practices/performance)

---

*시니어 면접 학습 가이드입니다. 대상 Vue 버전과 애플리케이션 프레임워크에서 현재 동작을 확인하세요.*

## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 반응성 손실·router 상태 오류

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | Node/Vue/빌드 toolchain 및 lock 고정 |
| 개발/통합·운영 진단 | Vue DevTools에서 reactive state·watcher·route guard 확인 |
| 장애 시 완화·복구 | state ownership 명확화, dispose watcher·이전 asset 복원 |
| 종료 및 검수 | route 이동·비동기 응답 역전·컴포넌트 해제 테스트 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)

## Vue 3 Professional — 업무 화면 구현

npm create vue@latest로 설치, TS/Router/test 선택; npm install vuetify, createVuetify 등록·styles import. Composition API ref/reactive 상태, computed 파생값, watch 부수효과, onUnmounted 정리. v-model 양방향, v-if 하위 제거/v-show CSS, v-for 안정 :key. props 하향/emits 상향, Pinia 공유 상태, API 클라이언트 분리. VTextField/VSelect/VDialog/VBtn/VDataTableServer 라벨·키보드 지원. Chart.js/ECharts 독립 생명주기. 예제는 Vuetify 등록 및 /api/orders 필요. 서버 페이징 total 포함.

### 구현 예제

```vue
<script setup lang="ts">
import {ref,onUnmounted} from "vue";
const rows=ref<{id:number;amountMinor:number}[]>([]);
const total=ref(0), loading=ref(false), error=ref("");
const headers=[{title:"ID",key:"id"},{title:"Amount",key:"amountMinor",sortable:false}];
let active:AbortController | undefined;
async function load(options:{page:number;itemsPerPage:number}) {
  active?.abort(); const c=new AbortController(); active=c;
  loading.value=true; error.value="";
  try {
    const r=await fetch("/api/orders?"+new URLSearchParams({page:String(options.page),
      size:String(options.itemsPerPage)}),{signal:c.signal});
    if(!r.ok) throw new Error("HTTP "+r.status);
    const data=await r.json();
    if(active===c) {rows.value=data.items;total.value=data.total;}
  } catch(e) { if(!c.signal.aborted && active===c) error.value="Request failed"; }
  finally {if(active===c) loading.value=false;}
}
onUnmounted(()=>active?.abort());
</script>
<template>
  <p role="alert">{{error}}</p>
  <v-data-table-server :headers="headers" :items="rows" :items-length="total"
    :loading="loading" :items-per-page-options="[10,25,50]" @update:options="load" />
</template>
```

### 공식 자료

- https://vuejs.org/guide/
- https://vuetifyjs.com/en/api/v-data-table-server/


## TypeScript Axios로 검색·페이징·상세·파일·XLSX 직접 구현

승인 버전 axios 설치·lock. src/shared/api/screenApi.ts에 배치. 실습 API: GET /api/orders?page=1&size=25&q=...&sort=id&direction=asc, GET /api/orders/{id}, POST /api/documents multipart file, GET /api/documents/{id}/content, GET /api/orders/export(필터 전체, 제한), POST /api/orders/import multipart XLSX. 운영 서버 모든 인자 및 세션 검증, 쿠키 인증 쓰기 CSRF 헤더. 실습 비밀 전송 없음.

```typescript
import axios from "axios";
export type Order={id:number;customer:string;day:string;amountMinor:number};
export type Filters={page:number;size:number;q:string;sort:"id"|"customer"|"day"|"amountMinor";direction:"asc"|"desc"};
export type PageResult={items:Order[];total:number};
export const initialFilters:Filters={page:1,size:25,q:"",sort:"id",direction:"asc"};
const api=axios.create({baseURL:"/api",timeout:15000,headers:{Accept:"application/json"}});
export async function getPage(filters:Filters,signal?:AbortSignal):Promise<PageResult>{
 const res=await api.get<PageResult>("/orders",{params:filters,signal});
 if(!Array.isArray(res.data.items)||!Number.isSafeInteger(res.data.total)||res.data.total<0||!res.data.items.every(isOrder))throw new Error("invalid response");
 return res.data;
}
function isOrder(v:unknown):v is Order {
 if(typeof v!=="object"||v===null)return false;
 const x=v as Record<string,unknown>;
 return typeof x.id==="number"&&Number.isSafeInteger(x.id)&&typeof x.customer==="string"&&typeof x.day==="string"&&typeof x.amountMinor==="number"&&Number.isSafeInteger(x.amountMinor);
}
export async function getDetail(id:number,signal?:AbortSignal):Promise<Order>{
 if(!Number.isSafeInteger(id)||id<1)throw new Error("id");
 const {data}=await api.get<unknown>("/orders/"+id,{signal});
 if(!isOrder(data))throw new Error("invalid detail");return data;
}
function form(file:File){
 if(file.size<1||file.size>1024*1024)throw new Error("demo file limit");
 const fd=new FormData();fd.append("file",file,file.name);return fd;
}
export async function uploadFile(file:File,signal?:AbortSignal,onProgress?:(percent:number)=>void){
 const res=await api.post<{id:string;status:string}>("/documents",form(file),{signal,onUploadProgress:e=>{if(e.total)onProgress?.(Math.round(e.loaded/e.total*100));}});
 if(typeof res.data.id!=="string")throw new Error("invalid document");return res.data;
}
function saveBlob(blob:Blob,filename:string){
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export async function downloadFile(id:string){
 const r=await api.get("/documents/"+encodeURIComponent(id)+"/content",{responseType:"blob"});
 saveBlob(r.data,"document");
}
export async function exportXlsx(filters:Filters){
 const r=await api.get("/orders/export",{params:filters,responseType:"blob"});
 saveBlob(r.data,"orders.xlsx");
}
export async function importXlsx(file:File){
 if(!file.name.toLowerCase().endsWith(".xlsx"))throw new Error("XLSX required");
 const {data}=await api.post<{imported:number}>("/orders/import",form(file));
 return data;
}
export function beginResize(e:PointerEvent,onWidth:(width:number)=>void,current:number,element?:HTMLElement){
 const target=element??(e.currentTarget as HTMLElement);const start=e.clientX;target.setPointerCapture(e.pointerId);
 const move=(p:PointerEvent)=>onWidth(Math.max(80,Math.min(600,current+p.clientX-start)));
 const end=()=>{target.removeEventListener("pointermove",move);target.removeEventListener("pointerup",end);target.removeEventListener("pointercancel",end);};
 target.addEventListener("pointermove",move);target.addEventListener("pointerup",end);target.addEventListener("pointercancel",end);
}
```

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | 프로젝트 의존 axios default import. |
| 2 | 공통 응답 DTO, 금액 최소단위 안전 정수. |
| 3 | 허용 필드·1기반 페이지·정렬 enum, 런타임 서버 확인. |
| 4 | 페이지 전 total envelope. |
| 5 | 기본 요청 값, 상태 업데이트 시 복사. |
| 6 | 상대 base·15초 ms timeout·JSON accept, 브라우저 비밀 없음. |
| 7 | 선택 AbortSignal 취소, Promise DTO 반환. |
| 8 | GET 두번째 config, params URL query 인코딩, signal 전달. |
| 9 | 런타임 검증, TS generic만으로 HTTP 검증 아님. |
| 10 | AxiosResponse 전체가 아닌 data 반환. |
| 11 | 페이지 함수 종료. |
| 12 | type predicate로 unknown 좁히기. |
| 13 | null/기본형 제외. |
| 14 | 실제 DTO 단언 대신 unknown 필드 접근. |
| 15 | 필수 응답 필드 모두 검증. |
| 16 | 검증 함수 종료. |
| 17 | 정수 주문 ID 및 선택 취소 인자. |
| 18 | 잘못된 ID 지역 거부, 서버 객체 인가. |
| 19 | 상세 GET 취소 및 unknown 응답. |
| 20 | 검증 후 반환 타입 좁히기. |
| 21 | 상세 함수 종료. |
| 22 | 브라우저 File 객체, multipart form helper. |
| 23 | 실습 1 MiB 제한, 서버 독립 검증. |
| 24 | 필드명·바이트·파일명 append, boundary 자동. |
| 25 | multipart helper 종료. |
| 26 | 선택 진행률 callback 및 abort signal. |
| 27 | POST FormData, config 진행률 loaded/total 알려진 경우. |
| 28 | 응답 문서 ID 검증, 운영 격리 상태 폴링. |
| 29 | 업로드 종료. |
| 30 | 제한 다운로드 Blob 및 안전 고정 파일명. |
| 31 | 임시 로컬 object URL, 원격 URL 아님. |
| 32 | 링크 생성·다운로드 시작·임시 DOM 제거. |
| 33 | 브라우저 시작 뒤 object URL 해제. |
| 34 | 다운로드 helper 종료. |
| 35 | 문서 ID는 metadata 키, 파일 경로 아님. |
| 36 | ID path component 인코딩, blob 응답으로 JSON 파싱 금지. |
| 37 | 안전 고정 파일명, 운영 검증 Content-Disposition 처리 가능. |
| 38 | 다운로드 종료. |
| 39 | 필터 query 내보내기, 서버 제한 전체 결과 조회. |
| 40 | GET export, XLSX 바이트, 서버 제한. |
| 41 | CSV 확장자 변경 아닌 실제 XLSX. |
| 42 | 내보내기 종료. |
| 43 | 선택 workbook import, 확장자 확인 UX만. |
| 44 | 조기 불일치 거부, backend 실제 내용·수식 검증. |
| 45 | workbook POST, 서버 행 검증·트랜잭션. |
| 46 | 등록 건수 반환, 성공 후 새로고침. |
| 47 | 가져오기 종료. |
| 48 | pointer 이벤트, callback setter, 현재 px 폭. |
| 49 | pointer capture로 handle 밖에서도 드래그. |
| 50 | 80~600px 제한 후 다음 폭 전달. |
| 51 | 끝/취소 handler 제거, 누수 방지. |
| 52 | pointer 생명주기 등록, pointerup/cancel capture 해제. |
| 53 | 리사이즈 helper 종료. |




## 화면 CSS 직접 작성 — 반응형 grid·가로세로 스크롤·modal·컬럼

src/shared/styles/grid.css. app shell/feature entry에서 한 번 import. .order-screen 범위로 selector 제한, CSS 변수/token, CSS module 또는 Angular encapsulation 사용; 전역 table/* reset 지양. Vue scoped CSS 로컬 selector, 공유 전역 CSS 명시 import. Flutter는 CSS 대신 ThemeData/BoxConstraints.

```css
.order-screen { --gap: 12px; --border: #cbd5e1; color: #1f2937; display: grid; gap: var(--gap); min-width: 0; }
.order-toolbar { display:flex; flex-wrap:wrap; align-items:center; gap:var(--gap); }
.order-toolbar input, .order-toolbar select, .order-toolbar button { font:inherit; padding:8px; }
.order-scroll { max-height: 440px; max-width:100%; overflow:auto; border:1px solid var(--border); }
.order-table { width:100%; min-width:680px; table-layout:fixed; border-collapse:separate; border-spacing:0; }
.order-table th, .order-table td { padding:10px; border-bottom:1px solid var(--border); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-align:left; }
.order-table th { position:sticky; top:0; background:#f1f5f9; z-index:1; }
.order-table th { position:sticky; }
.order-resize { position:absolute; right:0; top:0; bottom:0; width:10px; cursor:col-resize; touch-action:none; }
.order-table button:focus-visible, .order-toolbar button:focus-visible { outline:2px solid #2563eb; outline-offset:2px; }
.order-pages { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.order-detail { max-width:min(92vw,560px); padding:24px; border:1px solid var(--border); border-radius:8px; }
.order-detail::backdrop { background:rgb(0 0 0 / 45%); }
.order-error { color:#991b1b; }
@media (max-width:600px) {.order-toolbar {align-items:stretch;} .order-scroll {max-height:360px;} }
```

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | CSS 변수·grid layout, min-width 0으로 부모 flex/grid 안 축소. |
| 2 | 좁은 화면 controls flex wrap. |
| 3 | font 상속 및 여백, 라벨 유지. |
| 4 | 하나의 scroll 컨테이너가 내용 초과 시 가로·세로 스크롤. |
| 5 | fixed layout colgroup 폭 적용, min-width 가로 스크롤 유발. |
| 6 | 셀 포맷·말줄임, 상세/타이틀 전체 값 노출. |
| 7 | 스크롤 내 헤더 고정, 불투명 배경. |
| 8 | sticky 요소 absolute 리사이즈 handle 기준. |
| 9 | 헤더 끝 handle, pointer 드래그, 해당 handle touch scroll 방지. |
| 10 | 키보드 포커스 표시·outline 제거 금지. |
| 11 | 페이징 컨트롤 반응형 wrap. |
| 12 | native dialog 화면 상대 최대폭. |
| 13 | 모달 backdrop, native showModal 배경 비활성. |
| 14 | 고대비 오류, 색상 단독 아닌 텍스트·alert role. |
| 15 | 작은 화면 컨트롤·높이 변경, 컬럼 스크롤 유지. |

키보드 폭 조절 대안 range input을 각 예제에 제공, pointer handle은 보조. semantic table header·명시 label. 대량은 서버 페이징 및 grid 지원시 row virtualization.


## Vue 3 TypeScript Composition API 업무 화면

Vue 3+Vite TS·승인 axios·공통 API/CSS. src/features/orders/Orders.vue. Vuetify 3 VDataTableServer(items, items-length, loading, update:options) 교체 가능, 원격 페이징 동일 계약·정렬 allowlist. 개별 CSS scoped, 공통 CSS 전역 import.

```vue
<script setup lang="ts">
import {ref,watch,onUnmounted} from "vue";
import {getPage,getDetail,uploadFile,downloadFile,exportXlsx,importXlsx,beginResize,initialFilters,type Filters,type Order} from "../../shared/api/screenApi";
import "../../shared/styles/grid.css";
const filters=ref<Filters>({...initialFilters});const rows=ref<Order[]>([]);const total=ref(0);
const loading=ref(false),error=ref(""),notice=ref(""),doc=ref(""),width=ref(220),reload=ref(0);
const detail=ref<Order|null>(null),dialog=ref<HTMLDialogElement|null>(null);let detailRequest:AbortController|undefined;
watch([filters,reload],(_new,_old,onCleanup)=>{
 const c=new AbortController();loading.value=true;error.value="";
 const t=setTimeout(async()=>{try{const p=await getPage(filters.value,c.signal);if(!c.signal.aborted){rows.value=p.items;total.value=p.total;}}catch{if(!c.signal.aborted){error.value="Load failed";rows.value=[];total.value=0;}}finally{if(!c.signal.aborted)loading.value=false;}},250);
 onCleanup(()=>{clearTimeout(t);c.abort();});
},{immediate:true});
onUnmounted(()=>detailRequest?.abort());
function search(e:Event){filters.value={...filters.value,q:(e.target as HTMLInputElement).value,page:1};}
function changeSize(e:Event){filters.value={...filters.value,size:Number((e.target as HTMLSelectElement).value),page:1};}
function sort(){const f=filters.value;filters.value={...f,sort:"customer",direction:f.sort==="customer"&&f.direction==="asc"?"desc":"asc",page:1};}
function page(delta:number){filters.value={...filters.value,page:filters.value.page+delta};}
async function show(id:number){detailRequest?.abort();const c=new AbortController();detailRequest=c;try{const x=await getDetail(id,c.signal);if(!c.signal.aborted){detail.value=x;if(!dialog.value?.open)dialog.value?.showModal();}}catch{if(!c.signal.aborted)error.value="Detail failed";}}
async function files(e:Event,excel:boolean){const input=e.target as HTMLInputElement;const file=input.files?.[0];input.value="";if(!file)return;try{if(excel){const r=await importXlsx(file);notice.value="Imported "+r.imported;reload.value++;}else{const r=await uploadFile(file,undefined,n=>notice.value="Upload "+n+"%");doc.value=r.id;notice.value=r.status;}}catch{error.value="Upload failed";}}
async function download(excel:boolean){try{if(excel)await exportXlsx(filters.value);else await downloadFile(doc.value);}catch{error.value="Download failed";}}
function resize(e:PointerEvent){beginResize(e,n=>width.value=n,width.value);}
</script>
<template>
 <section class="order-screen"><h2>Orders</h2><div class="order-toolbar">
 <label>Search<input :value="filters.q" @input="search"></label><label>Size<select :value="filters.size" @change="changeSize"><option v-for="n in [10,25,50]" :key="n">{{n}}</option></select></label>
 <label>Width<input type="range" min="80" max="600" v-model.number="width"></label><button @click="download(true)">Export XLSX</button>
 <label>Excel<input type="file" accept=".xlsx" @change="files($event,true)"></label><label>Document<input type="file" accept=".png,.txt" @change="files($event,false)"></label><button :disabled="!doc" @click="download(false)">Download</button></div>
 <p role="status">{{loading?'Loading':notice}}</p><p role="alert" class="order-error">{{error}}</p>
 <div class="order-scroll"><table class="order-table"><colgroup><col style="width:90px"><col :style="{width:width+'px'}"><col style="width:150px"><col style="width:150px"><col style="width:100px"></colgroup>
 <thead><tr><th scope="col">ID</th><th scope="col"><button @click="sort">Customer</button><span class="order-resize" aria-hidden="true" @pointerdown="resize"></span></th><th scope="col">Day</th><th scope="col">Amount</th><th scope="col">Detail</th></tr></thead>
 <tbody><tr v-for="row in rows" :key="row.id"><td>{{row.id}}</td><td :title="row.customer">{{row.customer}}</td><td>{{row.day}}</td><td>{{row.amountMinor}}</td><td><button @click="show(row.id)">Open</button></td></tr></tbody></table></div>
 <div class="order-pages"><button :disabled="filters.page<=1||loading" @click="page(-1)">Previous</button><span>{{filters.page}} / {{Math.max(1,Math.ceil(total/filters.size))}}</span><button :disabled="filters.page*filters.size>=total||loading" @click="page(1)">Next</button></div>
 <dialog ref="dialog" class="order-detail" @close="detail=null"><h3>Details</h3><p v-if="detail">{{detail.customer}} — {{detail.amountMinor}}</p><form method="dialog"><button>Close</button></form></dialog></section>
</template>
```

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | Composition API compiler macro, TS setup. |
| 2 | 반응 ref·watch·unmount 정리. |
| 3 | 공통 API 함수 및 타입 import. |
| 4 | 공통 CSS selector 번들러 import. |
| 5 | 반응 filter·row·count, script .value. |
| 6 | 상태·문서 ID·폭·refresh. |
| 7 | 상세·template DOM ref, 최신 취소 controller 비반응 저장. |
| 8 | filter 참조와 refresh watch, 객체 변경 대신 교체. |
| 9 | 요청 controller·로딩 상태. |
| 10 | 250ms debounce, 취소 이전 데이터/오류 억제. |
| 11 | watch 재실행/unmount 타이머·요청 정리. |
| 12 | setup 첫 페이지 실행. |
| 13 | 컴포넌트 종료 상세 취소. |
| 14 | input 이벤트 타입·페이지 초기화·객체 교체. |
| 15 | select 문자열, 허용 option 정수 변환. |
| 16 | 서버 정렬 방향 toggle·페이지 초기화. |
| 17 | 상대 페이지 이동, 버튼 범위 제한. |
| 18 | 인가 상세 API, 이전 요청 취소, native modal. |
| 19 | FileList 안전, 가져오기/업로드 callback, commit 성공 후 갱신. |
| 20 | 다운로드 오류 UI 처리. |
| 21 | pointer helper 반응 폭 업데이트. |
| 22 | setup 종료. |
| 23 | 선언 template ref 자동 unwrap. |
| 24 | 공통 layout root·toolbar. |
| 25 | value 바인딩·이벤트·v-for 안정 key. |
| 26 | v-model.number 폭 정수변환, export 이벤트. |
| 27 | 업로드 입력·ID 기반 다운로드 활성. |
| 28 | 텍스트 escape·접근성 상태. |
| 29 | colgroup 동적 폭·스크롤 wrapper. |
| 30 | 정렬 버튼·pointer 폭 handle·컬럼 라벨. |
| 31 | 안정 row key, 문자열 escape, 상세 ID. |
| 32 | 서버 total/size 페이징 버튼. |
| 33 | native 모달, v-if 상세, Escape/닫기 HTTP 제출 없음. |
| 34 | template 종료. |


