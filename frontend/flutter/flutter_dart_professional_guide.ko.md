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
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import 'dart:convert';
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import 'package:flutter/material.dart';
// DOC: 명시 module/namespace/표준 library 의존성 선언.
import 'package:http/http.dart' as http;

// DOC: 타입 주문/요청 VO 선언·필드 데이터 계약.
class Orders extends StatefulWidget {
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  const Orders({super.key, required this.endpoint});
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  final Uri endpoint;
  // DOC: framework/decorator metadata가 class/lifecycle/route/불변 data 계약 연결.
  @override
  State<Orders> createState() => _OrdersState();
  // DOC: 현재 class/function/expression scope 종료.
}

// DOC: 클래스/interface 정의, 내부 메서드·필드는 해당 타입 소속.
class _OrdersState extends State<Orders> {
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  final client = http.Client();
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  late Future<List<dynamic>> rows;
  // DOC: framework/decorator metadata가 class/lifecycle/route/불변 data 계약 연결.
  @override
  void initState() {
    super.initState();
    rows = load();
  }

  // DOC: 함수 시그니처 입력·반환 계약, 호출 시 본문 실행.
  Future<List<dynamic>> load() async {
    // DOC: endpoint·선택 취소/timeout 비동기 HTTP 요청.
    final r = await client
        .get(widget.endpoint)
        .timeout(const Duration(seconds: 10));
    // DOC: 응답/비동기 오류 확인 후 결과 제공.
    if (r.statusCode != 200) throw Exception('HTTP failure');
    // DOC: wire JSON 파싱·런타임 shape 확인.
    return (jsonDecode(r.body) as Map<String, dynamic>)['items']
        as List<dynamic>;
    // DOC: 현재 class/function/expression scope 종료.
  }

  // DOC: framework/decorator metadata가 class/lifecycle/route/불변 data 계약 연결.
  @override
  void dispose() {
    client.close();
    super.dispose();
  }

