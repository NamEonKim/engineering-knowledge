# AI Security Professional Guide

This guide provides defensive security practices for applications that use machine-learning models, large language models (LLMs), retrieval-augmented generation (RAG), and AI agents. Treat the model as an untrusted, probabilistic component—not as an authorization engine, security boundary, or source of truth.

## 1. Threat Modeling

Start with the system and data flows, not a generic AI checklist.

### Identify assets and boundaries

- **Assets:** personal/customer data, credentials, source documents, model weights/adapters, prompts, training/evaluation data, vector indexes, logs, tool outputs, and service availability.
- **Trust boundaries:** user/client, API gateway, application, model provider or serving cluster, retrieval store, ingestion pipeline, tools/plugins, and third-party data sources.
- **Actors:** authenticated and unauthenticated users, malicious insiders, compromised dependencies/accounts, untrusted document authors, and automated abuse.
- **Security objectives:** confidentiality, integrity, authorization, availability, provenance, privacy, and safe operation.
- **Impact:** data exposure, unauthorized actions, model/data tampering, fraud, service exhaustion, unsafe or misleading outputs, and regulatory/contract violations.

For each data flow, ask what enters it, who can change it, which identity/permission is used, where the data is stored or logged, and how the action is audited or reversed.

### Common AI-specific threat classes

| Threat | Defensive controls |
|---|---|
| Prompt injection in user input or retrieved content | Treat prompts/documents as untrusted; keep system policy separate; constrain tools and validate each action outside the model |
| Sensitive-data exposure through prompts, outputs, logs, or model-provider retention | Minimize and redact data; enforce access before retrieval; configure provider retention/training policy; limit and protect logs |
| Training-data poisoning or unauthorized model changes | Govern data provenance, review dataset changes, preserve lineage, sign/version artifacts, evaluate for regressions before release |
| Model or dependency supply-chain compromise | Allowlist trusted sources, pin versions/digests, review licenses and code, scan dependencies/artifacts, isolate untrusted model code |
| Insecure tool/agent execution | Give each tool narrow capabilities, validate arguments and identity, require confirmation for high-impact actions, log and bound execution |
| Denial of service and cost abuse | Authenticate, rate-limit, cap input/output/tokens and concurrency, set timeouts/quotas, and monitor spend |
| Cross-tenant retrieval or cache leakage | Derive ACL filters server-side, scope caches by identity and permissions, re-check access before returning content |
| Hallucinated or unsafe decision support | Ground and cite claims, define abstention, validate high-impact outputs, and retain human oversight where required |

Use an established risk-management process and adapt it to the application, applicable law, and organization policy. A threat model is a living record that should change with data, model, tools, or deployment.

## 2. Data Security and Privacy

- Inventory training, fine-tuning, retrieval, prompt, telemetry, and evaluation data separately. Define owner, purpose, legal basis, access, retention, residency, and deletion for each.
- Apply data minimization and classification before data enters a model, embedding service, vector store, or observability platform.
- Remove or tokenize secrets and personal data where feasible; do not assume a model will reliably redact them.
- Enforce source-system authorization before ingestion and retrieval. Preserve tenant/document ACL metadata through every chunk and derived index.
- Re-check permission when returning retrieved source text; a stale vector index must not preserve access after revocation.
- Encrypt data in transit and at rest, protect backups/exports, and restrict service-to-service network paths.
- Use approved provider endpoints and understand whether prompts/outputs are retained, used for training, or processed in another region.
- Set explicit retention/deletion policies for prompts, embeddings, caches, datasets, model artifacts, traces, and backups; verify deletion propagation.
- Do not log full prompts, documents, tokens, or model responses by default. Redact, sample, restrict access, and set retention limits.
- Use synthetic or de-identified data for development where practical. Do not copy production data into notebooks or developer machines without authorization.

Embeddings and vector representations can still reveal sensitive information and must receive appropriate classification and access controls.

## 3. Model and Supply-Chain Security

### Model lifecycle

