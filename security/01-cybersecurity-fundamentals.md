# Cybersecurity fundamentals

[한국어](01-cybersecurity-fundamentals.ko.md) · [Security index](README.md)

This guide separates enduring concepts from implementation details. It is defensive guidance, not a playbook for unauthorized testing or exploitation.

## 1. Security concepts and the CIA triad

Security protects agreed assets within defined boundaries. The CIA triad is a starting model, not the complete risk model:

| Property | Meaning | Representative control |
|---|---|---|
| Confidentiality | Authorized disclosure only | Classification, encryption, least-privilege access |
| Integrity | Correct and authorized state | Signing, checksums, change approval, audit logs |
| Availability | Required access when needed | Redundancy, capacity limits, backup and recovery |

Other operational properties include authenticity, accountability, non-repudiation, privacy, safety and resilience. Risk is commonly expressed as a combination of asset value, likelihood and impact. Use a named threat model and business owner instead of treating every theoretical weakness as equally urgent.

## 2. Threat actors and attack categories

**Actors:** cybercriminals, insider threats, nation-state or espionage groups, hacktivists, competitors and accidental or negligent users. Motive alone does not determine impact; capability, access and the target system matter too.

**Common categories:** credential theft, social engineering and phishing, malware and ransomware, data exfiltration, supply-chain compromise, denial of service, misconfiguration, web/API exploitation, lateral movement, insider misuse and physical theft.

The useful unit of analysis is an attack path: initial access, execution, privilege gain, persistence, discovery, movement, collection, exfiltration and impact. Defend from an asset-and-control map rather than individual attack names. MITRE ATT&CK is useful for mapping observations; it is not an order of operations or an exploitable procedure.

## 3. Authentication and identity

Authentication proves a presented identity claim. Stronger forms include phishing-resistant MFA, hardware-backed passkeys, managed devices and short-lived workload identities. Passwords should be unique, long and stored using an approved password-hashing design; do not implement your own cryptographic primitive.

Identity systems should separate users, workloads, administrators and automated agents. Federation with OIDC or SAML should validate issuer, audience, signature, lifetime and policy; OAuth 2.0 access tokens authorize API actions and must not be confused with ID tokens. Use short-lived credentials, centralized approval, revocation and identity activity monitoring.

Operational response to suspicious authentication includes validating events, forcing reauthentication or revocation, checking recent sessions and preserving relevant audit evidence.

## 4. Authorization and least privilege

Authentication is not authorization. Every privileged or sensitive operation should enforce permission at the server, for the requested tenant, object and action.

- Prefer explicit, denied-by-default policies.
- Use RBAC for a stable role model and ABAC/ReBAC for resource, relationship or context constraints.
- Apply least privilege to people, CI/CD identities, cloud roles and API credentials.
- Separate duties for approval and deployment, key creation and use, and incident access.
- Review privileged access periodically and immediately after role or employment changes.
- Log the policy decision, actor, action, resource and result without recording secrets.

For a design example, see [Identity, authorization and trust boundaries](02-identity-and-trust.md).

## 5. Network security

Defensible networks use segmentation and explicit trust boundaries. Use private addressing, TLS, firewall or security-group policy, restrictive routing, DNS filtering and protected administrative paths. Do not expose management, database, identity or telemetry services to the public Internet unless a specific architecture requires it and compensating controls are documented.

Prefer identity-aware or application-aware network controls where suitable. Protect east-west traffic, restrict egress, validate certificates and monitor DNS, flow and control-plane changes. Routing, packet capture or firewall configuration should follow approved change and authorization processes.

## 6. Cryptography basics

- **Encryption** protects against unauthorized disclosure. Symmetric encryption is for bulk data; asymmetric key exchange/signatures support identity and key establishment.
- **Hashing** derives a fixed representation for integrity or password verification. Password storage requires a dedicated password KDF; ordinary fast hashes are not suitable.
- **MACs** authenticate a message using a shared secret. **Digital signatures** provide origin integrity using asymmetric keys.
- **Key management** includes generation, purpose separation, storage, rotation, revocation and destruction.
- **Randomness** must come from a cryptographically secure random source.
- **TLS** protects transport with certificate validation, modern protocol configuration and endpoint verification.

