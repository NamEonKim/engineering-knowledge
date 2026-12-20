# React Frontend Professional Guide

[English](react_professional_guide.md)

## 보존된 기존 심화 원문

## React 시니어 프론트엔드 엔지니어 면접 가이드

> React 컴포넌트/렌더링 모델, 상태와 Effect, 성능, 백엔드 연동, 장단점, 면접 질문을 다루는 시니어 수준 가이드입니다.

## 1. React란 무엇이며 무엇이 아닌가

React는 컴포넌트로 사용자 인터페이스를 만드는 JavaScript 라이브러리입니다. 컴포넌트 모델, 렌더링/재조정, 상태 기본 요소, 통합 지점을 제공합니다. 프로덕션 앱은 라우팅, 서버 렌더링, 데이터 로딩/캐시, 폼, 빌드/배포 규칙을 위해 보통 프레임워크나 추가 라이브러리를 조합합니다. 이런 선택은 아키텍처의 일부이며 React 자체가 제공한다고 가정하면 안 됩니다.

시니어 지원자는 다음을 구분해야 합니다.

- **React 코어:** 컴포넌트, props, 상태, context, hooks, 렌더링, Suspense 관련 기본 요소
- **React DOM:** 브라우저 DOM 렌더링과 하이드레이션
- **애플리케이션 프레임워크:** 라우팅, SSR, 데이터 로딩, 코드 분할, 서버/클라이언트 경계, 배포
- **데이터 계층:** 서버 상태 캐시, 클라이언트 상태 저장소, API 클라이언트, 영속성

## 2. 컴포넌트와 렌더링 모델

### 순수한 UI 설명으로서의 컴포넌트

