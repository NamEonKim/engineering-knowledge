# IAM Identity Center 및 AWS 애플리케이션 테스트

[English](iam-identity-center-and-aws-application-testing.md) · [클라우드 개념](../cloud-platforms/cloud-concepts-comparison-guide.ko.md)

이 가이드는 AWS IAM Identity Center를 이용한 workforce 연동·프로비저닝과 AWS 애플리케이션의 성능·운영 검증을 다룬다. AWS 관리형 아이덴티티 엔드포인트에 부하 테스트를 수행하도록 허가하는 문서가 아니다. 일반 부하 테스트 설계는 [JMeter 가이드](../../testing/performance/jmeter-performance-testing-guide.ko.md)와 [엔지니어링 테스트 전략](../../testing/README.ko.md)을 참조한다.

## Identity Center 개념과 역할

AWS IAM Identity Center(이전 명칭 AWS Single Sign-On / AWS SSO)는 workforce 사용자가 할당된 AWS 계정과 애플리케이션에 접근하도록 하는 서비스다. 조직 인스턴스는 중앙 접근 관리를 제공하고, 계정 인스턴스는 한 AWS 계정에 한정되며 기능이 다르다. 인스턴스 유형과 아이덴티티 소스를 의도적으로 선택한다.

| 구성 요소 또는 역할 | 책임 |
|---|---|
| Workforce 아이덴티티 제공자(IdP) | 사용자를 인증하고 자체 MFA 및 접근 정책을 적용 |
| IAM Identity Center | 아이덴티티 소스를 할당된 AWS 계정 또는 애플리케이션에 연결하고 접근 할당 관리 |
| Identity Store | 할당에 사용하는 사용자·그룹 정보를 보관하거나 동기화 |
| Permission set | 직무별 권한 템플릿을 정의하며, 대상 계정에 IAM 역할로 프로비저닝 |
| 사용자 또는 그룹 | 명시적인 계정·애플리케이션 할당을 통해서만 접근 권한 획득 |
| 관리자 / 위임 관리자 | 계정 및 조직 경계 내에서 부여받은 권한으로 조직 인스턴스와 할당 관리 |
| 애플리케이션 서비스 제공자(SP) | 지원되는 연동 흐름을 수락하고 인증된 subject를 애플리케이션 접근에 매핑 |

관리자와 workload 아이덴티티에는 최소 권한을 적용한다. Workforce 사용자의 연동 세션과 애플리케이션의 AWS 실행 역할을 혼동하지 않는다. 토큰 검증과 신뢰 경계는 [인증·인가·신뢰 경계](../../security/02-identity-and-trust.ko.md)를 참조한다. AWS 문서는 [Identity Center 기능과 인스턴스 유형](https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html)을 설명한다.

## SAML, OIDC, SCIM, AWS 자격증명

서로 관련은 있지만 해결하는 문제가 다르며, 하나가 다른 것을 대체하지 않는다.

| 프로토콜 또는 서비스 | 주요 목적 | 운영 경계 |
|---|---|---|
| SAML 2.0 | IdP와 서비스 제공자 간 브라우저 기반 연동 | 인증 assertion의 issuer, audience, 서명, 시간 조건, 대상 subject를 검증 |
| OIDC | OAuth 2.0 흐름을 사용하는 애플리케이션의 인증과 claim | token audience와 grant type이 중요하며 ID token이 자동으로 API access token이 되는 것은 아님 |
| SCIM 2.0 | 사용자·그룹 프로비저닝 및 프로비저닝 해제 | 아이덴티티 레코드를 동기화하며 로그인 인증이나 애플리케이션 작업 인가를 수행하지 않음 |
| AWS STS 자격증명 | 권한 있는 사용자 또는 workload가 사용하는 임시 AWS 자격증명 | AWS API용 자격증명은 IdP 비밀번호, SAML assertion, OIDC token, SCIM token과 별개 |

