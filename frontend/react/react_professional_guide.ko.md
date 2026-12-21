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
// DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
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
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import {useEffect,useState} from "react";
// DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
type Row={id:number;amountMinor:number};
// DOC: 함수 시그니처 입력·반환 계약, 호출 시 본문 실행.
export default function Orders(){
 // DOC: 명시 요소 타입의 순서 있는 주문 컬렉션 초기화.
 const [q,setQ]=useState(""), [rows,setRows]=useState<Row[]>([]);
 // DOC: 반응 state/control 초기화, framework 업데이트.
 const [error,setError]=useState(""), [loading,setLoading]=useState(false);
 // DOC: 페이지/갱신 lifecycle 비동기 관찰·정리.
 useEffect(()=>{
   // DOC: 비동기 수명 소유·변경/이탈 낡은 요청 정리.
   const c=new AbortController(); setLoading(true); setError("");
   // DOC: 페이지/갱신 lifecycle 비동기 관찰·정리.
   const timer=setTimeout(async()=>{
     // DOC: 예외 처리 또는 정리 경계.
     try {
       // DOC: endpoint·선택 취소/timeout 비동기 HTTP 요청.
       const r=await fetch("/api/orders?"+new URLSearchParams({q}),{signal:c.signal});
       // DOC: 응답/비동기 오류 확인 후 결과 제공.
       if(!r.ok) throw new Error("HTTP "+r.status);
       // DOC: wire JSON 파싱·런타임 shape 확인.
       const body=await r.json(); if(!c.signal.aborted) setRows(body.items);
     // DOC: 응답/비동기 오류 확인 후 결과 제공.
     }catch(e){if(!c.signal.aborted) setError("Request failed");}
     // DOC: 예외 처리 또는 정리 경계.
     finally{if(!c.signal.aborted) setLoading(false);}
   // DOC: 현재 class/function/expression scope 종료.
   },300);
   // DOC: 비동기 수명 소유·변경/이탈 낡은 요청 정리.
   return ()=>{clearTimeout(timer);c.abort();};
 // DOC: 현재 class/function/expression scope 종료.
 },[q]);
 // DOC: 계산 결과 또는 응답 호출자 반환.
 return <><label>Search<input value={q} onChange={e=>setQ(e.target.value)}/></label>
 {/* DOC: 해당 template node 렌더 및 선언 값/event binding. */}
 <p role="status">{loading?"Loading":error}</p>
 {/* DOC: 해당 template node 렌더 및 선언 값/event binding. */}
 <table><thead><tr><th>ID</th><th>Minor amount</th></tr></thead><tbody>
 {/* DOC: callback 컬렉션 변환/필터, 반복 중 입력 변경 지양. */}
 {rows.map(row=><tr key={row.id}><td>{row.id}</td><td>{row.amountMinor}</td></tr>)}
 {/* DOC: 해당 template node 렌더 및 선언 값/event binding. */}
 </tbody></table></>;
// DOC: 현재 class/function/expression scope 종료.
}
```

### 공식 자료

- https://react.dev/learn
- https://mui.com/x/react-data-grid/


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


## React TypeScript 업무 화면 — 검색·페이징·컬럼·상세·파일·엑셀

Vite React-TS 승인 템플릿, npm install axios; 공통 screenApi.ts·grid.css를 src/shared. src/features/orders/Orders.tsx. 개발 /api 로컬 8765 proxy, 운영 동일 origin gateway. 예제 native semantic table; MUI DataGrid는 paginationMode="server", rowCount, 0기반 paginationModel → API page+1. frontend 빌드/브라우저 검증 필요.

```tsx
// 생명주기·DOM ref·상태 함수 import.
import { useEffect, useRef, useState } from "react";
// 공통 함수 및 소거 TS type, feature 기준 상대 import.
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
// 번들러 공통 scope CSS import.
import "../../shared/styles/grid.css";
// 컴포넌트 JSX 반환.
export default function Orders() {
  // 공통 초기값 객체 복사, 기존 state 직접 변경 금지.
  const [filters, setFilters] = useState<Filters>({ ...initialFilters });
  // 타입 배열·total 상태, setter 렌더링.
  const [rows, setRows] = useState<Order[]>([]),
    [total, setTotal] = useState(0);
  // 로딩·오류·성공 상태 분리.
  const [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  // 컬럼 폭·상세 DTO·업로드 ID.
  const [width, setWidth] = useState(220),
    [detail, setDetail] = useState<Order | null>(null),
    [doc, setDoc] = useState("");
  // dialog DOM ref 및 최신 상세 요청 abort.
  const dialog = useRef<HTMLDialogElement>(null);
  const detailRequest = useRef<AbortController | null>(null);
  // 가져오기 성공 후 새로고침 sequence.
  const [reload, setReload] = useState(0);
  // effect가 조회 수명 소유, 불변 filter/reload 의존.
  useEffect(() => {
    // 새 요청 controller 및 상태.
    const c = new AbortController();
    setLoading(true);
    setError("");
    // 250ms debounce, 이전 결과 무시·완료 상태 갱신.
    const timer = setTimeout(
      () =>
        getPage(filters, c.signal)
          .then((p) => {
            if (!c.signal.aborted) {
              setRows(p.items);
              setTotal(p.total);
            }
          })
          .catch(() => {
            if (!c.signal.aborted) {
              setError("Unable to load");
              setRows([]);
              setTotal(0);
            }
          })
          .finally(() => {
            if (!c.signal.aborted) setLoading(false);
          }),
      250,
    );
    // 필터 변경/unmount 타이머·요청 정리, StrictMode 대응.
    return () => {
      clearTimeout(timer);
      c.abort();
    };
    // 필터 및 새로고침 sequence 변경 시 재실행.
  }, [filters, reload]);
  // unmount 상세 요청 취소.
  useEffect(() => () => detailRequest.current?.abort(), []);
  // 이전 상세 취소, 인가 DTO 저장 후 native modal, 오류 분리.
  async function show(id: number) {
    detailRequest.current?.abort();
    const c = new AbortController();
    detailRequest.current = c;
    try {
      const x = await getDetail(id, c.signal);
      if (!c.signal.aborted) {
        setDetail(x);
        if (!dialog.current?.open) dialog.current?.showModal();
      }
    } catch {
      if (!c.signal.aborted) setError("Detail failed");
    }
  }
  // 파일 누락 검사, XLSX 성공 시 새로고침, 진행률·문서 ID 보존.
  async function fileAction(file: File | undefined, excel: boolean) {
    if (!file) return;
    setError("");
    try {
      if (excel) {
        const x = await importXlsx(file);
        setNotice("Imported " + x.imported);
        setReload((n) => n + 1);
      } else {
        const x = await uploadFile(file, undefined, (n) => setNotice("Upload " + n + "%"));
        setDoc(x.id);
        setNotice(x.status);
      }
    } catch {
      setError("Upload/import failed");
    }
  }
  // 인가 문서/필터 XLSX 다운로드 분리.
  async function download(excel: boolean) {
    try {
      if (excel) await exportXlsx(filters);
      else await downloadFile(doc);
    } catch {
      setError("Download failed");
    }
  }
  // semantic section 및 공통 CSS 범위.
  return (
    <section className="order-screen">
      <h2>Orders</h2>
      {/* controlled input, target.value 문자열, 검색 변경 시 page 1. */}
      <div className="order-toolbar">
        <label>
          Search
          <input
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value, page: 1 }))}
          />
        </label>
        {/* select 문자열 정수변환, key·페이지 초기화. */}
        <label>
          Size
          <select
            value={filters.size}
            onChange={(e) =>
              setFilters((f) => ({ ...f, size: Number(e.target.value), page: 1 }))
            }
          >
            {[10, 25, 50].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        {/* 키보드 접근 가능 px 폭 조절. */}
        <label>
          Customer width
          <input
            type="range"
            min="80"
            max="600"
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
          />
        </label>
        {/* 화면 DOM 아닌 서버 필터 전체 XLSX. */}
        <button
          onClick={() => {
            void download(true);
          }}
        >
          Export XLSX
        </button>
        {/* FileList 첫 항목, input reset 같은 파일 재선택. */}
        <label>
          Import XLSX
          <input
            type="file"
            accept=".xlsx"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              void fileAction(f, true);
            }}
          />
        </label>
        {/* 사진/파일 업로드 accept 안내만, 서버 검증. */}
        <label>
          Document
          <input
            type="file"
            accept=".png,.txt"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              void fileAction(f, false);
            }}
          />
        </label>
        {/* 서버 반환 객체 ID 존재 시만 활성. */}
        <button
          disabled={!doc}
          onClick={() => {
            void download(false);
          }}
        >
          Download document
        </button>
      </div>
      {/* 보조기기 status/error 표시. */}
      <p role="status">{loading ? "Loading" : notice}</p>
      <p role="alert" className="order-error">
        {error}
      </p>
      {/* 가로세로 스크롤, colgroup 및 state 폭. */}
      <div className="order-scroll">
        <table className="order-table">
          <colgroup>
            <col style={{ width: 90 }} />
            <col style={{ width }} />
            <col style={{ width: 150 }} />
            <col style={{ width: 150 }} />
            <col style={{ width: 100 }} />
          </colgroup>
          {/* 서버 정렬 toggle, pointer 폭 helper, range 키보드 대안. */}
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">
                <button
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      sort: "customer",
                      direction:
                        f.sort === "customer" && f.direction === "asc" ? "desc" : "asc",
                      page: 1,
                    }))
                  }
                >
                  Customer
                </button>
                <span
                  className="order-resize"
                  aria-hidden="true"
                  onPointerDown={(e) =>
                    beginResize(e.nativeEvent, setWidth, width, e.currentTarget)
                  }
                />
              </th>
              <th scope="col">Day</th>
              <th scope="col">Amount</th>
              <th scope="col">Detail</th>
            </tr>
          </thead>
          {/* 안정 id key, React text escape, 상세 id. */}
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td>
                <td title={row.customer}>{row.customer}</td>
                <td>{row.day}</td>
                <td>{row.amountMinor}</td>
                <td>
                  <button
                    onClick={() => {
                      void show(row.id);
                    }}
                  >
                    Open
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* total·size로 서버 페이지 경계, 로딩 중 비활성. */}
      <div className="order-pages">
        <button
          disabled={filters.page <= 1 || loading}
          onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
        >
          Previous
        </button>
        <span>
          {filters.page} / {Math.max(1, Math.ceil(total / filters.size))}
        </span>
        <button
          disabled={filters.page * filters.size >= total || loading}
          onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
        >
          Next
        </button>
      </div>
      {/* native showModal 배경 inert/Escape, method dialog HTTP 제출 없이 닫기. */}
      <dialog ref={dialog} className="order-detail" onClose={() => setDetail(null)}>
        <h3>Order details</h3>
        {detail && (
          <dl>
            <dt>Customer</dt>
            <dd>{detail.customer}</dd>
            <dt>Amount</dt>
            <dd>{detail.amountMinor}</dd>
          </dl>
        )}
        <form method="dialog">
          <button>Close</button>
        </form>
      </dialog>
      {/* JSX root 반환. */}
    </section>
  );
  // 컴포넌트 종료.
}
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



