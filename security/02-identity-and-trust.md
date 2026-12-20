# Identity, authorization and trust boundaries

[한국어](02-identity-and-trust.ko.md) · [Architecture](../architecture/README.md)

Prerequisites: HTTP/TLS, APIs and threat modeling. User authentication establishes identity; authorization checks operation and object scope. OIDC authenticates a user; OAuth access tokens authorize API access under a contract. Validate issuer, audience, signature, expiration, not-before and expected algorithms using maintained middleware; do not use unverified claims as authority. ID tokens are for the relying client, not generic API access tokens. Key rotation needs overlap, caching and failure handling.

## Example
A tenant-a user requests order 123. Resolve tenant from authenticated membership, not client JSON. Query by tenant and order ID; verify action permission for that resource. A global object ID alone is not authorization. Test a tenant-b ID, revoked membership, expired token, wrong audience, missing role, service-account misuse and logs that should not expose a token. Distinguish 401 unauthenticated from 403 forbidden; use a deliberate resource existence policy.

## Production security
Separate user, workload, CI and deploy identities; use short-lived credentials, dedicated secret stores and explicit rotation. Restrict network and tool scope. Model trust boundaries with data flow and threats; record policy enforcement points, bypass tests and incident ownership. For AI tool invocations, treat model output and retrieved text as untrusted; verify operation and target server-side. See [AI security](ai-security-guide.md), [CI/CD](../cloud-devops/ci-cd/10-devsecops-airgap-and-operations.md).