  // DOC: framework/decorator metadata가 class/lifecycle/route/불변 data 계약 연결.
  @override
  Widget build(BuildContext context) => FutureBuilder<List<dynamic>>(
    // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
    future: rows,
    builder: (context, snapshot) {
      // DOC: 조건 guard 유효 상태에서만 다음 동작.
      if (snapshot.connectionState != ConnectionState.done)
        return const CircularProgressIndicator();
      // DOC: 응답/비동기 오류 확인 후 결과 제공.
      if (snapshot.hasError)
        return FilledButton(
          onPressed: () => setState(() => rows = load()),
          child: const Text('Retry'),
        );
      // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
      final data = snapshot.data ?? [];
      // DOC: 계산 결과 또는 응답 호출자 반환.
      return ListView.builder(
        itemCount: data.length,
        itemBuilder: (context, i) => ListTile(
          // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
          title: Text(data[i]['id'].toString()),
          subtitle: Text(data[i]['amountMinor'].toString()),
        ),
      );
      // DOC: 현재 class/function/expression scope 종료.
    },
  );
  // DOC: 현재 class/function/expression scope 종료.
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
// DOC: 타입 주문/요청 VO 선언·필드 데이터 계약.
class Order {
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  final int id;
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  final int amount;
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  const Order({required this.id, required this.amount});
  // DOC: 현재 class/function/expression scope 종료.
}

// DOC: 프로그램 진입점, 초기화·예제 실행.
void main() {
  // DOC: 문자열 입력 숫자 ID 변환, 타입/범위 검사 후 사용.
  final id = int.tryParse('42');
  // DOC: 조건 guard 유효 상태에서만 다음 동작.
  if (id == null) throw FormatException('bad id');
  // DOC: 명시 요소 타입의 순서 있는 주문 컬렉션 초기화.
  final rows = <Order>[Order(id: id, amount: 1250)];
  // DOC: 반복 선형검색 대신 key-value index 생성.
  final index = <int, Order>{for (final row in rows) row.id: row};
  // DOC: 행을 금액 타입에 맞춰 total 집계.
  final total = rows.fold<int>(0, (sum, row) => sum + row.amount);
  // DOC: 해당 값 접근 전 key 존재 검사.
  if (index.containsKey(id)) print(total);
  // DOC: 현재 class/function/expression scope 종료.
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
// Dart SDK JSON decode/encode.
import 'dart:convert';
// 파일·응답 Uint8List.
import 'dart:typed_data';
// 공식 Material UI widget·theme·controller·dialog.
import 'package:flutter/material.dart';
// HTTP client package alias.
import 'package:http/http.dart' as http;
// native 파일 선택·저장 dialog plugin.
import 'package:file_picker/file_picker.dart';

// 진입점 Material app, ThemeData 공통 색/서체.
void main() => runApp(
  MaterialApp(
    theme: ThemeData(colorSchemeSeed: Colors.blue, useMaterial3: true),
    home: const Orders(),
  ),
);

// StatefulWidget 불변 설정·State 변경 상태.
class Orders extends StatefulWidget {
  const Orders({super.key});
  @override
  State<Orders> createState() => _OrdersState();
}

// private State 클래스(underscore library 범위).
class _OrdersState extends State<Orders> {
  // HTTP Client·텍스트 controller 수명 관리.
  final client = http.Client();
  final search = TextEditingController();
  // UI 상태, 정수 페이징·double 픽셀 폭.
  int page = 1, size = 25, total = 0, epoch = 0;
  double width = 220;
  String sort = 'id', direction = 'asc', doc = '', message = '';
  bool busy = false;
  // 행 map list; dynamic 응답 렌더 전 확인.
  List<Map<String, dynamic>> rows = [];
  // 선택 위치 query map, Uri 인코딩.
  Uri url(String path, [Map<String, String>? params]) =>
      Uri.http('127.0.0.1:8765', '/api' + path, params);
  // Uri query용 문자열 map getter.
  Map<String, String> get filters => {
    'page': '$page',
    'size': '$size',
    'q': search.text,
    'sort': sort,
    'direction': direction,
  };
  // 타입 Future await·timeout 및 HTTP 상태 검사.
  Future<http.Response> read(Uri uri) async {
    final r = await client.get(uri).timeout(const Duration(seconds: 15));
    if (r.statusCode != 200) throw Exception('HTTP ${r.statusCode}');
    return r;
  }

  // State 초기화 후 첫 조회.
  @override
  void initState() {
    super.initState();
    load();
  }

  // 결과 무효화·client/controller 해제.
  @override
  void dispose() {
    epoch++;
    client.close();
    search.dispose();
    super.dispose();
  }

  // JSON map/list 변환·필드 검사·epoch/mounted 보호, 로딩/오류.
  Future<void> load() async {
    final n = ++epoch;
    setState(() => busy = true);
    try {
      final r = await read(url('/orders', filters));
      final data = jsonDecode(r.body) as Map<String, dynamic>;
      final result = (data['items'] as List)
          .map((x) => Map<String, dynamic>.from(x as Map))
          .toList();
      final count = data['total'] as int;
      if (result.any(
            (x) =>
                x['id'] is! int ||
                x['customer'] is! String ||
                x['amountMinor'] is! int ||
                x['day'] is! String,
          ) ||
          count < 0)
        throw FormatException('invalid response');
      if (mounted && n == epoch)
        setState(() {
          rows = result;
          total = count;
        });
    } catch (e) {
      if (mounted && n == epoch)
        setState(() {
          message = 'Load failed';
          rows = [];
          total = 0;
        });
    } finally {
      if (mounted && n == epoch) setState(() => busy = false);
    }
  }

  // 타입 ID 상세·BuildContext mounted 검사, Material 모달.
  Future<void> detail(int id) async {
    try {
      final r = await read(url('/orders/$id'));
      final x = jsonDecode(r.body) as Map<String, dynamic>;
      if (!mounted) return;
      await showDialog<void>(
        context: context,
        builder: (ctx) => AlertDialog(
          title: const Text('Order detail'),
          content: Text("${x['customer']} / ${x['amountMinor']}"),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Close'),
            ),
          ],
        ),
      );
    } catch (e) {
      if (mounted) setState(() => message = 'Detail failed');
    }
  }