함수 컴포넌트는 props를 받고 상태/context를 읽어 UI 설명을 반환합니다. 렌더링은 순수 계산이어야 합니다. 같은 입력이면 외부 상태를 바꾸거나 부작용을 일으키지 않아야 합니다. React의 render/commit 모델은 다음 UI 계산과 필요한 DOM 변경 적용을 분리합니다. [Render와 Commit](https://react.dev/learn/render-and-commit)

시니어 관점:

- 컴포넌트는 여러 번 렌더링될 수 있으므로 렌더 로직은 멱등이고 외부 부작용이 없어야 합니다.
- 렌더링은 DOM 변경과 같지 않습니다. React는 렌더링 후 커밋 DOM이 달라질 필요가 없다고 판단할 수 있습니다.
- 상태는 소유 UI 가까이에 두고, 여러 소비자가 같은 진실 공급원을 필요로 할 때만 끌어올립니다.
- 컴포넌트 경계는 단순히 줄 수를 줄이는 용도가 아니라 소유권, 재사용, 테스트, 스케줄링을 위한 것입니다.

### 재조정, 정체성, Key

React는 요소 유형, 위치, Key를 사용해 상태를 보존할지 초기화할지 결정합니다. 목록 Key는 항목의 안정된 식별자여야 하며 목록이 재정렬·필터·갱신될 수 있으면 배열 인덱스를 쓰지 않습니다. 잘못된 Key는 로컬 상태가 다른 행/입력으로 이동하게 만들 수 있습니다. [상태 보존과 초기화](https://react.dev/learn/preserving-and-resetting-state), [목록 렌더링](https://react.dev/learn/rendering-lists)

### 렌더 스냅샷으로서의 상태

상태 setter는 이후 렌더링을 예약하며 현재 이벤트 핸들러가 캡처한 상태 변수를 바꾸지 않습니다. 이것이 stale closure 문제와 이전 상태에 의존할 때 함수형 업데이트가 필요한 이유입니다. [스냅샷으로서의 상태](https://react.dev/learn/state-as-a-snapshot)

```jsx
setCount(current => current + 1);
```

기존 props/state에서 파생할 수 없는 상태만 저장합니다. 파생 상태를 중복 저장하면 동기화 버그가 생깁니다. React가 변경을 안정적으로 감지할 수 있도록 상태 갱신은 불변 방식으로 합니다.

## 3. Hooks, Effects, 상태 소유권

### Hooks와 컴포넌트 불변 조건

Hooks는 React 컴포넌트나 사용자 정의 hook의 최상위 수준에서 일관되게 호출해야 합니다. 호출 순서가 렌더 위치와 상태를 연결하므로 조건문이나 반복문 내부의 호출은 이 규칙을 깨뜨립니다.

사용자 정의 hook은 상태가 있는 로직을 재사용하지만 하나의 상태 인스턴스를 공유하지는 않습니다. 두 컴포넌트에서 같은 hook을 호출하면 공유 상태에 연결하지 않는 한 보통 각자 독립 인스턴스를 만듭니다.

### Effect는 외부 시스템 동기화용

Effect는 구독, 브라우저 API, 명령형 위젯, 연결 같은 외부 시스템과 컴포넌트를 동기화합니다. 의존성에 따라 설정/정리 생명주기가 있습니다. Effect는 한 상태를 다른 상태에서 파생하거나 사용자 이벤트를 처리하는 일반 목적 공간이 아닙니다. 이벤트 핸들러에 속한 로직은 그곳에 둡니다.

흔한 Effect 문제:

- 의존성이 빠지면 오래된 값을 읽고, 불안정한 의존성은 반복 설정을 일으킬 수 있습니다.
- Effect에서 직접 fetch하면 호출 폭포, 중복 요청, 경합 조건, 캐시/사전 로딩 부재가 생길 수 있습니다. 가능한 최신 앱에서는 프레임워크 통합 데이터 로딩을 React 문서가 권장합니다. [Effect와 동기화](https://react.dev/learn/synchronizing-with-effects)
- 정리는 설정이 얻은 리소스를 구독 해제, 취소, 해제해야 합니다.
- 개발의 Strict Mode는 설정/정리 동작을 더 적극적으로 실행해 순수하지 않은 렌더링과 정리 누락을 드러낼 수 있습니다.
- 서버 렌더링에서는 Effect가 실행되지 않습니다.

백엔드 데이터는 프레임워크가 제공하면 라우트/프레임워크 loader 또는 캐시 키, 중복 제거, 무효화, 재시도, 요청 생명주기를 제공하는 전용 서버 상태 라이브러리를 우선합니다. 일시적 UI 상태와 캐시된 서버 상태를 분리하세요.

### 상태 유형

- **로컬 UI 상태:** 열림/닫힘, 선택 탭, 초안 입력. 보통 컴포넌트 상태
- **공유 클라이언트 상태:** 세션 UI, 단계별 흐름, 여러 라우트의 설정. 필요한 경우 context 또는 클라이언트 상태 저장소
- **서버 상태:** 최신성, 캐시, 페이지네이션, 무효화가 필요한 원격 레코드. 쿼리/캐시 계층 또는 프레임워크 데이터 API
- **URL 상태:** 탐색 가능한 필터, 검색어, 페이지네이션, 리소스 ID. 보통 라우트 파라미터/query string

## 4. 백엔드 연동 패턴

### 브라우저에서 백엔드로 요청 흐름

```text
React UI
  → 기능/데이터 접근 계층
  → fetch/HTTP 클라이언트 또는 프레임워크 loader/action
  → HTTPS API (REST, GraphQL, RPC 게이트웨이)
  → 백엔드 서비스
```

브라우저는 의도된 API 경계를 호출해야 합니다. 운영 데이터베이스에 직접 연결하거나 특권 서비스 자격 증명을 포함하면 안 됩니다.

### REST와 GraphQL

- **REST:** 리소스 중심 엔드포인트, HTTP 의미, 상태 코드, 캐시, 페이지네이션, 명시적 요청/응답 스키마
- **GraphQL:** 클라이언트가 스키마에서 필드를 선택합니다. 과다/과소 조회를 줄일 수 있지만 쿼리 비용 제한, 데이터 경계의 인가, 캐시 전략이 필요합니다.
- **BFF(Backend for Frontend):** UI 전용 서버 경계로 서비스 집계, 비밀 보호, 응답 정규화, 세션 관리를 할 수 있습니다. 배포 계층이 추가되므로 소유권을 분명히 하고 비대한 모놀리스가 되지 않도록 합니다.
- OpenAPI나 스키마/코드 생성으로 계약을 정렬할 수 있습니다. 생성 타입이 신뢰할 수 없는 응답의 런타임 검증을 대체하지 않습니다.

### 인증과 보안

- 아키텍처가 지원하면 `HttpOnly`, `Secure`, 적절한 `SameSite` 정책의 세션 쿠키를 우선하고 CSRF 방어와 교차 사이트 배포 제약을 이해합니다.
- Bearer 토큰을 쓰면 저장, 수명, 갱신, 폐기, XSS 노출을 명확히 정합니다. 장기 비밀을 기본적으로 로컬 저장소에 넣지 않습니다.
- 백엔드는 인가 권한의 주체입니다. UI 버튼을 숨기는 것은 접근 제어가 아닙니다.
- 서버에서 CORS를 좁게 설정합니다. CORS는 브라우저 정책이지 인증이 아닙니다.
- 쿠키 인증 변경 요청의 CSRF와 안전한 렌더링, 이스케이프, Content Security Policy를 통한 XSS를 방어합니다.
- 클라이언트 번들에 비공개 환경 변수나 백엔드 자격 증명을 노출하지 않습니다. 프레임워크의 서버/클라이언트 경계를 분리합니다.

### 견고한 요청 생명주기

- 로딩, 성공, 빈 결과, 부분 결과, 오류 상태를 명확히 모델링합니다.
- 탐색/사용자 의도가 바뀌면 오래된 요청을 취소하고, 취소가 불가능하면 늦은 응답이 상태를 덮어쓰지 않게 합니다.
- 타임아웃과 재시도는 적절한 멱등 작업에만 적용하고 쓰기 작업을 맹목적으로 재시도하지 않습니다.
- 중복 제출 가능성이 있는 변경은 UI에서 반복 동작을 방지하고 서버에서도 멱등성을 보장합니다.
- 페이지네이션, 정렬, 필터, 캐시 무효화를 백엔드 계약과 일관되게 정의합니다.
- 401(인증), 403(인가), 유효성 오류, 속도 제한, 일시적 서버 오류를 다르게 처리합니다.
- 토큰이나 민감 페이로드를 기록하지 않고 요청 ID와 백엔드 트레이스로 프런트 오류를 연결합니다.

## 5. 성능, 접근성, 프로덕션 품질

### 성능 진단

1. 코드 변경 전 사용자 체감 지표와 라우트 번들 크기를 측정합니다.
2. 병목이 네트워크, JavaScript 실행, 렌더링, 레이아웃, 이미지/폰트, 백엔드 지연 중 무엇인지 판별합니다.
3. 브라우저 성능 도구, React Profiler, Web Vitals, 프로덕션 텔레메트리를 사용합니다.
4. 측정된 문제에만 코드 분할, 이미지 최적화, 캐시, 서버 렌더링을 적용합니다.
5. 느린 기기/네트워크에서 재검증합니다. 데스크톱 평균은 느린 꼬리 구간의 열악한 경험을 감출 수 있습니다.

`memo`, `useMemo`, `useCallback`은 기본 성능 전략이 아닙니다. 복잡성을 추가하므로 측정된 렌더 비용이나 참조 동일성 계약이 정당화할 때 사용합니다.

### SSR, 하이드레이션, React Server Components

서로 연관되지만 다른 개념입니다.

- **SSR:** 서버가 최초 응답의 HTML을 렌더링하고, 클라이언트가 상호작용을 붙이기 위해 하이드레이션할 수 있습니다.
- **SSG:** 빌드 시점에 알려진 콘텐츠의 HTML을 미리 생성합니다.
- **React Server Components(RSC):** 서버에서 렌더링되어 클라이언트 컴포넌트 코드로 전송되지 않는 컴포넌트입니다. 서버 데이터/리소스에 접근할 수 있지만 `useState` 같은 클라이언트 전용 상호작용은 사용할 수 없습니다. Client Component는 상호작용을 제공하고 프레임워크 규칙에 따라 표시됩니다. RSC 지원에는 프레임워크/빌드 통합이 필요하며 일반적인 클라이언트 React 앱에서 단순히 켜는 스위치가 아닙니다. [React Server Components](https://react.dev/reference/rsc/server-components)

시니어 점검 사항은 하이드레이션 일관성, 직렬화 경계, 요청별 데이터, 사용자 간 캐시 격리, 스트리밍 오류 처리, 비밀이 브라우저로 넘어가지 않도록 하는 것입니다.

### 접근성과 품질

- 시맨틱 HTML, 키보드 조작, 보이는 포커스, 레이블, 접근 가능한 이름을 사용합니다.
- 의미 있는 비동기 갱신을 알리고 라우트/대화상자 전환 뒤 포커스를 관리합니다.
- 단위/컴포넌트, 통합, 브라우저 테스트와 보조 기술 점검을 합니다.
- 구현 세부보다 사용자가 보는 동작을 기반으로 테스트합니다.

## 6. React의 강점과 절충점

### 강점

- 유연한 컴포넌트 모델과 큰 생태계. 기존 앱에 점진 도입할 수 있습니다.
- 선언형 UI, 조합형 컴포넌트, 단방향 데이터 흐름의 명확한 모델
- 풍부한 인재 풀, 라이브러리 생태계, 도구, 커뮤니티 자료
- SSR/SSG와 프레임워크 통합 RSC를 포함한 다양한 렌더링 전략과 조합 가능
- 변화하는 UI 요구가 많은 인터랙티브 제품 화면에 적합
- 사용자 정의 hook으로 클래스 계층 없이 상태 있는 로직을 재사용

### 절충점

- React는 중요한 애플리케이션 선택을 팀에 맡기므로 라우팅, 서버 데이터, 폼, 상태, 규칙이 파편화될 수 있습니다.
- Effect 오용, 중복 상태, stale closure, 불안정한 Key는 미묘한 버그의 흔한 원인입니다.
- 렌더링/하이드레이션 동작을 위해 클라이언트/서버 경계를 이해해야 합니다.
- 생태계 변화와 경쟁하는 라이브러리가 업그레이드/유지보수 비용을 높일 수 있습니다.
- 프레임워크 선택이 라우팅, 렌더링, 배포 가정에 프로젝트를 묶을 수 있습니다.
- 측정·통제되지 않으면 큰 클라이언트 번들이나 과도한 하이드레이션이 초기 성능을 악화시킵니다.

## 7. 시니어 React 면접 질문

### Q1. 상태를 컴포넌트, context, URL, 서버 상태 캐시 중 어디에 두나요?

**좋은 답변:** 소유권과 수명을 기준으로 정합니다. 일시적 UI는 로컬에, 탐색 가능한 상태는 URL에, 비교적 안정적인 트리 공통 의존성은 context에, 실제로 공유되는 클라이언트 상태는 저장소에, 원격 상태 최신성과 무효화는 query/cache 계층에 둡니다. 같은 진실 공급원을 중복하지 않습니다.

### Q2. Effect가 경합 조건을 만드는 이유는 무엇인가요?

**좋은 답변:** 앞선 요청이 뒤 요청보다 늦게 완료되어 최신 상태를 덮어쓸 수 있습니다. 이전 요청을 중단하거나 요청 ID로 커밋을 검증하고 취소/중복 제거/캐시 키를 관리하는 데이터 계층을 씁니다. 언마운트, 탐색, 재시도 동작을 정합니다.

### Q3. Stale closure를 설명하세요.

**좋은 답변:** 콜백은 만들어진 렌더의 값을 캡처합니다. 비동기 작업이 나중에 그 값을 읽으면 오래된 상태를 사용할 수 있습니다. 의도에 따라 함수형 상태 업데이트, 올바른 의존성, 명시적 ref/event 추상화를 사용합니다. 생명주기를 이해하지 않고 의존성 경고를 무시하지 않습니다.

### Q4. Key가 UI 정확성에 어떤 영향을 주나요?

**좋은 답변:** Key는 형제 요소가 렌더 간에 같은 논리 항목인지 식별해 상태를 보존/초기화합니다. 변경 가능한 목록에서는 안정된 엔티티 ID를 씁니다. 순서와 구성원이 절대 바뀌지 않고 항목 로컬 상태도 무관할 때만 인덱스 Key가 안전할 수 있습니다.

### Q5. 느린 라우트의 상호작용 시간을 어떻게 줄이나요?

**좋은 답변:** 먼저 프로파일링합니다. 서버 지연과 번들/메인 스레드 시간을 분리하고 라우트 청크, 긴 작업, 이미지/폰트, 하이드레이션, 렌더 작업을 조사합니다. 첫 콘텐츠/SEO 이점이 있으면 서버 렌더/정적 생성을 검토하고 불필요한 JavaScript를 줄이며 캐시를 개선합니다. 저사양 기기에서 확인하고 백엔드 시간은 별도 측정합니다.

### Q6. 중복 제출로부터 API 기반 UI를 어떻게 보호하나요?

**좋은 답변:** UI에서 반복 입력을 막고 진행 상태를 표시하며, 중복되면 안 되는 작업에 멱등성 키를 사용하고 백엔드가 멱등성/유일성을 강제합니다. 버튼 비활성화만으로 정확성을 보장할 수 없습니다.

### Q7. Server Components를 사용하면 무엇이 달라지나요?

**좋은 답변:** 컴포넌트 트리에 서버/클라이언트 실행 경계가 생깁니다. Server Component는 서버 리소스에 접근하고 클라이언트 컴포넌트 코드로 전송되지 않으며, 인터랙티브 상태와 브라우저 API는 Client Component에 둡니다. 경계의 props는 프레임워크 프로토콜이 지원하는 직렬화 형태여야 합니다. 요청 격리, 캐시 키, 비밀, 프레임워크 데이터/배포 모델을 이해합니다.

### Q8. 프런트엔드/백엔드 통합을 어떻게 테스트하나요?

**좋은 답변:** API 계약에 대한 데이터 접근 동작을 테스트하고 대표 백엔드/제어 서버와 통합 테스트를 추가하며 인증, 오류, 로딩, 페이지네이션, 재시도를 브라우저에서 실행합니다. 스키마/코드 생성 또는 계약 테스트로 계약 이탈을 드러냅니다. 모든 백엔드 증거를 프런트 모킹으로 대체하지 않습니다.

## 8. 면접 준비 체크리스트

- 측정 증거가 있는 프로덕션 프런트엔드 성능 조사를 설명합니다.
- 상태 소유권 결정과 여러 진실 공급원을 피한 방법을 설명합니다.
- 경합/취소 버그와 해결 사례를 설명합니다.
- 프레임워크에서 사용한 SSR/하이드레이션 또는 서버/클라이언트 경계를 설명합니다.
- 인증, 인가, CSRF, CORS, 토큰/세션 처리를 함께 설명합니다.
- 프런트엔드/백엔드 스키마 진화를 조율한 방법을 설명합니다.
- 접근성을 마지막 꾸밈이 아닌 제품 요구사항으로 다룹니다.
- React 자체 기능과 선택한 프레임워크/데이터 라이브러리 기능을 구분합니다.

## 참고 자료

- [React: Thinking in React](https://react.dev/learn/thinking-in-react)
- [React: Render와 Commit](https://react.dev/learn/render-and-commit)
- [React: 스냅샷으로서의 상태](https://react.dev/learn/state-as-a-snapshot)
- [React: 상태 보존과 초기화](https://react.dev/learn/preserving-and-resetting-state)
- [React: Effect와 동기화](https://react.dev/learn/synchronizing-with-effects)
- [React Server Components](https://react.dev/reference/rsc/server-components)

---

*시니어 면접 학습 가이드입니다. 대상 React 버전과 애플리케이션 프레임워크에서 현재 동작을 확인하세요.*

## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** hydration mismatch·effect 중복

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | Node·React·SSR framework 버전과 환경 변수 계약 확인 |
| 개발/통합·운영 진단 | browser hydration warning·React Profiler·network 중복 호출 확인 |
| 장애 시 완화·복구 | 일관된 server/client 렌더링과 effect cleanup·요청 멱등성 |
| 종료 및 검수 | SSR·navigation·StrictMode 및 production build 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)

## React Professional — 상태·폼·HTTP 화면

npm create vite@latest(React TypeScript), @mui/material 및 emotion 의존성 등 승인 UI 설치. React core grid kit 없음. controlled input value/onChange, props/children, useState, 비용 큰 파생값만 useMemo, 외부 생명주기 useEffect. 안정 list key·불변 setState·label/error. 필요시 query 서버 상태 라이브러리; 중복 캐시 금지. MUI DataGrid 서버 페이징, AG Grid, TanStack Table; Recharts/Chart.js. effect cleanup 요청 취소, report 상태 폴링 unmount 종료. 실패는 retry 표시, 빈 성공 금지. StrictMode 개발 setup/cleanup 반복; mount 변경요청 지양.

### 구현 예제

```tsx
import {useEffect,useState} from "react";
type Row={id:number;amountMinor:number};
export default function Orders(){
 const [q,setQ]=useState(""), [rows,setRows]=useState<Row[]>([]);
 const [error,setError]=useState(""), [loading,setLoading]=useState(false);
 useEffect(()=>{
   const c=new AbortController(); setLoading(true); setError("");
   const timer=setTimeout(async()=>{
     try {
       const r=await fetch("/api/orders?"+new URLSearchParams({q}),{signal:c.signal});
       if(!r.ok) throw new Error("HTTP "+r.status);
       const body=await r.json(); if(!c.signal.aborted) setRows(body.items);
     }catch(e){if(!c.signal.aborted) setError("Request failed");}
     finally{if(!c.signal.aborted) setLoading(false);}
   },300);
   return ()=>{clearTimeout(timer);c.abort();};
 },[q]);
 return <><label>Search<input value={q} onChange={e=>setQ(e.target.value)}/></label>
 <p role="status">{loading?"Loading":error}</p>
 <table><thead><tr><th>ID</th><th>Minor amount</th></tr></thead><tbody>
 {rows.map(row=><tr key={row.id}><td>{row.id}</td><td>{row.amountMinor}</td></tr>)}
 </tbody></table></>;
}
```

### 공식 자료

- https://react.dev/learn
- https://mui.com/x/react-data-grid/
