# 처음부터 시작하는 엔터프라이즈 엔지니어링

[English](README.md) · [전체 한국어 목차](../README.ko.md)

이 페이지는 **기술 목록이 아니라 학습과 실행의 진입점**입니다. 새로운 팀원은 아래 순서로 읽고, 기존 서비스를 인수할 때에는 0단계부터 점검합니다. 모든 코드는 교육용 참조 예제이며 실제 기업 환경에 적용하기 전 제품 버전·접근권한·네트워크·조직 정책과 테스트 결과를 확인해야 합니다.

## 이 저장소로 무엇을 할 수 있는가

- 새 프로젝트: 요구사항 → 아키텍처 결정 → Git 저장소 → 개발 환경 → 구현 → CI → 이미지 → 배포 → 관측 → 운영 인계.
- 기존 시스템 인수: 자산 목록·서비스 의존성·계정/권한·SLO·백업/복원·배포 이력·장애 기록을 점검.
- 플랫폼 구축: 내부 개발자 플랫폼(IDP), 승인된 템플릿, 안전한 공급망, 배포 정책, 멀티테넌시, 운영 체계.
- AI 도입: 데이터 계약과 접근 통제 → 모델/RAG 평가 → 서빙 → 비용/품질/보안 관측 → 인간 승인.

## 0단계 — 업무와 운영 맥락 먼저 확인

시스템 이름, 사용자와 업무 흐름, 데이터 등급, 예상 트래픽, 지역, RTO/RPO, 목표 가용성, 온콜 담당, 예산, 감사 요건, 기존 기술을 기록합니다. 서비스가 존재한다면 Git 커밋·이미지 digest·배포 환경·DNS·인증서·DB 소유자·데이터 복원 절차를 확인합니다. 계정 또는 시크릿을 문서에 붙여 넣지 않습니다.

**산출물:** 1페이지 시스템 개요, C4 Context/Container 다이어그램, ADR-001, 서비스 카탈로그, 환경 매트릭스.

## 1단계 — 컴퓨터에서 코드까지

1. Git, 언어별 SDK/JDK, IDE, 컨테이너 런타임을 조직이 승인한 릴리스로 설치합니다. 각 버전은 `git --version`, `java -version`, `docker version`으로 검증합니다.
2. `git clone https://github.com/NamEonKim/engineering-knowledge.git` 후 `cd engineering-knowledge`로 문서를 탐색합니다. **이 저장소는 문서 저장소이며 그대로 실행하는 애플리케이션이 아닙니다.**
3. [시스템 전체 흐름](01-system-lifecycle.ko.md)에서 브라우저 요청이 DB와 로그까지 도달하는 경로를 이해합니다.
4. [실습형 서비스 구축](02-first-service-lab.ko.md)을 따라 별도 실습 저장소에서 API·데이터베이스·컨테이너·테스트를 연결합니다.
5. [설계 검증과 품질 기준](03-architecture-review.ko.md)을 이용해 운영 전 위험을 검토합니다.

## 2단계 — 직무별 깊이 읽기

| 트랙 | 먼저 읽기 | 다음 심화 |
|---|---|---|
| Java 백엔드 | [Spring Boot 구조 및 설정](../backend/java/spring-boot/spring-boot-practical-guide.ko.md) | DB 모델·트랜잭션·동시성·성능 |
| 웹 프론트엔드 | [React](../frontend/react/senior-frontend-interview-guide.ko.md) / [Vue](../frontend/vue/senior-frontend-interview-guide.ko.md) | 인증·네트워크·접근성·성능 예산 |
| 플랫폼/DevOps | [CI/CD 핸드북](../cloud-devops/ci-cd/README.ko.md) | [엔드투엔드 전달 경로](../cloud-devops/ci-cd/11-zero-to-production.ko.md) |
| 운영/SRE | [관측·관제와 사고 대응](../operations/README.ko.md) | [실전 사고 대응](../operations/02-incident-response.ko.md) |
| ERP/업무 | [ERP 핸드북](../enterprise-systems/erp/README.ko.md) | 업무 거래·재무 통제·통합 |
| AI 엔지니어 | [LLM 도입](../ai-engineering/llm/ai-solution-adoption-and-llm-engineering-guide.ko.md) | [NVIDIA 핸드북](../ai-engineering/nvidia/README.ko.md) |

## 3단계 — 운영 환경까지 이어지는 관계

```mermaid
flowchart LR
 A[요구사항과 위협모델] --> B[ADR와 API/데이터 계약]
 B --> C[Git PR와 리뷰]
 C --> D[빌드·단위/통합/보안 테스트]
 D --> E[SBOM·서명·불변 이미지]
 E --> F[승인된 GitOps 배포]
 F --> G[트래픽·SLO·관측]
 G --> H[사고 대응·개선]
 H --> B
```

중요한 원칙은 **한 번 생성한 불변 산출물을 환경별로 승격**하고, 각 단계에 책임자·증거·실패 시 되돌림 경로를 두는 것입니다.

## 각 기술 문서가 답해야 할 질문

1. 목적과 전제조건: 왜 도입하며 무엇을 미리 알아야 하는가?
2. 연결 구조: 상위·하위 시스템, 네트워크, API, 데이터, 신뢰 경계는 무엇인가?
3. 버전과 설치: OS별 명령, 호환성, 권한, 실패 시 확인 명령은 무엇인가?
4. 실행: 디렉터리/설정 파일/명령/기대 결과가 무엇인가?
5. 설계: 대안 및 포기한 선택, 확장성·보안·비용의 기준은 무엇인가?
6. 운영: SLI/SLO, 용량, HA/DR, 롤백, 로그·메트릭·트레이스는 어떻게 관리하는가?
7. 장애: 재현 → 증거 → 영향 차단 → 복구 → 재발 방지 절차는 무엇인가?
8. 검증: 실제 검증 범위, 미검증 조건, 참고 공식 문서는 무엇인가?

## 빠른 시작 — 읽은 뒤 반드시 남길 것

- 최소 1개 성공한 API 요청과 테스트 로그.
- 추적 가능한 Git 커밋과 빌드 결과.
- 구성요소 간 호출·데이터 흐름 다이어그램.
- 장애 시뮬레이션(비밀 노출 없이)과 복구 시간 기록.
- 기술 결정 기록(ADR), 운영 체크리스트, 미해결 위험 목록.

**권장 학습법:** 각 문서의 명령을 복사하기 전에 역할·네트워크·권한·데이터 손실 가능성을 먼저 확인하십시오. 운영·상용 시스템에서 변경 명령을 바로 실행하지 마십시오.

## 2차 학습 경로

[분야별 Intro·선수 지식·심화](../learning-paths/README.ko.md) · [실행 실습](../hands-on-labs/README.ko.md) · [문서 표준](../templates/README.ko.md)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 처음부터 복잡한 분산 환경 구축 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | Python·Git·HTTP·DB 기초 및 실습 환경 확보 |
| 개발/통합·운영 진단 | 단일 서비스 요청·DB·테스트 결과 우선 확인 |
| 장애 시 완화·복구 | 작은 단일 서비스로 돌아가 계층별 복잡성 추가 |
| 종료 및 검수 | 단일 서비스 통과 후 배포와 장애 실습 진행 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
