# 프론트엔드·모바일: 학습 및 실무 진입점

[English](frontend.md) · [전체 경로](README.ko.md)

## Intro / 선수 지식
HTML/CSS/JS·HTTP·TypeScript 또는 Dart. [기초](../foundations/README.ko.md), [시스템 연결 구조](../start-here/01-system-lifecycle.ko.md)에서 시작한다.

## 시스템과 연결
UI → 브라우저/모바일 런타임 → BFF/API → 데이터; 제품과 팀에 맞춰 프레임워크를 선정한다.

## 단계별 목표
- Foundation: 도구 준비 및 읽기 전용 확인, 기본 개념 설명.
- Professional: 대상 기술로 작은 기능을 만들고 빌드/테스트/실행 증거 확보. 아래 문서에서 설치/구조를 찾는다.
- Senior: 렌더/commit, long task, 네트워크 waterfall, 캐시 무효화·오프라인 재시도를 측정하고 접근성과 CSP/인가를 검증한다.
- Staff/Principal: 대안·장애 범위·비용·팀 소유권을 ADR로 비교하고 복구 및 호환성 시험 결과를 남긴다.
- Enterprise Architect: 업무 KPI/SLO·보안 승인·전환 전략·담당자와 투자 효과를 연결한다.

## 전체 기존 문서 (기준 커밋)
- [Angular 시니어 프론트엔드 엔지니어 면접 가이드](../frontend/angular/senior-frontend-interview-guide.ko.md)
- [Flutter 시니어 앱 엔지니어 면접 가이드](../frontend/flutter/senior-app-engineer-interview-guide.ko.md)
- [React 시니어 프론트엔드 엔지니어 면접 가이드](../frontend/react/senior-frontend-interview-guide.ko.md)
- [Vue 시니어 프론트엔드 엔지니어 면접 가이드](../frontend/vue/senior-frontend-interview-guide.ko.md)

다음: [테스트](../testing/README.ko.md), [실습](../hands-on-labs/README.ko.md), [표준 템플릿](../templates/README.ko.md).


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 브라우저별 재현 차이

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 지원 browser/device·빌드 버전·API contract 정의 |
| 개발/통합·운영 진단 | network, console, performance trace 비교 |
| 장애 시 완화·복구 | 문제 asset 이전 release 복귀, cache invalidation 확인 |
| 종료 및 검수 | 브라우저 매트릭스·접근성·API 오류 UI 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)


## 언어별 전문 개발 및 화면 구현

- [JavaScript](../backend/nodejs/01-javascript-language.ko.md)
- [TypeScript](../backend/nodejs/02-typescript-language.ko.md)
- [Dart](../frontend/flutter/01-dart-language.ko.md)
- [jQuery](../frontend/jquery/jquery-frontend-professional.ko.md)
- [AJAX / Axios](../frontend/01-ajax-http-client.ko.md)
- [그리드·차트·UI 라이브러리](../frontend/02-grid-chart-ui.ko.md)
- [파일·리포트·API·DB 연동](../frontend/03-document-report-api.ko.md)
- [Vue·Vuetify](../frontend/vue/02-screen-implementation.ko.md)
- [React](../frontend/react/02-screen-implementation.ko.md)
- [Angular](../frontend/angular/02-screen-implementation.ko.md)
- [Flutter](../frontend/flutter/02-screen-implementation.ko.md)
- [Vue frontend Professional](../frontend/vue/vue-frontend-professional.ko.md)
- [React frontend Professional](../frontend/react/react-frontend-professional.ko.md)
- [Angular frontend Professional](../frontend/angular/angular-frontend-professional.ko.md)
- [Flutter frontend Professional](../frontend/flutter/flutter-frontend-professional.ko.md)
- [TypeScript Frontend Professional](../frontend/typescript-frontend-professional.ko.md)
