# 기업용 커스텀 DevOps 플랫폼 설계 및 개발

[English](09-custom-internal-developer-platform.md) · [목차](README.ko.md)

## 자체 개발/구매 판단
CI·레지스트리·CD 엔진은 검증된 제품을 활용하고 ERP 결재·망 분리·비용 배부·서비스 카탈로그·사내 자원 프로비저닝 등 부족한 업무 기능만 오케스트레이션으로 개발한다. Backstage는 카탈로그/템플릿 기반 개발자 포털 프레임워크이며 CI/CD 엔진이나 보안 통제를 대체하지 않는다. 관리형·오픈소스 조합·커스텀 포털을 기능 적합성, 규제, 총 인건비, 확장성, 지원, 업그레이드 위험, 탈출 전략으로 비교한다. 스케줄러·비밀 저장소·컨테이너 레지스트리를 새로 만드는 것은 피한다.

```mermaid
flowchart TB
  U[Developer or operator] --> P[Portal React or Backstage]
  P --> API[Platform API Spring Boot or FastAPI]
  API --> I[SSO and policy]
  API --> DB[(PostgreSQL release ledger)]
  API --> Q[Queue and workers]
  Q --> GH[GitHub App adapter]
  Q --> J[Jenkins adapter]
  Q --> AR[Argo CD or GitOps adapter]
  GH --> E[Verified webhooks]
  J --> E
  AR --> E
  E --> API
  API --> O[Audit and observability]
```

## 레포지토리 구조

```text
developer-platform/
  frontend/             # React/TypeScript or Backstage plugins
  api/                  # Spring Boot (Java) or FastAPI (Python)
  workers/              # Java/Python/Go integration workers
  adapters/github/
  adapters/jenkins/
  adapters/gitops/
  policies/             # authorization and policy-as-code
  templates/            # service skeletons
  db/migrations/
  infra/                # Terraform/IaC, Helm
  tests/contract/
  docs/runbooks/
```

프론트는 React/TypeScript 기반 서비스 책임자, 배포 현황, 결재함, 권한 제한 로그 링크, 버전/다이제스트, 환경, 비용 대시보드를 제공한다. 백엔드는 Java/Spring Boot 또는 Python/FastAPI로 REST·SSO·인가·상태를 관리한다. PostgreSQL에 요청·승인·이벤트 이력을 저장하고 큐 워커가 GitHub/Jenkins/Argo 어댑터를 호출한다. Terraform으로 인프라를 구성하고 Helm으로 패키징한다. API 버전·의존성 잠금·07의 언어별 CI를 적용한다.

## 릴리스 API와 상태 머신

```http
POST /v1/release-requests
Authorization: Bearer <SSO access token>
Idempotency-Key: <unique request key>
Content-Type: application/json

{
  "serviceId": "orders-api",
  "environment": "staging",
  "imageDigest": "sha256:<64 hex characters>",
  "sourceCommit": "<full Git SHA>",
  "evidenceId": "<trusted build record>"
}
```

요청자 및 서비스 소유 권한, 허용 레지스트리/저장소/환경, 다이제스트 형식을 검사하고 서버에서 신뢰 빌드 증적을 확인한다. 202와 릴리스 ID를 반환한다. 같은 멱등성 키와 요청은 이전 ID 반환, 다른 내용은 409를 반환한다. 임의 Jenkins 작업명·Kubernetes 명령·콜백 URL을 받지 않는다. 요청과 outbox 이벤트를 트랜잭션으로 기록한다. 웹훅 서명·이벤트 ID 중복을 검증하고 제한된 서비스 계정·지수 백오프·DLQ·횟수 제한 재시도를 적용한다. 콜백 도착을 가정하지 말고 원본 시스템과 상태를 대조한다.

```mermaid
stateDiagram-v2
  [*] --> Requested
  Requested --> Verified
  Requested --> Rejected
  Verified --> AwaitingApproval
  AwaitingApproval --> Approved
  AwaitingApproval --> Rejected
  Approved --> Deploying
  Deploying --> Succeeded
  Deploying --> Failed
  Failed --> RollbackRequested
  RollbackRequested --> RolledBack
  RollbackRequested --> RecoveryFailed
```

필요시 요청자와 별도 승인자를 강제하고 승인 내용을 정확한 다이제스트·환경에 묶어 변경 시 무효화한다. 추가 전용 감사 이벤트(행위자·동작·대상·시각·전후 상태·상관 ID)를 기록하고 로그에 비밀정보를 남기지 않는다. 환경별 동시성 잠금과 실행 직전 상태 재확인을 적용한다. 제공자 토큰 원문을 애플리케이션 DB에 저장하지 않는다.

## MVP와 검증
서비스 카탈로그·Java 템플릿 하나·파이프라인 링크·스테이징 배포·감사 가능한 운영 요청부터 만든다. 이후 Python/Node 템플릿, 정책·지표·결재, 다중 클러스터·ERP 연동으로 확장한다. 모의 API 계약 테스트 및 샌드박스 통합 테스트로 웹훅 재전송·중복 요청·타임아웃·권한 없는 대상·승인 우회·오래된 릴리스·롤백 실패·외부 장애를 검증한다. 개발자 만족도와 실제 사용률을 측정하며 Jenkins UI 중복을 만들기 위해 포털을 구축하지 않는다.

## Python API 입력 모델
입력 검증 예제이며 인증·인가·영속화·오케스트레이션은 별도로 구현한다.

```python
# Pydantic v2: input validation only, not an authorization boundary.
from typing import Literal
from pydantic import BaseModel, Field

class ReleaseRequest(BaseModel):
    serviceId: str = Field(pattern=r"^[a-z][a-z0-9-]{1,62}$")
    environment: Literal["staging", "production"]
    imageDigest: str = Field(pattern=r"^sha256:[0-9a-f]{64}$")
    sourceCommit: str = Field(pattern=r"^[0-9a-f]{40}$")
    evidenceId: str = Field(min_length=1, max_length=128)

# After SSO authentication in the API:
# 1. Authorize actor for service/environment.
# 2. Verify evidence matches source, trusted CI and digest.
# 3. Persist request + unique idempotency key + outbox atomically.
# 4. Return request ID; worker deploys only after policy/approval.
```

## Official references / 공식 출처
- [Backstage overview](https://backstage.io/docs/overview/what-is-backstage/)
- [GitHub webhook validation](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries)
- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)
- [Argo CD CI automation](https://argo-cd.readthedocs.io/en/stable/user-guide/ci_automation/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 템플릿 drift·플랫폼이 업무팀 차단

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 지원 버전·서비스 카탈로그·소유권 정의 |
| 개발/통합·운영 진단 | 템플릿 생성 로그·변경 diff·지원 티켓 분석 |
| 장애 시 완화·복구 | 버전된 template release, opt-out 및 migration 경로 |
| 종료 및 검수 | 새 서비스 생성과 기존 서비스 회귀 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
