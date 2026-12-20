# 백엔드: 학습 및 실무 진입점

[English](backend.md) · [전체 경로](README.ko.md)

## Intro / 선수 지식
HTTP·SQL·OS 프로세스·언어 도구체인. [기초](../foundations/README.ko.md), [시스템 연결 구조](../start-here/01-system-lifecycle.ko.md)에서 시작한다.

## 시스템과 연결
API → 도메인 → 거래 → 이벤트 → 관측; 업무·팀·런타임에 맞춰 Java/Go/Python을 선택한다.

## 단계별 목표
- Foundation: 도구 준비 및 읽기 전용 확인, 기본 개념 설명.
- Professional: 대상 기술로 작은 기능을 만들고 빌드/테스트/실행 증거 확보. 아래 문서에서 설치/구조를 찾는다.
- Senior: JVM GC/p99, Go goroutine/heap profile, Python 이벤트 루프 지연을 측정하고 풀과 동시성 멱등성을 검증한다.
- Staff/Principal: 대안·장애 범위·비용·팀 소유권을 ADR로 비교하고 복구 및 호환성 시험 결과를 남긴다.
- Enterprise Architect: 업무 KPI/SLO·보안 승인·전환 전략·담당자와 투자 효과를 연결한다.

## 전체 기존 문서 (기준 커밋)
- [Go 백엔드 시니어 엔지니어 면접 가이드](../backend/go/senior-backend-interview-guide.ko.md)
- [Java 백엔드 시니어 엔지니어 면접 가이드](../backend/java/senior-backend-interview-guide.ko.md)
- [Spring Boot 실무 가이드](../backend/java/spring-boot/README.ko.md)
- [Spring Boot 프로젝트 구조·설정·운영](../backend/java/spring-boot/spring-boot-practical-guide.ko.md)
- [백엔드 및 AI 엔지니어링을 위한 Python 실무 가이드](../backend/python/python-practical-guide.ko.md)

다음: [테스트](../testing/README.ko.md), [실습](../hands-on-labs/README.ko.md), [표준 템플릿](../templates/README.ko.md).

## 추가 심화 가이드

- [Java 런타임 진단](../backend/java/advanced-runtime-and-transactions.ko.md)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** HTTP 정상이나 DB 부작용 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | API·transaction·idempotency contract 검토 |
| 개발/통합·운영 진단 | HTTP trace와 원장·outbox·DB transaction 상태 대조 |
| 장애 시 완화·복구 | 멱등 replay 또는 승인된 보정 |
| 종료 및 검수 | 재시도와 동시성 무결성 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)


## 추가 실무 심화 가이드

- [MyBatis/JPA 복잡한 SQL 구현](../database/06-mybatis-jpa-complex-sql.ko.md)
- [Node.js 백엔드 엔지니어링](../backend/nodejs/README.ko.md)


## 언어별 전문 개발 및 화면 구현

- [C](../backend/c/README.ko.md)
- [C++](../backend/cpp/README.ko.md)
- [C#](../backend/csharp/README.ko.md)
- [Java](../backend/java/01-language-reference.ko.md)
- [Go](../backend/go/01-language-reference.ko.md)
- [Python](../backend/python/01-language-reference.ko.md)
- [JavaScript](../backend/nodejs/01-javascript-language.ko.md)
- [TypeScript](../backend/nodejs/02-typescript-language.ko.md)
- [Java backend Professional](../backend/java/java-backend-professional.ko.md)
- [Go backend Professional](../backend/go/go-backend-professional.ko.md)