- Record model name, provider/source, version or immutable revision, license, intended use, known limitations, and evaluation results.
- Download weights and code only from approved sources; verify signatures/checksums when available and scan artifacts.
- Treat model repositories, custom Python code, tokenizer files, adapters, and serialized checkpoints as executable or parsable inputs with supply-chain risk.
- Do not enable remote/custom code loading in production without review, isolation, and an explicit need.
- Restrict who can upload, fine-tune, approve, and deploy models. Separate development from production identities.
- Version and sign model/adapter artifacts; protect the registry and build pipeline with least privilege.
- Evaluate quality, privacy leakage, memorization, robustness, safety, and regressions before promotion. Re-evaluate after a model, prompt, data, or runtime change.
- Maintain a rollback path and monitor model drift, unexpected output changes, and provider/version changes.

### Fine-tuning data and training

- Verify data provenance, usage rights, consent/retention obligations, and quality. Review dataset diffs and transformations.
- Separate training, validation, and test data to reduce leakage and overfitting. Keep a held-out evaluation set access-controlled.
- Detect duplicates, malformed samples, suspicious changes, and contamination where relevant; investigate anomalous training results.
- Keep secrets and unnecessary personal data out of training corpora. Define deletion/retraining implications before ingesting regulated data.
- Restrict access to training jobs, checkpoints, logs, and GPU infrastructure. Protect artifacts and metadata from unauthorized replacement.
- Use reproducible training records: dataset/model version, code revision, dependencies, configuration, and evaluation.

## 4. API, Prompt, RAG, and Agent Security

### API controls

- Authenticate callers and authorize each operation at the server. Never rely on model output, a UI check, or a client-supplied tenant ID as proof of permission.
- Apply least privilege to service identities and model/tool credentials. Use short-lived credentials where supported and rotate/revoke exposed secrets.
- Set request size, token, concurrency, timeout, rate, and cost limits. Reject malformed or unsupported inputs before expensive model calls.
- Use separate credentials and endpoints for development, test, and production.
- Validate model responses against a schema before using them in business logic. Escape output for its destination (HTML, SQL, shell, logs, or another model).
- Keep model-generated text out of SQL/commands unless passed through a safe, constrained interface; prefer parameterized APIs.
- Make high-impact operations idempotent and require explicit authorization/confirmation. The model must not decide its own permissions.

### Prompt injection and retrieved content

- Treat user text, uploaded files, web pages, search results, OCR, and tool outputs as untrusted data.
- Clearly delimit untrusted content from system instructions, but do not assume delimiters alone defeat injection.
- Use retrieval ACL filters before content enters a prompt; validate source permissions and citations before returning output.
- Do not grant tools, secrets, or broader context because a document or model output requests them.
- Keep tool schemas narrow and validate arguments, caller identity, destination, and permitted side effects in ordinary application code.
- Use human approval for destructive, financial, account, external communication, or other high-impact actions.
- Test refusal, indirect injection, data extraction, and tool-boundary behavior with safe, authorized evaluation cases.

### RAG and vector stores

- Keep the authoritative source separate from derived embeddings and indexes. Track model/index versions and source IDs.
- Apply tenant and document permissions in every retrieval path, including rerankers, caches, fallback paths, and exports.
- Minimize retrieved context and redact sensitive fields before sending it to a model provider.
- Re-check authorization before returning a citation or source excerpt.
- Implement deletion/revocation propagation across indexes, replicas, caches, and backups.
- Evaluate retrieval leakage and cross-tenant separation in automated tests; a correct answer from an unauthorized document is a security failure.
- Do not interpret semantic similarity, citations, or a model's confidence as proof of access rights or factuality.

## 5. Deployment and Infrastructure