React Router 페이지 인입·중첩 router(loader/useParams/useSearchParams), 원격 MUI X DataGrid(npm install @mui/x-data-grid @mui/material @emotion/react @emotion/styled), Chart.js+React ref 또는 Recharts. 아래 컴포넌트 로컬 SQL API, useEffect 변경/unmount abort. MUI 컬럼/가상화 기능 edition 확인.


### React 타입 이벤트 컴포넌트와 차트 수명

```typescript
// React 함수 컴포넌트 lifecycle/ref/state.
import React, { useEffect, useRef, useState } from "react";
// Axios HTTP client.
import axios from "axios";
// chart library.
import { Chart, registerables } from "chart.js";
// MUI 타입 grid 컬럼/event 모델.
import {
  DataGrid,
  type GridColDef,
  type GridPaginationModel,
  type GridSortModel,
} from "@mui/x-data-grid";
// module scope 1회 등록.
Chart.register(...registerables);
// 주문 응답 DTO.
type Row = { id: number; customer: string; day: string; amountMinor: number };
// 대시보드 DTO.
type Point = { day: string; count: number; amountMinor: number };
// React element factory, JSX와 event props 동일.
const h = React.createElement;
// React 컴포넌트 반환 tree.
export function AdvancedOrders() {
  // controlled 검색/엔진.
  const [q, setQ] = useState(""),
    [mode, setMode] = useState("sql");
  // multi select list·combo text.
  const [customers, setCustomers] = useState<string[]>([]),
    [combo, setCombo] = useState("");
  // calendar ISO 문자열.
  const [start, setStart] = useState(""),
    [end, setEnd] = useState("");
  // MUI 0기반·API 1기반.
  const [model, setModel] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  // MUI 정렬 배열·허용 단일 필드.
  const [sort, setSort] = useState<GridSortModel>([]);
  // 응답 items·전체 count.
  const [rows, setRows] = useState<Row[]>([]),
    [total, setTotal] = useState(0);
  // 대시보드 데이터·오류·로딩 분리.
  const [points, setPoints] = useState<Point[]>([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  // 헤더 폭·상세 상태.
  const [width, setWidth] = useState(220),
    [detail, setDetail] = useState<Row | null>(null);
  // chart/dialog DOM ref.
  const chartCanvas = useRef<HTMLCanvasElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  // 상세 취소는 grid와 분리.
  const detailRequest = useRef<AbortController | null>(null);
  // functional setter 최신 state.
  const resetPage = () => setModel((m) => ({ ...m, page: 0 }));
  // 인입/변경 effect가 debounce 요청 소유.
  useEffect(() => {
    // effect별 새 controller.
    const c = new AbortController();
    // 로딩 시작.
    setBusy(true);
    setError("");
    // 검색 300ms 지연.
    const t = setTimeout(async () => {
      // 0기반 페이지 변환·정렬 query.
      const params = new URLSearchParams({
        q,
        mode,
        start,
        end,
        page: String(model.page + 1),
        size: String(model.pageSize),
        sort: sort[0]?.field ?? "id",
        direction: sort[0]?.sort ?? "asc",
      });
      // 반복 customer key.
      for (const value of customers) params.append("customer", value);
      // combo filter.
      if (combo) params.append("customer", combo);
      // API 실패 오류 상태.
      try {
        // Axios params/signal/timeout.
        const { data } = await axios.get("/api/search", {
          params,
          signal: c.signal,
          timeout: 15000,
        });
        // 낡은 page/chart 반영 금지.
        if (!c.signal.aborted) {
          setRows(data.items);
          setTotal(data.total);
          setPoints(data.series);
        }
        // 네트워크/501 오류 상태.
      } catch {
        if (!c.signal.aborted) setError("Search unavailable");
      } finally {
        // 현재 요청만 로딩 종료.
        if (!c.signal.aborted) setBusy(false);
      }
      // debounce ms.
    }, 300);
    // route 변경/unmount cleanup.
    return () => {
      clearTimeout(t);
      c.abort();
    };
    // query state 변경 시 조회.
  }, [q, mode, start, end, customers, combo, model, sort]);
  // 집계 변경 chart 생성.
  useEffect(() => {
    // mount 전 null 가능.
    if (!chartCanvas.current) return;
    // chart 클릭 날짜 filter, effect 재조회.
    const chart = new Chart(chartCanvas.current, {
      type: "bar",
      data: {
        labels: points.map((p) => p.day),
        datasets: [{ label: "Orders", data: points.map((p) => p.count) }],
      },
      options: {
        onClick: (_, elements) => {
          const day = points[elements[0]?.index]?.day;
          if (day) {
            setStart(day);
            setEnd(day);
            resetPage();
          }
        },
      },
    });
    // chart 해제.
    return () => chart.destroy();
    // chart 데이터 의존.
  }, [points]);
  // 이탈 상세 취소.
  useEffect(() => () => detailRequest.current?.abort(), []);
  // input event 값.
  const onText = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQ(e.currentTarget.value);
    resetPage();
  };
  // multi select 배열.
  const onMulti = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCustomers(Array.from(e.currentTarget.selectedOptions, (o) => o.value));
    resetPage();
  };
  // select 값·page reset.
  const onMode = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMode(e.currentTarget.value);
    resetPage();
  };
  // 타입 calendar 필드 및 ISO 값.
  const onDate = (which: "start" | "end", value: string) => {
    if (which === "start") setStart(value);
    else setEnd(value);
    resetPage();
  };
  // MUI page/pageSize 이벤트.
  const onPage = (m: GridPaginationModel) => setModel(m);
  // 정렬 변경 원격 조회.
  const onSort = (m: GridSortModel) => {
    setSort(m);
    resetPage();
  };
  // 상세 click ID·취소·popup.
  const open = async (id: number) => {
    detailRequest.current?.abort();
    const c = new AbortController();
    detailRequest.current = c;
    try {
      const { data } = await axios.get("/api/orders/" + id, { signal: c.signal });
      if (!c.signal.aborted) {
        setDetail(data);
        if (!dialog.current?.open) dialog.current?.showModal();
      }
    } catch {
      if (!c.signal.aborted) setError("Detail failed");
    }
  };
  // 컬럼 config·사용자 폭·행 타입.
  const columns: GridColDef<Row>[] = [
    { field: "customer", headerName: "Customer", width, minWidth: 80, maxWidth: 600 },
    { field: "day", headerName: "Day", width: 150 },
    { field: "amountMinor", headerName: "Amount", width: 150 },
  ];
  // controlled props section.
  return h(
    "section",
    null,
    // breadcrumb depth·서버 권한.
    h("nav", { "aria-label": "Breadcrumb" }, "Operations / Orders"),
    // 검색 onChange.
    h("input", { value: q, onChange: onText, placeholder: "Search", "aria-label": "Keyword" }),
    // 엔진 select.
    h(
      "select",
      { value: mode, onChange: onMode },
      ...["sql", "elastic", "vector", "hybrid"].map((v) =>
        h("option", { key: v, value: v }, v),
      ),
    ),
    // multi select controlled 배열.
    h(
      "select",
      { multiple: true, value: customers, onChange: onMulti },
      ...["Kim", "Lee"].map((v) => h("option", { key: v, value: v }, v)),
    ),
    // combo/datalist.
    h("input", {
      value: combo,
      list: "react-customers",
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        setCombo(e.currentTarget.value);
        resetPage();
      },
    }),
    // native 후보 list.
    h(
      "datalist",
      { id: "react-customers" },
      ...["Kim", "Lee"].map((v) => h("option", { key: v, value: v })),
    ),
    // 시작 calendar.
    h("input", {
      type: "date",
      value: start,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        onDate("start", e.currentTarget.value),
    }),
    // 종료 calendar.
    h("input", {
      type: "date",
      value: end,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        onDate("end", e.currentTarget.value),
    }),
    // 클릭 filter reset.
    h(
      "button",
      {
        onClick: () => {
          setQ("");
          setCustomers([]);
          setCombo("");
          setStart("");
          setEnd("");
          resetPage();
        },
      },
      "Reset",
    ),
    // 오류 접근성.
    h("p", { role: "alert" }, error),
    // 제한 viewport 가로세로, MUI width/row id callback.
    h(
      "div",
      { style: { height: 430, width: "100%", minWidth: 0 } },
      h(DataGrid<Row>, {
        rows,
        columns,
        rowCount: total,
        loading: busy,
        paginationMode: "server",
        sortingMode: "server",
        paginationModel: model,
        onPaginationModelChange: onPage,
        sortModel: sort,
        onSortModelChange: onSort,
        onColumnWidthChange: (p) => {
          if (p.colDef.field === "customer") setWidth(p.width);
        },
        onRowClick: (p) => void open(Number(p.id)),
        pageSizeOptions: [10, 25, 50],
      }),
    ),
    // chart canvas ref.
    h("canvas", { ref: chartCanvas, "aria-label": "Daily orders" }),
    // chart 값 접근성.
    h("ul", null, ...points.map((p) => h("li", { key: p.day }, p.day + ": " + p.count))),
    // React escape·native close.
    h(
      "dialog",
      { ref: dialog },
      h("p", null, detail?.customer),
      h("form", { method: "dialog" }, h("button", null, "Close")),
    ),
    // 컴포넌트 tree 종료.
  );
  // 컴포넌트 종료.
}
```


