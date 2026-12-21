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
<!-- DOC: 해당 template node 렌더 및 선언 값/event binding. -->
<script setup lang="ts">
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import {ref,onUnmounted} from "vue";
// DOC: 명시 요소 타입의 순서 있는 주문 컬렉션 초기화.
const rows=ref<{id:number;amountMinor:number}[]>([]);
// DOC: 반응 state/control 초기화, framework 업데이트.
const total=ref(0), loading=ref(false), error=ref("");
// DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
const headers=[{title:"ID",key:"id"},{title:"Amount",key:"amountMinor",sortable:false}];
// DOC: 비동기 수명 소유·변경/이탈 낡은 요청 정리.
let active:AbortController | undefined;
// DOC: 함수 시그니처 입력·반환 계약, 호출 시 본문 실행.
async function load(options:{page:number;itemsPerPage:number}) {
  // DOC: 비동기 수명 소유·변경/이탈 낡은 요청 정리.
  active?.abort(); const c=new AbortController(); active=c;
  // DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
  loading.value=true; error.value="";
  // DOC: 예외 처리 또는 정리 경계.
  try {
    // DOC: endpoint·선택 취소/timeout 비동기 HTTP 요청.
    const r=await fetch("/api/orders?"+new URLSearchParams({page:String(options.page),
      // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
      size:String(options.itemsPerPage)}),{signal:c.signal});
    // DOC: 응답/비동기 오류 확인 후 결과 제공.
    if(!r.ok) throw new Error("HTTP "+r.status);
    // DOC: wire JSON 파싱·런타임 shape 확인.
    const data=await r.json();
    // DOC: 함수 시그니처 입력·반환 계약, 호출 시 본문 실행.
    if(active===c) {rows.value=data.items;total.value=data.total;}
  // DOC: 응답/비동기 오류 확인 후 결과 제공.
  } catch(e) { if(!c.signal.aborted && active===c) error.value="Request failed"; }
  // DOC: 예외 처리 또는 정리 경계.
  finally {if(active===c) loading.value=false;}
// DOC: 현재 class/function/expression scope 종료.
}
// DOC: 비동기 수명 소유·변경/이탈 낡은 요청 정리.
onUnmounted(()=>active?.abort());
<!-- DOC: 해당 template node 렌더 및 선언 값/event binding. -->
</script>
<!-- DOC: 해당 template node 렌더 및 선언 값/event binding. -->
<template>
  <!-- DOC: 해당 template node 렌더 및 선언 값/event binding. -->
  <p role="alert">{{error}}</p>
  <!-- DOC: 해당 template node 렌더 및 선언 값/event binding. -->
  <v-data-table-server :headers="headers" :items="rows" :items-length="total"
    :loading="loading" :items-per-page-options="[10,25,50]" @update:options="load" />
<!-- DOC: 해당 template node 렌더 및 선언 값/event binding. -->
</template>
```

### 공식 자료

- https://vuejs.org/guide/
- https://vuetifyjs.com/en/api/v-data-table-server/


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


## Vue 3 TypeScript Composition API 업무 화면

Vue 3+Vite TS·승인 axios·공통 API/CSS. src/features/orders/Orders.vue. Vuetify 3 VDataTableServer(items, items-length, loading, update:options) 교체 가능, 원격 페이징 동일 계약·정렬 allowlist. 개별 CSS scoped, 공통 CSS 전역 import.

```vue
<!-- Composition API compiler macro, TS setup. -->
<script setup lang="ts">
// 반응 ref·watch·unmount 정리.
import { ref, watch, onUnmounted } from "vue";
// 공통 API 함수 및 타입 import.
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
// 공통 CSS selector 번들러 import.
import "../../shared/styles/grid.css";
// 반응 filter·row·count, script .value.
const filters = ref<Filters>({ ...initialFilters });
const rows = ref<Order[]>([]);
const total = ref(0);
// 상태·문서 ID·폭·refresh.
const loading = ref(false),
  error = ref(""),
  notice = ref(""),
  doc = ref(""),
  width = ref(220),
  reload = ref(0);