Use reviewed algorithms and maintained libraries rather than custom cryptography. Select services and formats from current organizational standards, not obsolete guidance. Protect private keys from export and restrict key administration separately from key use.

## 7. Application and web security

Apply controls in code and infrastructure:

- Validate types, sizes and schemas; do not use validation as authorization.
- Use parameterized queries and safe APIs for SQL, shell, HTML, XML and other interpreters.
- Add contextual output encoding to prevent XSS and injection.
- Protect sessions with secure, HTTP-only, appropriately scoped cookies and server-side invalidation.
- Require CSRF protections where browser state-changing requests rely on ambient credentials.
- Apply secure cross-origin and browser security policies, avoiding permissive wildcard configurations.
- Set security headers and TLS/HSTS according to deployment needs.
- Keep dependencies and build images patched, pinned and scanned.
- Avoid unsafe deserialization, secrets in source, verbose errors and sensitive-data logging.

Use OWASP ASVS for requirements and OWASP WSTG for controlled testing. Verify fixes with positive and negative tests, not only a scanner report.

## 8. Secure SDLC and DevSecOps

Security is a continuous system property:

1. Define assets, abuse cases and required controls.
2. Threat-model designs before implementation.
3. Apply secure defaults and developer training.
4. Use code review, secret scanning and dependency/SAST checks in CI.
5. Add DAST, container/IaC analysis and business authorization tests for applicable components.
6. Require reviewed promotion, signed or provenance-bound artifacts and auditable production changes.
7. Operate with monitoring, patching, incident drills and periodic reassessment.

Fail closed for security-critical checks. If a control is unavailable, record an owner and exception deadline rather than silently bypassing the pipeline. Separate build, deployment and administrative identities. Protect repositories and CI runners as production systems.

## 9. Cloud and container security

Cloud security uses shared responsibility. The provider secures its platform layer, while the customer remains responsible for identity, data, configuration, workload and application controls assigned by the service model.

- Inventory accounts, regions, services, public endpoints and data flows.
- Use an organization policy and guardrails; default to no public access.
- Prefer workload identities and short-lived credentials over static keys.
- Separate management, billing, security and production accounts or projects.
- Encrypt data and backups; govern keys and deletion.
- Store configuration and infrastructure in reviewed, versioned code.
- Protect container registries, runners and cluster control planes.
- Run containers non-root with minimal capabilities and read-only filesystems where practical.
- Use namespaces, network policy, pod security, admission controls and resource limits in Kubernetes.
- Scan images and dependencies, but verify runtime context and reachability before assigning risk.

Design for key/account compromise, misconfiguration and accidental deletion. Test recovery and break-glass access rather than assuming provider availability.

## 10. Endpoint and OS hardening

- Maintain an approved asset inventory and patch SLAs.
- Use disk encryption, secure boot where supported and platform device health.
- Grant local administrator rights only where justified and audited.
- Restrict removable media, macros and arbitrary unsigned or unknown software.
- Deploy endpoint detection/response, content filtering and centralized logging.
- Harden browsers and remote desktop; require MFA and managed endpoints for administration.
- Minimize installed services and startup programs.
- Back up endpoints and user data according to policy; test restoration.

Preserve forensic usability: protect audit logs, synchronize time and avoid overwriting volatile evidence during incident handling.

## 11. Incident response and recovery

Prepare roles and decision authority before an incident. A common lifecycle is preparation, detection/analysis, containment, eradication, recovery and lessons learned.

