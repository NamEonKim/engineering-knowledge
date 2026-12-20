# 보안: 학습 및 실무 진입점

[English](security.md) · [전체 경로](README.ko.md)

## Intro / 선수 지식
네트워크·신원·위협 모델링. [기초](../foundations/README.ko.md), [시스템 연결 구조](../start-here/01-system-lifecycle.ko.md)에서 시작한다.

## 시스템과 연결
신원과 정책은 edge·앱·데이터·빌드·운영 계층 전체에 적용된다.

## 단계별 목표
- Foundation: 도구 준비 및 읽기 전용 확인, 기본 개념 설명.
- Professional: 대상 기술로 작은 기능을 만들고 빌드/테스트/실행 증거 확보. 아래 문서에서 설치/구조를 찾는다.
- Senior: 서버에서 객체/테넌트 인가, 토큰 대상/만료 검증, 비밀 회전, 도구 실행 제한, 감사/사고 대응 검증.
- Staff/Principal: 대안·장애 범위·비용·팀 소유권을 ADR로 비교하고 복구 및 호환성 시험 결과를 남긴다.
- Enterprise Architect: 업무 KPI/SLO·보안 승인·전환 전략·담당자와 투자 효과를 연결한다.

## 전체 기존 문서 (기준 커밋)
- [사이버 보안 기초](../security/01-cybersecurity-fundamentals.ko.md)
- [사이버 보안 핸드북 목차](../security/README.ko.md)
- [AI Security Professional Guide](../security/ai_security_professional_guide.ko.md)

다음: [테스트](../testing/README.ko.md), [실습](../hands-on-labs/README.ko.md), [표준 템플릿](../templates/README.ko.md).

## 추가 심화 가이드

- [인증·인가 설계](../security/02-identity-and-trust.ko.md)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 인증 성공을 인가 성공으로 잘못 가정

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | identity·role/resource·tenant 경계 정의 |
| 개발/통합·운영 진단 | 허용/거부 access matrix와 감사 기록 비교 |
| 장애 시 완화·복구 | 과도한 권한 회수·안전한 기본 deny 적용 |
| 종료 및 검수 | negative tests·token 만료·테넌트 격리 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