### 이벤트 검증 체크리스트

인입/이탈·빠른 route 변경·click/double-click·pointerdown/move/up/cancel·Enter/Escape/Tab·focus/blur·compositionstart/end(한글 IME)·input/change/submit/reset·checkbox/multi select·dropdown/combo·날짜 범위 오류/빈값·첫/마지막 페이지·정렬 양방향·폭 min/max·가로세로 scroll/가상화·loading/error/empty/stale·chart drill-down/resize·upload progress/cancel·download·import/export·dashboard 전체 합계·tenant 일치. API 단위 테스트만으로 프레임워크/런타임 UI E2E 통과 가정 금지.


### React Router 중첩 메뉴·입력 이벤트 메서드

```typescript
// routing·nested Outlet·typed params.
import { Link, Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
// hook·event type.
import React, { useEffect, useState } from "react";
// 재귀 menu model.
type Menu = {
  id: string;
  label: string;
  path?: string;
  permission?: string;
  children?: Menu[];
};
// 검증 tree·권한 Set props.
function MenuBranch({ nodes, permissions }: { nodes: Menu[]; permissions: Set<string> }) {
  // 재귀 nested link·key·UI 권한.
  return React.createElement(
    "ul",
    null,
    ...nodes
      .filter((n) => !n.permission || permissions.has(n.permission))
      .map((n) =>
        React.createElement(
          "li",
          { key: n.id },
          n.path
            ? React.createElement(Link, { to: n.path }, n.label)
            : React.createElement(
                "details",
                null,
                React.createElement("summary", null, n.label),
                React.createElement(MenuBranch, { nodes: n.children ?? [], permissions }),
              ),
        ),
      ),
  );
  // menu 종료.
}
// route 인입 예제.
function OrderRoute() {
  // URL parameter·API 전 검사.
  const { id } = useParams();
  // 현재 location.
  const location = useLocation();
  // programmatic 이동.
  const navigate = useNavigate();
  // controlled input.
  const [value, setValue] = useState("");
  // route parameter 변경 상세 취소.
  useEffect(() => {
    const controller = new AbortController();
    /* Fetch detail using validated id and controller.signal. */ return () =>
      controller.abort();
  }, [id]);
  // keyboard key·초기화.
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") setValue("");
  };
  // focus 텍스트 전체 선택.
  const onFocus = (e: React.FocusEvent<HTMLInputElement>) => e.currentTarget.select();
  // blur 값 trim.
  const onBlur = (e: React.FocusEvent<HTMLInputElement>) =>
    setValue(e.currentTarget.value.trim());
  // back·breadcrumb·controlled events·child outlet.
  return React.createElement(
    "section",
    null,
    React.createElement("button", { onClick: () => navigate(-1) }, "Back"),
    React.createElement("p", null, location.pathname),
    React.createElement("input", {
      value,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValue(e.currentTarget.value),
      onKeyDown: onKey,
      onFocus,
      onBlur,
    }),
    React.createElement(Outlet),
  );
  // route component 종료.
}
```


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
`ReportButton.tsx`

