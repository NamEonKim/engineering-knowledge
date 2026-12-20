# 엔지니어링 문서 표준 및 템플릿

[English](README.md) · [학습 경로](../learning-paths/README.ko.md)

모든 기술 가이드의 신규 작성·심화 개정 시 아래 20개 항목을 검토한다. 해당하지 않으면 N/A와 이유를 기록한다. 기존 문서에는 적용 전 품질 감사가 필요하며 완전 준수로 간주하지 않는다.

1. 소개·등장 배경
2. 해결 문제·목표
3. 선수 지식·학습 경로
4. 전체 시스템 내 위치·연결
5. 내부 구조·동작 원리
6. OS/환경별 설치·버전 매트릭스
7. GUI 메뉴/CLI·기대 결과
8. 프로젝트/저장소 구조·소유권
9. 설정·비밀·환경
10. 의존성·공급망 관리
11. 구현·예제·설명
12. 테스트·검수 기준
13. 통합·API·데이터 계약
14. CI/CD·배포·증거
15. 성능 측정·용량
16. 보안·신원·감사
17. 관측·SLO·책임
18. 장애·롤백·백업/복구
19. 기업 기술 선정·도입·TCO
20. 심화 트레이드오프·실습·출처

## 리뷰·검증 규칙
설치 명령에는 OS, 버전, 권한, 전제조건, 예상 출력, 실패 시 확인과 제거/복구 방법을 적는다. 실제 실행, 검토만 수행, 미검증 예시를 구분한다. 공식 버전별 근거를 링크한다. 숫자는 가정과 측정치를 구분한다. 민감 값 금지. 한영판의 요구사항·단위·제약을 동등하게 유지한다.

## ADR
```text
Status / owner / date:
Context and measurable constraints:
Alternatives and rejected choices:
Decision and tradeoffs:
Validation and rollback:
Revisit trigger:
```

## Runbook
```text
Service, owners, SLO and scope:
Detection signal / severity:
Read-only diagnosis and expected evidence:
Approval and reversible mitigation:
Verification (business correctness + SLI):
Escalation, rollback and postmortem:
```

## 문서 변경 체크리스트
- [ ] 기존 내용 보존 및 양 언어판 링크
- [ ] 명령·버전·예상 출력·실행 증거
- [ ] 권한·실패·복구·비용 검토
- [ ] CI 링크/실습/사이트 검사 통과


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 문서 표준 충족을 실제 검증으로 오해

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 각 항목에 검증 상태·버전·owner·N/A 근거 기입 |
| 개발/통합·운영 진단 | 증거 없는 실행 주장을 review에서 식별 |
| 장애 시 완화·복구 | 미실행 사례는 reference로 표시·계획 설정 |
| 종료 및 검수 | CI와 수동 환경 검수 결과를 별도 기록 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