  // picker 제한 바이트, MultipartRequest 필드/파일명, 응답 stream·HTTP 확인, import 새로고침/ID 저장.
  Future<void> selectAndSend(bool excel) async {
    try {
      final picked = await FilePicker.pickFiles(
        type: FileType.custom,
        allowedExtensions: excel ? ['xlsx'] : ['png', 'txt'],
      );
      if (picked.isEmpty) return;
      final f = picked.single;
      final length = await f.length();
      if (length == null || length < 1 || length > 1048576)
        throw FormatException('file size');
      final bytes = await f.readAsBytes();
      if (bytes.isEmpty || bytes.length > 1048576)
        throw FormatException('file size');
      final m = http.MultipartRequest(
        'POST',
        url(excel ? '/orders/import' : '/documents'),
      );
      m.files.add(
        http.MultipartFile.fromBytes('file', bytes, filename: f.name),
      );
      final streamed = await client
          .send(m)
          .timeout(const Duration(seconds: 30));
      final r = await http.Response.fromStream(
        streamed,
      ).timeout(const Duration(seconds: 30));
      if (r.statusCode < 200 || r.statusCode >= 300) throw Exception('upload');
      final result = jsonDecode(r.body) as Map<String, dynamic>;
      if (!mounted) return;
      setState(() {
        if (excel) {
          message = 'Imported ${result['imported']}';
        } else {
          doc = result['id'] as String;
          message = result['status'] as String;
        }
      });
      if (excel) await load();
    } catch (e) {
      if (mounted) setState(() => message = 'Upload failed');
    }
  }

  // JSON 아닌 바이너리, 지원 대상 picker 저장, 취소 처리.
  Future<void> save(bool excel) async {
    try {
      final uri = excel
          ? url('/orders/export', filters)
          : url('/documents/$doc/content');
      final r = await read(uri);
      final Uint8List bytes = r.bodyBytes;
      final path = await FilePicker.saveFile(
        dialogTitle: 'Save file',
        fileName: excel ? 'orders.xlsx' : 'document',
        bytes: bytes,
      );
      if (mounted)
        setState(() => message = path == null ? 'Cancelled' : 'Saved');
    } catch (e) {
      if (mounted) setState(() => message = 'Download failed');
    }
  }