```tsx
import { useEffect, useRef, useState } from "react";
import {
  ReportClient,
  downloadReport,
  type ReportFilters,
} from "./report-client";

// Component receives the current filter snapshot; never gets tenant credentials.
export function ReportButton({ filters }: { filters: ReportFilters }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  // Mutable request and retry identity do not trigger extra renders.
  const active = useRef<AbortController | null>(null);
  const retry = useRef({ fingerprint: "", key: "" });
  // Unmount stops only local waiting/network, not the accepted server job.
  useEffect(() => () => active.current?.abort(), []);

  async function start() {
    if (active.current) return;
    // Deeply copy JSON DTO before async work; later form edits are separate.
    const fingerprint = JSON.stringify(filters);
    if (retry.current.fingerprint !== fingerprint || !retry.current.key) {
      retry.current = { fingerprint, key: crypto.randomUUID() };
    }
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    try {
      const path = await new ReportClient().createAndWait(
        JSON.parse(fingerprint) as ReportFilters,
        retry.current.key,
        controller.signal,
        (state) => {
          if (!controller.signal.aborted) setStatus(state);
        },
      );
      if (!controller.signal.aborted) {
        downloadReport(path);
        retry.current.key = "";
        setStatus("Report downloaded");
      }
    } catch {
      if (!controller.signal.aborted) setStatus("Report failed; retry safely");
    } finally {
      if (active.current === controller) {
        active.current = null;
        if (!controller.signal.aborted) setBusy(false);
      }
    }
  }

  // Ref reset permits a later retry with the same key after explicit cancel.
  function stop() {
    active.current?.abort();
    active.current = null;
    setBusy(false);
    setStatus("Stopped waiting; server job may continue");
  }

  return (
    <section>
      {/* Separate report busy state from grid loading. */}
      <button disabled={busy} onClick={() => void start()}>
        Generate report
      </button>
      <button disabled={!busy} onClick={stop}>
        Stop waiting
      </button>
      <output aria-live="polite">{status}</output>
    </section>
  );
}
```

```tsx
// Import the report button inside the order screen component.
import { ReportButton } from "./ReportButton";
// Pass selected filters independently of page and page size.
<ReportButton filters={{ format: "XLSX", q, customers, start, end }} />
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