SCIM에서는 안정적이고 고유한 식별자와 필수 속성을 신중히 매핑한다. 사용자·그룹의 권위 있는 원본, 프로비저닝 해제 동작, 정합성 확인, token 회전, 수동 변경의 소유자를 정의한다. AWS 문서의 [외부 아이덴티티 소스](https://docs.aws.amazon.com/singlesignon/latest/userguide/manage-your-identity-source.html) 및 [SCIM 자동 프로비저닝](https://docs.aws.amazon.com/singlesignon/latest/userguide/provision-automatically.html)을 참고한다. SCIM 관리 디렉터리의 수동 변경은 동기화 불일치나 권한 변경을 유발할 수 있으므로 피한다.

## 쿼터와 스로틀링

현재 [IAM Identity Center 쿼터 및 한도 문서](https://docs.aws.amazon.com/singlesignon/latest/userguide/limits.html)는 다음 API 스로틀 기본값을 설명한다(2026-12-22 확인). 이는 특정 API 표면에 적용되며 부하 목표치가 아니다. 테스트 전에 다시 확인한다.

| API 범위 | 문서화된 기본값 | 범위 및 주의사항 |
|---|---|---|
| IAM Identity Center API | 전체 합산 초당 20 트랜잭션(TPS) | 읽기 API는 AWS Support를 통해 증설이 가능할 수 있다. `CreateAccountAssignment`는 완료되지 않은 비동기 호출 15건까지 허용하며 AWS 문서상 증설할 수 없다. |
| Identity Store API | API별 초당 20 TPS | Identity Store 인스턴스별 적용. 활성화된 각 리전에는 해당 한도가 적용된다. |
| SCIM API | 쓰기 API 초당 25 TPS, 읽기 API 초당 40 TPS | API별·Identity Store 인스턴스별 적용. 연결된 외부 IdP들이 SCIM 한도를 공유하며 그룹 멤버십 작업에는 별도 스로틀 한도가 있다. |

같은 AWS 문서에는 다른 범위의 쿼터도 있으며 내용이 바뀔 수 있다. 현재 문서와 [AWS Service Quotas](https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html)에서 계정/리전에 적용된 한도를 확인한다. 일부 API 스로틀 제어는 Service Quotas 콘솔 조정이 아니라 IAM Identity Center 문서에 안내된 요청 절차가 필요할 수 있다. 기본값을 보장 용량이나 해당 트래픽을 보낼 권한으로 간주하지 않는다.

스로틀링은 의도적으로 처리한다. API 재시도 의미가 허용하는 경우 jitter를 적용한 제한적 지수 백오프를 사용하고, 재시도 횟수를 제한하며, 제공된 재시도 지시를 따른다. 비동기 작업은 통제된 간격으로 폴링한다. 가능한 변경은 멱등하게 설계하고, 재시도 가능한 throttling과 검증·충돌 오류를 구분한다. 프로비저닝 변경을 조용히 누락하지 말고 최종 실패를 명시한다.

## 안전한 아이덴티티 및 애플리케이션 테스트

1. **승인과 범위 확정.** 서비스 소유자, 변경/테스트 승인, 대상 계정·리전, 아이덴티티 소스, 시간대, 테스트 데이터, 요청률 범위, 의존성, 관측 담당자, 중단 조건을 기록한다.
2. **아이덴티티 격리.** 비운영 조직/계정 또는 별도로 승인된 격리 환경, 필요 시 전용 테스트 IdP 테넌트, 합성 사용자·그룹, 비운영 애플리케이션 할당을 사용한다. 실제 임직원 계정이나 운영 권한을 부하 데이터로 사용하지 않는다.
3. **저부하에서 동작 확인.** 확장 전에 연동, MFA 정책, claim/속성 매핑, 그룹 멤버십, 최소 권한 할당, 프로비저닝 해제, 감사 증거, 복구 절차를 확인한다.
4. **관리형 서비스 요청을 한도 내에서 유지.** IAM Identity Center, 외부 IdP, SCIM, STS 또는 기타 관리형 API에 flood, probe 또는 의도적인 쿼터 초과를 하지 않는다. 승인된 프로비저닝 테스트는 서비스 소유자와 조율하고, 현재 적용 한도 내에서 단계적으로 부하를 높인다.
5. **애플리케이션 경로를 별도 부하 테스트.** IdP/API 엔드포인트가 아니라 비운영 애플리케이션 대상으로 승인된 부하를 생성한다. 캐시된 세션 트래픽과 실제 로그인 트래픽을 구분하고, 애플리케이션 테스트가 아이덴티티 서비스에 계획되지 않은 부하를 만들지 않도록 호출률을 관측한다.
6. **정합성 확인과 정리.** 예상 계정, 할당, 그룹 멤버십, 애플리케이션 결과를 확인한다. 권위 있는 원본을 통해 합성 사용자와 테스트 자원을 제거하고, 마스킹된 증거만 보존한다.

프로비저닝 테스트는 전체 수렴 시간, 실패·충돌 작업, throttling, 제한된 재시도, 큐/백로그 동작을 측정한다. 여러 IdP의 대규모 동기화는 같은 스로틀 풀을 공유할 수 있으므로 시간대를 분리한다. 충돌하거나 형식이 잘못된 아이덴티티 레코드가 재시도로 해결된다고 가정하지 않는다.

## AWS 애플리케이션 아키텍처와 관측

다음은 일반 패턴이지 정해진 아키텍처가 아니다. workload 요구, 보안 제약, 복구 목표, 운영 역량에 맞춰 서비스와 복원 통제를 선택한다.

| 관심 영역 | 일반적인 AWS 구성 요소 | 성능·운영 점검 |
|---|---|---|
| 진입점과 웹/API | Route 53, 적합한 경우 CloudFront, WAF, ALB/API Gateway | DNS/TLS, 요청 분배, 대상 지연, 4xx/5xx, 연결 동작 |
| 애플리케이션 컴퓨팅 | EC2 Auto Scaling, ECS 또는 EKS | CPU/메모리, 확장 지연, task/pod 재시작, thread/connection pool |
| 트랜잭션 상태 | RDS/Aurora | 연결, CPU, 스토리지 지연, 락, 쿼리 지연, failover 동작 |
| 파일 및 정적 자산 | S3, 필요 시 CloudFront | 요청 오류, 업로드/다운로드 동작, 암호화·수명주기 통제 |
| 비동기 작업 | SQS/EventBridge와 worker; 필요에 맞는 다른 메시징 서비스 | 큐 대기 시간/깊이, 재시도, dead-letter 트래픽, consumer 지연, downstream 포화 |
| 아이덴티티와 감사 | IAM Identity Center, IAM 역할, KMS, CloudTrail | 접근 할당 정확성, 최소 권한, 키/감사 이벤트, token 비노출 |

애플리케이션 trace·로그를 로드밸런서, 컴퓨팅, DB, 큐에 대한 CloudWatch 지표와 연계한다. CloudTrail은 AWS control-plane 활동과 주체를 추적하는 도구이며 애플리케이션 요청 trace를 대체하지 않는다. 비민감한 테스트 실행 식별자를 관련 텔레메트리에서 일관되게 사용한다. 텔레메트리 설계는 [관측 핸드북](../observability/README.ko.md), 네트워크 경계는 [엔터프라이즈 네트워크 운영](../networking/enterprise-network-operations.ko.md)을 참조한다.

## CLI 및 실행 검증

별도로 승인된 운영자 profile을 사용하고 실행 전에 호출자 컨텍스트를 확인한다. 다음 명령은 호출자 정보를 조회할 뿐 대상 테스트 권한을 부여하지 않는다.

```bash
aws sts get-caller-identity --profile "$AWS_PROFILE" --region "$AWS_REGION"
aws configure list --profile "$AWS_PROFILE"
```

확인한 계정, 역할, 리전을 승인 계획과 대조한다. 자격증명이나 세션 token을 명령 인자나 로그에 복사하지 않는다. Workforce 로그인은 설정된 AWS CLI SSO profile과 공식 [AWS CLI SSO 절차](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sso.html)를 사용한다. 대화형 또는 조직 접근 통제를 우회하는 스크립트를 만들지 않는다.

부하 발생기는 애플리케이션 호스트나 CloudShell이 아니라 분리된 통제 인프라에서 실행한다. 낮은 요청률의 스모크 테스트로 시작하고 승인 범위 내에서만 점진적으로 올리며 발생기 포화와 애플리케이션/의존성 텔레메트리를 함께 관찰한다. 사전에 정한 임계값에서 중단하고 마스킹된 결과를 보존하며, 테스트 종료를 선언하기 전에 업무 상태와 정리 결과를 검증한다. 통제된 자동화 패턴은 [CI/CD 가이드](../ci-cd/README.ko.md)를 참조한다.
