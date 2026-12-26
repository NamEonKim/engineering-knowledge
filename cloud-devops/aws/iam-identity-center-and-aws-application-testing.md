# IAM Identity Center and AWS Application Testing

[한국어](iam-identity-center-and-aws-application-testing.ko.md) · [Cloud concepts](../cloud-platforms/cloud-concepts-comparison-guide.md)

This guide covers workforce federation and provisioning with AWS IAM Identity Center, plus performance and operational validation for applications running on AWS. It is not authorization to load-test AWS-managed identity endpoints. For general load-test design, see the [JMeter guide](../../testing/performance/jmeter-performance-testing-guide.md) and [engineering test strategy](../../testing/README.md).

## Identity Center concepts and roles

AWS IAM Identity Center (formerly AWS Single Sign-On / AWS SSO) is a workforce access service for assigned AWS accounts and applications. An organization instance provides centralized access management; an account instance is scoped to one AWS account and has different capabilities. Choose the instance type and identity source intentionally.

| Component or role | Responsibility |
|---|---|
| Workforce identity provider (IdP) | Authenticates people and applies its own MFA and access policies |
| IAM Identity Center | Connects the identity source to assigned AWS accounts or applications and manages access assignments |
| Identity Store | Holds or synchronizes user and group information used for assignments |
| Permission set | Defines a job-function permission template that IAM Identity Center provisions as an IAM role in target accounts |
| User or group | Receives access only through an explicit account or application assignment |
| Administrator / delegated administrator | Manages the organization instance and assignments within the account and organization boundaries granted to that administrator |
| Application service provider (SP) | Accepts a supported federation flow and maps the authenticated subject to application access |

Use least privilege for administrators and workload identities; do not confuse a workforce user's federated session with an application's AWS execution role. For token validation and trust boundaries, see [Identity, authorization and trust boundaries](../../security/02-identity-and-trust.md). AWS's overview explains [Identity Center capabilities and instance types](https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html).

## SAML, OIDC, SCIM, and AWS credentials

These protocols solve related but distinct problems; one does not substitute for another.

| Protocol or service | Primary purpose | Operational boundary |
|---|---|---|
| SAML 2.0 | Browser-based federation between an IdP and a service provider | Carries an authentication assertion; validate issuer, audience, signature, time conditions, and the intended subject |
| OIDC | Authentication and claims for applications using OAuth 2.0 flows | Token audience and grant type matter; an ID token is not automatically an API access token |
| SCIM 2.0 | Provisioning and deprovisioning users and groups | Synchronizes identity records; it does not authenticate a sign-in or authorize an application operation |
| AWS STS credentials | Temporary AWS credentials used by an authorized principal or workload | Downstream AWS API credentials are distinct from an IdP password, SAML assertion, OIDC token, or SCIM token |

