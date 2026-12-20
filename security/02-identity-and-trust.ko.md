# 인증·인가·신뢰 경계

[English](02-identity-and-trust.md) · [아키텍처](../architecture/README.ko.md)

선수 지식: HTTP/TLS, API, 위협 모델링. 인증은 신원 확인, 인가는 행위 및 객체 범위 검증이다. OIDC는 사용자 인증을, OAuth 접근 토큰은 계약에 따른 API 접근을 지원한다. 검증된 미들웨어에서 issuer, audience, 서명, 만료, not-before 및 허용 알고리즘을 검증한다. 검증되지 않은 claim을 권한으로 사용하지 않는다. ID token은 relying client용이며 범용 API access token이 아니다. 키 회전 시 중첩·캐싱·실패 대응이 필요하다.

## 예제
tenant-a 사용자가 주문 123을 요청하면 클라이언트 JSON 대신 인증된 소속에서 테넌트를 결정하고 테넌트+주문 ID로 조회한 뒤 해당 객체의 행위 권한을 확인한다. 전역 ID만으로 인가하지 않는다. tenant-b 객체, 소속 철회, 만료 토큰, 잘못된 audience, 역할 누락, 서비스 계정 오용, 토큰 로그 미노출을 테스트한다. 401(미인증)과 403(권한 없음)을 구분하고 객체 존재 노출 정책을 설계한다.

## 엔터프라이즈 보안
사용자·workload·CI·배포 신원 분리. 단기 자격증명, 전용 비밀 저장소, 회전 절차 적용. 네트워크·도구 범위를 제한한다. 데이터 흐름/위협/정책 집행 지점/우회 시험 및 사고 담당자를 기록한다. AI 도구 실행은 모델 출력과 검색 문서를 신뢰하지 않고 서버에서 행위·대상을 검증한다. [AI 보안](ai-security-guide.ko.md), [DevSecOps](../cloud-devops/ci-cd/10-devsecops-airgap-and-operations.ko.md).