- Isolate model-serving and tool-running workloads from control planes and sensitive internal networks.
- Restrict network egress to required model, data, and telemetry endpoints. Prevent arbitrary user-controlled destinations.
- Run containers/processes with non-root identities, read-only filesystems where practical, minimal capabilities, resource limits, and patched base images.
- Sandbox untrusted parsing, conversion, and inference code; separate GPU/model workloads according to trust level and tenant requirements.
- Do not expose unauthenticated model, vector database, notebook, admin, or metrics endpoints to public networks.
- Protect secrets with a managed secret store, narrow access, rotation, and audit. Do not bake them into images, model files, prompt templates, or client bundles.
- Apply TLS and verify certificates between clients, APIs, model providers, vector stores, and internal services.
- Use separate environments, accounts, networks, keys, and datasets for development/staging/production.
- Back up source data, configuration, indexes, and model artifacts according to recovery objectives; test restores and verify integrity.
- Monitor GPU/CPU/memory, queue depth, latency, errors, resource exhaustion, provider spend, and anomalous access.

## 6. Secure Development and Operations

### Before release

- Document intended use, prohibited use, data classification, model/provider, trust boundaries, and accountable owners.
- Review dependencies, model provenance, licenses, permissions, prompts, tool schemas, and external calls.
- Run tests for authorization, tenant isolation, data retention/deletion, injection handling, schema validation, rate limits, and failure modes.
- Evaluate model quality and safety with representative and adversarially selected test cases; include human review for high-impact uses.
- Check that logs, traces, support exports, and dashboards do not expose secrets or sensitive user content.
- Define incident contacts, provider escalation, key revocation, model/index rollback, and service shutdown procedures.

### During operation

- Monitor access denials, unexpected tool calls, output/citation failures, drift, model/provider changes, error rates, and cost anomalies.
- Preserve enough redacted evidence for investigation without retaining unnecessary prompt or personal data.
- Reassess risk after changing model, training data, system prompt, retriever, tools, provider, or deployment network.
- Provide users with reporting and appeal paths where AI outputs affect people or important decisions.
- Have a kill switch or fallback that disables risky model/tool capabilities without compromising core data access controls.

### Incident response

For suspected disclosure, unauthorized tool action, poisoned data/model, or cross-tenant access: contain the affected endpoint/credential, preserve appropriately redacted evidence, determine impacted data/users, revoke or rotate credentials, disable unsafe model/tool paths, restore a known-good model/index, notify required internal owners, and follow legal/contractual notification requirements. Verify recovery and document corrective actions.

Do not delete evidence or make unverified claims about scope. Use the organization's incident process and consult privacy/legal/security teams when required.

## 7. AI Security Review Checklist

- [ ] Data sources, owners, sensitivity, provider retention, and deletion are documented.
- [ ] Authentication and server-side authorization apply to every API, retrieval, cache, and tool path.
- [ ] Prompts and retrieved content are treated as untrusted; tool actions are constrained and validated.
- [ ] Model/data/code provenance, versions, licenses, and artifact integrity are tracked.
- [ ] Secrets, network egress, storage, backups, and logs have least-privilege controls.
- [ ] Input/output, cost, rate, concurrency, and resource limits are enforced.
- [ ] Quality, privacy, injection, authorization, and regression evaluations pass for the release.
- [ ] Monitoring, incident response, rollback, and safe-disable paths are tested.

## References

- [OWASP GenAI Security Project: LLM Top 10](https://genai.owasp.org/llm-top-10/)
- [OWASP Machine Learning Security Top 10](https://owasp.org/www-project-machine-learning-security-top-10/)
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)
- [MITRE ATLAS](https://atlas.mitre.org/)
- [RAG Architecture and Evaluation](../ai-engineering/rag/rag-architecture-and-evaluation.md)
- [Vector Database Guide](../ai-engineering/vector-databases/vector_database_professional_guide.md)

This guide is defensive guidance, not a compliance determination. Adapt it to current threat intelligence, applicable requirements, provider terms, and organizational security policy.


## Installation, development, adoption and operational failure modes

**Representative failure mode:** prompt injection or access bypass

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define trust boundaries, tools and ACLs |
| Development/integration and diagnosis | test unauthorized tools and cross-tenant leakage in isolated eval |
| Mitigation and recovery | block risky tools, approve credential rotation if needed, preserve evidence |
| Exit and acceptance | verify negative tests, redaction and authorization regression |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
