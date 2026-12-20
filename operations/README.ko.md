# 운영, 관측성, 관제 및 SRE 핸드북

[English](README.md) · [전체 시작하기](../start-here/README.ko.md)

**관측성(Observability)**은 시스템 내부 상태를 로그·메트릭·트레이스로 추론하는 역량입니다. **모니터링(Monitoring)**은 특정 지표·조건을 지속 관찰하고 경보/대시보드로 운영 결정을 돕습니다. **관제(SOC/NOC/운영센터)**는 알림 분류, 담당자 연락, 변경·사고 대응, 감사, 보고를 포함하는 업무 절차입니다. AI 기반 관제는 이를 보조할 수 있지만 자동 변경과 고객 데이터 접근에는 별도 승인과 안전장치가 필요합니다.

## 읽는 순서

1. [관측 시스템 구축: 도구·데이터 흐름·SLO·AI 도입](01-observability-platform.ko.md)
2. [장애 대응: 심각도·진단·복구·사후 분석](02-incident-response.ko.md)
3. [전체 시스템 흐름](../start-here/01-system-lifecycle.ko.md)
4. [CI/CD · Kubernetes](../cloud-devops/ci-cd/11-zero-to-production.ko.md)

## 운영 문서의 최소 산출물

서비스 카탈로그(담당자·대체 담당), 의존성 맵, 주요 SLI/SLO 및 에러 버짓, 경보 라우팅, Runbook 링크, 백업/복원 리허설, 감사 로그·보존 정책, 온콜 인계 체크리스트. **수집하지 않는 데이터는 장애 시 찾아낼 수 없고, 너무 많이 수집하면 비용·개인정보 위험이 급증**합니다.