// 상세·template DOM ref, 최신 취소 controller 비반응 저장.
const detail = ref<Order | null>(null),
  dialog = ref<HTMLDialogElement | null>(null);
let detailRequest: AbortController | undefined;
// filter 참조와 refresh watch, 객체 변경 대신 교체.
watch(
  [filters, reload],
  (_new, _old, onCleanup) => {
    // 요청 controller·로딩 상태.
    const c = new AbortController();
    loading.value = true;
    error.value = "";
    // 250ms debounce, 취소 이전 데이터/오류 억제.
    const t = setTimeout(async () => {
      try {
        const p = await getPage(filters.value, c.signal);
        if (!c.signal.aborted) {
          rows.value = p.items;
          total.value = p.total;
        }
      } catch {
        if (!c.signal.aborted) {
          error.value = "Load failed";
          rows.value = [];
          total.value = 0;
        }
      } finally {
        if (!c.signal.aborted) loading.value = false;
      }
    }, 250);
    // watch 재실행/unmount 타이머·요청 정리.
    onCleanup(() => {
      clearTimeout(t);
      c.abort();
    });
    // setup 첫 페이지 실행.
  },
  { immediate: true },
);
// 컴포넌트 종료 상세 취소.
onUnmounted(() => detailRequest?.abort());
// input 이벤트 타입·페이지 초기화·객체 교체.
function search(e: Event) {
  filters.value = { ...filters.value, q: (e.target as HTMLInputElement).value, page: 1 };
}
// select 문자열, 허용 option 정수 변환.
function changeSize(e: Event) {
  filters.value = {
    ...filters.value,
    size: Number((e.target as HTMLSelectElement).value),
    page: 1,
  };
}
// 서버 정렬 방향 toggle·페이지 초기화.
function sort() {
  const f = filters.value;
  filters.value = {
    ...f,
    sort: "customer",
    direction: f.sort === "customer" && f.direction === "asc" ? "desc" : "asc",
    page: 1,
  };
}
// 상대 페이지 이동, 버튼 범위 제한.
function page(delta: number) {
  filters.value = { ...filters.value, page: filters.value.page + delta };
}
// 인가 상세 API, 이전 요청 취소, native modal.
async function show(id: number) {
  detailRequest?.abort();
  const c = new AbortController();
  detailRequest = c;
  try {
    const x = await getDetail(id, c.signal);
    if (!c.signal.aborted) {
      detail.value = x;
      if (!dialog.value?.open) dialog.value?.showModal();
    }
  } catch {
    if (!c.signal.aborted) error.value = "Detail failed";
  }
}
// FileList 안전, 가져오기/업로드 callback, commit 성공 후 갱신.
async function files(e: Event, excel: boolean) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  try {
    if (excel) {
      const r = await importXlsx(file);
      notice.value = "Imported " + r.imported;
      reload.value++;
    } else {
      const r = await uploadFile(file, undefined, (n) => (notice.value = "Upload " + n + "%"));
      doc.value = r.id;
      notice.value = r.status;
    }
  } catch {
    error.value = "Upload failed";
  }
}
// 다운로드 오류 UI 처리.
async function download(excel: boolean) {
  try {
    if (excel) await exportXlsx(filters.value);
    else await downloadFile(doc.value);
  } catch {
    error.value = "Download failed";
  }
}
// pointer helper 반응 폭 업데이트.
function resize(e: PointerEvent) {
  beginResize(e, (n) => (width.value = n), width.value);
}
</script>
<!-- setup 종료. -->
<!-- 선언 template ref 자동 unwrap. -->
<template>
  <!-- 공통 layout root·toolbar. -->
  <section class="order-screen">
    <h2>Orders</h2>
    <div class="order-toolbar">
      <!-- value 바인딩·이벤트·v-for 안정 key. -->
      <label>Search<input :value="filters.q" @input="search" /></label
      ><label
        >Size<select :value="filters.size" @change="changeSize">
          <option v-for="n in [10, 25, 50]" :key="n">{{ n }}</option>
        </select></label
      >
      <!-- v-model.number 폭 정수변환, export 이벤트. -->
      <label>Width<input type="range" min="80" max="600" v-model.number="width" /></label
      ><button @click="download(true)">Export XLSX</button>
      <!-- 업로드 입력·ID 기반 다운로드 활성. -->
      <label>Excel<input type="file" accept=".xlsx" @change="files($event, true)" /></label
      ><label
        >Document<input type="file" accept=".png,.txt" @change="files($event, false)" /></label
      ><button :disabled="!doc" @click="download(false)">Download</button>
    </div>
    <!-- 텍스트 escape·접근성 상태. -->
    <p role="status">{{ loading ? "Loading" : notice }}</p>
    <p role="alert" class="order-error">{{ error }}</p>
    <!-- colgroup 동적 폭·스크롤 wrapper. -->
    <div class="order-scroll">
      <table class="order-table">
        <colgroup>
          <col style="width: 90px" />
          <col :style="{ width: width + 'px' }" />
          <col style="width: 150px" />
          <col style="width: 150px" />
          <col style="width: 100px" />
        </colgroup>
        <!-- 정렬 버튼·pointer 폭 handle·컬럼 라벨. -->
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">
              <button @click="sort">Customer</button
              ><span class="order-resize" aria-hidden="true" @pointerdown="resize"></span>
            </th>
            <th scope="col">Day</th>
            <th scope="col">Amount</th>
            <th scope="col">Detail</th>
          </tr>
        </thead>
        <!-- 안정 row key, 문자열 escape, 상세 ID. -->
        <tbody>
          <tr v-for="row in rows" :key="row.id">
            <td>{{ row.id }}</td>
            <td :title="row.customer">{{ row.customer }}</td>
            <td>{{ row.day }}</td>
            <td>{{ row.amountMinor }}</td>
            <td><button @click="show(row.id)">Open</button></td>
          </tr>
        </tbody>
      </table>
    </div>
    <!-- 서버 total/size 페이징 버튼. -->
    <div class="order-pages">
      <button :disabled="filters.page <= 1 || loading" @click="page(-1)">Previous</button
      ><span>{{ filters.page }} / {{ Math.max(1, Math.ceil(total / filters.size)) }}</span
      ><button :disabled="filters.page * filters.size >= total || loading" @click="page(1)">
        Next
      </button>
    </div>
    <!-- native 모달, v-if 상세, Escape/닫기 HTTP 제출 없음. -->
    <dialog ref="dialog" class="order-detail" @close="detail = null">
      <h3>Details</h3>
      <p v-if="detail">{{ detail.customer }} — {{ detail.amountMinor }}</p>
      <form method="dialog"><button>Close</button></form>
    </dialog>
  </section>
  <!-- template 종료. -->