  // Material scaffold·padding·세로 layout.
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Orders')),
      body: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          children: [
            // 검색 submit·타입 DropdownButton·페이지 초기화.
            Wrap(
              spacing: 8,
              runSpacing: 8,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                SizedBox(
                  width: 220,
                  child: TextField(
                    controller: search,
                    decoration: const InputDecoration(labelText: 'Search'),
                    onSubmitted: (_) {
                      page = 1;
                      load();
                    },
                  ),
                ),
                DropdownButton<int>(
                  value: size,
                  items: [10, 25, 50]
                      .map((n) => DropdownMenuItem(value: n, child: Text('$n')))
                      .toList(),
                  onChanged: (n) {
                    if (n != null) {
                      size = n;
                      page = 1;
                      load();
                    }
                  },
                ),
                // 폭 slider·실제 파일/import/download, ID 없으면 비활성.
                SizedBox(
                  width: 180,
                  child: Slider(
                    value: width,
                    min: 80,
                    max: 600,
                    label: 'Column width',
                    onChanged: (n) => setState(() => width = n),
                  ),
                ),
                FilledButton(
                  onPressed: () => save(true),
                  child: const Text('Export XLSX'),
                ),
                OutlinedButton(
                  onPressed: () => selectAndSend(true),
                  child: const Text('Import XLSX'),
                ),
                OutlinedButton(
                  onPressed: () => selectAndSend(false),
                  child: const Text('Upload file'),
                ),
                OutlinedButton(
                  onPressed: doc.isEmpty ? null : () => save(false),
                  child: const Text('Download'),
                ),
              ],
            ),
            // 공식 Material DataTable·가로세로 scroll, 서버 정렬·폭·말줄임, list map 셀·ID 상세.
            Text(busy ? 'Loading' : message),
            Expanded(
              child: SingleChildScrollView(
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: DataTable(
                    columns: [
                      const DataColumn(label: Text('ID')),
                      DataColumn(
                        label: SizedBox(
                          width: width,
                          child: const Text('Customer'),
                        ),
                        onSort: (_, asc) {
                          sort = 'customer';
                          direction = asc ? 'asc' : 'desc';
                          page = 1;
                          load();
                        },
                      ),
                      const DataColumn(label: Text('Day')),
                      const DataColumn(label: Text('Amount')),
                      const DataColumn(label: Text('Detail')),
                    ],
                    sortColumnIndex: sort == 'customer' ? 1 : null,
                    sortAscending: direction == 'asc',
                    rows: rows
                        .map(
                          (r) => DataRow(
                            cells: [
                              DataCell(Text("${r['id']}")),
                              DataCell(
                                SizedBox(
                                  width: width,
                                  child: Text(
                                    "${r['customer']}",
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                              ),
                              DataCell(Text("${r['day']}")),
                              DataCell(Text("${r['amountMinor']}")),
                              DataCell(
                                TextButton(
                                  onPressed: () => detail(r['id'] as int),
                                  child: const Text('Open'),
                                ),
                              ),
                            ],
                          ),
                        )
                        .toList(),
                  ),
                ),
              ),
            ),
            // count 기반 페이징·null callback 비활성, ceil 마지막 페이지.
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                TextButton(
                  onPressed: busy || page <= 1
                      ? null
                      : () {
                          page--;
                          load();
                        },
                  child: const Text('Previous'),
                ),
                Text('$page / ${(total / size).ceil().clamp(1, 10000)}'),
                TextButton(
                  onPressed: busy || page * size >= total
                      ? null
                      : () {
                          page++;
                          load();
                        },
                  child: const Text('Next'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  // State 클래스 종료.
}
```

대량은 DataTable(제공 행 전체 layout) 대신 가상화 widget. mobile picker bytes 미지원 시 플랫폼 save/share API. TLS 해제·URL credentials 금지.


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



Flutter SDK Material DropdownButton·FilterChip·Autocomplete·showDateRangePicker·DataTable·ScrollController 및 package:http·fl_chart. flutter pub add http fl_chart. route 인입 initState, parameter 변경 didUpdateWidget, 이탈 dispose, Navigator.pushNamed/go_router nested route. 공식 SDK Material/Cupertino, fl_chart 외부.


### Flutter StatefulWidget: 페이지 인입·callback·calendar·grid·chart

```dart
// SDK JSON parse.
import 'dart:convert';
// debounce Timer.
import 'dart:async';
// 공식 Material component.
import 'package:flutter/material.dart';
// HTTP client.
import 'package:http/http.dart' as http;
// 외부 chart widget·검증 버전 lock.
import 'package:fl_chart/fl_chart.dart';

// Stateful 페이지, State 변경 상태.
class AdvancedOrders extends StatefulWidget {
  // const 생성자 key.
  const AdvancedOrders({super.key});
  // State instance 생성.
  @override
  State<AdvancedOrders> createState() => _AdvancedOrdersState();
  // widget 종료.
}

// private State 구현.
class _AdvancedOrdersState extends State<AdvancedOrders> {
  // HTTP client·dispose.
  final http.Client client = http.Client();
  // 검색 text controller.
  final TextEditingController text = TextEditingController();
  // 가로 scroll controller.
  final ScrollController horizontal = ScrollController();
  // 세로 scroll controller.
  final ScrollController vertical = ScrollController();
  // Set multi select 중복 제거.
  final Set<String> customers = {};
  // 화면 filter, 서버 enum 검사.
  String mode = 'sql',
      combo = '',
      start = '',
      end = '',
      sort = 'id',
      direction = 'asc',
      error = '';
  // 1기반 page·total·요청 epoch.
  int page = 1, size = 25, total = 0, epoch = 0;
  // 컬럼 폭 double.
  double width = 220;
  // grid/chart DTO list·운영 응답 schema 확인.
  List<Map<String, dynamic>> rows = [], points = [];
  // nullable timer.
  Timer? timer;
  // 페이지 인입 lifecycle.
  @override
  void initState() {
    // framework 초기화.
    super.initState();
    // 가로 scroll listener.
    horizontal.addListener(onScroll);
    // 세로 scroll listener.
    vertical.addListener(onScroll);
    // 첫 조회.
    load();
    // init 종료.
  }

  // 페이지 이탈 lifecycle.
  @override
  void dispose() {
    // 예약 검색 취소.
    timer?.cancel();
    // 이전 요청 무효화.
    epoch++;
    // HTTP 연결 close.
    client.close();
    // 텍스트 controller 해제.
    text.dispose();
    // scroll controller/listener 해제.
    horizontal.dispose();
    vertical.dispose();
    // 부모 lifecycle.
    super.dispose();
    // dispose 종료.
  }

  // 양축 scroll callback.
  void onScroll() {
    // attach 이전 안전 가로 offset.
    final x = horizontal.hasClients ? horizontal.offset : 0;
    // attach 이전 안전 세로 offset.
    final y = vertical.hasClients ? vertical.offset : 0;
    // 음수 overscroll 업무 처리 제외.
    if (x < 0 || y < 0) return;
    // scroll handler 종료.
  }

  // UTC 이동 없는 업무 날짜.
  String day(DateTime d) =>
      "${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}";
  // 공통 filter 변경 callback.
  void changed() {
    // page 초기화.
    page = 1;
    // 이전 debounce 취소.
    timer?.cancel();
    // 300ms debounce.
    timer = Timer(const Duration(milliseconds: 300), load);
    // filter 종료.
  }

  // calendar dialog 비동기·nullable 선택.
  Future<void> chooseDates() async {
    // 공식 Material date range picker 범위.
    final range = await showDateRangePicker(
      context: context,
      firstDate: DateTime(2020),
      lastDate: DateTime(2035),
    );
    // dispose/취소 후 state 변경 금지.
    if (!mounted || range == null) return;
    // 양쪽 날짜 ISO.
    setState(() {
      start = day(range.start);
      end = day(range.end);
    });
    // 검색 trigger.
    changed();
    // calendar 종료.
  }

  // 비동기 HTTP 조회.
  Future<void> load() async {
    // 요청 epoch.
    final n = ++epoch;
    // Uri 반복 iterable multi select.
    final p = <String, dynamic>{
      'q': text.text,
      'mode': mode,
      'customer': [...customers, if (combo.isNotEmpty) combo],
      'start': start,
      'end': end,
      'page': '$page',
      'size': '$size',
      'sort': sort,
      'direction': direction,
    };
    // loopback 실습·운영 HTTPS 인증 gateway.
    final uri = Uri.http('127.0.0.1:8765', '/api/search', p);
    // 네트워크/parse 오류.
    try {
      // HTTP timeout.
      final response = await client
          .get(uri)
          .timeout(const Duration(seconds: 15));
      // HTTP 비성공·엔진 미설정 구분.
      if (response.statusCode != 200) throw Exception('Search unavailable');
      // JSON map parse.
      final data = jsonDecode(response.body) as Map<String, dynamic>;
      // stale epoch/mounted 보호.
      if (!mounted || n != epoch) return;
      // grid/chart 함께 반영.
      setState(() {
        // List map 행 변환.
        rows = (data['items'] as List)
            .map((x) => Map<String, dynamic>.from(x as Map))
            .toList();
        // 전체 집계 list.
        points = (data['series'] as List)
            .map((x) => Map<String, dynamic>.from(x as Map))
            .toList();
        // 서버 total·오류 초기화.
        total = data['total'] as int;
        error = '';
        // state 종료.
      });
      // 최신 실패만.
    } catch (e) {
      if (mounted && n == epoch) setState(() => error = 'Search unavailable');
    }
    // 조회 종료.
  }

  // 버튼 signed delta.
  void nextPage(int delta) {
    // 후보 page.
    final target = page + delta;
    // 서버 count 경계.
    if (target < 1 || (target - 1) * size >= total) return;
    // 페이지 갱신·조회.
    setState(() => page = target);
    load();
    // paging 종료.
  }

  // gesture delta/slider 제한 px.
  void resize(double delta) {
    setState(() => width = (width + delta).clamp(80.0, 600.0).toDouble());
  }

  // grid 행 상세 ID.
  Future<void> open(int id) async {
    // backend 인가 상세.
    final r = await client.get(Uri.http('127.0.0.1:8765', '/api/orders/$id'));
    // context 살아있음·성공 확인.
    if (!mounted || r.statusCode != 200) return;
    // 상세 DTO decode.
    final value = jsonDecode(r.body) as Map<String, dynamic>;
    // Material popup builder·닫기 context.
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Detail'),
        content: Text("${value['customer']} / ${value['amountMinor']}"),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Close'),
          ),
        ],
      ),
    );
    // 상세 종료.
  }

  // widget render.
  @override
  Widget build(BuildContext context) {
    // AppBar·menu depth ExpansionTile·drawer.
    return Scaffold(
      appBar: AppBar(title: const Text('Orders')),
      drawer: Drawer(
        child: ListView(
          children: [
            ExpansionTile(
              title: const Text('Operations'),
              children: [
                ListTile(
                  title: const Text('Orders'),
                  onTap: () => Navigator.pop(context),
                ),
              ],
            ),
          ],
        ),
      ),
      body: Column(
        children: [
          // 반응형 control wrap.
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              // input change/submit.
              SizedBox(
                width: 200,
                child: TextField(
                  controller: text,
                  onChanged: (_) => changed(),
                  onSubmitted: (_) => load(),
                  decoration: const InputDecoration(labelText: 'Search'),
                ),
              ),
              // 타입 select·nullable onChanged.
              DropdownButton<String>(
                value: mode,
                items: ['sql', 'elastic', 'vector', 'hybrid']
                    .map((v) => DropdownMenuItem(value: v, child: Text(v)))
                    .toList(),
                onChanged: (v) {
                  if (v != null) {
                    setState(() => mode = v);
                    changed();
                  }
                },
              ),
              // Material multi 선택 Set add/remove.
              ...['Kim', 'Lee'].map(
                (v) => FilterChip(
                  label: Text(v),
                  selected: customers.contains(v),
                  onSelected: (selected) {
                    setState(
                      () => selected ? customers.add(v) : customers.remove(v),
                    );
                    changed();
                  },
                ),
              ),
              // autocomplete optionsBuilder TextEditingValue·onSelected 문자열.
              SizedBox(
                width: 180,
                child: Autocomplete<String>(
                  optionsBuilder: (v) => ['Kim', 'Lee'].where(
                    (x) => x.toLowerCase().contains(v.text.toLowerCase()),
                  ),
                  onSelected: (v) {
                    setState(() => combo = v);
                    changed();
                  },
                ),
              ),
              // 날짜 범위 picker button.
              OutlinedButton(
                onPressed: chooseDates,
                child: Text(start.isEmpty ? 'Calendar' : '$start ~ $end'),
              ),
              // page size 선택·page 초기화.
              DropdownButton<int>(
                value: size,
                items: [10, 25, 50]
                    .map((v) => DropdownMenuItem(value: v, child: Text('$v')))
                    .toList(),
                onChanged: (v) {
                  if (v != null) {
                    setState(() => size = v);
                    changed();
                  }
                },
              ),
              // 키보드/touch 폭 slider.
              SizedBox(
                width: 160,
                child: Slider(
                  value: width,
                  min: 80,
                  max: 600,
                  onChanged: (v) => setState(() => width = v),
                ),
              ),
              // 검색 버튼.
              FilledButton(onPressed: load, child: const Text('Search')),
              // toolbar 종료.
            ],
          ),
          // 오류 텍스트.
          Text(error),
          // 가로세로 독립 scroll·DataTable.
          Expanded(
            child: Scrollbar(
              controller: vertical,
              child: SingleChildScrollView(
                controller: vertical,
                child: Scrollbar(
                  controller: horizontal,
                  notificationPredicate: (n) =>
                      n.metrics.axis == Axis.horizontal,
                  child: SingleChildScrollView(
                    controller: horizontal,
                    scrollDirection: Axis.horizontal,
                    child: DataTable(
                      // 정렬 표시.
                      sortColumnIndex: sort == 'customer' ? 0 : null,
                      sortAscending: direction == 'asc',
                      // 헤더 drag 폭·sort index/ascending.
                      columns: [
                        DataColumn(
                          label: GestureDetector(
                            onHorizontalDragUpdate: (d) => resize(d.delta.dx),
                            child: SizedBox(
                              width: width,
                              child: const Text('Customer'),
                            ),
                          ),
                          onSort: (_, asc) {
                            sort = 'customer';
                            direction = asc ? 'asc' : 'desc';
                            changed();
                          },
                        ),
                        const DataColumn(label: Text('Day')),
                        const DataColumn(label: Text('Amount')),
                      ],
                      // DataRow/DataCell 변환·상세 event.
                      rows: rows
                          .map(
                            (r) => DataRow(
                              cells: [
                                DataCell(
                                  SizedBox(
                                    width: width,
                                    child: Text(
                                      "${r['customer']}",
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                  onTap: () => open(r['id'] as int),
                                ),
                                DataCell(Text("${r['day']}")),
                                DataCell(Text("${r['amountMinor']}")),
                              ],
                            ),
                          )
                          .toList(),
                      // grid wrapper 종료.
                    ),
                  ),
                ),
              ),
            ),
          ),
          // fl_chart 일별 집계 bar group·운영 x 라벨.
          SizedBox(
            height: 180,
            child: BarChart(
              BarChartData(
                barGroups: [
                  for (int i = 0; i < points.length; i++)
                    BarChartGroupData(
                      x: i,
                      barRods: [
                        BarChartRodData(
                          toY: (points[i]['count'] as num).toDouble(),
                        ),
                      ],
                    ),
                ],
              ),
            ),
          ),
          // 서버 total 페이지·null 버튼 비활성.
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              TextButton(
                onPressed: page > 1 ? () => nextPage(-1) : null,
                child: const Text('Previous'),
              ),
              Text('$page / ${(total / size).ceil()}'),
              TextButton(
                onPressed: page * size < total ? () => nextPage(1) : null,
                child: const Text('Next'),
              ),
            ],
          ),
          // Scaffold 종료.
        ],
      ),
    );
    // build 종료.
  }

  // State 클래스 종료.
}
```


### 이벤트 검증 체크리스트

인입/이탈·빠른 route 변경·click/double-click·pointerdown/move/up/cancel·Enter/Escape/Tab·focus/blur·compositionstart/end(한글 IME)·input/change/submit/reset·checkbox/multi select·dropdown/combo·날짜 범위 오류/빈값·첫/마지막 페이지·정렬 양방향·폭 min/max·가로세로 scroll/가상화·loading/error/empty/stale·chart drill-down/resize·upload progress/cancel·download·import/export·dashboard 전체 합계·tenant 일치. API 단위 테스트만으로 프레임워크/런타임 UI E2E 통과 가정 금지.


### Flutter 메뉴 tree·route 이벤트 메서드

```dart
// 불변 메뉴 DTO 클래스.
class MenuNode {
  // 보이는 메뉴명.
  final String label;
  // nullable leaf route.
  final String? path;
  // 선택 permission key.
  final String? permission;
  // 중첩 menu list.
  final List<MenuNode> children;
  // named 선택 생성자·기본 빈 children.
  const MenuNode(
    this.label, {
    this.path,
    this.permission,
    this.children = const [],
  });
  // DTO 종료.
}

