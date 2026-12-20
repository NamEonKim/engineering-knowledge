# Flutter & Dart Professional Guide

[English](flutter_dart_professional_guide.md)

## 보존된 기존 심화 원문

## Flutter 시니어 앱 엔지니어 면접 가이드

> Flutter의 위젯/렌더링 모델, Dart 동시성, 애플리케이션 아키텍처, 백엔드 연동, 플랫폼별 차이, 장단점, 면접 질문을 다루는 시니어 수준 가이드입니다.

## 1. Flutter란 무엇인가

Flutter는 웹 전용 JavaScript 프레임워크가 아니라 크로스 플랫폼 UI 툴킷입니다. Dart와 위젯 기반 선언형 모델을 사용해 Android, iOS, 웹, 데스크톱, 임베디드 대상을 위한 애플리케이션을 만듭니다. 자체 렌더링 파이프라인과 Material/Cupertino/위젯 라이브러리를 제공하면서 네이티브 플랫폼 API와도 연동합니다. 릴리스 컴파일과 렌더링 세부사항은 대상 플랫폼에 따라 다릅니다. [Flutter 아키텍처 개요](https://docs.flutter.dev/resources/architectural-overview)

시니어 지원자는 다음을 구분해야 합니다.

- **Flutter 프레임워크:** 위젯, 레이아웃, 제스처, 렌더링, 내비게이션 통합, 기반 라이브러리
- **Dart 언어/런타임:** 비동기 모델, 타입 시스템, isolate, Future/Stream, 컴파일
- **플랫폼 통합:** Android/iOS 권한, 네이티브 플러그인, 플랫폼 채널, 생명주기, 서명, 스토어 배포
- **애플리케이션 아키텍처:** 상태 소유권, 리포지터리, 서비스, 영속성, API 계약, 기능 경계

## 2. 위젯, Element, 렌더링 모델

### 위젯은 구성을 설명한다

위젯은 UI 구성의 불변 설명입니다. `build` 메서드는 자주 실행될 수 있으므로 빠르고 부작용이 없어야 합니다. Flutter는 새 위젯 구성을 기존 Element와 비교해 UI 일부를 갱신, 보존 또는 교체할지 결정합니다.

상위 수준 파이프라인:

1. 상태 변경으로 재빌드가 예약됩니다.
2. 위젯이 원하는 UI 구성을 설명합니다.
3. Element 트리가 위젯의 식별성과 생명주기를 추적합니다.
4. 필요한 경우 Render Object가 레이아웃, 페인팅, 히트 테스트를 수행합니다.

### 상태와 식별성

- 출력이 입력과 상속된 의존성만으로 결정되면 `StatelessWidget`이 적합합니다.
- `StatefulWidget`은 위젯 구성이 재빌드되어도 정체성이 유지되는 동안 생명주기를 보존하는 `State` 객체와 짝을 이룹니다.
- `setState`는 관련 Stateful 하위 트리를 dirty로 표시합니다. 로컬 상태를 동기적으로 갱신하고 재빌드 하위 트리를 적절히 작게 유지해야 합니다.
- Key는 형제 위젯이 삽입·삭제·재정렬될 때 정체성에 영향을 줍니다. 동적 목록에서 상태가 항목을 따라가야 하면 도메인 ID처럼 안정적인 값을 쓰세요. `GlobalKey`는 강력하지만 비용과 생명주기 복잡성이 있어 드물게 사용합니다.
- 테마, 지역화, 상태 제공자 같은 상속 의존성은 종속 위젯의 재빌드를 유발할 수 있습니다. 제공자와 소비자의 범위를 의도적으로 배치합니다.

시니어가 주의할 문제는 `build` 안의 비싼 작업, 지나치게 큰 하위 트리 재빌드, 불안정한 목록 정체성, 생명주기 오류를 숨기는 post-frame 콜백, 유효 수명을 넘어 `BuildContext`를 보유하는 것입니다.

### 레이아웃, 페인팅, 성능

Flutter 레이아웃은 제약 조건이 아래로 전달되고 크기가 위로 전달되는 방식입니다. 위젯은 부모 제약 조건을 따라야 합니다. 시니어 엔지니어는 비용이 빌드, 레이아웃, 페인팅, 래스터화, 이미지 디코딩, 플랫폼 채널, 네트워크/백엔드 중 어디에 있는지 진단해야 합니다.

- DevTools 성능 타임라인과 프레임 분석으로 UI 스레드와 래스터 스레드 부하를 구분합니다.
- 긴 목록에는 지연 빌더를 사용하고 모든 행을 미리 만들지 않습니다.
- 핫 경로에서 불필요한 opacity, clipping, 비싼 효과, 반복 이미지 디코딩을 피합니다.
- 명확한 수명과 메모리 예산을 정한 경우에만 작업을 캐시합니다.
- 대표 기기에서 profile/release 모드로 측정합니다. Debug 모드는 신뢰할 성능 기준선이 아닙니다.
- 최적화는 프로파일링 결과를 바탕으로 합니다. const 위젯과 좁은 상태 범위는 도움이 될 수 있지만 명확한 소유권 모델이 우선입니다.

## 3. Dart 비동기와 동시성

### Future, Stream, 이벤트 루프

- `Future<T>`는 미래에 성공 값 하나 또는 오류가 발생함을 나타냅니다.
- `Stream<T>`은 시간이 지나며 0개 이상의 비동기 이벤트를 전달합니다.
- `async`/`await`는 비동기 흐름을 읽기 쉽게 만들지만 새 스레드를 만들지는 않습니다.
- 대부분의 Dart UI 코드는 자체 이벤트 루프와 메모리를 가진 isolate에서 실행됩니다. UI isolate에서 CPU 집약 작업을 하면 프레임 생성이 막힐 수 있습니다.
- 프로파일링으로 UI isolate가 막히는 것이 확인되고 데이터 전달 비용이 타당한 경우 CPU 집약 작업에 isolate를 사용합니다. Isolate는 변경 가능한 메모리를 공유하지 않고 메시지로 통신합니다.
- 네트워크 I/O는 비동기이며 보통 isolate가 필요하지 않습니다.
- 취소 동작을 명시적으로 처리합니다. Future 자체는 일반적으로 취소할 수 없으므로 HTTP 클라이언트, 구독, 작업에 각자의 취소/정리 전략이 필요합니다.

### 생명주기와 비동기 UI 갱신

- 위젯이 dispose된 뒤 `setState`를 호출하지 마세요. 가능한 경우 구독/요청을 취소하고 필요하면 `mounted`를 확인합니다.
- `build`에서 반복적으로 요청을 시작하지 말고 올바른 생명주기/이벤트 경계에서 시작하며 재시도를 명시적으로 모델링합니다.
- `StreamSubscription`, 애니메이션 컨트롤러, 포커스 노드, 텍스트 컨트롤러의 소유자가 위젯·뷰 모델·서비스 중 누구인지 정하고 해당 소유자가 dispose합니다.
- 관찰되지 않는 실패나 영구 로딩 상태가 되지 않도록 비동기 오류를 드러냅니다.
- 소유자가 없는 분리된 비동기 작업을 피하고 취소, 오류 보고, 종료 동작을 추적합니다.

## 4. 상태 관리와 애플리케이션 아키텍처

Flutter 아키텍처 가이드는 UI/데이터 계층 분리, 뷰/뷰 모델, 리포지터리, 서비스를 권장하며 복잡하거나 재사용되는 비즈니스 로직을 단순화할 때 도메인/use-case 계층을 선택적으로 둡니다. 의무적인 형식이 아니라 조정 가능한 지침입니다. [Flutter 앱 아키텍처 가이드](https://docs.flutter.dev/app-architecture/guide), [아키텍처 권장사항](https://docs.flutter.dev/app-architecture/recommendations)

### 권장 책임 경계

- **뷰/위젯:** UI 상태를 렌더링하고 사용자 이벤트를 전달합니다. 간단한 표현/레이아웃 로직만 포함합니다.
- **뷰 모델/컨트롤러/노티파이어:** 기능 동작을 조정하고 UI 상태/명령을 노출합니다.
- **리포지터리:** 특정 데이터의 단일 진실 공급원이며 캐시, 갱신, 재시도, 원격/로컬 데이터의 도메인 모델 변환을 담당합니다.
- **서비스/데이터 소스:** 외부 API, 플랫폼 API, 파일 시스템, 데이터베이스를 좁은 인터페이스로 감쌉니다.
- **선택적 use case/도메인 서비스:** 복잡하거나 재사용되는 비즈니스 규칙이 뷰 모델/리포지터리를 과도하게 키울 때 격리합니다.

도식에 맞추려고 계층을 추가하지 마세요. 소유권을 정의하거나 대체/테스트를 가능하게 하거나 의미 있는 로직을 캡슐화할 때 추가합니다.

### 상태의 유형

- **일시적 UI 상태:** 메뉴 열림, 활성 탭, 애니메이션 진행도. 위젯/뷰 근처에 둡니다.
- **기능 상태:** 폼 제출, 선택 항목, 화면 단위 로딩/오류. 뷰 모델/컨트롤러/상태 소유자가 관리합니다.
- **애플리케이션 세션 상태:** 인증 사용자, 세션 만료, 앱 공통 설정. 소유자가 분명한 리포지터리/세션 서비스에 둡니다.
- **서버 상태:** 최신성, 페이지네이션, 캐시, 무효화가 필요한 원격 레코드. 동기화와 오프라인 동작을 명시합니다.
- **영속 로컬 상태:** 데이터베이스/환경설정/파일. 스키마 마이그레이션, 암호화 필요, 진실 공급원 규칙을 정합니다.

팀 경험과 앱 요구에 따라 상태 관리 패키지/패턴(ChangeNotifier, ValueNotifier, Riverpod, Bloc 등)을 선택하세요. 패키지 인기보다 일관성, 생명주기 명료성, 테스트 가능성이 중요합니다.

## 5. 백엔드 연동

### 일반적인 앱-백엔드 흐름

```text
Flutter 뷰/위젯
  → 뷰 모델/컨트롤러
  → 리포지터리
  → API 서비스 / HTTP 클라이언트
  → HTTPS API (REST, GraphQL, RPC 게이트웨이)
  → 백엔드 서비스
```

Flutter 네트워킹 가이드는 간단한 HTTP 옵션으로 크로스 플랫폼 `http` 패키지를 사용하며 일부 대상에서는 플랫폼별 네트워크 권한/설정이 필요합니다. [Flutter 네트워킹](https://docs.flutter.dev/data-and-backend/networking)

### API 방식과 계약

- **REST:** 리소스 중심 엔드포인트, HTTP 메서드/상태 코드, 페이지네이션, 명시적 DTO 스키마
- **GraphQL:** 스키마로 필요한 필드를 선택해 과다/과소 조회를 줄입니다. 쿼리 비용 통제, 인가, 오류 정책, 캐시를 설계해야 합니다.
- **BFF(Backend for Frontend):** API 집계, 모바일 왕복 감소, 응답 구성, 서비스 자격 증명 보호에 도움이 됩니다. 별도 서비스 운영 의존성이 추가되므로 소유권과 가용성을 설계해야 합니다.
- OpenAPI 또는 GraphQL 스키마에서 Dart 클라이언트/DTO를 생성하면 일관성이 좋아질 수 있습니다. 생성 타입이 신뢰할 수 없는 JSON을 런타임에 검증하지는 않을 수 있으므로 필요한 경계를 검증합니다.
- 네트워크 품질 변화, 배터리, 앱 백그라운드 전환, 재시도, 이전 앱 버전의 장기 사용 같은 모바일 현실에 맞게 페이로드와 페이지네이션을 설계합니다.

### 인증과 보안

- 네이티브 앱에 적합한 OAuth/OIDC 흐름을 사용합니다. 일반적으로 클라이언트 비밀을 앱에 넣지 말고 시스템 브라우저에서 PKCE를 적용한 Authorization Code 흐름을 사용합니다.
- 갱신/세션 자격 증명은 플랫폼 기반 보안 저장소에 보관하고 백업, 기기 탈취, 루팅, 로그아웃/폐기 동작을 이해합니다.
- 액세스 토큰은 Bearer 자격 증명입니다. 로그, 분석, 크래시 리포트, URL에 넣지 않습니다.
- 인가는 백엔드가 강제합니다. 앱에서 UI 컨트롤을 숨기는 것은 API 보호가 아닙니다.
- 올바른 인증서 검증과 함께 TLS를 사용합니다. 정당한 이유로 인증서 pinning을 쓰면 사용자를 잠그지 않도록 교체/복구 계획이 필요합니다.
- Flutter 웹에서는 CORS를 브라우저 보안으로 고려합니다. CORS는 네이티브 모바일 API 호출을 보호하지 않고 인증을 대체하지 않습니다.
- 위협 모델에 따라 민감한 로컬 데이터, 스크린샷, 딥 링크, 클립보드, 알림을 보호합니다.

### 신뢰성과 오프라인 동작

- 로딩, 성공, 빈 결과, 부분 결과, 오류, 오프라인 상태를 명확히 모델링합니다.
- 연결/응답 타임아웃을 설정하고 지수형 백오프와 지터로 재시도를 제한합니다. 자동 재시도는 안전한/멱등 작업에만 적용합니다.
- 결제/주문 생성처럼 중복에 민감한 쓰기에는 멱등성 키를 사용합니다.
- cache-first, network-first, stale-while-revalidate 중 어떤 전략인지 정하고 필요하면 데이터 최신성을 사용자에게 알립니다.
- 앱 일시 중지/복귀와 요청 중 토큰 만료를 처리합니다.
- 동시 요청과 요청 폭포를 제한하고 의도적으로 배치/페이지네이션합니다.
- UI 결정에는 충분한 유형 정보가 있는 API 오류를 사용하되 로그에는 안전한 진단 맥락을 남깁니다.

### 플랫폼별 통합

Flutter는 플러그인/플랫폼 채널로 네이티브 API를 호출하고 플랫폼별 구현을 포함할 수 있습니다. 인터페이스를 경계로 취급하고 버전 관리, 플랫폼별 테스트, 권한/생명주기 차이, 우아한 대체 동작을 마련합니다. [Flutter 플랫폼 통합](https://docs.flutter.dev/platform-integration)

## 6. 테스트와 프로덕션 운영

- **단위 테스트:** 비즈니스 규칙, 리포지터리, 뷰 모델, 파서, 변환
- **위젯 테스트:** UI 동작, 접근성 의미, 상태 변경, 상호작용
- **통합 테스트:** 네이티브 플러그인 동작을 포함해 대표 플랫폼에서 실행되는 주요 흐름
- **계약 테스트:** 실제 백엔드나 계약 픽스처에 대한 API 스키마와 직렬화/오류 동작
- **골든 테스트:** 이미지 비교가 유용한 안정된 시각 컴포넌트. 폰트/플랫폼 차이를 관리합니다.
- **성능 테스트:** 대표 기기에서 profile 모드 프레임 타이밍, 시작 시간, 메모리, 네트워크 동작
- **릴리스 운영:** 크래시 보고, 개인정보를 고려한 텔레메트리, 점진 배포, 앱 스토어 심사, 서명, 버전 호환성, 롤백 전략

시니어 지원자는 접근성 의미, 지역화, 텍스트 확대, 화면 크기, 플랫폼 내비게이션 규칙, 배터리/네트워크 사용, 하위 호환성을 프로덕션 품질 정의에 포함해야 합니다.

## 7. Flutter의 강점과 절충점

### 강점

- 하나의 Dart 코드베이스로 모바일, 웹, 데스크톱, 임베디드 대상에서 UI와 비즈니스 로직을 상당 부분 공유할 수 있습니다.
- 일관된 렌더링과 위젯 모델로 크로스 플랫폼 시각 동작을 세밀하게 제어할 수 있습니다.
- Hot reload로 개발 중 반복 속도를 높입니다.
- 풍부한 조합형 위젯 시스템과 공식 Material/Cupertino 라이브러리를 제공합니다.
- Dart의 async/await, Future/Stream, 정적 타입, 도구가 유지보수 가능한 클라이언트 앱 개발을 지원합니다.
- 여러 플랫폼에서 세련된 사용자 정의 UI를 제공하면서 제품 동작 대부분을 공유할 수 있는 앱에 적합합니다.
- 공유 계층만으로 부족하면 플랫폼 채널과 플러그인으로 네이티브 기능에 접근할 수 있습니다.

### 절충점

- “하나의 코드베이스”가 플랫폼 권한, 생명주기, 서명, 스토어 배포, 접근성, 네이티브 통합 작업을 없애지는 않습니다.
- 프레임워크/렌더링 방식이 순수 네이티브 구현과 비교해 바이너리 크기, 시작 시간, 플랫폼 룩앤필, 웹 동작에 영향을 줄 수 있습니다.
- UI isolate의 CPU 집약 작업은 프레임을 놓치게 할 수 있고 isolate 통신에는 데이터 전달과 생명주기 비용이 있습니다.
- 플러그인 품질과 플랫폼 범위는 제각각이며 네이티브 통합은 유지보수 경계가 될 수 있습니다.
- 여러 플랫폼의 네이티브 같은 동작과 접근성을 유지하려면 각 대상 테스트가 필요합니다.
- Flutter는 애플리케이션/UI 툴킷이지 백엔드 프레임워크가 아닙니다. API 설계, 보안, 영속성, 서버 운영은 별도 책임입니다.

## 8. 시니어 Flutter 면접 질문

### Q1. Widget, Element, Render Object의 역할을 설명하세요.

**좋은 답변:** 위젯은 불변 구성, Element는 위젯이 교체될 때 정체성과 생명주기를 유지하고, Render Object는 레이아웃·페인팅·히트 테스트를 수행합니다. 이 차이로 위젯 재빌드가 전체 UI 재생성을 의미하지 않는 이유와 Key가 정체성에 미치는 영향을 설명합니다.

### Q2. 위젯의 `build` 메서드에는 무엇이 있어야 하나요?

**좋은 답변:** 현재 입력/상태에서 파생된 빠르고 부작용 없는 UI 설명입니다. 네트워크 요청, 공유 상태 변경, 비싼 동기 작업을 넣지 않습니다. 로직은 이벤트/생명주기 경계나 상태 소유자로 옮기고 프로파일링해 비싼 하위 트리를 찾습니다.

### Q3. 언제 isolate를 사용하나요?

**좋은 답변:** 상당한 파싱이나 이미지/데이터 처리 등 CPU 작업이 측정상 프레임 생성을 막고 isolate 생성/통신 비용이 타당할 때입니다. 일반 비동기 네트워크 I/O에는 필요하지 않습니다. Isolate는 변경 메모리를 공유하지 않으므로 데이터 전달과 취소를 설계합니다.

### Q4. API 기반 기능은 어떻게 구성하나요?

**좋은 답변:** 위젯은 렌더링/이벤트에 집중하고, 뷰 모델/컨트롤러가 UI 상태와 명령을 다루며, 리포지터리가 캐시·재시도·진실 공급원을 책임지고, HTTP/직렬화는 서비스에 둡니다. 비즈니스 로직이 복잡하거나 재사용될 때만 use case를 추가합니다. 경계별로 테스트합니다.

### Q5. 앱이 재연결될 때 중복 제출을 어떻게 막나요?

**좋은 답변:** 작업에 안정적인 멱등성 키를 부여하고 앱 재시작 후에도 살아야 하면 대기 작업의 정체성을 영속화합니다. 제한된 정책으로 재시도하고 백엔드가 멱등성을 강제해야 합니다. 로딩 UI는 중복 탭을 줄일 뿐 정확히 한 번 실행을 보장하지 않습니다.

### Q6. dispose 이후 `setState` 오류를 어떻게 예방하나요?

**좋은 답변:** 가능한 경우 소유한 구독/요청을 취소하고 생명주기 인식 취소를 사용하며 UI 갱신 전 늦은 완료를 확인합니다. 컨트롤러를 소유자가 dispose합니다. `mounted` 확인은 안전장치이지 소유권과 취소를 명확히 하는 대안은 아닙니다.

### Q7. 프레임 드롭을 어떻게 조사하나요?

**좋은 답변:** 대상 하드웨어에서 profile 모드로 재현하고 Flutter DevTools로 UI 스레드의 빌드/레이아웃 작업과 래스터 스레드 페인팅/합성 작업을 분리해 프레임 타이밍을 봅니다. 긴 목록, 이미지 디코딩, 비싼 효과, 동기 파싱, 플랫폼 채널 작업을 확인합니다. 병목 하나를 바꿔 다시 측정합니다.

### Q8. 모바일 클라이언트 인증을 어떻게 보호하나요?

**좋은 답변:** PKCE를 적용한 정식 OAuth/OIDC 네이티브 앱 흐름, 앱에 포함되지 않는 클라이언트 비밀, 갱신 자격 증명의 보안 저장, 짧은 액세스 토큰, 명확한 로그아웃/폐기, 딥 링크 처리를 사용합니다. 토큰을 기록하지 않고 백엔드가 리소스 인가를 수행합니다.

### Q9. 플랫폼 간 어떤 코드를 공유할지 어떻게 결정하나요?

**좋은 답변:** 일관성을 높이는 도메인 규칙, API 계약, 리포지터리 로직, 공통 UI는 공유합니다. 플랫폼별 내비게이션, 접근성, 권한, 결제, 시스템 통합은 명시적 어댑터로 분리합니다. 공유 코드가 동일한 동작을 보장한다고 가정하지 말고 대상별로 테스트합니다.

## 9. 면접 준비 체크리스트

- 재현부터 프로파일 증거와 수정까지 프레임 성능 문제를 설명합니다.
- 상태 관리 선택과 소유권/생명주기를 설명합니다.
- 위젯 이벤트부터 백엔드까지 요청 흐름과 오류/취소를 설명합니다.
- 인증, 보안 저장, 인가, 중복 쓰기 보호를 설명합니다.
- 실제 네이티브 플러그인/플랫폼 채널 통합과 실패 모드를 설명합니다.
- 단위, 위젯, 통합, 플랫폼 대상별 테스트를 설명합니다.
- 플랫폼 간 공유한 코드와 플랫폼별로 남긴 코드를 설명합니다.
- Flutter는 UI/클라이언트 앱 계층을 제공하며 인가, 영속성, 비즈니스 불변식은 백엔드 책임임을 명확히 합니다.

## 참고 자료

- [Flutter 아키텍처 개요](https://docs.flutter.dev/resources/architectural-overview)
- [Flutter 앱 아키텍처 가이드](https://docs.flutter.dev/app-architecture/guide)
- [Flutter 아키텍처 권장사항](https://docs.flutter.dev/app-architecture/recommendations)
- [Flutter 네트워킹](https://docs.flutter.dev/data-and-backend/networking)
- [Flutter 데이터 가져오기 Cookbook](https://docs.flutter.dev/cookbook/networking/fetch-data)
- [Flutter 플랫폼 통합](https://docs.flutter.dev/platform-integration)

---

*시니어 면접 학습 가이드입니다. 대상 Flutter/Dart 버전과 Android, iOS, 웹, 데스크톱 플랫폼에서 동작을 확인하세요.*

## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** plugin·signing·플랫폼 빌드 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | flutter doctor -v, SDK/Gradle/Xcode 및 signing 권한 확인 |
| 개발/통합·운영 진단 | flutter analyze, flutter test, platform 빌드 로그 첫 원인 확인 |
| 장애 시 완화·복구 | 검증된 lock·SDK로 복귀, 인증키 노출 금지 |
| 종료 및 검수 | 실기기 권한·offline·release smoke test |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)

## Flutter Professional — Material·Cupertino·업무 화면

Flutter SDK 설치, flutter doctor, flutter create orders, flutter pub add http. MaterialApp/theme·Scaffold·TextField/TextFormField·Form validators·FilledButton·ListView.builder·DataTable/PaginatedDataTable; iOS CupertinoApp/CupertinoTextField. StatelessWidget 불변 설정, StatefulWidget State·initState·dispose·mounted. HTTP repository, 복잡도별 상태 관리, async Future 오류/로딩. 차트 fl_chart/Syncfusion 등 검토된 서드파티, core SDK 아님. 파일 picker 플러그인·multipart http, 모바일/웹 권한 차이, 승인 위치 저장. API 비밀 금지, TLS·범위 인증. 실기기 widget/integration, HTTP 실패·layout overflow 구분.

### 구현 예제

```dart
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
class Orders extends StatefulWidget {
  const Orders({super.key,required this.endpoint});
  final Uri endpoint;
  @override State<Orders> createState()=>_OrdersState();
}
class _OrdersState extends State<Orders> {
  final client=http.Client();
  late Future<List<dynamic>> rows;
  @override void initState(){super.initState();rows=load();}
  Future<List<dynamic>> load() async {
    final r=await client.get(widget.endpoint).timeout(const Duration(seconds:10));
    if(r.statusCode!=200) throw Exception('HTTP failure');
    return (jsonDecode(r.body) as Map<String,dynamic>)['items'] as List<dynamic>;
  }
  @override void dispose(){client.close();super.dispose();}
  @override Widget build(BuildContext context)=>FutureBuilder<List<dynamic>>(
    future:rows,builder:(context,snapshot){
      if(snapshot.connectionState!=ConnectionState.done) return const CircularProgressIndicator();
      if(snapshot.hasError) return FilledButton(onPressed:()=>setState(()=>rows=load()),child:const Text('Retry'));
      final data=snapshot.data??[];
      return ListView.builder(itemCount:data.length,itemBuilder:(context,i)=>ListTile(
        title:Text(data[i]['id'].toString()),subtitle:Text(data[i]['amountMinor'].toString())));
    });
}
```

### 공식 자료

- https://docs.flutter.dev/ui/widgets
- https://api.flutter.dev/flutter/material/DataTable-class.html
- https://api.flutter.dev/flutter/cupertino/cupertino-library.html

## Dart Professional Guide

[English](flutter_dart_professional_guide.md)

## 시작하기와 선수 지식

Dart 또는 Flutter SDK 설치: `dart analyze`, `dart run orders.dart`; 1250. 이 환경 Dart SDK 없음.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `int, double, num, String, bool, Object?, dynamic` | Object? 좁히기, dynamic 검사 해제, null safety. |
| `var x=1; final x=...; const x=...; late T` | final 단일 대입, const 컴파일타임, late 미초기화 오류. |
| `int get id => _id; set id(int v) { ... }` | 라이브러리 private underscore, 접근자 검증. |
| `int.tryParse(String) -> int?; int.parse(String); num.toString()` | null 결과 vs FormatException; 미검증 ! 금지. |
| `List<T>.add(T) -> void; Map<K,V>[K] -> V?; Set<T>.add(T) -> bool` | 동적 리스트, map null 조회, set 유일성; record (int,String). |
| `map<R>(R Function(T)); where(bool Function(T)); fold<R>(R,R Function(R,T))` | toList 전 지연 Iterable, fold 누적. |
| `if, switch, for, for(final item in items), while, do` | switch 패턴 매칭, 컬렉션 if/for. |
| `f({required int id, String? label}); f(int id,[String? label])` | 필수 named vs 선택 positional 매개변수. |
| `Future<T>; Stream<T>; async; await; await for` | Future 단일 결과, Stream 이벤트 시퀀스, 구독 취소. |
| `try/on/catch/finally; throw` | 타입 예외 처리, finally 정리. |

## 코딩 실습

```dart
class Order {
  final int id;
  final int amount;
  const Order({required this.id, required this.amount});
}
void main() {
  final id = int.tryParse('42');
  if (id == null) throw FormatException('bad id');
  final rows = <Order>[Order(id:id, amount:1250)];
  final index = <int,Order>{for (final row in rows) row.id:row};
  final total = rows.fold<int>(0,(sum,row) => sum+row.amount);
  if (index.containsKey(id)) print(total);
}
```

## 고급 구현 및 장애 대응

Flutter UI isolate에서 대량 응답 동기 파싱 금지; 플랫폼 지원 CPU 작업 isolates/compute, stream 구독 해제, repository/DTO, 플랫폼 보안저장소 사용. 프레임 시간·네트워크 오류 진단.

## 공식 참조

- https://dart.dev/language
- https://api.dart.dev/


## Flutter/Dart: 검색·페이징·상세·파일·XLSX 업무 화면

flutter create orders_app, flutter pub add http file_picker:13.6.3, 테스트된 SDK lock 및 lib/main.dart 교체. desktop 예제는 picker saveFile(bytes:...)와 loopback. Android emulator 10.0.2.2 및 개발 네트워크 권한; 운영 HTTPS, 플랫폼별 저장소·인증. Web 동일 origin/CORS 및 브라우저 저장 동작 별도. 실제 대상별 file picker 검증. CSS 대신 ThemeData 및 layout.

```dart
import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:file_picker/file_picker.dart';
void main()=>runApp(MaterialApp(theme:ThemeData(colorSchemeSeed:Colors.blue,useMaterial3:true),home:const Orders()));
class Orders extends StatefulWidget{const Orders({super.key});@override State<Orders> createState()=>_OrdersState();}
class _OrdersState extends State<Orders>{
 final client=http.Client();final search=TextEditingController();
 int page=1,size=25,total=0,epoch=0;double width=220;String sort='id',direction='asc',doc='',message='';bool busy=false;
 List<Map<String,dynamic>> rows=[];
 Uri url(String path,[Map<String,String>? params])=>Uri.http('127.0.0.1:8765','/api'+path,params);
 Map<String,String> get filters=>{'page':'$page','size':'$size','q':search.text,'sort':sort,'direction':direction};
 Future<http.Response> read(Uri uri) async{final r=await client.get(uri).timeout(const Duration(seconds:15));if(r.statusCode!=200)throw Exception('HTTP ${r.statusCode}');return r;}
 @override void initState(){super.initState();load();}
 @override void dispose(){epoch++;client.close();search.dispose();super.dispose();}
 Future<void> load() async{final n=++epoch;setState(()=>busy=true);try{final r=await read(url('/orders',filters));final data=jsonDecode(r.body) as Map<String,dynamic>;final result=(data['items'] as List).map((x)=>Map<String,dynamic>.from(x as Map)).toList();final count=data['total'] as int;if(result.any((x)=>x['id'] is! int||x['customer'] is! String||x['amountMinor'] is! int||x['day'] is! String)||count<0)throw FormatException('invalid response');if(mounted&&n==epoch)setState((){rows=result;total=count;});}catch(e){if(mounted&&n==epoch)setState((){message='Load failed';rows=[];total=0;});}finally{if(mounted&&n==epoch)setState(()=>busy=false);}}
 Future<void> detail(int id) async{try{final r=await read(url('/orders/$id'));final x=jsonDecode(r.body) as Map<String,dynamic>;if(!mounted)return;await showDialog<void>(context:context,builder:(ctx)=>AlertDialog(title:const Text('Order detail'),content:Text("${x['customer']} / ${x['amountMinor']}"),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Close'))]));}catch(e){if(mounted)setState(()=>message='Detail failed');}}
 Future<void> selectAndSend(bool excel) async{try{final picked=await FilePicker.pickFiles(type:FileType.custom,allowedExtensions:excel?['xlsx']:['png','txt']);if(picked.isEmpty)return;final f=picked.single;final length=await f.length();if(length==null||length<1||length>1048576)throw FormatException('file size');final bytes=await f.readAsBytes();if(bytes.isEmpty||bytes.length>1048576)throw FormatException('file size');final m=http.MultipartRequest('POST',url(excel?'/orders/import':'/documents'));m.files.add(http.MultipartFile.fromBytes('file',bytes,filename:f.name));final streamed=await client.send(m).timeout(const Duration(seconds:30));final r=await http.Response.fromStream(streamed).timeout(const Duration(seconds:30));if(r.statusCode<200||r.statusCode>=300)throw Exception('upload');final result=jsonDecode(r.body) as Map<String,dynamic>;if(!mounted)return;setState((){if(excel){message='Imported ${result['imported']}';}else{doc=result['id'] as String;message=result['status'] as String;}});if(excel)await load();}catch(e){if(mounted)setState(()=>message='Upload failed');}}
 Future<void> save(bool excel) async{try{final uri=excel?url('/orders/export',filters):url('/documents/$doc/content');final r=await read(uri);final Uint8List bytes=r.bodyBytes;final path=await FilePicker.saveFile(dialogTitle:'Save file',fileName:excel?'orders.xlsx':'document',bytes:bytes);if(mounted)setState(()=>message=path==null?'Cancelled':'Saved');}catch(e){if(mounted)setState(()=>message='Download failed');}}
 @override Widget build(BuildContext context){return Scaffold(appBar:AppBar(title:const Text('Orders')),body:Padding(padding:const EdgeInsets.all(12),child:Column(children:[
 Wrap(spacing:8,runSpacing:8,crossAxisAlignment:WrapCrossAlignment.center,children:[SizedBox(width:220,child:TextField(controller:search,decoration:const InputDecoration(labelText:'Search'),onSubmitted:(_){page=1;load();})),DropdownButton<int>(value:size,items:[10,25,50].map((n)=>DropdownMenuItem(value:n,child:Text('$n'))).toList(),onChanged:(n){if(n!=null){size=n;page=1;load();}}),
 SizedBox(width:180,child:Slider(value:width,min:80,max:600,label:'Column width',onChanged:(n)=>setState(()=>width=n))),FilledButton(onPressed:()=>save(true),child:const Text('Export XLSX')),OutlinedButton(onPressed:()=>selectAndSend(true),child:const Text('Import XLSX')),OutlinedButton(onPressed:()=>selectAndSend(false),child:const Text('Upload file')),OutlinedButton(onPressed:doc.isEmpty?null:()=>save(false),child:const Text('Download'))]),
 Text(busy?'Loading':message),Expanded(child:SingleChildScrollView(child:SingleChildScrollView(scrollDirection:Axis.horizontal,child:DataTable(columns:[const DataColumn(label:Text('ID')),DataColumn(label:SizedBox(width:width,child:const Text('Customer')),onSort:(_,asc){sort='customer';direction=asc?'asc':'desc';page=1;load();}),const DataColumn(label:Text('Day')),const DataColumn(label:Text('Amount')),const DataColumn(label:Text('Detail'))],sortColumnIndex:sort=='customer'?1:null,sortAscending:direction=='asc',rows:rows.map((r)=>DataRow(cells:[DataCell(Text("${r['id']}")),DataCell(SizedBox(width:width,child:Text("${r['customer']}",overflow:TextOverflow.ellipsis))),DataCell(Text("${r['day']}")),DataCell(Text("${r['amountMinor']}")),DataCell(TextButton(onPressed:()=>detail(r['id'] as int),child:const Text('Open')))])).toList())))),
 Row(mainAxisAlignment:MainAxisAlignment.center,children:[TextButton(onPressed:busy||page<=1?null:(){page--;load();},child:const Text('Previous')),Text('$page / ${(total/size).ceil().clamp(1,10000)}'),TextButton(onPressed:busy||page*size>=total?null:(){page++;load();},child:const Text('Next'))])])));}
}
```

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | Dart SDK JSON decode/encode. |
| 2 | 파일·응답 Uint8List. |
| 3 | 공식 Material UI widget·theme·controller·dialog. |
| 4 | HTTP client package alias. |
| 5 | native 파일 선택·저장 dialog plugin. |
| 6 | 진입점 Material app, ThemeData 공통 색/서체. |
| 7 | StatefulWidget 불변 설정·State 변경 상태. |
| 8 | private State 클래스(underscore library 범위). |
| 9 | HTTP Client·텍스트 controller 수명 관리. |
| 10 | UI 상태, 정수 페이징·double 픽셀 폭. |
| 11 | 행 map list; dynamic 응답 렌더 전 확인. |
| 12 | 선택 위치 query map, Uri 인코딩. |
| 13 | Uri query용 문자열 map getter. |
| 14 | 타입 Future await·timeout 및 HTTP 상태 검사. |
| 15 | State 초기화 후 첫 조회. |
| 16 | 결과 무효화·client/controller 해제. |
| 17 | JSON map/list 변환·필드 검사·epoch/mounted 보호, 로딩/오류. |
| 18 | 타입 ID 상세·BuildContext mounted 검사, Material 모달. |
| 19 | picker 제한 바이트, MultipartRequest 필드/파일명, 응답 stream·HTTP 확인, import 새로고침/ID 저장. |
| 20 | JSON 아닌 바이너리, 지원 대상 picker 저장, 취소 처리. |
| 21 | Material scaffold·padding·세로 layout. |
| 22 | 검색 submit·타입 DropdownButton·페이지 초기화. |
| 23 | 폭 slider·실제 파일/import/download, ID 없으면 비활성. |
| 24 | 공식 Material DataTable·가로세로 scroll, 서버 정렬·폭·말줄임, list map 셀·ID 상세. |
| 25 | count 기반 페이징·null callback 비활성, ceil 마지막 페이지. |
| 26 | State 클래스 종료. |

대량은 DataTable(제공 행 전체 layout) 대신 가상화 widget. mobile picker bytes 미지원 시 플랫폼 save/share API. TLS 해제·URL credentials 금지.