With SCIM, map stable, unique identifiers and required attributes carefully. Define the authoritative source for users and groups, deprovisioning behavior, reconciliation, token rotation, and ownership of manual changes. AWS documents [external identity sources](https://docs.aws.amazon.com/singlesignon/latest/userguide/manage-your-identity-source.html) and [automatic SCIM provisioning](https://docs.aws.amazon.com/singlesignon/latest/userguide/provision-automatically.html). When using SCIM-managed directories, avoid unsynchronized manual mutations that can cause drift or privilege changes.

## Quotas and throttling

The current [IAM Identity Center quotas and limits page](https://docs.aws.amazon.com/singlesignon/latest/userguide/limits.html) documents these API throttle defaults (checked 2026-12-22). They are scoped to specific API surfaces, are not a target load profile, and must be rechecked before a test:

| API surface | Documented default | Scope and caveat |
|---|---|---|
| IAM Identity Center APIs | 20 transactions per second (TPS) collectively | Read APIs may be eligible for an increase through AWS Support. `CreateAccountAssignment` allows 15 outstanding asynchronous calls; AWS documents this as non-adjustable. |
| Identity Store APIs | 20 TPS per API | Per Identity Store instance; enabled Regions have their own applicable limits. |
| SCIM APIs | 25 TPS for write APIs and 40 TPS for read APIs | Per API and Identity Store instance. Connected external IdPs share the SCIM limits; membership operations have a separate throttle limit. |

The same AWS page describes other quota scopes and may change. Check the live documentation and the applicable account/Region's current or applied quota in [AWS Service Quotas](https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html); some API throttle controls may require the request path documented by IAM Identity Center rather than a Service Quotas console adjustment. Never treat a default as a guaranteed capacity or as permission to send that traffic.

Handle throttling deliberately: use bounded exponential backoff with jitter where the API's retry semantics permit it, cap retries, honor retry hints where provided, and poll asynchronous operations at a controlled cadence. Make mutations idempotent where possible, distinguish retryable throttling from validation/conflict errors, and report a terminal failure rather than silently dropping a provisioning change.

## Safe identity and application testing

1. **Approve and bound the test.** Record the service owner, change/test approval, target accounts and Regions, identity source, time window, test data, rate envelope, dependencies, monitoring contacts, and stop conditions.
2. **Isolate identities.** Use a non-production organization/account or otherwise approved isolated setup, a dedicated test IdP tenant where applicable, synthetic identities/groups, and non-production application assignments. Never use real employee identities or production entitlements as load data.
3. **Validate behavior at low volume first.** Confirm federation, MFA policy, claims/attribute mapping, group membership, least-privilege assignments, deprovisioning, audit evidence, and recovery before any planned scale-up.
4. **Keep managed-service traffic within limits.** Do not flood, probe, or intentionally exceed quotas on IAM Identity Center, the external IdP, SCIM, STS, or other managed APIs. Any approved provisioning test must be coordinated with the service owner and AWS/IdP guidance, stay within the currently applicable quotas, and ramp gradually.
5. **Load-test the application path separately.** Generate approved load against the non-production application endpoint, not an IdP/API endpoint, and distinguish cached-session traffic from actual login traffic. Observe the IdP and identity-service call rate so the application test does not create an unplanned identity-service load.
6. **Reconcile and clean up.** Verify expected accounts, assignments, group membership, and application outcomes; remove synthetic users and test resources through their authoritative source; retain only sanitized evidence.

For provisioning tests, measure end-to-end convergence time, failed/conflict operations, throttles, bounded retries, and queue/backlog behavior. Stagger large synchronization jobs from multiple IdPs because they may share a throttle pool. Do not assume a retry will correct a conflicting or malformed identity record.

## AWS application architecture and observability

Treat this as a set of common patterns, not a prescribed architecture. Select services and resilience controls from workload requirements, security constraints, recovery objectives, and operational capability.

| Concern | Common AWS building blocks | Performance/operations checks |
|---|---|---|
| Entry and web/API | Route 53, CloudFront where appropriate, WAF, ALB/API Gateway | DNS/TLS, request distribution, target latency, 4xx/5xx, connection behavior |
| Application compute | EC2 Auto Scaling, ECS, or EKS | CPU/memory, scaling lag, task/pod restarts, thread/connection pools |
| Transactional state | RDS/Aurora | Connections, CPU, storage latency, locks, query latency, failover behavior |
| Files and static assets | S3, optionally CloudFront | Request errors, upload/download behavior, encryption and lifecycle controls |
| Asynchronous work | SQS/EventBridge and workers; use other messaging services when appropriate | Queue age/depth, retries, dead-letter traffic, consumer lag, downstream saturation |
| Identity and audit | IAM Identity Center, IAM roles, KMS, CloudTrail | Access assignment correctness, least privilege, key/audit events, no token leakage |

Correlate application traces and logs with CloudWatch metrics for the load balancer, compute, database, and queues. Use CloudTrail for AWS control-plane activity and attribution; it is not a substitute for application request tracing. Keep a non-sensitive test-run identifier consistent across relevant telemetry. For telemetry design, see the [observability handbook](../observability/README.md); for network boundaries, see [enterprise network operations](../networking/enterprise-network-operations.md).

## CLI and run validation

Use a separately authorized operator profile and confirm the caller before a run. These commands inspect the caller context; they do not grant permission to test a target:

```bash
aws sts get-caller-identity --profile "$AWS_PROFILE" --region "$AWS_REGION"
aws configure list --profile "$AWS_PROFILE"
```

Review the resolved account, role, and Region against the approved test plan. Do not paste credentials or session tokens into shell arguments or logs. For workforce sign-in, use the configured AWS CLI SSO profile and the documented [AWS CLI SSO workflow](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sso.html); never script around interactive or organizational access controls.

Run load generators on separate, controlled infrastructure rather than on the application host or CloudShell. Start with a low-rate smoke test, ramp only within the approved envelope, and monitor both generator saturation and application/dependency telemetry. Stop on the pre-agreed thresholds, preserve sanitized results, and verify business state and cleanup before declaring the test complete. See [CI/CD guidance](../ci-cd/README.md) for controlled automation patterns.
