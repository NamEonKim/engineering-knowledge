# 기업 모니터링·관제·AIOps 핸드북

[English](README.md)

전통 NOC부터 현대 관측성, AI 관제, 승인된 자동 조치, 장애 대응까지 연결하는 실무 가이드.

## 목차

- [대기업 모니터링 역사·통합관제·솔루션 종류](01-enterprise-monitoring-history-and-landscape.ko.md)
- [Prometheus·Grafana·Alertmanager 설치·메뉴·명령어](02-prometheus-grafana-alertmanager.ko.md)
- [중앙 로그·OpenTelemetry·APM 설치 및 활용](03-logging-tracing-and-apm.ko.md)
- [AI 관제·AIOps 아키텍처·자동 장애 대응](04-aiops-architecture-and-governed-automation.ko.md)
- [장애 대응 프로세스·명령어·복구 및 DR](05-incident-response-runbooks-and-dr.ko.md)
- [기업별 관제 구축·상용 솔루션·하이브리드 도입](06-enterprise-adoption-commercial-and-hybrid.ko.md)

[CI/CD 핸드북](../ci-cd/README.ko.md) · [DevOps 로그 명령어](../../troubleshooting/devops-log-commands.ko.md)

설치 절차는 공식 문서 기반 참조 예제이며 실제 서버에서 실행하지 않았다. 예시 latest 태그는 로컬 실습용이며 운영은 승인된 버전·다이제스트로 고정한다. UI 메뉴는 에디션·버전에 따라 다르고 상용 서비스는 구독/지역/테넌트별 설정이 필요하다.


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 관제 도입 후 alert fatigue

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 서비스 SLO·alert owner·severity·routing 정의 |
| 개발/통합·운영 진단 | page 횟수·actionable ratio·오탐 및 사용자 영향 분석 |
| 장애 시 완화·복구 | symptom 기반 경보·중복 그룹화·승인된 silence |
| 종료 및 검수 | 합성 장애·에스컬레이션·복구 통보 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