</template>
```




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



Vuetify 3·axios·ECharts 설치, main.ts createVuetify 등록·CSS import. VDataTableServer 서버 total, VAutocomplete/VSelect/VDateInput(버전별) 컨트롤. native range/scroll fallback 유지.


### Vue Composition API: 메서드·반응 상태·ECharts

```typescript
// Composition API 상태/watch lifecycle.
import { ref, watch, onMounted, onUnmounted } from "vue";
// Axios client.
import axios from "axios";
// chart namespace, 번들 최적화 modular import.
import * as echarts from "echarts";
// 응답 행 타입.
type Row = { id: number; customer: string; day: string; amountMinor: number };
// 집계 chart DTO.
type Point = { day: string; count: number; amountMinor: number };
// composable 상태·binding 함수 반환.
export function useAdvancedOrders() {
  // input/combo/엔진/calendar ref.
  const q = ref(""),
    mode = ref("sql"),
    combo = ref(""),
    start = ref(""),
    end = ref("");
  // multi select 배열·1기반 page.
  const customers = ref<string[]>([]),
    page = ref(1),
    size = ref(25),
    sort = ref("id"),
    direction = ref("asc");
  // grid/chart 결과 ref.
  const rows = ref<Row[]>([]),
    points = ref<Point[]>([]),
    total = ref(0),
    loading = ref(false),
    error = ref("");
  // 폭·chart DOM ref·상세 popup.
  const width = ref(220),
    chartElement = ref<HTMLDivElement | null>(null),
    detail = ref<Row | null>(null),
    dialog = ref<HTMLDialogElement | null>(null);
  // 비반응 third-party instance.
  let chart: echarts.ECharts | undefined, observer: ResizeObserver | undefined;
  // 상세 요청 수명.
  let detailRequest: AbortController | undefined;
  // control 변경 page 초기화.
  function changeFilter() {
    page.value = 1;
  }
  // Vuetify update:options payload.
  function pageOptions(o: {
    page: number;
    itemsPerPage: number;
    sortBy: { key: string; order: string }[];
  }) {
    // 1기반 page/size.
    page.value = o.page;
    size.value = o.itemsPerPage;
    // backend allowlist 정렬.
    sort.value = o.sortBy[0]?.key ?? "id";
    direction.value = o.sortBy[0]?.order ?? "asc";
    // grid options 종료.
  }
  // slider/pointer 폭 제한.
  function resizeColumn(value: number) {
    width.value = Math.max(80, Math.min(600, value));
  }
  // 가로/세로 좌표, 대량 throttle.
  function scroll(e: Event) {
    const el = e.currentTarget as HTMLElement;
    el.dataset.pos = el.scrollLeft + "," + el.scrollTop;
  }
  // ID 상세·모달·stale 보호.
  async function open(id: number) {
    detailRequest?.abort();
    const c = new AbortController();
    detailRequest = c;
    try {
      const { data } = await axios.get("/api/orders/" + id, { signal: c.signal });
      if (!c.signal.aborted) {
        detail.value = data;
        if (!dialog.value?.open) dialog.value?.showModal();
      }
    } catch {
      if (!c.signal.aborted) error.value = "Detail failed";
    }
  }
  // 검색 버튼 동일 filter 새로고침.
  const refresh = ref(0);
  function reload() {
    refresh.value++;
  }
  // 모든 filter/refresh watch·cleanup.
  watch(
    [q, mode, combo, start, end, customers, page, size, sort, direction, refresh],
    (_, __, onCleanup) => {
      // 새 요청·로딩.
      const c = new AbortController();
      loading.value = true;
      error.value = "";
      // 타이핑 debounce.
      const t = setTimeout(async () => {
        // ref 값 query 인코딩.
        const p = new URLSearchParams({
          q: q.value,
          mode: mode.value,
          start: start.value,
          end: end.value,
          page: String(page.value),
          size: String(size.value),
          sort: sort.value,
          direction: direction.value,
        });
        // 반복 multi 값·combo.
        customers.value.forEach((v) => p.append("customer", v));
        if (combo.value) p.append("customer", combo.value);
        // Axios 응답·stale 보호·상태.
        try {
          const { data } = await axios.get("/api/search", {
            params: p,
            signal: c.signal,
            timeout: 15000,
          });
          if (!c.signal.aborted) {
            rows.value = data.items;
            total.value = data.total;
            points.value = data.series;
          }
        } catch {
          if (!c.signal.aborted) error.value = "Search unavailable";
        } finally {
          if (!c.signal.aborted) loading.value = false;
        }
        // 지연 ms.
      }, 300);
      // 이전 watch 취소.
      onCleanup(() => {
        clearTimeout(t);
        c.abort();
      });
      // 페이지 인입 1회.
    },
    { immediate: true },
  );
  // ECharts 축/series 전체 집계.
  function draw() {
    chart?.setOption({
      xAxis: { type: "category", data: points.value.map((p) => p.day) },
      yAxis: { type: "value" },
      series: [{ type: "bar", data: points.value.map((p) => p.count) }],
    });
  }
  // template ref 준비 후 init.
  onMounted(() => {
    // 누락 DOM 보호.
    if (!chartElement.value) return;
    // 크기 div chart.
    chart = echarts.init(chartElement.value);
    // chart date drill-down.
    chart.on("click", (event) => {
      const day = String(event.name);
      if (day) {
        start.value = day;
        end.value = day;
        changeFilter();
      }
    });
    // container resize chart·초기 그리기.
    observer = new ResizeObserver(() => chart?.resize());
    observer.observe(chartElement.value);
    draw();
    // mount 종료.
  });
  // 집계 변경 chart 갱신.
  watch(points, draw);
  // unmount observer/chart/상세 해제.
  onUnmounted(() => {
    observer?.disconnect();
    chart?.dispose();
    detailRequest?.abort();
  });
  // multi/combo/calendar 초기화.
  function reset() {
    q.value = "";
    combo.value = "";
    customers.value = [];
    start.value = "";
    end.value = "";
    changeFilter();
  }
  // SFC template 상태/event 메서드 노출.
  return {
    q,
    mode,
    combo,
    start,
    end,
    customers,
    page,
    size,
    rows,
    points,
    total,
    loading,
    error,
    width,
    chartElement,
    detail,
    dialog,
    changeFilter,
    pageOptions,
    resizeColumn,
    scroll,
    open,
    reload,
    reset,
  };
  // composable 종료.
}
```


### Vuetify template 이벤트 binding

```html
<!-- script setup useAdvancedOrders() 구조분해 ref/메서드. -->
<template>
  <!-- model value·watch debounce. -->
  <v-text-field v-model="q" label="Search" @update:model-value="changeFilter" />
  <!-- 엔진 select 변경. -->
  <v-select
    v-model="mode"
    :items="['sql','elastic','vector','hybrid']"
    @update:model-value="changeFilter"
  />
  <!-- multi 배열·chip. -->
  <v-select
    v-model="customers"
    :items="['Kim','Lee']"
    multiple
    chips
    @update:model-value="changeFilter"
  />
  <!-- combo 신규 값·API 정규화. -->
  <v-combobox v-model="combo" :items="['Kim','Lee']" @update:model-value="changeFilter" />
  <!-- native calendar. -->
  <v-text-field v-model="start" type="date" @update:model-value="changeFilter" />
  <!-- 종료 날짜 event. -->
  <v-text-field v-model="end" type="date" @update:model-value="changeFilter" />
  <!-- click callback·묵시 submit 없음. -->
  <v-btn @click="reload">Search</v-btn><v-btn @click="reset">Reset</v-btn>
  <!-- 컬럼 폭 slider·pointer 동일 메서드. -->
  <v-slider :model-value="width" :min="80" :max="600" @update:model-value="resizeColumn" />
  <!-- 양쪽 overflow·passive scroll. -->
  <div style="overflow: auto; max-height: 420px" @scroll.passive="scroll">
    <!-- 서버 table options·부분 page client filter 금지. -->
    <v-data-table-server
      :headers="[{title:'Customer',key:'customer',width},{title:'Day',key:'day'},{title:'Amount',key:'amountMinor'}]"
      :items="rows"
      :items-length="total"
      :loading="loading"
      :items-per-page-options="[10,25,50]"
      @update:options="pageOptions"
    >
      <!-- slot 행·ID 클릭. -->
      <template #item.customer="{item}"
        ><button @click="open(item.id)">{{item.customer}}</button></template
      >
      <!-- grid 종료. -->
    </v-data-table-server>
    <!-- scroll 종료. -->
  </div>
  <!-- 크기 ECharts DOM. -->
  <div ref="chartElement" style="height: 300px"></div>
  <!-- 오류 표시. -->
  <p role="alert">{{error}}</p>
  <!-- native 상세 modal. -->
  <dialog ref="dialog">
    <p>{{detail?.customer}}</p>
    <form method="dialog"><button>Close</button></form>
  </dialog>
  <!-- SFC 종료. -->