1. Activate the incident process and establish one incident owner.
2. Preserve evidence and maintain a timestamped record.
3. Scope affected identities, endpoints, data and systems.
4. Contain the threat without destroying evidence or making unverified claims.
5. Eradicate malicious access and vulnerable configurations.
6. Restore from known-good sources and verify business, data and security state.
7. Notify required stakeholders and document corrective actions.

Define RTO, RPO, backup ownership and recovery acceptance criteria. Separate incident credentials and privileged access from normal operations. Rehearse ransomware, identity compromise, data loss and cloud account compromise scenarios.

## 12. Security operations and monitoring

Security operations correlate identity, endpoint, network, application, cloud and business events. Useful telemetry includes authentication, privilege changes, process and service changes, DNS and network flows, API calls, configuration changes and security alerts.

- Define required data sources and retention.
- Validate clocks and log integrity.
- Reduce duplication and tune alerts against real use.
- Separate detection engineering from response ownership.
- Preserve enough redacted evidence for investigation and legal or privacy review.
- Track mean time to detect/respond and recurring control failures, but do not optimize alert volume alone.
- Use SOC, SIEM, EDR and SOAR as coordinated capabilities, not replacements for context or judgment.

An alert is a hypothesis until validated. Document triage, confidence and disposition.

## 13. Vulnerability management

Inventory software and infrastructure before prioritizing findings. Classify vulnerabilities using asset criticality, exploitability, exposure and compensating controls; CVSS is one input, not a complete risk score.

Define owners, discovery sources, remediation SLAs and exceptions. Reduce exposure through patching, configuration, segmentation and mitigations while fixes are unavailable. Test patches, especially for high-availability systems. Track overdue and recurring findings; verify that a control is effective with a retest.

Penetration testing and exploit research are only appropriate with written authorization, defined scope and rules of engagement. Defensive learning should use isolated labs and assets you own or are explicitly authorized to assess.

## 14. Governance, compliance and risk

Governance assigns ownership and policy; compliance demonstrates that required controls operate; risk management decides which residual risks are acceptable.

- Maintain policies, standards and exceptions with accountable owners.
- Map obligations to controls and evidence.
- Use NIST CSF 2.0 for a program framework, ISO 27001 for an ISMS, CIS Controls for prioritized technical actions, SOC 2 or PCI DSS where contractually applicable.
- Record legal, privacy, retention and regional requirements.
- Review third-party risk for data access, operational dependence and subprocessor changes.
- Report residual risk to authorized management rather than claiming certification where none exists.
- Measure control design and operating effectiveness separately.

Standards guide implementation; they do not replace local legal review or a documented risk decision.

## 15. Defensive learning labs

Use local virtual machines, containers or purpose-built training platforms. Keep no public routes to test workloads, use dummy data and obtain explicit authorization before any target or scan.

Good foundational labs:

| Lab | Evidence |
|---|---|
| Threat model a small service | Assets, trust boundaries, abuse cases and controls |
| Enable MFA and review auth logs | Identity events, failures and recovery |
| Implement tenant/object authorization negative tests | Denied cross-tenant and missing-role cases |
| Analyze TLS and certificate metadata | Trust chain, expiry and protocol configuration |
| Harden a workstation/container | Changed attack surface and verified baseline |
| Review safe logs and SIEM detections | Redacted evidence and actionable alerts |
| Restore a backup | RTO/RPO evidence and integrity verification |
| Practice a tabletop incident | Roles, decisions and improvement actions |

Authoritative references:

- [NIST Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework)
- [NIST SP 800-53](https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final)
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP WSTG](https://owasp.org/www-project-web-security-testing-guide/)
- [CIS Controls](https://www.cisecurity.org/controls)
- [MITRE ATT&CK](https://attack.mitre.org/)
- [MITRE D3FEND](https://d3fend.mitre.org/)
- [CISA Secure by Design](https://www.cisa.gov/securebydesign)
- [NIST Incident Response Guide SP 800-61r3](https://csrc.nist.gov/pubs/sp/800/61/r3/final)

This guide provides defensive foundations, not certification or legal advice.
