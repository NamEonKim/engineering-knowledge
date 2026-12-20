# 01. 소프트웨어 시스템은 어떻게 연결되는가

[English](01-system-lifecycle.md) · [시작하기](README.ko.md)

## 1. 기능 한 개의 전체 경로

사용자가 ‘주문 제출’을 누르는 예를 생각해 봅니다. UI의 버튼 이벤트는 폼 검증 후 HTTPS 요청이 되고, DNS와 TLS·WAF·로드밸런서를 거쳐 API 게이트웨이 또는 Ingress에 도착합니다. 서버는 신원을 검증하고 **인증(authentication)과 인가(authorization)를 구분**하며, 주문 규칙·중복 요청 제어·재고/금액 검증을 수행합니다. DB 트랜잭션에 주문을 커밋하고 필요하면 **트랜잭셔널 아웃박스**에 발행 대상 이벤트를 함께 기록합니다. 별도 퍼블리셔가 메시지 브로커로 이벤트를 전송하며 소비자는 재시도·중복 수신을 가정해야 합니다. 요청/트레이스 ID를 통해 지연과 오류의 원인을 연결합니다.

```mermaid
sequenceDiagram
 participant U as Browser
 participant E as Edge/API
 participant S as Orders service
 participant D as PostgreSQL
 participant O as Outbox publisher
 participant K as Message broker
 participant P as Downstream service
 U->>E: POST /orders + request ID
 E->>S: authenticated request
 S->>D: BEGIN; order + outbox; COMMIT
 D-->>S: commit success
 S-->>U: 201 order ID
 O->>D: claim unsent outbox events
 O->>K: publish order-created
 K-->>P: at-least-once event delivery
 P->>P: idempotent processing
```

**주의:** 위 도식은 참조 흐름입니다. 분산 시스템에서 트랜잭션을 DB와 브로커 사이에 자동으로 원자화하지 않습니다. 아웃박스 발행이 재시도되면 중복 전달이 가능하며, 소비자는 idempotency key/고유 제약과 재처리 정책이 필요합니다.

## 2. 제어 평면과 데이터 평면

- **데이터 평면:** 사용자의 실제 HTTP/gRPC 요청, 서비스 간 메시지, DB 쿼리, AI 모델 추론.
- **제어 평면:** Git 보호 규칙, 배포 정의, Kubernetes API, IAM, 네트워크 정책, 정책 승인, 시크릿 회전.
- **관측 평면:** 로그, 메트릭, 트레이스, 감사 이벤트, SLO와 알림. 관측 시스템 자체도 자원·보안·유지보수 부담을 갖습니다.

제어 평면이 훼손되면 많은 서비스가 동시에 영향을 받으므로 배포 자격증명은 사용자 앱 런타임 권한과 분리합니다.

## 3. 배포는 코드 복사보다 복잡하다

`git push`는 서비스를 운영에 배포하지 않습니다. 변경 제안 → CI 검증 → 아티팩트와 SBOM 생성 → 서명/검사 → 레지스트리 저장 → 릴리스 승인 → 선언적 배포 변경 → 카나리/점진적 트래픽 전환 → SLI 확인 → 완료/롤백이 이어집니다. 이미지 **태그는 이동할 수 있으므로 digest 기준**으로 동일 아티팩트를 승격합니다.

## 4. 아키텍처 결정의 기준

| 질문 | 초기 기본값 | 전환 조건 |
|---|---|---|
| 모놀리스 vs MSA | 기능별 모듈형 모놀리스 | 독립 변경/규모/복원력 요구와 팀 소유권이 명확 |
| REST vs 이벤트 | 외부 계약은 명시적 HTTP API | 비동기 처리, 버퍼링, 결합 완화 필요 |
| SQL vs NoSQL | 데이터 무결성이 강한 업무는 관계형 DB | 액세스 패턴/일관성 요구가 다른 경우 |
| 캐시 | 미도입부터 측정 | DB 부하·지연이 확인되고 무효화 전략 보유 |
| Kubernetes | 단순 배포부터 검증 | 다수 서비스·운영 플랫폼·자동 확장 필요 |
| 자체 플랫폼 | 기존 관리형 도구 우선 | 규모·정책·내부 개발자 경험에서 명확한 이익 |

## 5. 비기능적 요구사항을 수치화

예시 SLI: 요청 성공률 = 성공 응답 수 / 유효 요청 수. 보안/계약 위반을 제외할지 등 분모 정의가 중요합니다. p95 응답시간, 대기열 지연, 정상 데이터 복구 시점, 부하 테스트의 동시 사용자/처리량을 함께 명시합니다. 99.9% 가용성 SLO라면 **30일 기준 허용 불가용 시간은 약 43.2분**이지만, 실제 판단은 SLI 측정 방법과 관측 구간에 따릅니다. SLO는 마케팅 보장이 아니라 운영 의사결정 입력값입니다.

## 6. 장애가 연결되는 방식

DNS 실패 → 연결 불가, 인증서 만료 → TLS 오류, DB 연결 풀 포화 → API 지연/타임아웃, Kafka 지연 → 최종 상태 불일치, CPU throttling → p99 상승, 잘못된 readinessProbe → 장애 인스턴스에 트래픽 유입. **원인과 증상을 구별**하고 엣지 → 애플리케이션 → 의존성 → 인프라를 따라 확인합니다.

## 다음 문서

[첫 서비스 실습](02-first-service-lab.ko.md) · [설계 검증](03-architecture-review.ko.md) · [CI/CD 전체 흐름](../cloud-devops/ci-cd/11-zero-to-production.ko.md) · [관측 및 관제](../operations/01-observability-platform.ko.md)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 환경 설정 차이가 운영 실패로 이어짐

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | dev/stage/prod의 config contract, owner, secret injection 정의 |
| 개발/통합·운영 진단 | commit·artifact·config revision의 환경별 차이 비교 |
| 장애 시 완화·복구 | 환경 가정 수정·검증된 artifact 복귀 |
| 종료 및 검수 | 같은 smoke test를 단계별로 실행 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