</template>
```


### 이벤트 검증 체크리스트

인입/이탈·빠른 route 변경·click/double-click·pointerdown/move/up/cancel·Enter/Escape/Tab·focus/blur·compositionstart/end(한글 IME)·input/change/submit/reset·checkbox/multi select·dropdown/combo·날짜 범위 오류/빈값·첫/마지막 페이지·정렬 양방향·폭 min/max·가로세로 scroll/가상화·loading/error/empty/stale·chart drill-down/resize·upload progress/cancel·download·import/export·dashboard 전체 합계·tenant 일치. API 단위 테스트만으로 프레임워크/런타임 UI E2E 통과 가정 금지.


### Vue Router 중첩 route·컴포넌트 이벤트 메서드

```typescript
// Vue ref·cleanup.
import { ref, watch, onUnmounted } from "vue";
// route/router push/back.
import { useRoute, useRouter } from "vue-router";
// route composable.
export function useOrderRoute() {
  // route params/query·이동.
  const route = useRoute(),
    router = useRouter();
  // 텍스트·focus 상태.
  const value = ref(""),
    focused = ref(false);
  // route 요청.
  let c: AbortController | undefined;
  // 페이지 인입/parameter 변경 상세.
  watch(
    () => route.params.id,
    (id) => {
      c?.abort();
      c = new AbortController(); /* Validate id and fetch detail with c.signal. */
    },
    { immediate: true },
  );
  // named route·불신 URL 조립 금지.
  function goDetail(id: number) {
    router.push({ name: "order-detail", params: { id } });
  }
  // history back.
  function back() {
    router.back();
  }
  // Escape 초기화.
  function onKey(e: KeyboardEvent) {
    if (e.key === "Escape") value.value = "";
  }
  // focus 상태.
  function onFocus() {
    focused.value = true;
  }
  // blur trim.
  function onBlur() {
    focused.value = false;
    value.value = value.value.trim();
  }
  // route 이탈 요청 정리.
  onUnmounted(() => c?.abort());
  // template @keydown/@focus/@blur/@click·v-model.
  return { value, focused, goDetail, back, onKey, onFocus, onBlur };
  // composable 종료.
}
```


메뉴 component RouterLink :to="{name:node.route}", recursive component(v-for :key=node.id), Vuetify VNavigationDrawer·VListGroup/v-list-item depth/접기. 권한 menu DTO parent-child tree 구축 후 렌더, RouterView nested route.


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
`ReportButton.vue`

```vue
<script setup lang="ts">
import { onUnmounted, ref } from "vue";
import {
  ReportClient,
  downloadReport,
  type ReportFilters,
} from "./report-client";

