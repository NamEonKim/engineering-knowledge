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


## React TypeScript 업무 화면 — 검색·페이징·컬럼·상세·파일·엑셀

Vite React-TS 승인 템플릿, npm install axios; 공통 screenApi.ts·grid.css를 src/shared. src/features/orders/Orders.tsx. 개발 /api 로컬 8765 proxy, 운영 동일 origin gateway. 예제 native semantic table; MUI DataGrid는 paginationMode="server", rowCount, 0기반 paginationModel → API page+1. frontend 빌드/브라우저 검증 필요.

```tsx
import {useEffect,useRef,useState} from "react";
import {getPage,getDetail,uploadFile,downloadFile,exportXlsx,importXlsx,beginResize,initialFilters,type Filters,type Order} from "../../shared/api/screenApi";
import "../../shared/styles/grid.css";
export default function Orders(){
 const [filters,setFilters]=useState<Filters>({...initialFilters});
 const [rows,setRows]=useState<Order[]>([]),[total,setTotal]=useState(0);
 const [loading,setLoading]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [width,setWidth]=useState(220),[detail,setDetail]=useState<Order|null>(null),[doc,setDoc]=useState("");
 const dialog=useRef<HTMLDialogElement>(null);const detailRequest=useRef<AbortController|null>(null);
 const [reload,setReload]=useState(0);
 useEffect(()=>{
  const c=new AbortController();setLoading(true);setError("");
  const timer=setTimeout(()=>getPage(filters,c.signal).then(p=>{if(!c.signal.aborted){setRows(p.items);setTotal(p.total);}}).catch(()=>{if(!c.signal.aborted){setError("Unable to load");setRows([]);setTotal(0);}}).finally(()=>{if(!c.signal.aborted)setLoading(false);}),250);
  return ()=>{clearTimeout(timer);c.abort();};
 },[filters,reload]);
 useEffect(()=>()=>detailRequest.current?.abort(),[]);
 async function show(id:number){detailRequest.current?.abort();const c=new AbortController();detailRequest.current=c;try{const x=await getDetail(id,c.signal);if(!c.signal.aborted){setDetail(x);if(!dialog.current?.open)dialog.current?.showModal();}}catch{if(!c.signal.aborted)setError("Detail failed");}}
 async function fileAction(file:File|undefined,excel:boolean){if(!file)return;setError("");try{if(excel){const x=await importXlsx(file);setNotice("Imported "+x.imported);setReload(n=>n+1);}else{const x=await uploadFile(file,undefined,n=>setNotice("Upload "+n+"%"));setDoc(x.id);setNotice(x.status);}}catch{setError("Upload/import failed");}}
 async function download(excel:boolean){try{if(excel)await exportXlsx(filters);else await downloadFile(doc);}catch{setError("Download failed");}}
 return <section className="order-screen"><h2>Orders</h2>
  <div className="order-toolbar"><label>Search<input value={filters.q} onChange={e=>setFilters(f=>({...f,q:e.target.value,page:1}))}/></label>
  <label>Size<select value={filters.size} onChange={e=>setFilters(f=>({...f,size:Number(e.target.value),page:1}))}>{[10,25,50].map(n=><option key={n}>{n}</option>)}</select></label>
  <label>Customer width<input type="range" min="80" max="600" value={width} onChange={e=>setWidth(Number(e.target.value))}/></label>
  <button onClick={()=>{void download(true);}}>Export XLSX</button>
  <label>Import XLSX<input type="file" accept=".xlsx" onChange={e=>{const f=e.target.files?.[0];e.target.value="";void fileAction(f,true);}}/></label>
  <label>Document<input type="file" accept=".png,.txt" onChange={e=>{const f=e.target.files?.[0];e.target.value="";void fileAction(f,false);}}/></label>
  <button disabled={!doc} onClick={()=>{void download(false);}}>Download document</button></div>
  <p role="status">{loading?"Loading":notice}</p><p role="alert" className="order-error">{error}</p>
  <div className="order-scroll"><table className="order-table"><colgroup><col style={{width:90}}/><col style={{width}}/><col style={{width:150}}/><col style={{width:150}}/><col style={{width:100}}/></colgroup>
  <thead><tr><th scope="col">ID</th><th scope="col"><button onClick={()=>setFilters(f=>({...f,sort:"customer",direction:f.sort==="customer"&&f.direction==="asc"?"desc":"asc",page:1}))}>Customer</button><span className="order-resize" aria-hidden="true" onPointerDown={e=>beginResize(e.nativeEvent,setWidth,width,e.currentTarget)}/></th><th scope="col">Day</th><th scope="col">Amount</th><th scope="col">Detail</th></tr></thead>
  <tbody>{rows.map(row=><tr key={row.id}><td>{row.id}</td><td title={row.customer}>{row.customer}</td><td>{row.day}</td><td>{row.amountMinor}</td><td><button onClick={()=>{void show(row.id);}}>Open</button></td></tr>)}</tbody></table></div>
  <div className="order-pages"><button disabled={filters.page<=1||loading} onClick={()=>setFilters(f=>({...f,page:f.page-1}))}>Previous</button><span>{filters.page} / {Math.max(1,Math.ceil(total/filters.size))}</span><button disabled={filters.page*filters.size>=total||loading} onClick={()=>setFilters(f=>({...f,page:f.page+1}))}>Next</button></div>
  <dialog ref={dialog} className="order-detail" onClose={()=>setDetail(null)}><h3>Order details</h3>{detail&&<dl><dt>Customer</dt><dd>{detail.customer}</dd><dt>Amount</dt><dd>{detail.amountMinor}</dd></dl>}<form method="dialog"><button>Close</button></form></dialog>
 </section>;
}
```

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | 생명주기·DOM ref·상태 함수 import. |
| 2 | 공통 함수 및 소거 TS type, feature 기준 상대 import. |
| 3 | 번들러 공통 scope CSS import. |
| 4 | 컴포넌트 JSX 반환. |
| 5 | 공통 초기값 객체 복사, 기존 state 직접 변경 금지. |
| 6 | 타입 배열·total 상태, setter 렌더링. |
| 7 | 로딩·오류·성공 상태 분리. |
| 8 | 컬럼 폭·상세 DTO·업로드 ID. |
| 9 | dialog DOM ref 및 최신 상세 요청 abort. |
| 10 | 가져오기 성공 후 새로고침 sequence. |
| 11 | effect가 조회 수명 소유, 불변 filter/reload 의존. |
| 12 | 새 요청 controller 및 상태. |
| 13 | 250ms debounce, 이전 결과 무시·완료 상태 갱신. |
| 14 | 필터 변경/unmount 타이머·요청 정리, StrictMode 대응. |
| 15 | 필터 및 새로고침 sequence 변경 시 재실행. |
| 16 | unmount 상세 요청 취소. |
| 17 | 이전 상세 취소, 인가 DTO 저장 후 native modal, 오류 분리. |
| 18 | 파일 누락 검사, XLSX 성공 시 새로고침, 진행률·문서 ID 보존. |
| 19 | 인가 문서/필터 XLSX 다운로드 분리. |
| 20 | semantic section 및 공통 CSS 범위. |
| 21 | controlled input, target.value 문자열, 검색 변경 시 page 1. |
| 22 | select 문자열 정수변환, key·페이지 초기화. |
| 23 | 키보드 접근 가능 px 폭 조절. |
| 24 | 화면 DOM 아닌 서버 필터 전체 XLSX. |
| 25 | FileList 첫 항목, input reset 같은 파일 재선택. |
| 26 | 사진/파일 업로드 accept 안내만, 서버 검증. |
| 27 | 서버 반환 객체 ID 존재 시만 활성. |
| 28 | 보조기기 status/error 표시. |
| 29 | 가로세로 스크롤, colgroup 및 state 폭. |
| 30 | 서버 정렬 toggle, pointer 폭 helper, range 키보드 대안. |
| 31 | 안정 id key, React text escape, 상세 id. |
| 32 | total·size로 서버 페이지 경계, 로딩 중 비활성. |
| 33 | native showModal 배경 inert/Escape, method dialog HTTP 제출 없이 닫기. |
| 34 | JSX root 반환. |
| 35 | 컴포넌트 종료. |