// 재귀 widget builder·사전 cycle 검사.
Widget renderMenu(BuildContext context, MenuNode node, Set<String> granted) {
  // 미인가 menu 숨김·API 별도 인가.
  if (node.permission != null && !granted.contains(node.permission))
    return const SizedBox.shrink();
  // leaf click 등록 named route.
  if (node.path != null)
    return ListTile(
      title: Text(node.label),
      onTap: () => Navigator.pushNamed(context, node.path!),
    );
  // branch ExpansionTile·depth.
  return ExpansionTile(
    title: Text(node.label),
    children: node.children
        .map((c) => renderMenu(context, c, granted))
        .toList(),
  );
  // 재귀 종료.
}
```


## 리포트 생성 버튼, 비동기 상태 조회 및 XLSX 다운로드 실습

로컬 `hands-on-labs/professional-screen/server.py` 를 실행한다. POST /api/reports는 검증된 검색조건으로 최대 1,000개의 테넌트 범위 전체 행을 스냅샷하여 작업을 등록하고 202 및 id를 반환한다. GET /api/reports/{id}에서 QUEUED/RUNNING/READY/FAILED 상태를 확인하고, READY일 때 GET /api/reports/{id}/content에서 XLSX를 받는다. 동일한 Idempotency-Key와 동일한 필터는 같은 작업을 반환하며 다른 필터는 409를 반환한다. 화면 이탈 시 로컬 폴링만 중단한다(서버 작업 취소와 구분). 최대 16개 작업의 메모리 기반 실습이며 서버 재시작 시 소멸한다. CSV/PDF, 지속성 큐, 실제 인증·권한·보존 기간은 별도 운영 구현이 필요하다. Elastic/vector 모드 리포트는 연결되지 않은 SQL 리포트로 대체하지 않는다.

### 프레임워크 컴포넌트 및 등록 방법
`report_button.dart`

```dart
import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:file_picker/file_picker.dart';
import 'package:uuid/uuid.dart';