// Parent passes reactive filters; snapshot on click to avoid mid-job edits.
const props = defineProps<{ filters: ReportFilters }>();
const status = ref("");
const busy = ref(false);
let active: AbortController | undefined;
let retry = { fingerprint: "", key: "" };

// Dispose network request when the route/component is removed.
onUnmounted(() => active?.abort());

async function start() {
  if (active) return;
  const fingerprint = JSON.stringify(props.filters);
  if (retry.fingerprint !== fingerprint || !retry.key) {
    retry = { fingerprint, key: crypto.randomUUID() };
  }
  const controller = new AbortController();
  active = controller;
  busy.value = true;
  try {
    const path = await new ReportClient().createAndWait(
      JSON.parse(fingerprint) as ReportFilters,
      retry.key,
      controller.signal,
      (state) => {
        if (!controller.signal.aborted) status.value = state;
      },
    );
    if (!controller.signal.aborted) {
      downloadReport(path);
      retry.key = "";
      status.value = "Report downloaded";
    }
  } catch {
    if (!controller.signal.aborted)
      status.value = "Report failed; retry safely";
  } finally {
    if (active === controller) {
      active = undefined;
      if (!controller.signal.aborted) busy.value = false;
    }
  }
}
// User cancellation stops polling; retry key survives.
function stop() {
  active?.abort();
  active = undefined;
  busy.value = false;
  status.value = "Stopped waiting; server job may continue";
}
</script>

<template>
  <!-- Vue template events bind to named methods; refs unwrap in templates. -->
  <section>
    <button :disabled="busy" @click="start">Generate report</button>
    <button :disabled="!busy" @click="stop">Stop waiting</button>
    <output aria-live="polite">{{ status }}</output>
  </section>
</template>
```

```vue
<script setup lang="ts">
// Import the report component alongside the order grid.
import ReportButton from "./ReportButton.vue";
</script>
<template>
  <!-- Pass the existing validated screen query state as one snapshot. -->
  <ReportButton :filters="{ format: 'XLSX', q, customers, start, end }" />
</template>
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
