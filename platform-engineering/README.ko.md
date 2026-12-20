# 플랫폼 엔지니어링: 내부 개발자 플랫폼

[English](README.md) · [CI/CD](../cloud-devops/ci-cd/README.ko.md)

IDP는 개발자에게 제공하는 제품이지 새로운 오케스트레이터가 아니다. 선수 지식: Git, CI/CD, IAM, 컨테이너 배포, 서비스 소유권. Golden Path 하나로 시작한다: 저장소 템플릿 → 격리 CI → 서명 산출물 → 환경 승인 → GitOps → 대시보드/온콜.

## 제어 평면 계약
서비스 descriptor는 담당자·repo·환경·데이터 등급·SLO·비용센터를 포함한다. 릴리스 요청에는 불변 digest, 대상, provenance, 멱등 키를 포함한다. requested → validated → approved → deploying → healthy/failed 상태를 저장하고 선언과 실제 상태를 재조정한다. 요청자가 제공한 자격증명을 그대로 사용하지 않고 서버에서 서비스/환경 인가를 검증한다. 작업자 신원은 테넌트 및 환경별로 제한한다.

## 설계 게이트
관리형 제품과 자체 UI/API를 신규 개발자 온보딩 시간, 플랫폼 가용성, 배포 실패율, 온콜 포함 총비용으로 비교한다. 템플릿 버전과 업그레이드 경로를 관리하고 커스텀 저장소를 덮어쓰지 않는다. 첫 배포 시간, 변경 실패율, 셀프서비스 성공률, 채택률을 추적한다. 예외 수동 경로는 감사·복구 가능해야 한다. 플랫폼 장애가 기존 데이터 평면 서비스를 중단시키지 않아야 한다.

[기존 IDP 아키텍처](../cloud-devops/ci-cd/09-custom-internal-developer-platform.ko.md), [배포 흐름](../cloud-devops/ci-cd/11-zero-to-production.ko.md), [사고 대응](../operations/02-incident-response.ko.md)과 연결한다.


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 플랫폼 golden path가 특정 워크로드 미지원

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 지원 workload·escape hatch·SLO·책임 합의 |
| 개발/통합·운영 진단 | provisioning log·지원 티켓·템플릿 호환성 분석 |
| 장애 시 완화·복구 | 버전별 지원·수동 승인 탈출 경로 유지 |
| 종료 및 검수 | 새 팀 onboarding·업그레이드·권한 격리 검수 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