// Typed widget contract: the parent supplies endpoint and selected filters.
class ReportButton extends StatefulWidget {
  final Uri baseUri;
  final Map<String, dynamic> filters;
  const ReportButton({super.key, required this.baseUri, required this.filters});

  @override
  State<ReportButton> createState() => _ReportButtonState();
}

class _ReportButtonState extends State<ReportButton> {
  http.Client? active;
  String status = '';
  String fingerprint = '';
  String retryKey = '';

  // Only a verified report ID is used to construct the content endpoint.
  Uri endpoint(String path) => widget.baseUri.resolve(path);

  Future<void> start() async {
    if (active != null) return;
    final body = jsonEncode({...widget.filters, 'format': 'XLSX'});
    // Generate one key per logical report request; preserve key when retrying.
    if (fingerprint != body || retryKey.isEmpty) {
      fingerprint = body;
      retryKey = const Uuid().v4();
    }
    final client = http.Client();
    active = client;
    setState(() => status = 'QUEUED');
    try {
      // JSON submission, not a GET of only visible table rows.
      final accepted = await client
          .post(
            endpoint('/api/reports'),
            headers: {
              'Content-Type': 'application/json',
              'Idempotency-Key': retryKey,
            },
            body: body,
          )
          .timeout(const Duration(seconds: 10));
      if (accepted.statusCode != 202) throw StateError('Report rejected');
      final job = jsonDecode(accepted.body) as Map<String, dynamic>;
      final id = job['id'];
      if (id is! String || !RegExp(r'^[0-9a-f-]{36}$').hasMatch(id)) {
        throw FormatException('Invalid report ID');
      }
      final deadline = DateTime.now().add(const Duration(seconds: 60));
      var delay = 250;
      while (mounted &&
          identical(active, client) &&
          DateTime.now().isBefore(deadline)) {
        final response = await client
            .get(endpoint('/api/reports/$id'))
            .timeout(const Duration(seconds: 5));
        if (response.statusCode != 200) throw StateError('Status failed');
        final result = jsonDecode(response.body) as Map<String, dynamic>;
        if (result['id'] != id) throw FormatException('Invalid response ID');
        final state = result['status'];
        if (!['QUEUED', 'RUNNING', 'READY', 'FAILED'].contains(state)) {
          throw FormatException('Invalid report state');
        }
        if (!mounted || !identical(active, client)) return;
        setState(() => status = state as String);
        if (state == 'FAILED') throw StateError('Report failed');
        if (state == 'READY') {
          final binary = await client
              .get(endpoint('/api/reports/$id/content'))
              .timeout(const Duration(seconds: 10));
          if (binary.statusCode != 200 ||
              binary.bodyBytes.length > 1024 * 1024) {
            throw StateError('Invalid report data');
          }
          if (!mounted || !identical(active, client)) return;
          // File picker writes the downloaded XLSX on the supported platform.
          final saved = await FilePicker.saveFile(
            fileName: 'report.xlsx',
            bytes: binary.bodyBytes,
          );
          if (mounted && identical(active, client)) {
            if (saved != null) retryKey = '';
            setState(
              () => status = saved == null ? 'Save cancelled' : 'Report saved',
            );
          }
          return;
        }
        // Bound polling volume; stop on widget disposal or explicit cancel.
        await Future<void>.delayed(Duration(milliseconds: delay));
        delay = (delay * 2).clamp(250, 2000).toInt();
      }
      if (mounted && identical(active, client)) {
        setState(() => status = 'Polling timeout; retry safely');
      }
    } catch (_) {
      if (mounted && identical(active, client)) {
        setState(() => status = 'Report unavailable; retry safely');
      }
    } finally {
      client.close();
      if (mounted && identical(active, client)) {
        setState(() => active = null);
      }
    }
  }

  // Closing this client's connection stops local waiting; job may continue.
  void stop() {
    active?.close();
    setState(() {
      active = null;
      status = 'Stopped waiting; server job may continue';
    });
  }

  @override
  void dispose() {
    active?.close();
    active = null;
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(
    children: [
      // Disable duplicate clicks while the current request is being handled.
      FilledButton(
        onPressed: active == null ? start : null,
        child: const Text('Generate report'),
      ),
      TextButton(
        onPressed: active != null ? stop : null,
        child: const Text('Stop waiting'),
      ),
      Semantics(liveRegion: true, child: Text(status)),
    ],
  );
}
```

```dart
// Add http, file_picker and uuid to pubspec and import report_button.dart.
// Insert inside the parent's build() using the current search fields.
ReportButton(
  baseUri: Uri.parse('http://127.0.0.1:8765'),
  filters: {'q': text.text, 'customers': customers.toList(), 'start': start, 'end': end},
)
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
