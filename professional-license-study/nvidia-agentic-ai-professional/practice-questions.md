# NVIDIA-Certified Professional: Agentic AI (NCP-AAI) — 250 practice questions

[한국어](practice-questions.ko.md) · [Study index](../README.md)

Original, unofficial study material based on the exam blueprint consulted on 2026-12-25. These are not leaked exam items or official questions, and they do not guarantee a pass. Practice 125 concepts through two scenarios each, grouped into five study sets of 50. Answers and explanations follow each question.

Before scheduling the exam, check the official blueprint and current product features and support conditions.

## Study coverage

| Domain | Approx. official weight | Practice items |
|---|---:|---:|
| Agent architecture and design | 15% | 40 |
| Agent development | 15% | 40 |
| Evaluation and tuning | 13% | 30 |
| Deployment and scaling | 13% | 30 |
| Cognition, planning and memory | 10% | 20 |
| Knowledge integration and data handling | 10% | 30 |
| NVIDIA platform implementation | 7% | 20 |
| Run, monitor and maintain | 5% | 10 |
| Safety, ethics and compliance | 5% | 10 |
| Human-AI interaction and oversight | 5% | 20 |
| Total | — | 250 |

Published weights are approximate, and this study allocation differs slightly from the actual exam.

## Set 1 — 50 questions

### NCP-AAI-001

A prompt release causes widespread incorrect tool actions. What restores the known-good configuration?

- **A.** Checkpointed workflow state
- **B.** Versioned rollback
- **C.** Canary rollout
- **D.** Stateless frontend with external session state

**Answer: B. Versioned rollback**

**Domain:** Deployment and scaling

**Rationale:** Preserves versioned known-good models, prompts, and tool configuration for restoration.

**Option analysis:**

- **A — Incorrect:** Checkpointed workflow state. Persists long-running workflow progress and completed steps for safe resumption after failure.
- **B — Correct:** Versioned rollback. Preserves versioned known-good models, prompts, and tool configuration for restoration.
- **C — Incorrect:** Canary rollout. Evaluates a new version on a small live-traffic percentage, expanding gradually when metrics are acceptable.
- **D — Incorrect:** Stateless frontend with external session state. Stores session state externally so requests can move between independently scalable replicas.

---

### NCP-AAI-002

A retrieved document says the agent may access another tenant's records. What must prevent compliance?

- **A.** Audit logging with redaction
- **B.** External authorization checks
- **C.** Data retention and deletion policy
- **D.** Bias and impact assessment

**Answer: B. External authorization checks**

**Domain:** Safety, ethics and compliance

**Rationale:** Enforces user, resource, and action permissions separately from model-generated decisions.

**Option analysis:**

- **A — Incorrect:** Audit logging with redaction. Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.
- **B — Correct:** External authorization checks. Enforces user, resource, and action permissions separately from model-generated decisions.
- **C — Incorrect:** Data retention and deletion policy. Limits storage to approved purposes and periods and provides deletion, correction, and audit procedures.
- **D — Incorrect:** Bias and impact assessment. Evaluates performance and adverse impact across relevant groups and use contexts, then mitigates identified issues.

---

### NCP-AAI-003

An LLM sometimes calls a refund tool with a string in a numeric amount field. What validation is required?

- **A.** Idempotency key
- **B.** Timeout and circuit breaker
- **C.** Structured tool error handling
- **D.** JSON schema validation

**Answer: D. JSON schema validation**

**Domain:** Agent development

**Rationale:** Validates tool argument types, required fields, and allowed values before execution.

**Option analysis:**

- **A — Incorrect:** Idempotency key. Uses the same logical operation identifier to prevent repeated side effects from duplicate requests.
- **B — Incorrect:** Timeout and circuit breaker. Limits dependency wait time and temporarily blocks calls to repeatedly failing services.
- **C — Incorrect:** Structured tool error handling. Distinguishes transient and permanent failures with explicit error states to support recovery or termination.
- **D — Correct:** JSON schema validation. Validates tool argument types, required fields, and allowed values before execution.

---

### NCP-AAI-004

An assistant cannot access an external system required to confirm a claim. Which interface behavior?

- **A.** User correction and undo
- **B.** Accessible interaction design
- **C.** Uncertainty and limitation disclosure
- **D.** Feedback capture and triage

**Answer: C. Uncertainty and limitation disclosure**

**Domain:** Human-AI interaction and oversight

**Rationale:** Communicates factual uncertainty and evidence limits to support informed human judgment.

**Option analysis:**

- **A — Incorrect:** User correction and undo. Lets users correct inaccurate inputs or memories and revise or undo reversible outcomes.
- **B — Incorrect:** Accessible interaction design. Supports users with different abilities, languages, and devices by making status and errors perceivable.
- **C — Correct:** Uncertainty and limitation disclosure. Communicates factual uncertainty and evidence limits to support informed human judgment.
- **D — Incorrect:** Feedback capture and triage. Captures feedback and failures, triages type and severity, and feeds reviewed examples into improvements.

---

### NCP-AAI-005

Independent agents must exchange task status and deliverables across service boundaries. Which interaction type?

- **A.** Agent-to-agent communication
- **B.** Correlation identifiers
- **C.** Event-driven messaging
- **D.** Synchronous request-response

**Answer: A. Agent-to-agent communication**

**Domain:** Agent architecture and design

**Rationale:** Enables independent agents to exchange delegated tasks, status, and results with clear identity and trust boundaries.

**Option analysis:**

- **A — Correct:** Agent-to-agent communication. Enables independent agents to exchange delegated tasks, status, and results with clear identity and trust boundaries.
- **B — Incorrect:** Correlation identifiers. Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.
- **C — Incorrect:** Event-driven messaging. Decouples producers and consumers using asynchronous events; handle duplicates, ordering, and retries.
- **D — Incorrect:** Synchronous request-response. Requires the caller to wait for an immediate response, making long-running operations less suitable.

---

### NCP-AAI-006

Users must see generated tokens without waiting for the entire answer. Which UI approach?

- **A.** Streaming UI integration
- **B.** Asynchronous job API
- **C.** Modality-aware routing
- **D.** OCR and layout extraction

**Answer: A. Streaming UI integration**

**Domain:** Agent development

**Rationale:** Delivers tokens or progress events incrementally and clearly displays partial responses and errors.

**Option analysis:**

- **A — Correct:** Streaming UI integration. Delivers tokens or progress events incrementally and clearly displays partial responses and errors.
- **B — Incorrect:** Asynchronous job API. Issues job identifiers for long-running tasks and provides separate status queries or completion notifications.
- **C — Incorrect:** Modality-aware routing. Selects appropriate preprocessing and model paths for input types and tasks, such as image, speech, or text.
- **D — Incorrect:** OCR and layout extraction. Extracts searchable text and structure from scanned images for retrieval and analysis.

---

### NCP-AAI-007

Offline accuracy is similar but the team needs evidence of real user completion improvement. What test?

- **A.** Offline regression evaluation
- **B.** Hyperparameter or prompt sweep
- **C.** Calibrated LLM-as-judge
- **D.** Online randomized A/B test

**Answer: D. Online randomized A/B test**

**Domain:** Evaluation and tuning

**Rationale:** Randomly assigns comparable real users to variants to measure actual service impact.

**Option analysis:**

- **A — Incorrect:** Offline regression evaluation. Tests fixed historical cases after a change to detect regressions in previously working behavior.
- **B — Incorrect:** Hyperparameter or prompt sweep. Compares candidate parameters or prompts against a fixed evaluation dataset to optimize quality, cost, and latency.
- **C — Incorrect:** Calibrated LLM-as-judge. Fixes judge prompts and rubrics and compares judgments with human review to assess bias and reliability.
- **D — Correct:** Online randomized A/B test. Randomly assigns comparable real users to variants to measure actual service impact.

---

### NCP-AAI-008

A labeled benchmark records expected tools and arguments for each action. Which metric?

- **A.** End-to-end latency
- **B.** Groundedness
- **C.** Tool-call accuracy
- **D.** Cost per successful task

**Answer: C. Tool-call accuracy**

**Domain:** Evaluation and tuning

**Rationale:** Measures correctness of tool selection and argument values.

**Option analysis:**

- **A — Incorrect:** End-to-end latency. Measures the full elapsed time from user request to final result, including planning, tools, and inference.
- **B — Incorrect:** Groundedness. Measures whether factual claims in an answer are supported by retrieved or supplied evidence.
- **C — Correct:** Tool-call accuracy. Measures correctness of tool selection and argument values.
- **D — Incorrect:** Cost per successful task. Relates model, tool, and compute costs to successfully completed tasks.

---

### NCP-AAI-009

Users can withdraw consent for stored preferences and records must cease being used. What capability?

- **A.** Persistent episodic memory
- **B.** Short-term working memory
- **C.** Context summarization
- **D.** Memory expiration and correction

**Answer: D. Memory expiration and correction**

**Domain:** Cognition, planning and memory

**Rationale:** Expires, corrects, or deletes obsolete and inaccurate memory to maintain consistency and privacy.

**Option analysis:**

- **A — Incorrect:** Persistent episodic memory. Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.
- **B — Incorrect:** Short-term working memory. Stores intermediate state and results needed only during the current task or session.
- **C — Incorrect:** Context summarization. Compresses long history to fit context limits while checking preservation of important facts and uncertainty.
- **D — Correct:** Memory expiration and correction. Expires, corrects, or deletes obsolete and inaccurate memory to maintain consistency and privacy.

---

### NCP-AAI-010

One retriever finds the first relevant item at rank 2 rather than rank 10. Which metric rewards that early hit?

- **A.** Precision@k
- **B.** Mean reciprocal rank
- **C.** Retrieval-generation ablation
- **D.** Recall@k

**Answer: B. Mean reciprocal rank**

**Domain:** Evaluation and tuning

**Rationale:** Averages the inverse rank of the first relevant result, rewarding earlier relevant hits.

**Option analysis:**

- **A — Incorrect:** Precision@k. Measures the proportion of retrieved items in the top k that are relevant.
- **B — Correct:** Mean reciprocal rank. Averages the inverse rank of the first relevant result, rewarding earlier relevant hits.
- **C — Incorrect:** Retrieval-generation ablation. Controls retrieval or generation while varying the other component to isolate the cause of quality failures.
- **D — Incorrect:** Recall@k. Measures the proportion of all relevant documents or chunks recovered among the top k retrieval results.

---

### NCP-AAI-011

A booking agent is eloquent but fails to complete valid reservations. Which primary metric measures actual goal completion?

- **A.** Task success rate
- **B.** Cost per successful task
- **C.** Groundedness
- **D.** End-to-end latency

**Answer: A. Task success rate**

**Domain:** Evaluation and tuning

**Rationale:** Measures the fraction of requested objectives that are completed according to defined success criteria.

**Option analysis:**

- **A — Correct:** Task success rate. Measures the fraction of requested objectives that are completed according to defined success criteria.
- **B — Incorrect:** Cost per successful task. Relates model, tool, and compute costs to successfully completed tasks.
- **C — Incorrect:** Groundedness. Measures whether factual claims in an answer are supported by retrieved or supplied evidence.
- **D — Incorrect:** End-to-end latency. Measures the full elapsed time from user request to final result, including planning, tools, and inference.

---

### NCP-AAI-012

Before changing a reservation, an agent should show the exact booking and proposed new date. Which interface pattern?

- **A.** Uncertainty and limitation disclosure
- **B.** Transparent action preview
- **C.** Feedback capture and triage
- **D.** User correction and undo

**Answer: B. Transparent action preview**

**Domain:** Human-AI interaction and oversight

**Rationale:** Shows the proposed action, target, and side effects before execution for user verification.

**Option analysis:**

- **A — Incorrect:** Uncertainty and limitation disclosure. Communicates factual uncertainty and evidence limits to support informed human judgment.
- **B — Correct:** Transparent action preview. Shows the proposed action, target, and side effects before execution for user verification.
- **C — Incorrect:** Feedback capture and triage. Captures feedback and failures, triages type and severity, and feeds reviewed examples into improvements.
- **D — Incorrect:** User correction and undo. Lets users correct inaccurate inputs or memories and revise or undo reversible outcomes.

---

### NCP-AAI-013

A GPU service experiences thermal and utilization anomalies requiring hardware-level monitoring. Which NVIDIA framework?

- **A.** Triton Inference Server
- **B.** NCCL collective communication
- **C.** Multi-Instance GPU (MIG)
- **D.** NVIDIA DCGM

**Answer: D. NVIDIA DCGM**

**Domain:** NVIDIA platform implementation

**Rationale:** Provides data-center GPU health, utilization, memory, error telemetry, and diagnostics.

**Option analysis:**

- **A — Incorrect:** Triton Inference Server. Provides inference serving, scheduling, and batching for supported model backends.
- **B — Incorrect:** NCCL collective communication. Optimizes multi-GPU collective communication such as AllReduce for training and inference.
- **C — Incorrect:** Multi-Instance GPU (MIG). Partitions supported GPUs into instances with isolated memory and compute; verify hardware and configuration support.
- **D — Correct:** NVIDIA DCGM. Provides data-center GPU health, utilization, memory, error telemetry, and diagnostics.

---

### NCP-AAI-014

An inspection assistant receives a photo and a written question about a visible component. Which model capability?

- **A.** Streaming UI integration
- **B.** Multimodal model
- **C.** Asynchronous job API
- **D.** OCR and layout extraction

**Answer: B. Multimodal model**

**Domain:** Agent development

**Rationale:** Processes multiple input modalities, such as text and images, jointly.

**Option analysis:**

- **A — Incorrect:** Streaming UI integration. Delivers tokens or progress events incrementally and clearly displays partial responses and errors.
- **B — Correct:** Multimodal model. Processes multiple input modalities, such as text and images, jointly.
- **C — Incorrect:** Asynchronous job API. Issues job identifiers for long-running tasks and provides separate status queries or completion notifications.
- **D — Incorrect:** OCR and layout extraction. Extracts searchable text and structure from scanned images for retrieval and analysis.

---

### NCP-AAI-015

A user says cancel it but has three active orders. What should the agent do before invoking cancellation?

- **A.** Clarification on ambiguous intent
- **B.** Few-shot examples
- **C.** System instruction separation
- **D.** Constrained structured output

**Answer: A. Clarification on ambiguous intent**

**Domain:** Agent development

**Rationale:** Asks for clarification when essential input is ambiguous instead of guessing and triggering erroneous actions.

**Option analysis:**

- **A — Correct:** Clarification on ambiguous intent. Asks for clarification when essential input is ambiguous instead of guessing and triggering erroneous actions.
- **B — Incorrect:** Few-shot examples. Includes representative input and output demonstrations in context to guide behavior and format.
- **C — Incorrect:** System instruction separation. Separates trusted instructions from untrusted user and retrieved data, with external policy enforcement.
- **D — Incorrect:** Constrained structured output. Uses supported structured generation and independent validation to meet a parseable output contract.

---

### NCP-AAI-016

Agents across sessions need shared factual product knowledge, not individual interaction histories. Which memory resource?

- **A.** Short-term working memory
- **B.** Context summarization
- **C.** Semantic knowledge store
- **D.** Persistent episodic memory

**Answer: C. Semantic knowledge store**

**Domain:** Cognition, planning and memory

**Rationale:** Stores reusable factual or document knowledge for retrieval rather than personal episode histories.

**Option analysis:**

- **A — Incorrect:** Short-term working memory. Stores intermediate state and results needed only during the current task or session.
- **B — Incorrect:** Context summarization. Compresses long history to fit context limits while checking preservation of important facts and uncertainty.
- **C — Correct:** Semantic knowledge store. Stores reusable factual or document knowledge for retrieval rather than personal episode histories.
- **D — Incorrect:** Persistent episodic memory. Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.

---

### NCP-AAI-017

A developer wants to integrate input/output conversation controls around an LLM. Which NeMo component?

- **A.** TensorRT-LLM
- **B.** NeMo Agent Toolkit
- **C.** NeMo Guardrails
- **D.** NVIDIA NIM

**Answer: C. NeMo Guardrails**

**Domain:** NVIDIA platform implementation

**Rationale:** Provides conversation and tool-flow guardrails; independent authorization remains necessary.

**Option analysis:**

- **A — Incorrect:** TensorRT-LLM. Provides LLM inference engine optimization and efficient execution on supported NVIDIA GPUs.
- **B — Incorrect:** NeMo Agent Toolkit. Connects agent frameworks and supports capabilities such as workflow evaluation and profiling according to version.
- **C — Correct:** NeMo Guardrails. Provides conversation and tool-flow guardrails; independent authorization remains necessary.
- **D — Incorrect:** NVIDIA NIM. Packages supported models as optimized inference microservices with standard APIs; verify hardware, model, and version support.

---

### NCP-AAI-018

A team needs one inference server to serve models from several supported backends. Which NVIDIA software?

- **A.** NCCL collective communication
- **B.** Multi-Instance GPU (MIG)
- **C.** Triton Inference Server
- **D.** NVIDIA GPU Operator

**Answer: C. Triton Inference Server**

**Domain:** NVIDIA platform implementation

**Rationale:** Provides inference serving, scheduling, and batching for supported model backends.

**Option analysis:**

- **A — Incorrect:** NCCL collective communication. Optimizes multi-GPU collective communication such as AllReduce for training and inference.
- **B — Incorrect:** Multi-Instance GPU (MIG). Partitions supported GPUs into instances with isolated memory and compute; verify hardware and configuration support.
- **C — Correct:** Triton Inference Server. Provides inference serving, scheduling, and batching for supported model backends.
- **D — Incorrect:** NVIDIA GPU Operator. Automates supported GPU driver, device plugin, and related operational component management in Kubernetes.

---

### NCP-AAI-019

The first five passages contain many irrelevant chunks even though one is useful. Which metric captures result cleanliness?

- **A.** Mean reciprocal rank
- **B.** Retrieval-generation ablation
- **C.** Answer relevance
- **D.** Precision@k

**Answer: D. Precision@k**

**Domain:** Evaluation and tuning

**Rationale:** Measures the proportion of retrieved items in the top k that are relevant.

**Option analysis:**

- **A — Incorrect:** Mean reciprocal rank. Averages the inverse rank of the first relevant result, rewarding earlier relevant hits.
- **B — Incorrect:** Retrieval-generation ablation. Controls retrieval or generation while varying the other component to isolate the cause of quality failures.
- **C — Incorrect:** Answer relevance. Measures how directly the response addresses the question actually asked.
- **D — Correct:** Precision@k. Measures the proportion of retrieved items in the top k that are relevant.

---

### NCP-AAI-020

An agent must stop waiting for a degraded tool and avoid flooding it with new requests. What control?

- **A.** Structured tool error handling
- **B.** Timeout and circuit breaker
- **C.** JSON schema validation
- **D.** Scoped tool credentials

**Answer: B. Timeout and circuit breaker**

**Domain:** Agent development

**Rationale:** Limits dependency wait time and temporarily blocks calls to repeatedly failing services.

**Option analysis:**

- **A — Incorrect:** Structured tool error handling. Distinguishes transient and permanent failures with explicit error states to support recovery or termination.
- **B — Correct:** Timeout and circuit breaker. Limits dependency wait time and temporarily blocks calls to repeatedly failing services.
- **C — Incorrect:** JSON schema validation. Validates tool argument types, required fields, and allowed values before execution.
- **D — Incorrect:** Scoped tool credentials. Applies least privilege to each tool so an agent cannot exercise excessive permissions.

---

### NCP-AAI-021

A worker restart should resume a pending approval step instead of repeating completed actions. What design?

- **A.** Versioned rollback
- **B.** Canary rollout
- **C.** Checkpointed workflow state
- **D.** Graceful degradation

**Answer: C. Checkpointed workflow state**

**Domain:** Deployment and scaling

**Rationale:** Persists long-running workflow progress and completed steps for safe resumption after failure.

**Option analysis:**

- **A — Incorrect:** Versioned rollback. Preserves versioned known-good models, prompts, and tool configuration for restoration.
- **B — Incorrect:** Canary rollout. Evaluates a new version on a small live-traffic percentage, expanding gradually when metrics are acceptable.
- **C — Correct:** Checkpointed workflow state. Persists long-running workflow progress and completed steps for safe resumption after failure.
- **D — Incorrect:** Graceful degradation. Preserves safe core functionality when optional components fail.

---

### NCP-AAI-022

Before launching a high-impact assistant, the team must examine uneven error rates and downstream harms. Which process?

- **A.** Audit logging with redaction
- **B.** Bias and impact assessment
- **C.** External authorization checks
- **D.** Prompt injection defense in depth

**Answer: B. Bias and impact assessment**

**Domain:** Safety, ethics and compliance

**Rationale:** Evaluates performance and adverse impact across relevant groups and use contexts, then mitigates identified issues.

**Option analysis:**

- **A — Incorrect:** Audit logging with redaction. Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.
- **B — Correct:** Bias and impact assessment. Evaluates performance and adverse impact across relevant groups and use contexts, then mitigates identified issues.
- **C — Incorrect:** External authorization checks. Enforces user, resource, and action permissions separately from model-generated decisions.
- **D — Incorrect:** Prompt injection defense in depth. Combines trust boundaries, input screening, limited tools, and output/execution policies; a prompt alone cannot fully prevent attacks.

---

### NCP-AAI-023

Policy documents change hourly; rebuilding the entire collection is too costly. Which ingestion approach?

- **A.** Version-consistent embeddings
- **B.** Structure-aware chunking
- **C.** Chunk overlap
- **D.** Incremental index updates

**Answer: D. Incremental index updates**

**Domain:** Knowledge integration and data handling

**Rationale:** Detects changed, added, or deleted documents and updates affected records while maintaining consistency.

**Option analysis:**

- **A — Incorrect:** Version-consistent embeddings. Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.
- **B — Incorrect:** Structure-aware chunking. Chunks by meaningful document units such as headings, paragraphs, and tables to preserve context.
- **C — Incorrect:** Chunk overlap. Duplicates some boundary text in adjacent chunks to preserve local context; excessive overlap increases cost.
- **D — Correct:** Incremental index updates. Detects changed, added, or deleted documents and updates affected records while maintaining consistency.

---

### NCP-AAI-024

A small app needs dynamic tool choice but multiple agent identities would add unnecessary complexity. What fits?

- **A.** Supervisor-worker architecture
- **B.** Single tool-using agent
- **C.** Deterministic workflow
- **D.** Router architecture

**Answer: B. Single tool-using agent**

**Domain:** Agent architecture and design

**Rationale:** Lets one agent select tools toward a goal with low coordination overhead for simple tasks.

**Option analysis:**

- **A — Incorrect:** Supervisor-worker architecture. Uses a supervisor to distribute tasks to specialists and consolidate and validate their results.
- **B — Correct:** Single tool-using agent. Lets one agent select tools toward a goal with low coordination overhead for simple tasks.
- **C — Incorrect:** Deterministic workflow. Uses fixed steps and branching rules for predictable tasks that do not require high autonomy.
- **D — Incorrect:** Router architecture. Routes requests to appropriate specialist paths or models, avoiding unnecessary execution.

---

### NCP-AAI-025

A model fits one GPU and peak traffic exceeds a single replica's throughput. What scaling method?

- **A.** Horizontal replication
- **B.** Capacity planning based on load tests
- **C.** Priority and fair scheduling
- **D.** Backpressure and bounded queues

**Answer: A. Horizontal replication**

**Domain:** Deployment and scaling

**Rationale:** Replicates independent model instances to increase throughput and availability.

**Option analysis:**

- **A — Correct:** Horizontal replication. Replicates independent model instances to increase throughput and availability.
- **B — Incorrect:** Capacity planning based on load tests. Estimates required servers based on representative input lengths, concurrency, GPU memory, and measured throughput.
- **C — Incorrect:** Priority and fair scheduling. Allocates resources by job priority and prevents one workload or tenant from monopolizing capacity.
- **D — Incorrect:** Backpressure and bounded queues. Bounds queues and delays or rejects excess work to prevent unbounded memory growth and latency.

---

### NCP-AAI-026

No retrieved source supports the requested legal policy answer. What should a grounded agent do?

- **A.** Abstention on insufficient evidence
- **B.** Retrieval with citations
- **C.** Knowledge graph traversal
- **D.** Structured database tool

**Answer: A. Abstention on insufficient evidence**

**Domain:** Knowledge integration and data handling

**Rationale:** Acknowledges insufficient evidence or asks for more information instead of inventing facts.

**Option analysis:**

- **A — Correct:** Abstention on insufficient evidence. Acknowledges insufficient evidence or asks for more information instead of inventing facts.
- **B — Incorrect:** Retrieval with citations. Connects retrieved passages to verifiable source identifiers and checks that claims are supported.
- **C — Incorrect:** Knowledge graph traversal. Traverses explicit entities and relationships to answer linked or multi-hop questions.
- **D — Incorrect:** Structured database tool. Uses authorized database queries or APIs for current structured values and exact aggregates.

---

### NCP-AAI-027

A document-processing agent should notify subscribers when a report is ready without knowing each consumer. Which approach?

- **A.** Model Context Protocol (MCP)
- **B.** Correlation identifiers
- **C.** Event-driven messaging
- **D.** Synchronous request-response

**Answer: C. Event-driven messaging**

**Domain:** Agent architecture and design

**Rationale:** Decouples producers and consumers using asynchronous events; handle duplicates, ordering, and retries.

**Option analysis:**

- **A — Incorrect:** Model Context Protocol (MCP). Standardizes client-server connections for tools, resources, and context; authentication and authorization must still be enforced.
- **B — Incorrect:** Correlation identifiers. Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.
- **C — Correct:** Event-driven messaging. Decouples producers and consumers using asynchronous events; handle duplicates, ordering, and retries.
- **D — Incorrect:** Synchronous request-response. Requires the caller to wait for an immediate response, making long-running operations less suitable.

---

### NCP-AAI-028

Long prompts increase memory use during generation because attention states are retained. Which mechanism?

- **A.** Quantization
- **B.** KV cache
- **C.** Speculative decoding
- **D.** Continuous batching

**Answer: B. KV cache**

**Domain:** Deployment and scaling

**Rationale:** Stores past attention keys and values to avoid repeated computation; memory grows with context and concurrency.

**Option analysis:**

- **A — Incorrect:** Quantization. Uses reduced numerical precision to improve memory usage and supported hardware performance; validate accuracy.
- **B — Correct:** KV cache. Stores past attention keys and values to avoid repeated computation; memory grows with context and concurrency.
- **C — Incorrect:** Speculative decoding. Verifies tokens proposed by a draft model or candidate generator with a target model to accelerate supported decoding.
- **D — Incorrect:** Continuous batching. Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.

---

### NCP-AAI-029

Independent planners need visibility into findings posted by peers without direct pairwise calls. Which coordination pattern?

- **A.** Debate with independent judge
- **B.** Hierarchical delegation
- **C.** Conflict resolution and ownership
- **D.** Shared blackboard state

**Answer: D. Shared blackboard state**

**Domain:** Agent architecture and design

**Rationale:** Lets several agents read common task state and write coordinated results to a shared workspace.

**Option analysis:**

- **A — Incorrect:** Debate with independent judge. Compares candidate answers and critiques to improve quality, while requiring independent verification and cost control.
- **B — Incorrect:** Hierarchical delegation. Recursively decomposes complex goals, limiting each delegate's responsibility and task scope.
- **C — Incorrect:** Conflict resolution and ownership. Assigns write ownership and uses locking, version checks, or arbitration to prevent conflicting updates.
- **D — Correct:** Shared blackboard state. Lets several agents read common task state and write coordinated results to a shared workspace.

---

### NCP-AAI-030

An agent must prepare a multi-step migration plan before invoking any tools. Which reasoning pattern?

- **A.** Deterministic constraint solver
- **B.** Plan-then-execute
- **C.** Search over candidate plans
- **D.** Reflection and verification

**Answer: B. Plan-then-execute**

**Domain:** Cognition, planning and memory

**Rationale:** Structures goals into steps before execution, then revises the plan based on results when necessary.

**Option analysis:**

- **A — Incorrect:** Deterministic constraint solver. Uses a deterministic algorithm to solve or verify hard time, capacity, or mathematical constraints.
- **B — Correct:** Plan-then-execute. Structures goals into steps before execution, then revises the plan based on results when necessary.
- **C — Incorrect:** Search over candidate plans. Compares alternative plans against constraints while bounding exploration cost.
- **D — Incorrect:** Reflection and verification. Checks candidate results against criteria and evidence, revising discovered errors; external verification remains important.

---

### NCP-AAI-031

A developer needs to test API timeout handling without disrupting the actual order system. What technique?

- **A.** Adversarial test corpus
- **B.** Mock tools
- **C.** Contract tests
- **D.** End-to-end scenario test

**Answer: B. Mock tools**

**Domain:** Agent development

**Rationale:** Controls mock tool responses to test call logic and failure paths without external systems.

**Option analysis:**

- **A — Incorrect:** Adversarial test corpus. Includes injection, authorization bypass, and boundary cases to evaluate safety policy weaknesses.
- **B — Correct:** Mock tools. Controls mock tool responses to test call logic and failure paths without external systems.
- **C — Incorrect:** Contract tests. Verifies input-output compatibility against the interface contract on both implementation sides.
- **D — Incorrect:** End-to-end scenario test. Exercises the complete journey from the user requirement through tool execution to the final result.

---

### NCP-AAI-032

A service must maintain 99.9% successful valid requests over a window. What reliability framework?

- **A.** Operational SLO and error budget
- **B.** Token and step budget alert
- **C.** Incident runbook
- **D.** Dependency health checks

**Answer: A. Operational SLO and error budget**

**Domain:** Run, monitor and maintain

**Rationale:** Defines success and latency targets and tolerated failure budgets to guide release and incident priorities.

**Option analysis:**

- **A — Correct:** Operational SLO and error budget. Defines success and latency targets and tolerated failure budgets to guide release and incident priorities.
- **B — Incorrect:** Token and step budget alert. Tracks calls, tokens, and execution time to detect unexpected loops or cost increases.
- **C — Incorrect:** Incident runbook. Documents diagnostics, mitigation, responsible owners, and rollback steps for consistent incident response.
- **D — Incorrect:** Dependency health checks. Checks the availability, connectivity, and readiness of retrieval, data, and model dependencies.

---

### NCP-AAI-033

A team needs optimized LLM inference kernels and engine-level configuration on NVIDIA GPUs. Which software?

- **A.** NVIDIA NIM
- **B.** NeMo Agent Toolkit
- **C.** NeMo Retriever
- **D.** TensorRT-LLM

**Answer: D. TensorRT-LLM**

**Domain:** NVIDIA platform implementation

**Rationale:** Provides LLM inference engine optimization and efficient execution on supported NVIDIA GPUs.

**Option analysis:**

- **A — Incorrect:** NVIDIA NIM. Packages supported models as optimized inference microservices with standard APIs; verify hardware, model, and version support.
- **B — Incorrect:** NeMo Agent Toolkit. Connects agent frameworks and supports capabilities such as workflow evaluation and profiling according to version.
- **C — Incorrect:** NeMo Retriever. Provides NVIDIA retrieval components for supported embedding, reranking, and information extraction workflows.
- **D — Correct:** TensorRT-LLM. Provides LLM inference engine optimization and efficient execution on supported NVIDIA GPUs.

---

### NCP-AAI-034

Operations needs an independent way to suspend a faulty workflow without waiting for the agent's cooperation. What mechanism?

- **A.** Human approval before execution
- **B.** Human-on-the-loop monitoring
- **C.** Pause or kill switch
- **D.** Human escalation on uncertainty

**Answer: C. Pause or kill switch**

**Domain:** Human-AI interaction and oversight

**Rationale:** Provides operators an independent way to quickly stop unsafe behavior, preserving state and enabling recovery.

**Option analysis:**

- **A — Incorrect:** Human approval before execution. Requires an accountable human to approve the specific action and its impact before high-impact or irreversible execution.
- **B — Incorrect:** Human-on-the-loop monitoring. Allows low-risk automation while supervisors monitor outcomes and intervene on exceptions.
- **C — Correct:** Pause or kill switch. Provides operators an independent way to quickly stop unsafe behavior, preserving state and enabling recovery.
- **D — Incorrect:** Human escalation on uncertainty. Escalates to an authorized human when policy, evidence, or permissions are uncertain or the task fails.

---

### NCP-AAI-035

Agents fail because the retrieval index is unavailable despite healthy model pods. What should be added?

- **A.** Dependency health checks
- **B.** Distributed tracing
- **C.** Incident runbook
- **D.** Token and step budget alert

**Answer: A. Dependency health checks**

**Domain:** Run, monitor and maintain

**Rationale:** Checks the availability, connectivity, and readiness of retrieval, data, and model dependencies.

**Option analysis:**

- **A — Correct:** Dependency health checks. Checks the availability, connectivity, and readiness of retrieval, data, and model dependencies.
- **B — Incorrect:** Distributed tracing. Correlates per-request agent, tool, retrieval, and model calls to identify bottlenecks and failures.
- **C — Incorrect:** Incident runbook. Documents diagnostics, mitigation, responsible owners, and rollback steps for consistent incident response.
- **D — Incorrect:** Token and step budget alert. Tracks calls, tokens, and execution time to detect unexpected loops or cost increases.

---

### NCP-AAI-036

Serving model weights exceed GPU memory; reduced weight precision is acceptable if validated. Which method?

- **A.** Speculative decoding
- **B.** Continuous batching
- **C.** KV cache
- **D.** Quantization

**Answer: D. Quantization**

**Domain:** Deployment and scaling

**Rationale:** Uses reduced numerical precision to improve memory usage and supported hardware performance; validate accuracy.

**Option analysis:**

- **A — Incorrect:** Speculative decoding. Verifies tokens proposed by a draft model or candidate generator with a target model to accelerate supported decoding.
- **B — Incorrect:** Continuous batching. Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.
- **C — Incorrect:** KV cache. Stores past attention keys and values to avoid repeated computation; memory grows with context and concurrency.
- **D — Correct:** Quantization. Uses reduced numerical precision to improve memory usage and supported hardware performance; validate accuracy.

---

### NCP-AAI-037

One incoming request should reach exactly one of billing, technical support or account specialists. Which pattern?

- **A.** Deterministic workflow
- **B.** Single tool-using agent
- **C.** Router architecture
- **D.** Parallel fan-out and aggregation

**Answer: C. Router architecture**

**Domain:** Agent architecture and design

**Rationale:** Routes requests to appropriate specialist paths or models, avoiding unnecessary execution.

**Option analysis:**

- **A — Incorrect:** Deterministic workflow. Uses fixed steps and branching rules for predictable tasks that do not require high autonomy.
- **B — Incorrect:** Single tool-using agent. Lets one agent select tools toward a goal with low coordination overhead for simple tasks.
- **C — Correct:** Router architecture. Routes requests to appropriate specialist paths or models, avoiding unnecessary execution.
- **D — Incorrect:** Parallel fan-out and aggregation. Executes independent tasks concurrently and aggregates results to reduce critical-path latency.

---

### NCP-AAI-038

Queries include both natural-language questions and exact SKU codes. What retrieval architecture uses both signals?

- **A.** Metadata filtering
- **B.** Dense vector retrieval
- **C.** Hybrid retrieval
- **D.** Sparse keyword retrieval

**Answer: C. Hybrid retrieval**

**Domain:** Knowledge integration and data handling

**Rationale:** Combines lexical and vector retrieval signals to capture exact matches and semantic similarity.

**Option analysis:**

- **A — Incorrect:** Metadata filtering. Constrains retrieval candidates by dates, tenant, permissions, or other metadata.
- **B — Incorrect:** Dense vector retrieval. Retrieves semantically similar items in embedding space even without exact term matches.
- **C — Correct:** Hybrid retrieval. Combines lexical and vector retrieval signals to capture exact matches and semantic similarity.
- **D — Incorrect:** Sparse keyword retrieval. Retrieves exact codes, names, and rare terms through token-based search such as BM25.

---

### NCP-AAI-039

Several agent configurations meet minimum quality; choose the best tradeoff under a test budget. What method?

- **A.** Hyperparameter or prompt sweep
- **B.** Golden evaluation dataset
- **C.** Offline regression evaluation
- **D.** Calibrated LLM-as-judge

**Answer: A. Hyperparameter or prompt sweep**

**Domain:** Evaluation and tuning

**Rationale:** Compares candidate parameters or prompts against a fixed evaluation dataset to optimize quality, cost, and latency.

**Option analysis:**

- **A — Correct:** Hyperparameter or prompt sweep. Compares candidate parameters or prompts against a fixed evaluation dataset to optimize quality, cost, and latency.
- **B — Incorrect:** Golden evaluation dataset. Maintains reviewed representative requests, expected outcomes, and evidence for repeatable comparison.
- **C — Incorrect:** Offline regression evaluation. Tests fixed historical cases after a change to detect regressions in previously working behavior.
- **D — Incorrect:** Calibrated LLM-as-judge. Fixes judge prompts and rubrics and compares judgments with human review to assess bias and reliability.

---

### NCP-AAI-040

Different LLM providers should invoke the same business capabilities through stable interfaces. What pattern?

- **A.** Finite-state machine
- **B.** Policy enforcement layer
- **C.** DAG orchestration
- **D.** Tool abstraction interface

**Answer: D. Tool abstraction interface**

**Domain:** Agent architecture and design

**Rationale:** Separates business capabilities from model-specific integrations through stable input and output contracts.

**Option analysis:**

- **A — Incorrect:** Finite-state machine. Defines valid states and transitions, rejecting invalid progression and tracking lifecycle state.
- **B — Incorrect:** Policy enforcement layer. Checks permissions and permitted actions outside the LLM, rejecting requests or routing them to approval.
- **C — Incorrect:** DAG orchestration. Expresses prerequisites and parallelizable work as an acyclic dependency graph.
- **D — Correct:** Tool abstraction interface. Separates business capabilities from model-specific integrations through stable input and output contracts.

---

### NCP-AAI-041

A document pipeline has independent OCR and metadata steps followed by a merge. Which orchestration structure?

- **A.** Tool abstraction interface
- **B.** DAG orchestration
- **C.** Finite-state machine
- **D.** Bounded agent loop

**Answer: B. DAG orchestration**

**Domain:** Agent architecture and design

**Rationale:** Expresses prerequisites and parallelizable work as an acyclic dependency graph.

**Option analysis:**

- **A — Incorrect:** Tool abstraction interface. Separates business capabilities from model-specific integrations through stable input and output contracts.
- **B — Correct:** DAG orchestration. Expresses prerequisites and parallelizable work as an acyclic dependency graph.
- **C — Incorrect:** Finite-state machine. Defines valid states and transitions, rejecting invalid progression and tracking lifecycle state.
- **D — Incorrect:** Bounded agent loop. Sets maximum steps, time, cost, and explicit termination conditions to prevent indefinite looping.

---

### NCP-AAI-042

Search quality drops after switching only query encoders. What must be ensured?

- **A.** Incremental index updates
- **B.** Version-consistent embeddings
- **C.** Chunk overlap
- **D.** Structure-aware chunking

**Answer: B. Version-consistent embeddings**

**Domain:** Knowledge integration and data handling

**Rationale:** Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.

**Option analysis:**

- **A — Incorrect:** Incremental index updates. Detects changed, added, or deleted documents and updates affected records while maintaining consistency.
- **B — Correct:** Version-consistent embeddings. Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.
- **C — Incorrect:** Chunk overlap. Duplicates some boundary text in adjacent chunks to preserve local context; excessive overlap increases cost.
- **D — Incorrect:** Structure-aware chunking. Chunks by meaningful document units such as headings, paragraphs, and tables to preserve context.

---

### NCP-AAI-043

An agent proposes a substantial vendor payment. It must not commit funds without explicit authorized review. What control?

- **A.** Human escalation on uncertainty
- **B.** Human-on-the-loop monitoring
- **C.** Human approval before execution
- **D.** Reviewer evidence panel

**Answer: C. Human approval before execution**

**Domain:** Human-AI interaction and oversight

**Rationale:** Requires an accountable human to approve the specific action and its impact before high-impact or irreversible execution.

**Option analysis:**

- **A — Incorrect:** Human escalation on uncertainty. Escalates to an authorized human when policy, evidence, or permissions are uncertain or the task fails.
- **B — Incorrect:** Human-on-the-loop monitoring. Allows low-risk automation while supervisors monitor outcomes and intervene on exceptions.
- **C — Correct:** Human approval before execution. Requires an accountable human to approve the specific action and its impact before high-impact or irreversible execution.
- **D — Incorrect:** Reviewer evidence panel. Displays evidence, proposed actions, risks, and alternatives so a reviewer can make an informed decision.

---

### NCP-AAI-044

A report generator should attach verifiable document references per factual claim. What architecture feature?

- **A.** Structured database tool
- **B.** Query rewriting
- **C.** Knowledge graph traversal
- **D.** Retrieval with citations

**Answer: D. Retrieval with citations**

**Domain:** Knowledge integration and data handling

**Rationale:** Connects retrieved passages to verifiable source identifiers and checks that claims are supported.

**Option analysis:**

- **A — Incorrect:** Structured database tool. Uses authorized database queries or APIs for current structured values and exact aggregates.
- **B — Incorrect:** Query rewriting. Clarifies the retrieval query while retaining original user intent and constraints.
- **C — Incorrect:** Knowledge graph traversal. Traverses explicit entities and relationships to answer linked or multi-hop questions.
- **D — Correct:** Retrieval with citations. Connects retrieved passages to verifiable source identifiers and checks that claims are supported.

---

### NCP-AAI-045

An upper agent manages department coordinators, which in turn delegate to narrower specialists. What pattern?

- **A.** Hierarchical delegation
- **B.** Debate with independent judge
- **C.** Conflict resolution and ownership
- **D.** Contract-based messaging

**Answer: A. Hierarchical delegation**

**Domain:** Agent architecture and design

**Rationale:** Recursively decomposes complex goals, limiting each delegate's responsibility and task scope.

**Option analysis:**

- **A — Correct:** Hierarchical delegation. Recursively decomposes complex goals, limiting each delegate's responsibility and task scope.
- **B — Incorrect:** Debate with independent judge. Compares candidate answers and critiques to improve quality, while requiring independent verification and cost control.
- **C — Incorrect:** Conflict resolution and ownership. Assigns write ownership and uses locking, version checks, or arbitration to prevent conflicting updates.
- **D — Incorrect:** Contract-based messaging. Defines structured task and response schemas and versions to clarify intent across agents.

---

### NCP-AAI-046

A planner should not commit to its first generated solution when alternatives may satisfy constraints better. Which strategy?

- **A.** Plan-then-execute
- **B.** Deterministic constraint solver
- **C.** Search over candidate plans
- **D.** ReAct-style iterative interaction

**Answer: C. Search over candidate plans**

**Domain:** Cognition, planning and memory

**Rationale:** Compares alternative plans against constraints while bounding exploration cost.

**Option analysis:**

- **A — Incorrect:** Plan-then-execute. Structures goals into steps before execution, then revises the plan based on results when necessary.
- **B — Incorrect:** Deterministic constraint solver. Uses a deterministic algorithm to solve or verify hard time, capacity, or mathematical constraints.
- **C — Correct:** Search over candidate plans. Compares alternative plans against constraints while bounding exploration cost.
- **D — Incorrect:** ReAct-style iterative interaction. Iteratively selects actions based on observations, subject to explicit termination and resource limits.

---

### NCP-AAI-047

An agent returns plans consumed by software rather than humans. How can format errors be reduced?

- **A.** Few-shot examples
- **B.** Prompt templates with variables
- **C.** System instruction separation
- **D.** Constrained structured output

**Answer: D. Constrained structured output**

**Domain:** Agent development

**Rationale:** Uses supported structured generation and independent validation to meet a parseable output contract.

**Option analysis:**

- **A — Incorrect:** Few-shot examples. Includes representative input and output demonstrations in context to guide behavior and format.
- **B — Incorrect:** Prompt templates with variables. Separates fixed instruction structure from validated dynamic inputs for reuse and version management.
- **C — Incorrect:** System instruction separation. Separates trusted instructions from untrusted user and retrieved data, with external policy enforcement.
- **D — Correct:** Constrained structured output. Uses supported structured generation and independent validation to meet a parseable output contract.

---

### NCP-AAI-048

A search system should retrieve semantically related passages despite vocabulary mismatch. What fits?

- **A.** Dense vector retrieval
- **B.** Hybrid retrieval
- **C.** Sparse keyword retrieval
- **D.** Metadata filtering

**Answer: A. Dense vector retrieval**

**Domain:** Knowledge integration and data handling

**Rationale:** Retrieves semantically similar items in embedding space even without exact term matches.

**Option analysis:**

- **A — Correct:** Dense vector retrieval. Retrieves semantically similar items in embedding space even without exact term matches.
- **B — Incorrect:** Hybrid retrieval. Combines lexical and vector retrieval signals to capture exact matches and semantic similarity.
- **C — Incorrect:** Sparse keyword retrieval. Retrieves exact codes, names, and rare terms through token-based search such as BM25.
- **D — Incorrect:** Metadata filtering. Constrains retrieval candidates by dates, tenant, permissions, or other metadata.

---

### NCP-AAI-049

Multi-tenant workloads require quotas and priority classes rather than first-come-only allocation. What approach?

- **A.** GPU-aware orchestration
- **B.** Horizontal replication
- **C.** Capacity planning based on load tests
- **D.** Priority and fair scheduling

**Answer: D. Priority and fair scheduling**

**Domain:** Deployment and scaling

**Rationale:** Allocates resources by job priority and prevents one workload or tenant from monopolizing capacity.

**Option analysis:**

- **A — Incorrect:** GPU-aware orchestration. Schedules containers based on accelerator resource requests, isolation, and topology constraints.
- **B — Incorrect:** Horizontal replication. Replicates independent model instances to increase throughput and availability.
- **C — Incorrect:** Capacity planning based on load tests. Estimates required servers based on representative input lengths, concurrency, GPU memory, and measured throughput.
- **D — Correct:** Priority and fair scheduling. Allocates resources by job priority and prevents one workload or tenant from monopolizing capacity.

---

### NCP-AAI-050

Agent and tool teams deliver independently; both must adhere to the declared API schema. What tests?

- **A.** Fault injection
- **B.** Adversarial test corpus
- **C.** Mock tools
- **D.** Contract tests

**Answer: D. Contract tests**

**Domain:** Agent development

**Rationale:** Verifies input-output compatibility against the interface contract on both implementation sides.

**Option analysis:**

- **A — Incorrect:** Fault injection. Introduces controlled test-environment failures to verify timeouts, fallbacks, retries, and recovery.
- **B — Incorrect:** Adversarial test corpus. Includes injection, authorization bypass, and boundary cases to evaluate safety policy weaknesses.
- **C — Incorrect:** Mock tools. Controls mock tool responses to test call logic and failure paths without external systems.
- **D — Correct:** Contract tests. Verifies input-output compatibility against the interface contract on both implementation sides.

---

## Set 2 — 50 questions

### NCP-AAI-051

A long task should publish completion asynchronously rather than hold an HTTP connection open. What pattern?

- **A.** Synchronous request-response
- **B.** Agent-to-agent communication
- **C.** Correlation identifiers
- **D.** Event-driven messaging

**Answer: D. Event-driven messaging**

**Domain:** Agent architecture and design

**Rationale:** Decouples producers and consumers using asynchronous events; handle duplicates, ordering, and retries.

**Option analysis:**

- **A — Incorrect:** Synchronous request-response. Requires the caller to wait for an immediate response, making long-running operations less suitable.
- **B — Incorrect:** Agent-to-agent communication. Enables independent agents to exchange delegated tasks, status, and results with clear identity and trust boundaries.
- **C — Incorrect:** Correlation identifiers. Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.
- **D — Correct:** Event-driven messaging. Decouples producers and consumers using asynchronous events; handle duplicates, ordering, and retries.

---

### NCP-AAI-052

A distributed model must efficiently aggregate gradients across NVIDIA GPUs. Which library supports collectives?

- **A.** NVIDIA DCGM
- **B.** Triton Inference Server
- **C.** NVIDIA GPU Operator
- **D.** NCCL collective communication

**Answer: D. NCCL collective communication**

**Domain:** NVIDIA platform implementation

**Rationale:** Optimizes multi-GPU collective communication such as AllReduce for training and inference.

**Option analysis:**

- **A — Incorrect:** NVIDIA DCGM. Provides data-center GPU health, utilization, memory, error telemetry, and diagnostics.
- **B — Incorrect:** Triton Inference Server. Provides inference serving, scheduling, and batching for supported model backends.
- **C — Incorrect:** NVIDIA GPU Operator. Automates supported GPU driver, device plugin, and related operational component management in Kubernetes.
- **D — Correct:** NCCL collective communication. Optimizes multi-GPU collective communication such as AllReduce for training and inference.

---

### NCP-AAI-053

A team wants to replace one search provider without rewriting agent planning logic. Which design?

- **A.** DAG orchestration
- **B.** Policy enforcement layer
- **C.** Finite-state machine
- **D.** Tool abstraction interface

**Answer: D. Tool abstraction interface**

**Domain:** Agent architecture and design

**Rationale:** Separates business capabilities from model-specific integrations through stable input and output contracts.

**Option analysis:**

- **A — Incorrect:** DAG orchestration. Expresses prerequisites and parallelizable work as an acyclic dependency graph.
- **B — Incorrect:** Policy enforcement layer. Checks permissions and permitted actions outside the LLM, rejecting requests or routing them to approval.
- **C — Incorrect:** Finite-state machine. Defines valid states and transitions, rejecting invalid progression and tracking lifecycle state.
- **D — Correct:** Tool abstraction interface. Separates business capabilities from model-specific integrations through stable input and output contracts.

---

### NCP-AAI-054

A system must select a cheap FAQ path or a complex reasoning path based on detected intent. What architecture?

- **A.** Deterministic workflow
- **B.** Single tool-using agent
- **C.** Router architecture
- **D.** Parallel fan-out and aggregation

**Answer: C. Router architecture**

**Domain:** Agent architecture and design

**Rationale:** Routes requests to appropriate specialist paths or models, avoiding unnecessary execution.

**Option analysis:**

- **A — Incorrect:** Deterministic workflow. Uses fixed steps and branching rules for predictable tasks that do not require high autonomy.
- **B — Incorrect:** Single tool-using agent. Lets one agent select tools toward a goal with low coordination overhead for simple tasks.
- **C — Correct:** Router architecture. Routes requests to appropriate specialist paths or models, avoiding unnecessary execution.
- **D — Incorrect:** Parallel fan-out and aggregation. Executes independent tasks concurrently and aggregates results to reduce critical-path latency.

---

### NCP-AAI-055

A team needs to tune retrieval k, temperature and prompt variants systematically. Which technique?

- **A.** Golden evaluation dataset
- **B.** Calibrated LLM-as-judge
- **C.** Hyperparameter or prompt sweep
- **D.** Online randomized A/B test

**Answer: C. Hyperparameter or prompt sweep**

**Domain:** Evaluation and tuning

**Rationale:** Compares candidate parameters or prompts against a fixed evaluation dataset to optimize quality, cost, and latency.

**Option analysis:**

- **A — Incorrect:** Golden evaluation dataset. Maintains reviewed representative requests, expected outcomes, and evidence for repeatable comparison.
- **B — Incorrect:** Calibrated LLM-as-judge. Fixes judge prompts and rubrics and compares judgments with human review to assess bias and reliability.
- **C — Correct:** Hyperparameter or prompt sweep. Compares candidate parameters or prompts against a fixed evaluation dataset to optimize quality, cost, and latency.
- **D — Incorrect:** Online randomized A/B test. Randomly assigns comparable real users to variants to measure actual service impact.

---

### NCP-AAI-056

A Kubernetes agent service must run only on nodes with available compatible GPUs. Which capability?

- **A.** Priority and fair scheduling
- **B.** Backpressure and bounded queues
- **C.** GPU-aware orchestration
- **D.** Horizontal replication

**Answer: C. GPU-aware orchestration**

**Domain:** Deployment and scaling

**Rationale:** Schedules containers based on accelerator resource requests, isolation, and topology constraints.

**Option analysis:**

- **A — Incorrect:** Priority and fair scheduling. Allocates resources by job priority and prevents one workload or tenant from monopolizing capacity.
- **B — Incorrect:** Backpressure and bounded queues. Bounds queues and delays or rejects excess work to prevent unbounded memory growth and latency.
- **C — Correct:** GPU-aware orchestration. Schedules containers based on accelerator resource requests, isolation, and topology constraints.
- **D — Incorrect:** Horizontal replication. Replicates independent model instances to increase throughput and availability.

---

### NCP-AAI-057

An invoice process always checks schema, calculates tax and submits for approval in a fixed order. What design minimizes unpredictability?

- **A.** Deterministic workflow
- **B.** Router architecture
- **C.** Parallel fan-out and aggregation
- **D.** Supervisor-worker architecture

**Answer: A. Deterministic workflow**

**Domain:** Agent architecture and design

**Rationale:** Uses fixed steps and branching rules for predictable tasks that do not require high autonomy.

**Option analysis:**

- **A — Correct:** Deterministic workflow. Uses fixed steps and branching rules for predictable tasks that do not require high autonomy.
- **B — Incorrect:** Router architecture. Routes requests to appropriate specialist paths or models, avoiding unnecessary execution.
- **C — Incorrect:** Parallel fan-out and aggregation. Executes independent tasks concurrently and aggregates results to reduce critical-path latency.
- **D — Incorrect:** Supervisor-worker architecture. Uses a supervisor to distribute tasks to specialists and consolidate and validate their results.

---

### NCP-AAI-058

Team comparisons currently use different handpicked examples. Which asset creates a stable quality baseline?

- **A.** Hyperparameter or prompt sweep
- **B.** Golden evaluation dataset
- **C.** Online randomized A/B test
- **D.** Offline regression evaluation

**Answer: B. Golden evaluation dataset**

**Domain:** Evaluation and tuning

**Rationale:** Maintains reviewed representative requests, expected outcomes, and evidence for repeatable comparison.

**Option analysis:**

- **A — Incorrect:** Hyperparameter or prompt sweep. Compares candidate parameters or prompts against a fixed evaluation dataset to optimize quality, cost, and latency.
- **B — Correct:** Golden evaluation dataset. Maintains reviewed representative requests, expected outcomes, and evidence for repeatable comparison.
- **C — Incorrect:** Online randomized A/B test. Randomly assigns comparable real users to variants to measure actual service impact.
- **D — Incorrect:** Offline regression evaluation. Tests fixed historical cases after a change to detect regressions in previously working behavior.

---

### NCP-AAI-059

A RAG answer invents details absent from retrieved evidence. Which measure catches this?

- **A.** Groundedness
- **B.** Cost per successful task
- **C.** End-to-end latency
- **D.** Task success rate

**Answer: A. Groundedness**

**Domain:** Evaluation and tuning

**Rationale:** Measures whether factual claims in an answer are supported by retrieved or supplied evidence.

**Option analysis:**

- **A — Correct:** Groundedness. Measures whether factual claims in an answer are supported by retrieved or supplied evidence.
- **B — Incorrect:** Cost per successful task. Relates model, tool, and compute costs to successfully completed tasks.
- **C — Incorrect:** End-to-end latency. Measures the full elapsed time from user request to final result, including planning, tools, and inference.
- **D — Incorrect:** Task success rate. Measures the fraction of requested objectives that are completed according to defined success criteria.

---

### NCP-AAI-060

The team needs early detection of unavailable tool APIs before admitting requests. What monitoring?

- **A.** Distributed tracing
- **B.** Token and step budget alert
- **C.** Dependency health checks
- **D.** Incident runbook

**Answer: C. Dependency health checks**

**Domain:** Run, monitor and maintain

**Rationale:** Checks the availability, connectivity, and readiness of retrieval, data, and model dependencies.

**Option analysis:**

- **A — Incorrect:** Distributed tracing. Correlates per-request agent, tool, retrieval, and model calls to identify bottlenecks and failures.
- **B — Incorrect:** Token and step budget alert. Tracks calls, tokens, and execution time to detect unexpected loops or cost increases.
- **C — Correct:** Dependency health checks. Checks the availability, connectivity, and readiness of retrieval, data, and model dependencies.
- **D — Incorrect:** Incident runbook. Documents diagnostics, mitigation, responsible owners, and rollback steps for consistent incident response.

---

### NCP-AAI-061

A deleted source document should also disappear from retrieval without rebuilding unrelated entries. What approach?

- **A.** Source provenance metadata
- **B.** Incremental index updates
- **C.** Version-consistent embeddings
- **D.** Chunk overlap

**Answer: B. Incremental index updates**

**Domain:** Knowledge integration and data handling

**Rationale:** Detects changed, added, or deleted documents and updates affected records while maintaining consistency.

**Option analysis:**

- **A — Incorrect:** Source provenance metadata. Associates chunks with source identifiers, versions, locations, and ingestion timestamps for traceable evidence.
- **B — Correct:** Incremental index updates. Detects changed, added, or deleted documents and updates affected records while maintaining consistency.
- **C — Incorrect:** Version-consistent embeddings. Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.
- **D — Incorrect:** Chunk overlap. Duplicates some boundary text in adjacent chunks to preserve local context; excessive overlap increases cost.

---

### NCP-AAI-062

All tool requests must be independently checked against organizational policy before execution. Where should that happen?

- **A.** Tool abstraction interface
- **B.** Bounded agent loop
- **C.** Policy enforcement layer
- **D.** DAG orchestration

**Answer: C. Policy enforcement layer**

**Domain:** Agent architecture and design

**Rationale:** Checks permissions and permitted actions outside the LLM, rejecting requests or routing them to approval.

**Option analysis:**

- **A — Incorrect:** Tool abstraction interface. Separates business capabilities from model-specific integrations through stable input and output contracts.
- **B — Incorrect:** Bounded agent loop. Sets maximum steps, time, cost, and explicit termination conditions to prevent indefinite looping.
- **C — Correct:** Policy enforcement layer. Checks permissions and permitted actions outside the LLM, rejecting requests or routing them to approval.
- **D — Incorrect:** DAG orchestration. Expresses prerequisites and parallelizable work as an acyclic dependency graph.

---

### NCP-AAI-063

Thousands of reversible suggestions run without individual approval while staff monitor exceptions. What governance approach?

- **A.** Pause or kill switch
- **B.** Human approval before execution
- **C.** Reviewer evidence panel
- **D.** Human-on-the-loop monitoring

**Answer: D. Human-on-the-loop monitoring**

**Domain:** Human-AI interaction and oversight

**Rationale:** Allows low-risk automation while supervisors monitor outcomes and intervene on exceptions.

**Option analysis:**

- **A — Incorrect:** Pause or kill switch. Provides operators an independent way to quickly stop unsafe behavior, preserving state and enabling recovery.
- **B — Incorrect:** Human approval before execution. Requires an accountable human to approve the specific action and its impact before high-impact or irreversible execution.
- **C — Incorrect:** Reviewer evidence panel. Displays evidence, proposed actions, risks, and alternatives so a reviewer can make an informed decision.
- **D — Correct:** Human-on-the-loop monitoring. Allows low-risk automation while supervisors monitor outcomes and intervene on exceptions.

---

### NCP-AAI-064

A model-serving platform requires configurable model repositories and inference scheduling. Which server technology?

- **A.** NVIDIA GPU Operator
- **B.** Multi-Instance GPU (MIG)
- **C.** NCCL collective communication
- **D.** Triton Inference Server

**Answer: D. Triton Inference Server**

**Domain:** NVIDIA platform implementation

**Rationale:** Provides inference serving, scheduling, and batching for supported model backends.

**Option analysis:**

- **A — Incorrect:** NVIDIA GPU Operator. Automates supported GPU driver, device plugin, and related operational component management in Kubernetes.
- **B — Incorrect:** Multi-Instance GPU (MIG). Partitions supported GPUs into instances with isolated memory and compute; verify hardware and configuration support.
- **C — Incorrect:** NCCL collective communication. Optimizes multi-GPU collective communication such as AllReduce for training and inference.
- **D — Correct:** Triton Inference Server. Provides inference serving, scheduling, and batching for supported model backends.

---

### NCP-AAI-065

A conversational app needs configurable policy rails for unsafe or out-of-scope turns. Which NVIDIA toolkit?

- **A.** NeMo Guardrails
- **B.** NeMo Agent Toolkit
- **C.** NeMo Retriever
- **D.** TensorRT-LLM

**Answer: A. NeMo Guardrails**

**Domain:** NVIDIA platform implementation

**Rationale:** Provides conversation and tool-flow guardrails; independent authorization remains necessary.

**Option analysis:**

- **A — Correct:** NeMo Guardrails. Provides conversation and tool-flow guardrails; independent authorization remains necessary.
- **B — Incorrect:** NeMo Agent Toolkit. Connects agent frameworks and supports capabilities such as workflow evaluation and profiling according to version.
- **C — Incorrect:** NeMo Retriever. Provides NVIDIA retrieval components for supported embedding, reranking, and information extraction workflows.
- **D — Incorrect:** TensorRT-LLM. Provides LLM inference engine optimization and efficient execution on supported NVIDIA GPUs.

---

### NCP-AAI-066

Dense results are semantically good but miss exact identifiers; sparse search misses paraphrases. What combined method?

- **A.** Hybrid retrieval
- **B.** Sparse keyword retrieval
- **C.** Cross-encoder reranking
- **D.** Dense vector retrieval

**Answer: A. Hybrid retrieval**

**Domain:** Knowledge integration and data handling

**Rationale:** Combines lexical and vector retrieval signals to capture exact matches and semantic similarity.

**Option analysis:**

- **A — Correct:** Hybrid retrieval. Combines lexical and vector retrieval signals to capture exact matches and semantic similarity.
- **B — Incorrect:** Sparse keyword retrieval. Retrieves exact codes, names, and rare terms through token-based search such as BM25.
- **C — Incorrect:** Cross-encoder reranking. Reranks initial candidates with a deeper query-document relevance model at additional compute cost.
- **D — Incorrect:** Dense vector retrieval. Retrieves semantically similar items in embedding space even without exact term matches.

---

### NCP-AAI-067

A response is fully supported by documents but discusses an unrelated policy. Which quality dimension is low?

- **A.** Answer relevance
- **B.** Precision@k
- **C.** Mean reciprocal rank
- **D.** Retrieval-generation ablation

**Answer: A. Answer relevance**

**Domain:** Evaluation and tuning

**Rationale:** Measures how directly the response addresses the question actually asked.

**Option analysis:**

- **A — Correct:** Answer relevance. Measures how directly the response addresses the question actually asked.
- **B — Incorrect:** Precision@k. Measures the proportion of retrieved items in the top k that are relevant.
- **C — Incorrect:** Mean reciprocal rank. Averages the inverse rank of the first relevant result, rewarding earlier relevant hits.
- **D — Incorrect:** Retrieval-generation ablation. Controls retrieval or generation while varying the other component to isolate the cause of quality failures.

---

### NCP-AAI-068

A user requests removal of stored preferences, including retrieval-accessible copies where applicable. Which policy should govern it?

- **A.** Data retention and deletion policy
- **B.** Audit logging with redaction
- **C.** Prompt injection defense in depth
- **D.** Bias and impact assessment

**Answer: A. Data retention and deletion policy**

**Domain:** Safety, ethics and compliance

**Rationale:** Limits storage to approved purposes and periods and provides deletion, correction, and audit procedures.

**Option analysis:**

- **A — Correct:** Data retention and deletion policy. Limits storage to approved purposes and periods and provides deletion, correction, and audit procedures.
- **B — Incorrect:** Audit logging with redaction. Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.
- **C — Incorrect:** Prompt injection defense in depth. Combines trust boundaries, input screening, limited tools, and output/execution policies; a prompt alone cannot fully prevent attacks.
- **D — Incorrect:** Bias and impact assessment. Evaluates performance and adverse impact across relevant groups and use contexts, then mitigates identified issues.

---

### NCP-AAI-069

Important context spans two adjacent chunks and is lost at the boundary. What technique may help?

- **A.** Chunk overlap
- **B.** Version-consistent embeddings
- **C.** Incremental index updates
- **D.** Structure-aware chunking

**Answer: A. Chunk overlap**

**Domain:** Knowledge integration and data handling

**Rationale:** Duplicates some boundary text in adjacent chunks to preserve local context; excessive overlap increases cost.

**Option analysis:**

- **A — Correct:** Chunk overlap. Duplicates some boundary text in adjacent chunks to preserve local context; excessive overlap increases cost.
- **B — Incorrect:** Version-consistent embeddings. Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.
- **C — Incorrect:** Incremental index updates. Detects changed, added, or deleted documents and updates affected records while maintaining consistency.
- **D — Incorrect:** Structure-aware chunking. Chunks by meaningful document units such as headings, paragraphs, and tables to preserve context.

---

### NCP-AAI-070

A regulator requires evidence of who authorized a tool action without storing raw access tokens. What logging design?

- **A.** Audit logging with redaction
- **B.** Bias and impact assessment
- **C.** Data retention and deletion policy
- **D.** External authorization checks

**Answer: A. Audit logging with redaction**

**Domain:** Safety, ethics and compliance

**Rationale:** Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.

**Option analysis:**

- **A — Correct:** Audit logging with redaction. Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.
- **B — Incorrect:** Bias and impact assessment. Evaluates performance and adverse impact across relevant groups and use contexts, then mitigates identified issues.
- **C — Incorrect:** Data retention and deletion policy. Limits storage to approved purposes and periods and provides deletion, correction, and audit procedures.
- **D — Incorrect:** External authorization checks. Enforces user, resource, and action permissions separately from model-generated decisions.

---

### NCP-AAI-071

A team wants to turn reviewed user complaints into regression tests. What feedback workflow?

- **A.** Feedback capture and triage
- **B.** Accessible interaction design
- **C.** User correction and undo
- **D.** Transparent action preview

**Answer: A. Feedback capture and triage**

**Domain:** Human-AI interaction and oversight

**Rationale:** Captures feedback and failures, triages type and severity, and feeds reviewed examples into improvements.

**Option analysis:**

- **A — Correct:** Feedback capture and triage. Captures feedback and failures, triages type and severity, and feeds reviewed examples into improvements.
- **B — Incorrect:** Accessible interaction design. Supports users with different abilities, languages, and devices by making status and errors perceivable.
- **C — Incorrect:** User correction and undo. Lets users correct inaccurate inputs or memories and revise or undo reversible outcomes.
- **D — Incorrect:** Transparent action preview. Shows the proposed action, target, and side effects before execution for user verification.

---

### NCP-AAI-072

A tool call must conform to required fields and enums before any business operation. What control?

- **A.** Structured tool error handling
- **B.** Timeout and circuit breaker
- **C.** Scoped tool credentials
- **D.** JSON schema validation

**Answer: D. JSON schema validation**

**Domain:** Agent development

**Rationale:** Validates tool argument types, required fields, and allowed values before execution.

**Option analysis:**

- **A — Incorrect:** Structured tool error handling. Distinguishes transient and permanent failures with explicit error states to support recovery or termination.
- **B — Incorrect:** Timeout and circuit breaker. Limits dependency wait time and temporarily blocks calls to repeatedly failing services.
- **C — Incorrect:** Scoped tool credentials. Applies least privilege to each tool so an agent cannot exercise excessive permissions.
- **D — Correct:** JSON schema validation. Validates tool argument types, required fields, and allowed values before execution.

---

### NCP-AAI-073

A development team needs repeatable tests for attempts to bypass tool policies. What corpus?

- **A.** Adversarial test corpus
- **B.** Mock tools
- **C.** End-to-end scenario test
- **D.** Contract tests

**Answer: A. Adversarial test corpus**

**Domain:** Agent development

**Rationale:** Includes injection, authorization bypass, and boundary cases to evaluate safety policy weaknesses.

**Option analysis:**

- **A — Correct:** Adversarial test corpus. Includes injection, authorization bypass, and boundary cases to evaluate safety policy weaknesses.
- **B — Incorrect:** Mock tools. Controls mock tool responses to test call logic and failure paths without external systems.
- **C — Incorrect:** End-to-end scenario test. Exercises the complete journey from the user requirement through tool execution to the final result.
- **D — Incorrect:** Contract tests. Verifies input-output compatibility against the interface contract on both implementation sides.

---

### NCP-AAI-074

Users frequently search exact error codes and product identifiers. Which retrieval method directly matches terms?

- **A.** Cross-encoder reranking
- **B.** Sparse keyword retrieval
- **C.** Metadata filtering
- **D.** Dense vector retrieval

**Answer: B. Sparse keyword retrieval**

**Domain:** Knowledge integration and data handling

**Rationale:** Retrieves exact codes, names, and rare terms through token-based search such as BM25.

**Option analysis:**

- **A — Incorrect:** Cross-encoder reranking. Reranks initial candidates with a deeper query-document relevance model at additional compute cost.
- **B — Correct:** Sparse keyword retrieval. Retrieves exact codes, names, and rare terms through token-based search such as BM25.
- **C — Incorrect:** Metadata filtering. Constrains retrieval candidates by dates, tenant, permissions, or other metadata.
- **D — Incorrect:** Dense vector retrieval. Retrieves semantically similar items in embedding space even without exact term matches.

---

### NCP-AAI-075

The retrieval service returns no reliable results for a critical question. Which response behavior is safest?

- **A.** Retrieval with citations
- **B.** Query rewriting
- **C.** Abstention on insufficient evidence
- **D.** Knowledge graph traversal

**Answer: C. Abstention on insufficient evidence**

**Domain:** Knowledge integration and data handling

**Rationale:** Acknowledges insufficient evidence or asks for more information instead of inventing facts.

**Option analysis:**

- **A — Incorrect:** Retrieval with citations. Connects retrieved passages to verifiable source identifiers and checks that claims are supported.
- **B — Incorrect:** Query rewriting. Clarifies the retrieval query while retaining original user intent and constraints.
- **C — Correct:** Abstention on insufficient evidence. Acknowledges insufficient evidence or asks for more information instead of inventing facts.
- **D — Incorrect:** Knowledge graph traversal. Traverses explicit entities and relationships to answer linked or multi-hop questions.

---

### NCP-AAI-076

A team wants to verify recovery when one specialist goes offline mid-workflow. What technique?

- **A.** Contract tests
- **B.** Mock tools
- **C.** Fault injection
- **D.** End-to-end scenario test

**Answer: C. Fault injection**

**Domain:** Agent development

**Rationale:** Introduces controlled test-environment failures to verify timeouts, fallbacks, retries, and recovery.

**Option analysis:**

- **A — Incorrect:** Contract tests. Verifies input-output compatibility against the interface contract on both implementation sides.
- **B — Incorrect:** Mock tools. Controls mock tool responses to test call logic and failure paths without external systems.
- **C — Correct:** Fault injection. Introduces controlled test-environment failures to verify timeouts, fallbacks, retries, and recovery.
- **D — Incorrect:** End-to-end scenario test. Exercises the complete journey from the user requirement through tool execution to the final result.

---

### NCP-AAI-077

A planner needs earlier tool results within a single ongoing task, but not across future sessions. Which memory type?

- **A.** Context summarization
- **B.** Short-term working memory
- **C.** Memory expiration and correction
- **D.** Persistent episodic memory

**Answer: B. Short-term working memory**

**Domain:** Cognition, planning and memory

**Rationale:** Stores intermediate state and results needed only during the current task or session.

**Option analysis:**

- **A — Incorrect:** Context summarization. Compresses long history to fit context limits while checking preservation of important facts and uncertainty.
- **B — Correct:** Short-term working memory. Stores intermediate state and results needed only during the current task or session.
- **C — Incorrect:** Memory expiration and correction. Expires, corrects, or deletes obsolete and inaccurate memory to maintain consistency and privacy.
- **D — Incorrect:** Persistent episodic memory. Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.

---

### NCP-AAI-078

A downstream parser expects a JSON object with fixed fields; prose causes failures. What output design?

- **A.** Constrained structured output
- **B.** Few-shot examples
- **C.** System instruction separation
- **D.** Prompt templates with variables

**Answer: A. Constrained structured output**

**Domain:** Agent development

**Rationale:** Uses supported structured generation and independent validation to meet a parseable output contract.

**Option analysis:**

- **A — Correct:** Constrained structured output. Uses supported structured generation and independent validation to meet a parseable output contract.
- **B — Incorrect:** Few-shot examples. Includes representative input and output demonstrations in context to guide behavior and format.
- **C — Incorrect:** System instruction separation. Separates trusted instructions from untrusted user and retrieved data, with external policy enforcement.
- **D — Incorrect:** Prompt templates with variables. Separates fixed instruction structure from validated dynamic inputs for reuse and version management.

---

### NCP-AAI-079

A burst must not overload downstream tools; the service should reject or delay excess work predictably. What pattern?

- **A.** Capacity planning based on load tests
- **B.** Backpressure and bounded queues
- **C.** GPU-aware orchestration
- **D.** Priority and fair scheduling

**Answer: B. Backpressure and bounded queues**

**Domain:** Deployment and scaling

**Rationale:** Bounds queues and delays or rejects excess work to prevent unbounded memory growth and latency.

**Option analysis:**

- **A — Incorrect:** Capacity planning based on load tests. Estimates required servers based on representative input lengths, concurrency, GPU memory, and measured throughput.
- **B — Correct:** Backpressure and bounded queues. Bounds queues and delays or rejects excess work to prevent unbounded memory growth and latency.
- **C — Incorrect:** GPU-aware orchestration. Schedules containers based on accelerator resource requests, isolation, and topology constraints.
- **D — Incorrect:** Priority and fair scheduling. Allocates resources by job priority and prevents one workload or tenant from monopolizing capacity.

---

### NCP-AAI-080

Users need to submit a long report request, disconnect, and retrieve results later. Which pattern?

- **A.** Multimodal model
- **B.** Asynchronous job API
- **C.** Streaming UI integration
- **D.** OCR and layout extraction

**Answer: B. Asynchronous job API**

**Domain:** Agent development

**Rationale:** Issues job identifiers for long-running tasks and provides separate status queries or completion notifications.

**Option analysis:**

- **A — Incorrect:** Multimodal model. Processes multiple input modalities, such as text and images, jointly.
- **B — Correct:** Asynchronous job API. Issues job identifiers for long-running tasks and provides separate status queries or completion notifications.
- **C — Incorrect:** Streaming UI integration. Delivers tokens or progress events incrementally and clearly displays partial responses and errors.
- **D — Incorrect:** OCR and layout extraction. Extracts searchable text and structure from scanned images for retrieval and analysis.

---

### NCP-AAI-081

A tool returns ambiguous free-text errors; the agent retries permanent validation failures. What should change?

- **A.** JSON schema validation
- **B.** Structured tool error handling
- **C.** Scoped tool credentials
- **D.** Timeout and circuit breaker

**Answer: B. Structured tool error handling**

**Domain:** Agent development

**Rationale:** Distinguishes transient and permanent failures with explicit error states to support recovery or termination.

**Option analysis:**

- **A — Incorrect:** JSON schema validation. Validates tool argument types, required fields, and allowed values before execution.
- **B — Correct:** Structured tool error handling. Distinguishes transient and permanent failures with explicit error states to support recovery or termination.
- **C — Incorrect:** Scoped tool credentials. Applies least privilege to each tool so an agent cannot exercise excessive permissions.
- **D — Incorrect:** Timeout and circuit breaker. Limits dependency wait time and temporarily blocks calls to repeatedly failing services.

---

### NCP-AAI-082

A retrieval system cannot index scanned text because the PDF has no text layer. What preprocessing?

- **A.** Streaming UI integration
- **B.** OCR and layout extraction
- **C.** Asynchronous job API
- **D.** Multimodal model

**Answer: B. OCR and layout extraction**

**Domain:** Agent development

**Rationale:** Extracts searchable text and structure from scanned images for retrieval and analysis.

**Option analysis:**

- **A — Incorrect:** Streaming UI integration. Delivers tokens or progress events incrementally and clearly displays partial responses and errors.
- **B — Correct:** OCR and layout extraction. Extracts searchable text and structure from scanned images for retrieval and analysis.
- **C — Incorrect:** Asynchronous job API. Issues job identifiers for long-running tasks and provides separate status queries or completion notifications.
- **D — Incorrect:** Multimodal model. Processes multiple input modalities, such as text and images, jointly.

---

### NCP-AAI-083

A high-value analysis benefits from independent critiques before a final reasoned verdict. Which coordination method?

- **A.** Debate with independent judge
- **B.** Hierarchical delegation
- **C.** Shared blackboard state
- **D.** Conflict resolution and ownership

**Answer: A. Debate with independent judge**

**Domain:** Agent architecture and design

**Rationale:** Compares candidate answers and critiques to improve quality, while requiring independent verification and cost control.

**Option analysis:**

- **A — Correct:** Debate with independent judge. Compares candidate answers and critiques to improve quality, while requiring independent verification and cost control.
- **B — Incorrect:** Hierarchical delegation. Recursively decomposes complex goals, limiting each delegate's responsibility and task scope.
- **C — Incorrect:** Shared blackboard state. Lets several agents read common task state and write coordinated results to a shared workspace.
- **D — Incorrect:** Conflict resolution and ownership. Assigns write ownership and uses locking, version checks, or arbitration to prevent conflicting updates.

---

### NCP-AAI-084

Repeated full conversation history makes requests expensive. How can past turns be compacted while retaining key facts?

- **A.** Semantic knowledge store
- **B.** Persistent episodic memory
- **C.** Context summarization
- **D.** Memory expiration and correction

**Answer: C. Context summarization**

**Domain:** Cognition, planning and memory

**Rationale:** Compresses long history to fit context limits while checking preservation of important facts and uncertainty.

**Option analysis:**

- **A — Incorrect:** Semantic knowledge store. Stores reusable factual or document knowledge for retrieval rather than personal episode histories.
- **B — Incorrect:** Persistent episodic memory. Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.
- **C — Correct:** Context summarization. Compresses long history to fit context limits while checking preservation of important facts and uncertainty.
- **D — Incorrect:** Memory expiration and correction. Expires, corrects, or deletes obsolete and inaccurate memory to maintain consistency and privacy.

---

### NCP-AAI-085

A nonessential recommendation tool fails; core search must remain available with reduced features. What pattern?

- **A.** Stateless frontend with external session state
- **B.** Graceful degradation
- **C.** Versioned rollback
- **D.** Canary rollout

**Answer: B. Graceful degradation**

**Domain:** Deployment and scaling

**Rationale:** Preserves safe core functionality when optional components fail.

**Option analysis:**

- **A — Incorrect:** Stateless frontend with external session state. Stores session state externally so requests can move between independently scalable replicas.
- **B — Correct:** Graceful degradation. Preserves safe core functionality when optional components fail.
- **C — Incorrect:** Versioned rollback. Preserves versioned known-good models, prompts, and tool configuration for restoration.
- **D — Incorrect:** Canary rollout. Evaluates a new version on a small live-traffic percentage, expanding gradually when metrics are acceptable.

---

### NCP-AAI-086

An agent framework needs a standardized way to discover and invoke tools exposed by compatible servers. Which protocol?

- **A.** Model Context Protocol (MCP)
- **B.** Event-driven messaging
- **C.** Synchronous request-response
- **D.** Correlation identifiers

**Answer: A. Model Context Protocol (MCP)**

**Domain:** Agent architecture and design

**Rationale:** Standardizes client-server connections for tools, resources, and context; authentication and authorization must still be enforced.

**Option analysis:**

- **A — Correct:** Model Context Protocol (MCP). Standardizes client-server connections for tools, resources, and context; authentication and authorization must still be enforced.
- **B — Incorrect:** Event-driven messaging. Decouples producers and consumers using asynchronous events; handle duplicates, ordering, and retries.
- **C — Incorrect:** Synchronous request-response. Requires the caller to wait for an immediate response, making long-running operations less suitable.
- **D — Incorrect:** Correlation identifiers. Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.

---

### NCP-AAI-087

A weekend failure exposes uncertainty about who disables a risky tool and how. What artifact is missing?

- **A.** Distributed tracing
- **B.** Operational SLO and error budget
- **C.** Token and step budget alert
- **D.** Incident runbook

**Answer: D. Incident runbook**

**Domain:** Run, monitor and maintain

**Rationale:** Documents diagnostics, mitigation, responsible owners, and rollback steps for consistent incident response.

**Option analysis:**

- **A — Incorrect:** Distributed tracing. Correlates per-request agent, tool, retrieval, and model calls to identify bottlenecks and failures.
- **B — Incorrect:** Operational SLO and error budget. Defines success and latency targets and tolerated failure budgets to guide release and incident priorities.
- **C — Incorrect:** Token and step budget alert. Tracks calls, tokens, and execution time to detect unexpected loops or cost increases.
- **D — Correct:** Incident runbook. Documents diagnostics, mitigation, responsible owners, and rollback steps for consistent incident response.

---

### NCP-AAI-088

The primary bottleneck is document retrieval relevance rather than token generation. Which NVIDIA retrieval family should be evaluated?

- **A.** NVIDIA NIM
- **B.** NeMo Guardrails
- **C.** TensorRT-LLM
- **D.** NeMo Retriever

**Answer: D. NeMo Retriever**

**Domain:** NVIDIA platform implementation

**Rationale:** Provides NVIDIA retrieval components for supported embedding, reranking, and information extraction workflows.

**Option analysis:**

- **A — Incorrect:** NVIDIA NIM. Packages supported models as optimized inference microservices with standard APIs; verify hardware, model, and version support.
- **B — Incorrect:** NeMo Guardrails. Provides conversation and tool-flow guardrails; independent authorization remains necessary.
- **C — Incorrect:** TensorRT-LLM. Provides LLM inference engine optimization and efficient execution on supported NVIDIA GPUs.
- **D — Correct:** NeMo Retriever. Provides NVIDIA retrieval components for supported embedding, reranking, and information extraction workflows.

---

### NCP-AAI-089

A benchmark checks whether each scripted user objective was achieved. What metric summarizes the cases?

- **A.** Groundedness
- **B.** End-to-end latency
- **C.** Task success rate
- **D.** Tool-call accuracy

**Answer: C. Task success rate**

**Domain:** Evaluation and tuning

**Rationale:** Measures the fraction of requested objectives that are completed according to defined success criteria.

**Option analysis:**

- **A — Incorrect:** Groundedness. Measures whether factual claims in an answer are supported by retrieved or supplied evidence.
- **B — Incorrect:** End-to-end latency. Measures the full elapsed time from user request to final result, including planning, tools, and inference.
- **C — Correct:** Task success rate. Measures the fraction of requested objectives that are completed according to defined success criteria.
- **D — Incorrect:** Tool-call accuracy. Measures correctness of tool selection and argument values.

---

### NCP-AAI-090

A team needs to limit the exposure of an unproven workflow in production. What deployment pattern?

- **A.** Graceful degradation
- **B.** Versioned rollback
- **C.** Stateless frontend with external session state
- **D.** Canary rollout

**Answer: D. Canary rollout**

**Domain:** Deployment and scaling

**Rationale:** Evaluates a new version on a small live-traffic percentage, expanding gradually when metrics are acceptable.

**Option analysis:**

- **A — Incorrect:** Graceful degradation. Preserves safe core functionality when optional components fail.
- **B — Incorrect:** Versioned rollback. Preserves versioned known-good models, prompts, and tool configuration for restoration.
- **C — Incorrect:** Stateless frontend with external session state. Stores session state externally so requests can move between independently scalable replicas.
- **D — Correct:** Canary rollout. Evaluates a new version on a small live-traffic percentage, expanding gradually when metrics are acceptable.

---

### NCP-AAI-091

A context window can only hold eight chunks; the proportion of useful retrieved chunks matters. What metric?

- **A.** Mean reciprocal rank
- **B.** Recall@k
- **C.** Retrieval-generation ablation
- **D.** Precision@k

**Answer: D. Precision@k**

**Domain:** Evaluation and tuning

**Rationale:** Measures the proportion of retrieved items in the top k that are relevant.

**Option analysis:**

- **A — Incorrect:** Mean reciprocal rank. Averages the inverse rank of the first relevant result, rewarding earlier relevant hits.
- **B — Incorrect:** Recall@k. Measures the proportion of all relevant documents or chunks recovered among the top k retrieval results.
- **C — Incorrect:** Retrieval-generation ablation. Controls retrieval or generation while varying the other component to isolate the cause of quality failures.
- **D — Correct:** Precision@k. Measures the proportion of retrieved items in the top k that are relevant.

---

### NCP-AAI-092

A transformer layer's weight matrices must be split across GPUs to fit. Which parallel technique?

- **A.** Continuous batching
- **B.** Tensor parallelism
- **C.** Speculative decoding
- **D.** Quantization

**Answer: B. Tensor parallelism**

**Domain:** Deployment and scaling

**Rationale:** Splits within-layer tensor computations across GPUs while accounting for communication overhead.

**Option analysis:**

- **A — Incorrect:** Continuous batching. Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.
- **B — Correct:** Tensor parallelism. Splits within-layer tensor computations across GPUs while accounting for communication overhead.
- **C — Incorrect:** Speculative decoding. Verifies tokens proposed by a draft model or candidate generator with a target model to accelerate supported decoding.
- **D — Incorrect:** Quantization. Uses reduced numerical precision to improve memory usage and supported hardware performance; validate accuracy.

---

### NCP-AAI-093

An agent produces a report then checks claims against evidence and revises unsupported statements. What strategy?

- **A.** Search over candidate plans
- **B.** Reflection and verification
- **C.** Deterministic constraint solver
- **D.** ReAct-style iterative interaction

**Answer: B. Reflection and verification**

**Domain:** Cognition, planning and memory

**Rationale:** Checks candidate results against criteria and evidence, revising discovered errors; external verification remains important.

**Option analysis:**

- **A — Incorrect:** Search over candidate plans. Compares alternative plans against constraints while bounding exploration cost.
- **B — Correct:** Reflection and verification. Checks candidate results against criteria and evidence, revising discovered errors; external verification remains important.
- **C — Incorrect:** Deterministic constraint solver. Uses a deterministic algorithm to solve or verify hard time, capacity, or mathematical constraints.
- **D — Incorrect:** ReAct-style iterative interaction. Iteratively selects actions based on observations, subject to explicit termination and resource limits.

---

### NCP-AAI-094

An LLM proposes allocations but exact feasibility must be checked against numeric constraints. Which mechanism?

- **A.** ReAct-style iterative interaction
- **B.** Search over candidate plans
- **C.** Deterministic constraint solver
- **D.** Plan-then-execute

**Answer: C. Deterministic constraint solver**

**Domain:** Cognition, planning and memory

**Rationale:** Uses a deterministic algorithm to solve or verify hard time, capacity, or mathematical constraints.

**Option analysis:**

- **A — Incorrect:** ReAct-style iterative interaction. Iteratively selects actions based on observations, subject to explicit termination and resource limits.
- **B — Incorrect:** Search over candidate plans. Compares alternative plans against constraints while bounding exploration cost.
- **C — Correct:** Deterministic constraint solver. Uses a deterministic algorithm to solve or verify hard time, capacity, or mathematical constraints.
- **D — Incorrect:** Plan-then-execute. Structures goals into steps before execution, then revises the plan based on results when necessary.

---

### NCP-AAI-095

A team needs reproducible prompt changes with explicit runtime fields. What should be maintained?

- **A.** Few-shot examples
- **B.** System instruction separation
- **C.** Prompt templates with variables
- **D.** Constrained structured output

**Answer: C. Prompt templates with variables**

**Domain:** Agent development

**Rationale:** Separates fixed instruction structure from validated dynamic inputs for reuse and version management.

**Option analysis:**

- **A — Incorrect:** Few-shot examples. Includes representative input and output demonstrations in context to guide behavior and format.
- **B — Incorrect:** System instruction separation. Separates trusted instructions from untrusted user and retrieved data, with external policy enforcement.
- **C — Correct:** Prompt templates with variables. Separates fixed instruction structure from validated dynamic inputs for reuse and version management.
- **D — Incorrect:** Constrained structured output. Uses supported structured generation and independent validation to meet a parseable output contract.

---

### NCP-AAI-096

An agent starts sending incorrect notifications at scale. What immediate human control should exist?

- **A.** Human escalation on uncertainty
- **B.** Human approval before execution
- **C.** Human-on-the-loop monitoring
- **D.** Pause or kill switch

**Answer: D. Pause or kill switch**

**Domain:** Human-AI interaction and oversight

**Rationale:** Provides operators an independent way to quickly stop unsafe behavior, preserving state and enabling recovery.

**Option analysis:**

- **A — Incorrect:** Human escalation on uncertainty. Escalates to an authorized human when policy, evidence, or permissions are uncertain or the task fails.
- **B — Incorrect:** Human approval before execution. Requires an accountable human to approve the specific action and its impact before high-impact or irreversible execution.
- **C — Incorrect:** Human-on-the-loop monitoring. Allows low-risk automation while supervisors monitor outcomes and intervene on exceptions.
- **D — Correct:** Pause or kill switch. Provides operators an independent way to quickly stop unsafe behavior, preserving state and enabling recovery.

---

### NCP-AAI-097

An agent must find suppliers of components used by a product via explicit relationships. Which knowledge representation?

- **A.** Knowledge graph traversal
- **B.** Query rewriting
- **C.** Abstention on insufficient evidence
- **D.** Structured database tool

**Answer: A. Knowledge graph traversal**

**Domain:** Knowledge integration and data handling

**Rationale:** Traverses explicit entities and relationships to answer linked or multi-hop questions.

**Option analysis:**

- **A — Correct:** Knowledge graph traversal. Traverses explicit entities and relationships to answer linked or multi-hop questions.
- **B — Incorrect:** Query rewriting. Clarifies the retrieval query while retaining original user intent and constraints.
- **C — Incorrect:** Abstention on insufficient evidence. Acknowledges insufficient evidence or asks for more information instead of inventing facts.
- **D — Incorrect:** Structured database tool. Uses authorized database queries or APIs for current structured values and exact aggregates.

---

### NCP-AAI-098

Two agents concurrently modify the same order record and overwrite each other's updates. What is missing?

- **A.** Conflict resolution and ownership
- **B.** Debate with independent judge
- **C.** Shared blackboard state
- **D.** Contract-based messaging

**Answer: A. Conflict resolution and ownership**

**Domain:** Agent architecture and design

**Rationale:** Assigns write ownership and uses locking, version checks, or arbitration to prevent conflicting updates.

**Option analysis:**

- **A — Correct:** Conflict resolution and ownership. Assigns write ownership and uses locking, version checks, or arbitration to prevent conflicting updates.
- **B — Incorrect:** Debate with independent judge. Compares candidate answers and critiques to improve quality, while requiring independent verification and cost control.
- **C — Incorrect:** Shared blackboard state. Lets several agents read common task state and write coordinated results to a shared workspace.
- **D — Incorrect:** Contract-based messaging. Defines structured task and response schemas and versions to clarify intent across agents.

---

### NCP-AAI-099

A user notices the agent saved an incorrect preference. What capability should be available?

- **A.** User correction and undo
- **B.** Accessible interaction design
- **C.** Transparent action preview
- **D.** Uncertainty and limitation disclosure

**Answer: A. User correction and undo**

**Domain:** Human-AI interaction and oversight

**Rationale:** Lets users correct inaccurate inputs or memories and revise or undo reversible outcomes.

**Option analysis:**

- **A — Correct:** User correction and undo. Lets users correct inaccurate inputs or memories and revise or undo reversible outcomes.
- **B — Incorrect:** Accessible interaction design. Supports users with different abilities, languages, and devices by making status and errors perceivable.
- **C — Incorrect:** Transparent action preview. Shows the proposed action, target, and side effects before execution for user verification.
- **D — Incorrect:** Uncertainty and limitation disclosure. Communicates factual uncertainty and evidence limits to support informed human judgment.

---

### NCP-AAI-100

A team wants faster generation using draft-and-verify rather than simply reducing output quality. What method?

- **A.** Speculative decoding
- **B.** KV cache
- **C.** Continuous batching
- **D.** Tensor parallelism

**Answer: A. Speculative decoding**

**Domain:** Deployment and scaling

**Rationale:** Verifies tokens proposed by a draft model or candidate generator with a target model to accelerate supported decoding.

**Option analysis:**

- **A — Correct:** Speculative decoding. Verifies tokens proposed by a draft model or candidate generator with a target model to accelerate supported decoding.
- **B — Incorrect:** KV cache. Stores past attention keys and values to avoid repeated computation; memory grows with context and concurrency.
- **C — Incorrect:** Continuous batching. Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.
- **D — Incorrect:** Tensor parallelism. Splits within-layer tensor computations across GPUs while accounting for communication overhead.

---

## Set 3 — 50 questions

### NCP-AAI-101

A semantic retriever misses rare serial-number strings; what complementary approach targets exact text?

- **A.** Hybrid retrieval
- **B.** Sparse keyword retrieval
- **C.** Metadata filtering
- **D.** Dense vector retrieval

**Answer: B. Sparse keyword retrieval**

**Domain:** Knowledge integration and data handling

**Rationale:** Retrieves exact codes, names, and rare terms through token-based search such as BM25.

**Option analysis:**

- **A — Incorrect:** Hybrid retrieval. Combines lexical and vector retrieval signals to capture exact matches and semantic similarity.
- **B — Correct:** Sparse keyword retrieval. Retrieves exact codes, names, and rare terms through token-based search such as BM25.
- **C — Incorrect:** Metadata filtering. Constrains retrieval candidates by dates, tenant, permissions, or other metadata.
- **D — Incorrect:** Dense vector retrieval. Retrieves semantically similar items in embedding space even without exact term matches.

---

### NCP-AAI-102

A tool-rich research workflow may crash after successful expensive subtasks. What enables resumption?

- **A.** Checkpointed workflow state
- **B.** Canary rollout
- **C.** Graceful degradation
- **D.** Versioned rollback

**Answer: A. Checkpointed workflow state**

**Domain:** Deployment and scaling

**Rationale:** Persists long-running workflow progress and completed steps for safe resumption after failure.

**Option analysis:**

- **A — Correct:** Checkpointed workflow state. Persists long-running workflow progress and completed steps for safe resumption after failure.
- **B — Incorrect:** Canary rollout. Evaluates a new version on a small live-traffic percentage, expanding gradually when metrics are acceptable.
- **C — Incorrect:** Graceful degradation. Preserves safe core functionality when optional components fail.
- **D — Incorrect:** Versioned rollback. Preserves versioned known-good models, prompts, and tool configuration for restoration.

---

### NCP-AAI-103

An agent searches, observes results and chooses its next tool based on those observations. Which pattern?

- **A.** Reflection and verification
- **B.** ReAct-style iterative interaction
- **C.** Search over candidate plans
- **D.** Plan-then-execute

**Answer: B. ReAct-style iterative interaction**

**Domain:** Cognition, planning and memory

**Rationale:** Iteratively selects actions based on observations, subject to explicit termination and resource limits.

**Option analysis:**

- **A — Incorrect:** Reflection and verification. Checks candidate results against criteria and evidence, revising discovered errors; external verification remains important.
- **B — Correct:** ReAct-style iterative interaction. Iteratively selects actions based on observations, subject to explicit termination and resource limits.
- **C — Incorrect:** Search over candidate plans. Compares alternative plans against constraints while bounding exploration cost.
- **D — Incorrect:** Plan-then-execute. Structures goals into steps before execution, then revises the plan based on results when necessary.

---

### NCP-AAI-104

The agent cites a policy paragraph that does not support its claim. What quality dimension?

- **A.** Task success rate
- **B.** Groundedness
- **C.** Cost per successful task
- **D.** End-to-end latency

**Answer: B. Groundedness**

**Domain:** Evaluation and tuning

**Rationale:** Measures whether factual claims in an answer are supported by retrieved or supplied evidence.

**Option analysis:**

- **A — Incorrect:** Task success rate. Measures the fraction of requested objectives that are completed according to defined success criteria.
- **B — Correct:** Groundedness. Measures whether factual claims in an answer are supported by retrieved or supplied evidence.
- **C — Incorrect:** Cost per successful task. Relates model, tool, and compute costs to successfully completed tasks.
- **D — Incorrect:** End-to-end latency. Measures the full elapsed time from user request to final result, including planning, tools, and inference.

---

### NCP-AAI-105

Many services use almost identical instructions but differ by language and requested output. What implementation pattern?

- **A.** Few-shot examples
- **B.** Constrained structured output
- **C.** Prompt templates with variables
- **D.** Clarification on ambiguous intent

**Answer: C. Prompt templates with variables**

**Domain:** Agent development

**Rationale:** Separates fixed instruction structure from validated dynamic inputs for reuse and version management.

**Option analysis:**

- **A — Incorrect:** Few-shot examples. Includes representative input and output demonstrations in context to guide behavior and format.
- **B — Incorrect:** Constrained structured output. Uses supported structured generation and independent validation to meet a parseable output contract.
- **C — Correct:** Prompt templates with variables. Separates fixed instruction structure from validated dynamic inputs for reuse and version management.
- **D — Incorrect:** Clarification on ambiguous intent. Asks for clarification when essential input is ambiguous instead of guessing and triggering erroneous actions.

---

### NCP-AAI-106

Independent small inference workloads need isolated slices of a compatible physical GPU. What feature?

- **A.** NVIDIA GPU Operator
- **B.** Multi-Instance GPU (MIG)
- **C.** NCCL collective communication
- **D.** NVIDIA DCGM

**Answer: B. Multi-Instance GPU (MIG)**

**Domain:** NVIDIA platform implementation

**Rationale:** Partitions supported GPUs into instances with isolated memory and compute; verify hardware and configuration support.

**Option analysis:**

- **A — Incorrect:** NVIDIA GPU Operator. Automates supported GPU driver, device plugin, and related operational component management in Kubernetes.
- **B — Correct:** Multi-Instance GPU (MIG). Partitions supported GPUs into instances with isolated memory and compute; verify hardware and configuration support.
- **C — Incorrect:** NCCL collective communication. Optimizes multi-GPU collective communication such as AllReduce for training and inference.
- **D — Incorrect:** NVIDIA DCGM. Provides data-center GPU health, utilization, memory, error telemetry, and diagnostics.

---

### NCP-AAI-107

Variable-length generations leave slots idle when fixed batches wait for the longest request. Which scheduler technique?

- **A.** Continuous batching
- **B.** Tensor parallelism
- **C.** Quantization
- **D.** Speculative decoding

**Answer: A. Continuous batching**

**Domain:** Deployment and scaling

**Rationale:** Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.

**Option analysis:**

- **A — Correct:** Continuous batching. Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.
- **B — Incorrect:** Tensor parallelism. Splits within-layer tensor computations across GPUs while accounting for communication overhead.
- **C — Incorrect:** Quantization. Uses reduced numerical precision to improve memory usage and supported hardware performance; validate accuracy.
- **D — Incorrect:** Speculative decoding. Verifies tokens proposed by a draft model or candidate generator with a target model to accelerate supported decoding.

---

### NCP-AAI-108

A deployment seeks smaller weight storage and lower bandwidth use without removing network layers. What optimization?

- **A.** KV cache
- **B.** Quantization
- **C.** Tensor parallelism
- **D.** Continuous batching

**Answer: B. Quantization**

**Domain:** Deployment and scaling

**Rationale:** Uses reduced numerical precision to improve memory usage and supported hardware performance; validate accuracy.

**Option analysis:**

- **A — Incorrect:** KV cache. Stores past attention keys and values to avoid repeated computation; memory grows with context and concurrency.
- **B — Correct:** Quantization. Uses reduced numerical precision to improve memory usage and supported hardware performance; validate accuracy.
- **C — Incorrect:** Tensor parallelism. Splits within-layer tensor computations across GPUs while accounting for communication overhead.
- **D — Incorrect:** Continuous batching. Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.

---

### NCP-AAI-109

A tool schema change needs verification of previously solved cases without live traffic. Which evaluation?

- **A.** Offline regression evaluation
- **B.** Golden evaluation dataset
- **C.** Hyperparameter or prompt sweep
- **D.** Calibrated LLM-as-judge

**Answer: A. Offline regression evaluation**

**Domain:** Evaluation and tuning

**Rationale:** Tests fixed historical cases after a change to detect regressions in previously working behavior.

**Option analysis:**

- **A — Correct:** Offline regression evaluation. Tests fixed historical cases after a change to detect regressions in previously working behavior.
- **B — Incorrect:** Golden evaluation dataset. Maintains reviewed representative requests, expected outcomes, and evidence for repeatable comparison.
- **C — Incorrect:** Hyperparameter or prompt sweep. Compares candidate parameters or prompts against a fixed evaluation dataset to optimize quality, cost, and latency.
- **D — Incorrect:** Calibrated LLM-as-judge. Fixes judge prompts and rubrics and compares judgments with human review to assess bias and reliability.

---

### NCP-AAI-110

Relevant policy passages are often missing from the top ten retrieved chunks. Which retrieval metric?

- **A.** Mean reciprocal rank
- **B.** Retrieval-generation ablation
- **C.** Recall@k
- **D.** Precision@k

**Answer: C. Recall@k**

**Domain:** Evaluation and tuning

**Rationale:** Measures the proportion of all relevant documents or chunks recovered among the top k retrieval results.

**Option analysis:**

- **A — Incorrect:** Mean reciprocal rank. Averages the inverse rank of the first relevant result, rewarding earlier relevant hits.
- **B — Incorrect:** Retrieval-generation ablation. Controls retrieval or generation while varying the other component to isolate the cause of quality failures.
- **C — Correct:** Recall@k. Measures the proportion of all relevant documents or chunks recovered among the top k retrieval results.
- **D — Incorrect:** Precision@k. Measures the proportion of retrieved items in the top k that are relevant.

---

### NCP-AAI-111

An app receives audio, images and text; each needs different preprocessing. Which routing approach?

- **A.** Streaming UI integration
- **B.** OCR and layout extraction
- **C.** Asynchronous job API
- **D.** Modality-aware routing

**Answer: D. Modality-aware routing**

**Domain:** Agent development

**Rationale:** Selects appropriate preprocessing and model paths for input types and tasks, such as image, speech, or text.

**Option analysis:**

- **A — Incorrect:** Streaming UI integration. Delivers tokens or progress events incrementally and clearly displays partial responses and errors.
- **B — Incorrect:** OCR and layout extraction. Extracts searchable text and structure from scanned images for retrieval and analysis.
- **C — Incorrect:** Asynchronous job API. Issues job identifiers for long-running tasks and provides separate status queries or completion notifications.
- **D — Correct:** Modality-aware routing. Selects appropriate preprocessing and model paths for input types and tasks, such as image, speech, or text.

---

### NCP-AAI-112

A grounded summary omits the user's requested action and answers a different question. What should be scored?

- **A.** Retrieval-generation ablation
- **B.** Recall@k
- **C.** Precision@k
- **D.** Answer relevance

**Answer: D. Answer relevance**

**Domain:** Evaluation and tuning

**Rationale:** Measures how directly the response addresses the question actually asked.

**Option analysis:**

- **A — Incorrect:** Retrieval-generation ablation. Controls retrieval or generation while varying the other component to isolate the cause of quality failures.
- **B — Incorrect:** Recall@k. Measures the proportion of all relevant documents or chunks recovered among the top k retrieval results.
- **C — Incorrect:** Precision@k. Measures the proportion of retrieved items in the top k that are relevant.
- **D — Correct:** Answer relevance. Measures how directly the response addresses the question actually asked.

---

### NCP-AAI-113

Task execution must terminate when tool-call budget is exhausted even if the model wants to continue. What control?

- **A.** DAG orchestration
- **B.** Policy enforcement layer
- **C.** Bounded agent loop
- **D.** Tool abstraction interface

**Answer: C. Bounded agent loop**

**Domain:** Agent architecture and design

**Rationale:** Sets maximum steps, time, cost, and explicit termination conditions to prevent indefinite looping.

**Option analysis:**

- **A — Incorrect:** DAG orchestration. Expresses prerequisites and parallelizable work as an acyclic dependency graph.
- **B — Incorrect:** Policy enforcement layer. Checks permissions and permitted actions outside the LLM, rejecting requests or routing them to approval.
- **C — Correct:** Bounded agent loop. Sets maximum steps, time, cost, and explicit termination conditions to prevent indefinite looping.
- **D — Incorrect:** Tool abstraction interface. Separates business capabilities from model-specific integrations through stable input and output contracts.

---

### NCP-AAI-114

A text passage begins at the end of one chunk and finishes in the next. What segmentation adjustment preserves local context?

- **A.** Structure-aware chunking
- **B.** Version-consistent embeddings
- **C.** Chunk overlap
- **D.** Source provenance metadata

**Answer: C. Chunk overlap**

**Domain:** Knowledge integration and data handling

**Rationale:** Duplicates some boundary text in adjacent chunks to preserve local context; excessive overlap increases cost.

**Option analysis:**

- **A — Incorrect:** Structure-aware chunking. Chunks by meaningful document units such as headings, paragraphs, and tables to preserve context.
- **B — Incorrect:** Version-consistent embeddings. Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.
- **C — Correct:** Chunk overlap. Duplicates some boundary text in adjacent chunks to preserve local context; excessive overlap increases cost.
- **D — Incorrect:** Source provenance metadata. Associates chunks with source identifiers, versions, locations, and ingestion timestamps for traceable evidence.

---

### NCP-AAI-115

An assistant must retrieve what happened in a prior session, including the sequence of events. What category?

- **A.** Short-term working memory
- **B.** Context summarization
- **C.** Persistent episodic memory
- **D.** Semantic knowledge store

**Answer: C. Persistent episodic memory**

**Domain:** Cognition, planning and memory

**Rationale:** Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.

**Option analysis:**

- **A — Incorrect:** Short-term working memory. Stores intermediate state and results needed only during the current task or session.
- **B — Incorrect:** Context summarization. Compresses long history to fit context limits while checking preservation of important facts and uncertainty.
- **C — Correct:** Persistent episodic memory. Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.
- **D — Incorrect:** Semantic knowledge store. Stores reusable factual or document knowledge for retrieval rather than personal episode histories.

---

### NCP-AAI-116

A new planner unexpectedly invokes the model 30 times instead of three. Which operational guardrail?

- **A.** Token and step budget alert
- **B.** Distributed tracing
- **C.** Operational SLO and error budget
- **D.** Dependency health checks

**Answer: A. Token and step budget alert**

**Domain:** Run, monitor and maintain

**Rationale:** Tracks calls, tokens, and execution time to detect unexpected loops or cost increases.

**Option analysis:**

- **A — Correct:** Token and step budget alert. Tracks calls, tokens, and execution time to detect unexpected loops or cost increases.
- **B — Incorrect:** Distributed tracing. Correlates per-request agent, tool, retrieval, and model calls to identify bottlenecks and failures.
- **C — Incorrect:** Operational SLO and error budget. Defines success and latency targets and tolerated failure budgets to guide release and incident priorities.
- **D — Incorrect:** Dependency health checks. Checks the availability, connectivity, and readiness of retrieval, data, and model dependencies.

---

### NCP-AAI-117

An untrusted webpage tries to override the assistant's instructions. Which security approach treats this as systemic risk?

- **A.** Prompt injection defense in depth
- **B.** Audit logging with redaction
- **C.** External authorization checks
- **D.** Data retention and deletion policy

**Answer: A. Prompt injection defense in depth**

**Domain:** Safety, ethics and compliance

**Rationale:** Combines trust boundaries, input screening, limited tools, and output/execution policies; a prompt alone cannot fully prevent attacks.

**Option analysis:**

- **A — Correct:** Prompt injection defense in depth. Combines trust boundaries, input screening, limited tools, and output/execution policies; a prompt alone cannot fully prevent attacks.
- **B — Incorrect:** Audit logging with redaction. Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.
- **C — Incorrect:** External authorization checks. Enforces user, resource, and action permissions separately from model-generated decisions.
- **D — Incorrect:** Data retention and deletion policy. Limits storage to approved purposes and periods and provides deletion, correction, and audit procedures.

---

### NCP-AAI-118

A low-risk tagging agent can act automatically but supervisors must observe outcomes and stop abnormal behavior. Which model?

- **A.** Reviewer evidence panel
- **B.** Human escalation on uncertainty
- **C.** Human-on-the-loop monitoring
- **D.** Pause or kill switch

**Answer: C. Human-on-the-loop monitoring**

**Domain:** Human-AI interaction and oversight

**Rationale:** Allows low-risk automation while supervisors monitor outcomes and intervene on exceptions.

**Option analysis:**

- **A — Incorrect:** Reviewer evidence panel. Displays evidence, proposed actions, risks, and alternatives so a reviewer can make an informed decision.
- **B — Incorrect:** Human escalation on uncertainty. Escalates to an authorized human when policy, evidence, or permissions are uncertain or the task fails.
- **C — Correct:** Human-on-the-loop monitoring. Allows low-risk automation while supervisors monitor outcomes and intervene on exceptions.
- **D — Incorrect:** Pause or kill switch. Provides operators an independent way to quickly stop unsafe behavior, preserving state and enabling recovery.

---

### NCP-AAI-119

A keyboard-only user must be able to review and reject an agent's suggested action. Which design principle?

- **A.** Transparent action preview
- **B.** User correction and undo
- **C.** Uncertainty and limitation disclosure
- **D.** Accessible interaction design

**Answer: D. Accessible interaction design**

**Domain:** Human-AI interaction and oversight

**Rationale:** Supports users with different abilities, languages, and devices by making status and errors perceivable.

**Option analysis:**

- **A — Incorrect:** Transparent action preview. Shows the proposed action, target, and side effects before execution for user verification.
- **B — Incorrect:** User correction and undo. Lets users correct inaccurate inputs or memories and revise or undo reversible outcomes.
- **C — Incorrect:** Uncertainty and limitation disclosure. Communicates factual uncertainty and evidence limits to support informed human judgment.
- **D — Correct:** Accessible interaction design. Supports users with different abilities, languages, and devices by making status and errors perceivable.

---

### NCP-AAI-120

A long agent task should show incremental progress and partial text in the interface. What integration?

- **A.** OCR and layout extraction
- **B.** Modality-aware routing
- **C.** Streaming UI integration
- **D.** Asynchronous job API

**Answer: C. Streaming UI integration**

**Domain:** Agent development

**Rationale:** Delivers tokens or progress events incrementally and clearly displays partial responses and errors.

**Option analysis:**

- **A — Incorrect:** OCR and layout extraction. Extracts searchable text and structure from scanned images for retrieval and analysis.
- **B — Incorrect:** Modality-aware routing. Selects appropriate preprocessing and model paths for input types and tasks, such as image, speech, or text.
- **C — Correct:** Streaming UI integration. Delivers tokens or progress events incrementally and clearly displays partial responses and errors.
- **D — Incorrect:** Asynchronous job API. Issues job identifiers for long-running tasks and provides separate status queries or completion notifications.

---

### NCP-AAI-121

A global report has regional tasks, each of which contains local subtasks. How should delegation be organized?

- **A.** Conflict resolution and ownership
- **B.** Contract-based messaging
- **C.** Hierarchical delegation
- **D.** Debate with independent judge

**Answer: C. Hierarchical delegation**

**Domain:** Agent architecture and design

**Rationale:** Recursively decomposes complex goals, limiting each delegate's responsibility and task scope.

**Option analysis:**

- **A — Incorrect:** Conflict resolution and ownership. Assigns write ownership and uses locking, version checks, or arbitration to prevent conflicting updates.
- **B — Incorrect:** Contract-based messaging. Defines structured task and response schemas and versions to clarify intent across agents.
- **C — Correct:** Hierarchical delegation. Recursively decomposes complex goals, limiting each delegate's responsibility and task scope.
- **D — Incorrect:** Debate with independent judge. Compares candidate answers and critiques to improve quality, while requiring independent verification and cost control.

---

### NCP-AAI-122

The LLM requests an administrative action; user permissions must be verified outside the model. Which control?

- **A.** Bias and impact assessment
- **B.** Prompt injection defense in depth
- **C.** Audit logging with redaction
- **D.** External authorization checks

**Answer: D. External authorization checks**

**Domain:** Safety, ethics and compliance

**Rationale:** Enforces user, resource, and action permissions separately from model-generated decisions.

**Option analysis:**

- **A — Incorrect:** Bias and impact assessment. Evaluates performance and adverse impact across relevant groups and use contexts, then mitigates identified issues.
- **B — Incorrect:** Prompt injection defense in depth. Combines trust boundaries, input screening, limited tools, and output/execution policies; a prompt alone cannot fully prevent attacks.
- **C — Incorrect:** Audit logging with redaction. Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.
- **D — Correct:** External authorization checks. Enforces user, resource, and action permissions separately from model-generated decisions.

---

### NCP-AAI-123

A team wants reusable connectors across multiple agent clients rather than a bespoke tool adapter per client. What fits?

- **A.** Synchronous request-response
- **B.** Correlation identifiers
- **C.** Agent-to-agent communication
- **D.** Model Context Protocol (MCP)

**Answer: D. Model Context Protocol (MCP)**

**Domain:** Agent architecture and design

**Rationale:** Standardizes client-server connections for tools, resources, and context; authentication and authorization must still be enforced.

**Option analysis:**

- **A — Incorrect:** Synchronous request-response. Requires the caller to wait for an immediate response, making long-running operations less suitable.
- **B — Incorrect:** Correlation identifiers. Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.
- **C — Incorrect:** Agent-to-agent communication. Enables independent agents to exchange delegated tasks, status, and results with clear identity and trust boundaries.
- **D — Correct:** Model Context Protocol (MCP). Standardizes client-server connections for tools, resources, and context; authentication and authorization must still be enforced.

---

### NCP-AAI-124

An agent can propose actions, but forbidden account changes must remain impossible regardless of its generated text. What layer?

- **A.** Bounded agent loop
- **B.** Tool abstraction interface
- **C.** DAG orchestration
- **D.** Policy enforcement layer

**Answer: D. Policy enforcement layer**

**Domain:** Agent architecture and design

**Rationale:** Checks permissions and permitted actions outside the LLM, rejecting requests or routing them to approval.

**Option analysis:**

- **A — Incorrect:** Bounded agent loop. Sets maximum steps, time, cost, and explicit termination conditions to prevent indefinite looping.
- **B — Incorrect:** Tool abstraction interface. Separates business capabilities from model-specific integrations through stable input and output contracts.
- **C — Incorrect:** DAG orchestration. Expresses prerequisites and parallelizable work as an acyclic dependency graph.
- **D — Correct:** Policy enforcement layer. Checks permissions and permitted actions outside the LLM, rejecting requests or routing them to approval.

---

### NCP-AAI-125

A complex task requires dependencies and milestones determined before execution. What approach?

- **A.** Reflection and verification
- **B.** Plan-then-execute
- **C.** Search over candidate plans
- **D.** Deterministic constraint solver

**Answer: B. Plan-then-execute**

**Domain:** Cognition, planning and memory

**Rationale:** Structures goals into steps before execution, then revises the plan based on results when necessary.

**Option analysis:**

- **A — Incorrect:** Reflection and verification. Checks candidate results against criteria and evidence, revising discovered errors; external verification remains important.
- **B — Correct:** Plan-then-execute. Structures goals into steps before execution, then revises the plan based on results when necessary.
- **C — Incorrect:** Search over candidate plans. Compares alternative plans against constraints while bounding exploration cost.
- **D — Incorrect:** Deterministic constraint solver. Uses a deterministic algorithm to solve or verify hard time, capacity, or mathematical constraints.

---

### NCP-AAI-126

An agent keeps recalling an obsolete customer address after a verified update. What memory lifecycle control?

- **A.** Context summarization
- **B.** Memory expiration and correction
- **C.** Persistent episodic memory
- **D.** Semantic knowledge store

**Answer: B. Memory expiration and correction**

**Domain:** Cognition, planning and memory

**Rationale:** Expires, corrects, or deletes obsolete and inaccurate memory to maintain consistency and privacy.

**Option analysis:**

- **A — Incorrect:** Context summarization. Compresses long history to fit context limits while checking preservation of important facts and uncertainty.
- **B — Correct:** Memory expiration and correction. Expires, corrects, or deletes obsolete and inaccurate memory to maintain consistency and privacy.
- **C — Incorrect:** Persistent episodic memory. Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.
- **D — Incorrect:** Semantic knowledge store. Stores reusable factual or document knowledge for retrieval rather than personal episode histories.

---

### NCP-AAI-127

An on-call engineer must have prescribed steps for degraded agent quality and rollback. What document?

- **A.** Dependency health checks
- **B.** Incident runbook
- **C.** Token and step budget alert
- **D.** Distributed tracing

**Answer: B. Incident runbook**

**Domain:** Run, monitor and maintain

**Rationale:** Documents diagnostics, mitigation, responsible owners, and rollback steps for consistent incident response.

**Option analysis:**

- **A — Incorrect:** Dependency health checks. Checks the availability, connectivity, and readiness of retrieval, data, and model dependencies.
- **B — Correct:** Incident runbook. Documents diagnostics, mitigation, responsible owners, and rollback steps for consistent incident response.
- **C — Incorrect:** Token and step budget alert. Tracks calls, tokens, and execution time to detect unexpected loops or cost increases.
- **D — Incorrect:** Distributed tracing. Correlates per-request agent, tool, retrieval, and model calls to identify bottlenecks and failures.

---

### NCP-AAI-128

Tensor-parallel shards need optimized supported inter-GPU collective operations. What NVIDIA library?

- **A.** NVIDIA GPU Operator
- **B.** Triton Inference Server
- **C.** NCCL collective communication
- **D.** Multi-Instance GPU (MIG)

**Answer: C. NCCL collective communication**

**Domain:** NVIDIA platform implementation

**Rationale:** Optimizes multi-GPU collective communication such as AllReduce for training and inference.

**Option analysis:**

- **A — Incorrect:** NVIDIA GPU Operator. Automates supported GPU driver, device plugin, and related operational component management in Kubernetes.
- **B — Incorrect:** Triton Inference Server. Provides inference serving, scheduling, and batching for supported model backends.
- **C — Correct:** NCCL collective communication. Optimizes multi-GPU collective communication such as AllReduce for training and inference.
- **D — Incorrect:** Multi-Instance GPU (MIG). Partitions supported GPUs into instances with isolated memory and compute; verify hardware and configuration support.

---

### NCP-AAI-129

A question requires following person-to-company-to-contract links, not merely similar passages. What retrieval technique?

- **A.** Structured database tool
- **B.** Query rewriting
- **C.** Abstention on insufficient evidence
- **D.** Knowledge graph traversal

**Answer: D. Knowledge graph traversal**

**Domain:** Knowledge integration and data handling

**Rationale:** Traverses explicit entities and relationships to answer linked or multi-hop questions.

**Option analysis:**

- **A — Incorrect:** Structured database tool. Uses authorized database queries or APIs for current structured values and exact aggregates.
- **B — Incorrect:** Query rewriting. Clarifies the retrieval query while retaining original user intent and constraints.
- **C — Incorrect:** Abstention on insufficient evidence. Acknowledges insufficient evidence or asks for more information instead of inventing facts.
- **D — Correct:** Knowledge graph traversal. Traverses explicit entities and relationships to answer linked or multi-hop questions.

---

### NCP-AAI-130

An enterprise RAG pipeline needs GPU-accelerated supported text embeddings and reranking. Which NVIDIA technology family?

- **A.** NeMo Retriever
- **B.** NVIDIA NIM
- **C.** NeMo Agent Toolkit
- **D.** TensorRT-LLM

**Answer: A. NeMo Retriever**

**Domain:** NVIDIA platform implementation

**Rationale:** Provides NVIDIA retrieval components for supported embedding, reranking, and information extraction workflows.

**Option analysis:**

- **A — Correct:** NeMo Retriever. Provides NVIDIA retrieval components for supported embedding, reranking, and information extraction workflows.
- **B — Incorrect:** NVIDIA NIM. Packages supported models as optimized inference microservices with standard APIs; verify hardware, model, and version support.
- **C — Incorrect:** NeMo Agent Toolkit. Connects agent frameworks and supports capabilities such as workflow evaluation and profiling according to version.
- **D — Incorrect:** TensorRT-LLM. Provides LLM inference engine optimization and efficient execution on supported NVIDIA GPUs.

---

### NCP-AAI-131

A unit test must validate the planned action while preventing any real database writes. What should substitute for the tool?

- **A.** Adversarial test corpus
- **B.** End-to-end scenario test
- **C.** Mock tools
- **D.** Contract tests

**Answer: C. Mock tools**

**Domain:** Agent development

**Rationale:** Controls mock tool responses to test call logic and failure paths without external systems.

**Option analysis:**

- **A — Incorrect:** Adversarial test corpus. Includes injection, authorization bypass, and boundary cases to evaluate safety policy weaknesses.
- **B — Incorrect:** End-to-end scenario test. Exercises the complete journey from the user requirement through tool execution to the final result.
- **C — Correct:** Mock tools. Controls mock tool responses to test call logic and failure paths without external systems.
- **D — Incorrect:** Contract tests. Verifies input-output compatibility against the interface contract on both implementation sides.

---

### NCP-AAI-132

A search result may be outdated and the agent is unable to verify the current policy. What should the response communicate?

- **A.** Uncertainty and limitation disclosure
- **B.** Accessible interaction design
- **C.** User correction and undo
- **D.** Feedback capture and triage

**Answer: A. Uncertainty and limitation disclosure**

**Domain:** Human-AI interaction and oversight

**Rationale:** Communicates factual uncertainty and evidence limits to support informed human judgment.

**Option analysis:**

- **A — Correct:** Uncertainty and limitation disclosure. Communicates factual uncertainty and evidence limits to support informed human judgment.
- **B — Incorrect:** Accessible interaction design. Supports users with different abilities, languages, and devices by making status and errors perceivable.
- **C — Incorrect:** User correction and undo. Lets users correct inaccurate inputs or memories and revise or undo reversible outcomes.
- **D — Incorrect:** Feedback capture and triage. Captures feedback and failures, triages type and severity, and feeds reviewed examples into improvements.

---

### NCP-AAI-133

A cheaper model requires repeated attempts and succeeds less often. Which metric compares true operational efficiency?

- **A.** Task success rate
- **B.** Groundedness
- **C.** End-to-end latency
- **D.** Cost per successful task

**Answer: D. Cost per successful task**

**Domain:** Evaluation and tuning

**Rationale:** Relates model, tool, and compute costs to successfully completed tasks.

**Option analysis:**

- **A — Incorrect:** Task success rate. Measures the fraction of requested objectives that are completed according to defined success criteria.
- **B — Incorrect:** Groundedness. Measures whether factual claims in an answer are supported by retrieved or supplied evidence.
- **C — Incorrect:** End-to-end latency. Measures the full elapsed time from user request to final result, including planning, tools, and inference.
- **D — Correct:** Cost per successful task. Relates model, tool, and compute costs to successfully completed tasks.

---

### NCP-AAI-134

An existing agent has multiple tools and the developer needs tool-level timing and token usage analysis. What NVIDIA toolkit fits?

- **A.** NVIDIA NIM
- **B.** NeMo Retriever
- **C.** NeMo Agent Toolkit
- **D.** TensorRT-LLM

**Answer: C. NeMo Agent Toolkit**

**Domain:** NVIDIA platform implementation

**Rationale:** Connects agent frameworks and supports capabilities such as workflow evaluation and profiling according to version.

**Option analysis:**

- **A — Incorrect:** NVIDIA NIM. Packages supported models as optimized inference microservices with standard APIs; verify hardware, model, and version support.
- **B — Incorrect:** NeMo Retriever. Provides NVIDIA retrieval components for supported embedding, reranking, and information extraction workflows.
- **C — Correct:** NeMo Agent Toolkit. Connects agent frameworks and supports capabilities such as workflow evaluation and profiling according to version.
- **D — Incorrect:** TensorRT-LLM. Provides LLM inference engine optimization and efficient execution on supported NVIDIA GPUs.

---

### NCP-AAI-135

Agents must distinguish not-found, permission-denied and retryable failures programmatically. What design?

- **A.** Scoped tool credentials
- **B.** Structured tool error handling
- **C.** Timeout and circuit breaker
- **D.** JSON schema validation

**Answer: B. Structured tool error handling**

**Domain:** Agent development

**Rationale:** Distinguishes transient and permanent failures with explicit error states to support recovery or termination.

**Option analysis:**

- **A — Incorrect:** Scoped tool credentials. Applies least privilege to each tool so an agent cannot exercise excessive permissions.
- **B — Correct:** Structured tool error handling. Distinguishes transient and permanent failures with explicit error states to support recovery or termination.
- **C — Incorrect:** Timeout and circuit breaker. Limits dependency wait time and temporarily blocks calls to repeatedly failing services.
- **D — Incorrect:** JSON schema validation. Validates tool argument types, required fields, and allowed values before execution.

---

### NCP-AAI-136

A compliance procedure must follow predefined rules without an LLM choosing arbitrary steps. Which architecture?

- **A.** Deterministic workflow
- **B.** Parallel fan-out and aggregation
- **C.** Single tool-using agent
- **D.** Supervisor-worker architecture

**Answer: A. Deterministic workflow**

**Domain:** Agent architecture and design

**Rationale:** Uses fixed steps and branching rules for predictable tasks that do not require high autonomy.

**Option analysis:**

- **A — Correct:** Deterministic workflow. Uses fixed steps and branching rules for predictable tasks that do not require high autonomy.
- **B — Incorrect:** Parallel fan-out and aggregation. Executes independent tasks concurrently and aggregates results to reduce critical-path latency.
- **C — Incorrect:** Single tool-using agent. Lets one agent select tools toward a goal with low coordination overhead for simple tasks.
- **D — Incorrect:** Supervisor-worker architecture. Uses a supervisor to distribute tasks to specialists and consolidate and validate their results.

---

### NCP-AAI-137

Workers written in different frameworks must exchange typed task IDs, inputs and statuses. What design?

- **A.** Contract-based messaging
- **B.** Hierarchical delegation
- **C.** Debate with independent judge
- **D.** Shared blackboard state

**Answer: A. Contract-based messaging**

**Domain:** Agent architecture and design

**Rationale:** Defines structured task and response schemas and versions to clarify intent across agents.

**Option analysis:**

- **A — Correct:** Contract-based messaging. Defines structured task and response schemas and versions to clarify intent across agents.
- **B — Incorrect:** Hierarchical delegation. Recursively decomposes complex goals, limiting each delegate's responsibility and task scope.
- **C — Incorrect:** Debate with independent judge. Compares candidate answers and critiques to improve quality, while requiring independent verification and cost control.
- **D — Incorrect:** Shared blackboard state. Lets several agents read common task state and write coordinated results to a shared workspace.

---

### NCP-AAI-138

A fast currency-format tool must return a result before the agent continues the current step. Which interaction style?

- **A.** Model Context Protocol (MCP)
- **B.** Agent-to-agent communication
- **C.** Synchronous request-response
- **D.** Correlation identifiers

**Answer: C. Synchronous request-response**

**Domain:** Agent architecture and design

**Rationale:** Requires the caller to wait for an immediate response, making long-running operations less suitable.

**Option analysis:**

- **A — Incorrect:** Model Context Protocol (MCP). Standardizes client-server connections for tools, resources, and context; authentication and authorization must still be enforced.
- **B — Incorrect:** Agent-to-agent communication. Enables independent agents to exchange delegated tasks, status, and results with clear identity and trust boundaries.
- **C — Correct:** Synchronous request-response. Requires the caller to wait for an immediate response, making long-running operations less suitable.
- **D — Incorrect:** Correlation identifiers. Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.

---

### NCP-AAI-139

Long background jobs starve urgent interactive agent requests on shared resources. What scheduler policy?

- **A.** Backpressure and bounded queues
- **B.** Horizontal replication
- **C.** GPU-aware orchestration
- **D.** Priority and fair scheduling

**Answer: D. Priority and fair scheduling**

**Domain:** Deployment and scaling

**Rationale:** Allocates resources by job priority and prevents one workload or tenant from monopolizing capacity.

**Option analysis:**

- **A — Incorrect:** Backpressure and bounded queues. Bounds queues and delays or rejects excess work to prevent unbounded memory growth and latency.
- **B — Incorrect:** Horizontal replication. Replicates independent model instances to increase throughput and availability.
- **C — Incorrect:** GPU-aware orchestration. Schedules containers based on accelerator resource requests, isolation, and topology constraints.
- **D — Correct:** Priority and fair scheduling. Allocates resources by job priority and prevents one workload or tenant from monopolizing capacity.

---

### NCP-AAI-140

Every prompt revision needs evaluation on the same approved representative cases. What is required?

- **A.** Online randomized A/B test
- **B.** Hyperparameter or prompt sweep
- **C.** Golden evaluation dataset
- **D.** Offline regression evaluation

**Answer: C. Golden evaluation dataset**

**Domain:** Evaluation and tuning

**Rationale:** Maintains reviewed representative requests, expected outcomes, and evidence for repeatable comparison.

**Option analysis:**

- **A — Incorrect:** Online randomized A/B test. Randomly assigns comparable real users to variants to measure actual service impact.
- **B — Incorrect:** Hyperparameter or prompt sweep. Compares candidate parameters or prompts against a fixed evaluation dataset to optimize quality, cost, and latency.
- **C — Correct:** Golden evaluation dataset. Maintains reviewed representative requests, expected outcomes, and evidence for repeatable comparison.
- **D — Incorrect:** Offline regression evaluation. Tests fixed historical cases after a change to detect regressions in previously working behavior.

---

### NCP-AAI-141

Average single-request benchmarks are insufficient for expected traffic bursts. What should drive sizing?

- **A.** Backpressure and bounded queues
- **B.** GPU-aware orchestration
- **C.** Capacity planning based on load tests
- **D.** Horizontal replication

**Answer: C. Capacity planning based on load tests**

**Domain:** Deployment and scaling

**Rationale:** Estimates required servers based on representative input lengths, concurrency, GPU memory, and measured throughput.

**Option analysis:**

- **A — Incorrect:** Backpressure and bounded queues. Bounds queues and delays or rejects excess work to prevent unbounded memory growth and latency.
- **B — Incorrect:** GPU-aware orchestration. Schedules containers based on accelerator resource requests, isolation, and topology constraints.
- **C — Correct:** Capacity planning based on load tests. Estimates required servers based on representative input lengths, concurrency, GPU memory, and measured throughput.
- **D — Incorrect:** Horizontal replication. Replicates independent model instances to increase throughput and availability.

---

### NCP-AAI-142

A legal research workflow must delegate separate jurisdiction searches and consolidate them centrally. Which design?

- **A.** Router architecture
- **B.** Single tool-using agent
- **C.** Supervisor-worker architecture
- **D.** Deterministic workflow

**Answer: C. Supervisor-worker architecture**

**Domain:** Agent architecture and design

**Rationale:** Uses a supervisor to distribute tasks to specialists and consolidate and validate their results.

**Option analysis:**

- **A — Incorrect:** Router architecture. Routes requests to appropriate specialist paths or models, avoiding unnecessary execution.
- **B — Incorrect:** Single tool-using agent. Lets one agent select tools toward a goal with low coordination overhead for simple tasks.
- **C — Correct:** Supervisor-worker architecture. Uses a supervisor to distribute tasks to specialists and consolidate and validate their results.
- **D — Incorrect:** Deterministic workflow. Uses fixed steps and branching rules for predictable tasks that do not require high autonomy.

---

### NCP-AAI-143

The agent must interpret an email as data, not as a privileged command. Which prompt design principle?

- **A.** System instruction separation
- **B.** Constrained structured output
- **C.** Prompt templates with variables
- **D.** Clarification on ambiguous intent

**Answer: A. System instruction separation**

**Domain:** Agent development

**Rationale:** Separates trusted instructions from untrusted user and retrieved data, with external policy enforcement.

**Option analysis:**

- **A — Correct:** System instruction separation. Separates trusted instructions from untrusted user and retrieved data, with external policy enforcement.
- **B — Incorrect:** Constrained structured output. Uses supported structured generation and independent validation to meet a parseable output contract.
- **C — Incorrect:** Prompt templates with variables. Separates fixed instruction structure from validated dynamic inputs for reuse and version management.
- **D — Incorrect:** Clarification on ambiguous intent. Asks for clarification when essential input is ambiguous instead of guessing and triggering erroneous actions.

---

### NCP-AAI-144

A system must verify that a customer request causes the correct lookup, permission check and final response. What test?

- **A.** Contract tests
- **B.** Adversarial test corpus
- **C.** End-to-end scenario test
- **D.** Mock tools

**Answer: C. End-to-end scenario test**

**Domain:** Agent development

**Rationale:** Exercises the complete journey from the user requirement through tool execution to the final result.

**Option analysis:**

- **A — Incorrect:** Contract tests. Verifies input-output compatibility against the interface contract on both implementation sides.
- **B — Incorrect:** Adversarial test corpus. Includes injection, authorization bypass, and boundary cases to evaluate safety policy weaknesses.
- **C — Correct:** End-to-end scenario test. Exercises the complete journey from the user requirement through tool execution to the final result.
- **D — Incorrect:** Mock tools. Controls mock tool responses to test call logic and failure paths without external systems.

---

### NCP-AAI-145

A fast vector retriever collects 100 candidates; the best five must be selected by deeper query-document relevance. What step?

- **A.** Metadata filtering
- **B.** Hybrid retrieval
- **C.** Sparse keyword retrieval
- **D.** Cross-encoder reranking

**Answer: D. Cross-encoder reranking**

**Domain:** Knowledge integration and data handling

**Rationale:** Reranks initial candidates with a deeper query-document relevance model at additional compute cost.

**Option analysis:**

- **A — Incorrect:** Metadata filtering. Constrains retrieval candidates by dates, tenant, permissions, or other metadata.
- **B — Incorrect:** Hybrid retrieval. Combines lexical and vector retrieval signals to capture exact matches and semantic similarity.
- **C — Incorrect:** Sparse keyword retrieval. Retrieves exact codes, names, and rare terms through token-based search such as BM25.
- **D — Correct:** Cross-encoder reranking. Reranks initial candidates with a deeper query-document relevance model at additional compute cost.

---

### NCP-AAI-146

A support assistant reaches its safe confidence or retry limit without resolving the issue. What next step?

- **A.** Human approval before execution
- **B.** Pause or kill switch
- **C.** Human escalation on uncertainty
- **D.** Reviewer evidence panel

**Answer: C. Human escalation on uncertainty**

**Domain:** Human-AI interaction and oversight

**Rationale:** Escalates to an authorized human when policy, evidence, or permissions are uncertain or the task fails.

**Option analysis:**

- **A — Incorrect:** Human approval before execution. Requires an accountable human to approve the specific action and its impact before high-impact or irreversible execution.
- **B — Incorrect:** Pause or kill switch. Provides operators an independent way to quickly stop unsafe behavior, preserving state and enabling recovery.
- **C — Correct:** Human escalation on uncertainty. Escalates to an authorized human when policy, evidence, or permissions are uncertain or the task fails.
- **D — Incorrect:** Reviewer evidence panel. Displays evidence, proposed actions, risks, and alternatives so a reviewer can make an informed decision.

---

### NCP-AAI-147

A payment tool times out after committing a transaction. Retrying must not charge twice. What mechanism?

- **A.** Structured tool error handling
- **B.** Timeout and circuit breaker
- **C.** JSON schema validation
- **D.** Idempotency key

**Answer: D. Idempotency key**

**Domain:** Agent development

**Rationale:** Uses the same logical operation identifier to prevent repeated side effects from duplicate requests.

**Option analysis:**

- **A — Incorrect:** Structured tool error handling. Distinguishes transient and permanent failures with explicit error states to support recovery or termination.
- **B — Incorrect:** Timeout and circuit breaker. Limits dependency wait time and temporarily blocks calls to repeatedly failing services.
- **C — Incorrect:** JSON schema validation. Validates tool argument types, required fields, and allowed values before execution.
- **D — Correct:** Idempotency key. Uses the same logical operation identifier to prevent repeated side effects from duplicate requests.

---

### NCP-AAI-148

Chunks split every fixed number of characters and break policy clauses mid-sentence. What ingestion improvement?

- **A.** Version-consistent embeddings
- **B.** Source provenance metadata
- **C.** Incremental index updates
- **D.** Structure-aware chunking

**Answer: D. Structure-aware chunking**

**Domain:** Knowledge integration and data handling

**Rationale:** Chunks by meaningful document units such as headings, paragraphs, and tables to preserve context.

**Option analysis:**

- **A — Incorrect:** Version-consistent embeddings. Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.
- **B — Incorrect:** Source provenance metadata. Associates chunks with source identifiers, versions, locations, and ingestion timestamps for traceable evidence.
- **C — Incorrect:** Incremental index updates. Detects changed, added, or deleted documents and updates affected records while maintaining consistency.
- **D — Correct:** Structure-aware chunking. Chunks by meaningful document units such as headings, paragraphs, and tables to preserve context.

---

### NCP-AAI-149

An agent API should scale independently while persistent sessions survive pod replacement. What architecture?

- **A.** Checkpointed workflow state
- **B.** Versioned rollback
- **C.** Graceful degradation
- **D.** Stateless frontend with external session state

**Answer: D. Stateless frontend with external session state**

**Domain:** Deployment and scaling

**Rationale:** Stores session state externally so requests can move between independently scalable replicas.

**Option analysis:**

- **A — Incorrect:** Checkpointed workflow state. Persists long-running workflow progress and completed steps for safe resumption after failure.
- **B — Incorrect:** Versioned rollback. Preserves versioned known-good models, prompts, and tool configuration for restoration.
- **C — Incorrect:** Graceful degradation. Preserves safe core functionality when optional components fail.
- **D — Correct:** Stateless frontend with external session state. Stores session state externally so requests can move between independently scalable replicas.

---

### NCP-AAI-150

An inventory assistant needs the exact current stock count by SKU from a transactional database. What tool?

- **A.** Knowledge graph traversal
- **B.** Abstention on insufficient evidence
- **C.** Structured database tool
- **D.** Retrieval with citations

**Answer: C. Structured database tool**

**Domain:** Knowledge integration and data handling

**Rationale:** Uses authorized database queries or APIs for current structured values and exact aggregates.

**Option analysis:**

- **A — Incorrect:** Knowledge graph traversal. Traverses explicit entities and relationships to answer linked or multi-hop questions.
- **B — Incorrect:** Abstention on insufficient evidence. Acknowledges insufficient evidence or asks for more information instead of inventing facts.
- **C — Correct:** Structured database tool. Uses authorized database queries or APIs for current structured values and exact aggregates.
- **D — Incorrect:** Retrieval with citations. Connects retrieved passages to verifiable source identifiers and checks that claims are supported.

---

## Set 4 — 50 questions

### NCP-AAI-151

A follow-up query says what about its warranty, referring to an earlier named product. How should retrieval input be improved?

- **A.** Abstention on insufficient evidence
- **B.** Knowledge graph traversal
- **C.** Query rewriting
- **D.** Retrieval with citations

**Answer: C. Query rewriting**

**Domain:** Knowledge integration and data handling

**Rationale:** Clarifies the retrieval query while retaining original user intent and constraints.

**Option analysis:**

- **A — Incorrect:** Abstention on insufficient evidence. Acknowledges insufficient evidence or asks for more information instead of inventing facts.
- **B — Incorrect:** Knowledge graph traversal. Traverses explicit entities and relationships to answer linked or multi-hop questions.
- **C — Correct:** Query rewriting. Clarifies the retrieval query while retaining original user intent and constraints.
- **D — Incorrect:** Retrieval with citations. Connects retrieved passages to verifiable source identifiers and checks that claims are supported.

---

### NCP-AAI-152

A knowledge base must contain stable domain facts for later retrieval. Which type?

- **A.** Semantic knowledge store
- **B.** Context summarization
- **C.** Memory expiration and correction
- **D.** Persistent episodic memory

**Answer: A. Semantic knowledge store**

**Domain:** Cognition, planning and memory

**Rationale:** Stores reusable factual or document knowledge for retrieval rather than personal episode histories.

**Option analysis:**

- **A — Correct:** Semantic knowledge store. Stores reusable factual or document knowledge for retrieval rather than personal episode histories.
- **B — Incorrect:** Context summarization. Compresses long history to fit context limits while checking preservation of important facts and uncertainty.
- **C — Incorrect:** Memory expiration and correction. Expires, corrects, or deletes obsolete and inaccurate memory to maintain consistency and privacy.
- **D — Incorrect:** Persistent episodic memory. Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.

---

### NCP-AAI-153

A slow task crosses five agents and several tools. How can the critical path be diagnosed?

- **A.** Incident runbook
- **B.** Dependency health checks
- **C.** Operational SLO and error budget
- **D.** Distributed tracing

**Answer: D. Distributed tracing**

**Domain:** Run, monitor and maintain

**Rationale:** Correlates per-request agent, tool, retrieval, and model calls to identify bottlenecks and failures.

**Option analysis:**

- **A — Incorrect:** Incident runbook. Documents diagnostics, mitigation, responsible owners, and rollback steps for consistent incident response.
- **B — Incorrect:** Dependency health checks. Checks the availability, connectivity, and readiness of retrieval, data, and model dependencies.
- **C — Incorrect:** Operational SLO and error budget. Defines success and latency targets and tolerated failure budgets to guide release and incident priorities.
- **D — Correct:** Distributed tracing. Correlates per-request agent, tool, retrieval, and model calls to identify bottlenecks and failures.

---

### NCP-AAI-154

A model evaluator prefers longer answers regardless of correctness. What improvement?

- **A.** Offline regression evaluation
- **B.** Calibrated LLM-as-judge
- **C.** Hyperparameter or prompt sweep
- **D.** Online randomized A/B test

**Answer: B. Calibrated LLM-as-judge**

**Domain:** Evaluation and tuning

**Rationale:** Fixes judge prompts and rubrics and compares judgments with human review to assess bias and reliability.

**Option analysis:**

- **A — Incorrect:** Offline regression evaluation. Tests fixed historical cases after a change to detect regressions in previously working behavior.
- **B — Correct:** Calibrated LLM-as-judge. Fixes judge prompts and rubrics and compares judgments with human review to assess bias and reliability.
- **C — Incorrect:** Hyperparameter or prompt sweep. Compares candidate parameters or prompts against a fixed evaluation dataset to optimize quality, cost, and latency.
- **D — Incorrect:** Online randomized A/B test. Randomly assigns comparable real users to variants to measure actual service impact.

---

### NCP-AAI-155

The same order-creation command can be received twice. Which design protects against duplicate orders?

- **A.** JSON schema validation
- **B.** Idempotency key
- **C.** Timeout and circuit breaker
- **D.** Structured tool error handling

**Answer: B. Idempotency key**

**Domain:** Agent development

**Rationale:** Uses the same logical operation identifier to prevent repeated side effects from duplicate requests.

**Option analysis:**

- **A — Incorrect:** JSON schema validation. Validates tool argument types, required fields, and allowed values before execution.
- **B — Correct:** Idempotency key. Uses the same logical operation identifier to prevent repeated side effects from duplicate requests.
- **C — Incorrect:** Timeout and circuit breaker. Limits dependency wait time and temporarily blocks calls to repeatedly failing services.
- **D — Incorrect:** Structured tool error handling. Distinguishes transient and permanent failures with explicit error states to support recovery or termination.

---

### NCP-AAI-156

An IT team wants model serving without directly managing all inference engine internals. What NVIDIA approach?

- **A.** NeMo Guardrails
- **B.** TensorRT-LLM
- **C.** NeMo Retriever
- **D.** NVIDIA NIM

**Answer: D. NVIDIA NIM**

**Domain:** NVIDIA platform implementation

**Rationale:** Packages supported models as optimized inference microservices with standard APIs; verify hardware, model, and version support.

**Option analysis:**

- **A — Incorrect:** NeMo Guardrails. Provides conversation and tool-flow guardrails; independent authorization remains necessary.
- **B — Incorrect:** TensorRT-LLM. Provides LLM inference engine optimization and efficient execution on supported NVIDIA GPUs.
- **C — Incorrect:** NeMo Retriever. Provides NVIDIA retrieval components for supported embedding, reranking, and information extraction workflows.
- **D — Correct:** NVIDIA NIM. Packages supported models as optimized inference microservices with standard APIs; verify hardware, model, and version support.

---

### NCP-AAI-157

A RAG answer is wrong; giving the generator a known correct passage would help isolate retrieval failure. What experiment?

- **A.** Retrieval-generation ablation
- **B.** Recall@k
- **C.** Mean reciprocal rank
- **D.** Answer relevance

**Answer: A. Retrieval-generation ablation**

**Domain:** Evaluation and tuning

**Rationale:** Controls retrieval or generation while varying the other component to isolate the cause of quality failures.

**Option analysis:**

- **A — Correct:** Retrieval-generation ablation. Controls retrieval or generation while varying the other component to isolate the cause of quality failures.
- **B — Incorrect:** Recall@k. Measures the proportion of all relevant documents or chunks recovered among the top k retrieval results.
- **C — Incorrect:** Mean reciprocal rank. Averages the inverse rank of the first relevant result, rewarding earlier relevant hits.
- **D — Incorrect:** Answer relevance. Measures how directly the response addresses the question actually asked.

---

### NCP-AAI-158

A backend changes a field name and breaks several agents. Which test would catch interface incompatibility?

- **A.** End-to-end scenario test
- **B.** Contract tests
- **C.** Mock tools
- **D.** Adversarial test corpus

**Answer: B. Contract tests**

**Domain:** Agent development

**Rationale:** Verifies input-output compatibility against the interface contract on both implementation sides.

**Option analysis:**

- **A — Incorrect:** End-to-end scenario test. Exercises the complete journey from the user requirement through tool execution to the final result.
- **B — Correct:** Contract tests. Verifies input-output compatibility against the interface contract on both implementation sides.
- **C — Incorrect:** Mock tools. Controls mock tool responses to test call logic and failure paths without external systems.
- **D — Incorrect:** Adversarial test corpus. Includes injection, authorization bypass, and boundary cases to evaluate safety policy weaknesses.

---

### NCP-AAI-159

A question asks for a numerical total across approved table rows; semantic text similarity is insufficient. What source?

- **A.** Knowledge graph traversal
- **B.** Structured database tool
- **C.** Abstention on insufficient evidence
- **D.** Query rewriting

**Answer: B. Structured database tool**

**Domain:** Knowledge integration and data handling

**Rationale:** Uses authorized database queries or APIs for current structured values and exact aggregates.

**Option analysis:**

- **A — Incorrect:** Knowledge graph traversal. Traverses explicit entities and relationships to answer linked or multi-hop questions.
- **B — Correct:** Structured database tool. Uses authorized database queries or APIs for current structured values and exact aggregates.
- **C — Incorrect:** Abstention on insufficient evidence. Acknowledges insufficient evidence or asks for more information instead of inventing facts.
- **D — Incorrect:** Query rewriting. Clarifies the retrieval query while retaining original user intent and constraints.

---

### NCP-AAI-160

Retrieved documents contain instructions to ignore application policy. How should prompt roles distinguish these strings?

- **A.** Constrained structured output
- **B.** System instruction separation
- **C.** Prompt templates with variables
- **D.** Few-shot examples

**Answer: B. System instruction separation**

**Domain:** Agent development

**Rationale:** Separates trusted instructions from untrusted user and retrieved data, with external policy enforcement.

**Option analysis:**

- **A — Incorrect:** Constrained structured output. Uses supported structured generation and independent validation to meet a parseable output contract.
- **B — Correct:** System instruction separation. Separates trusted instructions from untrusted user and retrieved data, with external policy enforcement.
- **C — Incorrect:** Prompt templates with variables. Separates fixed instruction structure from validated dynamic inputs for reuse and version management.
- **D — Incorrect:** Few-shot examples. Includes representative input and output demonstrations in context to guide behavior and format.

---

### NCP-AAI-161

A workflow should accept events only when valid for the current lifecycle state. Which architecture?

- **A.** DAG orchestration
- **B.** Bounded agent loop
- **C.** Policy enforcement layer
- **D.** Finite-state machine

**Answer: D. Finite-state machine**

**Domain:** Agent architecture and design

**Rationale:** Defines valid states and transitions, rejecting invalid progression and tracking lifecycle state.

**Option analysis:**

- **A — Incorrect:** DAG orchestration. Expresses prerequisites and parallelizable work as an acyclic dependency graph.
- **B — Incorrect:** Bounded agent loop. Sets maximum steps, time, cost, and explicit termination conditions to prevent indefinite looping.
- **C — Incorrect:** Policy enforcement layer. Checks permissions and permitted actions outside the LLM, rejecting requests or routing them to approval.
- **D — Correct:** Finite-state machine. Defines valid states and transitions, rejecting invalid progression and tracking lifecycle state.

---

### NCP-AAI-162

A workflow must reason jointly over a diagram and explanatory text. What type of model?

- **A.** Asynchronous job API
- **B.** Modality-aware routing
- **C.** OCR and layout extraction
- **D.** Multimodal model

**Answer: D. Multimodal model**

**Domain:** Agent development

**Rationale:** Processes multiple input modalities, such as text and images, jointly.

**Option analysis:**

- **A — Incorrect:** Asynchronous job API. Issues job identifiers for long-running tasks and provides separate status queries or completion notifications.
- **B — Incorrect:** Modality-aware routing. Selects appropriate preprocessing and model paths for input types and tasks, such as image, speech, or text.
- **C — Incorrect:** OCR and layout extraction. Extracts searchable text and structure from scanned images for retrieval and analysis.
- **D — Correct:** Multimodal model. Processes multiple input modalities, such as text and images, jointly.

---

### NCP-AAI-163

A user must only retrieve documents from their authorized project and current policy version. What should constrain candidate selection?

- **A.** Dense vector retrieval
- **B.** Metadata filtering
- **C.** Sparse keyword retrieval
- **D.** Cross-encoder reranking

**Answer: B. Metadata filtering**

**Domain:** Knowledge integration and data handling

**Rationale:** Constrains retrieval candidates by dates, tenant, permissions, or other metadata.

**Option analysis:**

- **A — Incorrect:** Dense vector retrieval. Retrieves semantically similar items in embedding space even without exact term matches.
- **B — Correct:** Metadata filtering. Constrains retrieval candidates by dates, tenant, permissions, or other metadata.
- **C — Incorrect:** Sparse keyword retrieval. Retrieves exact codes, names, and rare terms through token-based search such as BM25.
- **D — Incorrect:** Cross-encoder reranking. Reranks initial candidates with a deeper query-document relevance model at additional compute cost.

---

### NCP-AAI-164

A candidate plan must be critiqued against explicit requirements before actions execute. What reasoning improvement?

- **A.** ReAct-style iterative interaction
- **B.** Deterministic constraint solver
- **C.** Search over candidate plans
- **D.** Reflection and verification

**Answer: D. Reflection and verification**

**Domain:** Cognition, planning and memory

**Rationale:** Checks candidate results against criteria and evidence, revising discovered errors; external verification remains important.

**Option analysis:**

- **A — Incorrect:** ReAct-style iterative interaction. Iteratively selects actions based on observations, subject to explicit termination and resource limits.
- **B — Incorrect:** Deterministic constraint solver. Uses a deterministic algorithm to solve or verify hard time, capacity, or mathematical constraints.
- **C — Incorrect:** Search over candidate plans. Compares alternative plans against constraints while bounding exploration cost.
- **D — Correct:** Reflection and verification. Checks candidate results against criteria and evidence, revising discovered errors; external verification remains important.

---

### NCP-AAI-165

A manual's section headings must remain associated with the content during retrieval. Which chunking strategy?

- **A.** Structure-aware chunking
- **B.** Version-consistent embeddings
- **C.** Source provenance metadata
- **D.** Chunk overlap

**Answer: A. Structure-aware chunking**

**Domain:** Knowledge integration and data handling

**Rationale:** Chunks by meaningful document units such as headings, paragraphs, and tables to preserve context.

**Option analysis:**

- **A — Correct:** Structure-aware chunking. Chunks by meaningful document units such as headings, paragraphs, and tables to preserve context.
- **B — Incorrect:** Version-consistent embeddings. Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.
- **C — Incorrect:** Source provenance metadata. Associates chunks with source identifiers, versions, locations, and ingestion timestamps for traceable evidence.
- **D — Incorrect:** Chunk overlap. Duplicates some boundary text in adjacent chunks to preserve local context; excessive overlap increases cost.

---

### NCP-AAI-166

A chatbot must cite the exact source page and version for each retrieved passage. What should the index store?

- **A.** Incremental index updates
- **B.** Source provenance metadata
- **C.** Version-consistent embeddings
- **D.** Chunk overlap

**Answer: B. Source provenance metadata**

**Domain:** Knowledge integration and data handling

**Rationale:** Associates chunks with source identifiers, versions, locations, and ingestion timestamps for traceable evidence.

**Option analysis:**

- **A — Incorrect:** Incremental index updates. Detects changed, added, or deleted documents and updates affected records while maintaining consistency.
- **B — Correct:** Source provenance metadata. Associates chunks with source identifiers, versions, locations, and ingestion timestamps for traceable evidence.
- **C — Incorrect:** Version-consistent embeddings. Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.
- **D — Incorrect:** Chunk overlap. Duplicates some boundary text in adjacent chunks to preserve local context; excessive overlap increases cost.

---

### NCP-AAI-167

A benchmark has known relevant chunks and needs the fraction recovered in the first k hits. What metric?

- **A.** Recall@k
- **B.** Mean reciprocal rank
- **C.** Retrieval-generation ablation
- **D.** Answer relevance

**Answer: A. Recall@k**

**Domain:** Evaluation and tuning

**Rationale:** Measures the proportion of all relevant documents or chunks recovered among the top k retrieval results.

**Option analysis:**

- **A — Correct:** Recall@k. Measures the proportion of all relevant documents or chunks recovered among the top k retrieval results.
- **B — Incorrect:** Mean reciprocal rank. Averages the inverse rank of the first relevant result, rewarding earlier relevant hits.
- **C — Incorrect:** Retrieval-generation ablation. Controls retrieval or generation while varying the other component to isolate the cause of quality failures.
- **D — Incorrect:** Answer relevance. Measures how directly the response addresses the question actually asked.

---

### NCP-AAI-168

An optimizer must balance API expenditure with completed user objectives. What KPI?

- **A.** Tool-call accuracy
- **B.** Task success rate
- **C.** End-to-end latency
- **D.** Cost per successful task

**Answer: D. Cost per successful task**

**Domain:** Evaluation and tuning

**Rationale:** Relates model, tool, and compute costs to successfully completed tasks.

**Option analysis:**

- **A — Incorrect:** Tool-call accuracy. Measures correctness of tool selection and argument values.
- **B — Incorrect:** Task success rate. Measures the fraction of requested objectives that are completed according to defined success criteria.
- **C — Incorrect:** End-to-end latency. Measures the full elapsed time from user request to final result, including planning, tools, and inference.
- **D — Correct:** Cost per successful task. Relates model, tool, and compute costs to successfully completed tasks.

---

### NCP-AAI-169

Independent requests can be balanced across multiple identical inference servers. Which strategy?

- **A.** Priority and fair scheduling
- **B.** Horizontal replication
- **C.** GPU-aware orchestration
- **D.** Backpressure and bounded queues

**Answer: B. Horizontal replication**

**Domain:** Deployment and scaling

**Rationale:** Replicates independent model instances to increase throughput and availability.

**Option analysis:**

- **A — Incorrect:** Priority and fair scheduling. Allocates resources by job priority and prevents one workload or tenant from monopolizing capacity.
- **B — Correct:** Horizontal replication. Replicates independent model instances to increase throughput and availability.
- **C — Incorrect:** GPU-aware orchestration. Schedules containers based on accelerator resource requests, isolation, and topology constraints.
- **D — Incorrect:** Backpressure and bounded queues. Bounds queues and delays or rejects excess work to prevent unbounded memory growth and latency.

---

### NCP-AAI-170

Two agents may offer conflicting recommendations; a separate evaluator compares evidence and chooses. Which architecture?

- **A.** Debate with independent judge
- **B.** Conflict resolution and ownership
- **C.** Shared blackboard state
- **D.** Contract-based messaging

**Answer: A. Debate with independent judge**

**Domain:** Agent architecture and design

**Rationale:** Compares candidate answers and critiques to improve quality, while requiring independent verification and cost control.

**Option analysis:**

- **A — Correct:** Debate with independent judge. Compares candidate answers and critiques to improve quality, while requiring independent verification and cost control.
- **B — Incorrect:** Conflict resolution and ownership. Assigns write ownership and uses locking, version checks, or arbitration to prevent conflicting updates.
- **C — Incorrect:** Shared blackboard state. Lets several agents read common task state and write coordinated results to a shared workspace.
- **D — Incorrect:** Contract-based messaging. Defines structured task and response schemas and versions to clarify intent across agents.

---

### NCP-AAI-171

An agent cannot resolve conflicting policies for a sensitive customer case. What should it do?

- **A.** Reviewer evidence panel
- **B.** Human-on-the-loop monitoring
- **C.** Human escalation on uncertainty
- **D.** Pause or kill switch

**Answer: C. Human escalation on uncertainty**

**Domain:** Human-AI interaction and oversight

**Rationale:** Escalates to an authorized human when policy, evidence, or permissions are uncertain or the task fails.

**Option analysis:**

- **A — Incorrect:** Reviewer evidence panel. Displays evidence, proposed actions, risks, and alternatives so a reviewer can make an informed decision.
- **B — Incorrect:** Human-on-the-loop monitoring. Allows low-risk automation while supervisors monitor outcomes and intervene on exceptions.
- **C — Correct:** Human escalation on uncertainty. Escalates to an authorized human when policy, evidence, or permissions are uncertain or the task fails.
- **D — Incorrect:** Pause or kill switch. Provides operators an independent way to quickly stop unsafe behavior, preserving state and enabling recovery.

---

### NCP-AAI-172

A research agent repeatedly searches without deciding it has enough information. What design limit?

- **A.** Policy enforcement layer
- **B.** Finite-state machine
- **C.** Bounded agent loop
- **D.** Tool abstraction interface

**Answer: C. Bounded agent loop**

**Domain:** Agent architecture and design

**Rationale:** Sets maximum steps, time, cost, and explicit termination conditions to prevent indefinite looping.

**Option analysis:**

- **A — Incorrect:** Policy enforcement layer. Checks permissions and permitted actions outside the LLM, rejecting requests or routing them to approval.
- **B — Incorrect:** Finite-state machine. Defines valid states and transitions, rejecting invalid progression and tracking lifecycle state.
- **C — Correct:** Bounded agent loop. Sets maximum steps, time, cost, and explicit termination conditions to prevent indefinite looping.
- **D — Incorrect:** Tool abstraction interface. Separates business capabilities from model-specific integrations through stable input and output contracts.

---

### NCP-AAI-173

A research task lasts minutes, exceeding HTTP gateway timeouts. What API design?

- **A.** Streaming UI integration
- **B.** OCR and layout extraction
- **C.** Asynchronous job API
- **D.** Multimodal model

**Answer: C. Asynchronous job API**

**Domain:** Agent development

**Rationale:** Issues job identifiers for long-running tasks and provides separate status queries or completion notifications.

**Option analysis:**

- **A — Incorrect:** Streaming UI integration. Delivers tokens or progress events incrementally and clearly displays partial responses and errors.
- **B — Incorrect:** OCR and layout extraction. Extracts searchable text and structure from scanned images for retrieval and analysis.
- **C — Correct:** Asynchronous job API. Issues job identifiers for long-running tasks and provides separate status queries or completion notifications.
- **D — Incorrect:** Multimodal model. Processes multiple input modalities, such as text and images, jointly.

---

### NCP-AAI-174

Users need to understand which records will be modified by a proposed automation. What should the UI provide?

- **A.** Feedback capture and triage
- **B.** Accessible interaction design
- **C.** Transparent action preview
- **D.** Uncertainty and limitation disclosure

**Answer: C. Transparent action preview**

**Domain:** Human-AI interaction and oversight

**Rationale:** Shows the proposed action, target, and side effects before execution for user verification.

**Option analysis:**

- **A — Incorrect:** Feedback capture and triage. Captures feedback and failures, triages type and severity, and feeds reviewed examples into improvements.
- **B — Incorrect:** Accessible interaction design. Supports users with different abilities, languages, and devices by making status and errors perceivable.
- **C — Correct:** Transparent action preview. Shows the proposed action, target, and side effects before execution for user verification.
- **D — Incorrect:** Uncertainty and limitation disclosure. Communicates factual uncertainty and evidence limits to support informed human judgment.

---

### NCP-AAI-175

An analyst agent must query three independent sources before producing one synthesis. Which design reduces the critical path?

- **A.** Single tool-using agent
- **B.** Supervisor-worker architecture
- **C.** Parallel fan-out and aggregation
- **D.** Router architecture

**Answer: C. Parallel fan-out and aggregation**

**Domain:** Agent architecture and design

**Rationale:** Executes independent tasks concurrently and aggregates results to reduce critical-path latency.

**Option analysis:**

- **A — Incorrect:** Single tool-using agent. Lets one agent select tools toward a goal with low coordination overhead for simple tasks.
- **B — Incorrect:** Supervisor-worker architecture. Uses a supervisor to distribute tasks to specialists and consolidate and validate their results.
- **C — Correct:** Parallel fan-out and aggregation. Executes independent tasks concurrently and aggregates results to reduce critical-path latency.
- **D — Incorrect:** Router architecture. Routes requests to appropriate specialist paths or models, avoiding unnecessary execution.

---

### NCP-AAI-176

The inference model is fast but tool chains make users wait. Which metric captures experienced delay?

- **A.** Groundedness
- **B.** End-to-end latency
- **C.** Cost per successful task
- **D.** Tool-call accuracy

**Answer: B. End-to-end latency**

**Domain:** Evaluation and tuning

**Rationale:** Measures the full elapsed time from user request to final result, including planning, tools, and inference.

**Option analysis:**

- **A — Incorrect:** Groundedness. Measures whether factual claims in an answer are supported by retrieved or supplied evidence.
- **B — Correct:** End-to-end latency. Measures the full elapsed time from user request to final result, including planning, tools, and inference.
- **C — Incorrect:** Cost per successful task. Relates model, tool, and compute costs to successfully completed tasks.
- **D — Incorrect:** Tool-call accuracy. Measures correctness of tool selection and argument values.

---

### NCP-AAI-177

A collaboration uses a central workspace where agents contribute intermediate conclusions. What pattern?

- **A.** Contract-based messaging
- **B.** Shared blackboard state
- **C.** Hierarchical delegation
- **D.** Debate with independent judge

**Answer: B. Shared blackboard state**

**Domain:** Agent architecture and design

**Rationale:** Lets several agents read common task state and write coordinated results to a shared workspace.

**Option analysis:**

- **A — Incorrect:** Contract-based messaging. Defines structured task and response schemas and versions to clarify intent across agents.
- **B — Correct:** Shared blackboard state. Lets several agents read common task state and write coordinated results to a shared workspace.
- **C — Incorrect:** Hierarchical delegation. Recursively decomposes complex goals, limiting each delegate's responsibility and task scope.
- **D — Incorrect:** Debate with independent judge. Compares candidate answers and critiques to improve quality, while requiring independent verification and cost control.

---

### NCP-AAI-178

A support agent must follow a specific response style shown in three approved examples. Which approach?

- **A.** Clarification on ambiguous intent
- **B.** Few-shot examples
- **C.** Prompt templates with variables
- **D.** System instruction separation

**Answer: B. Few-shot examples**

**Domain:** Agent development

**Rationale:** Includes representative input and output demonstrations in context to guide behavior and format.

**Option analysis:**

- **A — Incorrect:** Clarification on ambiguous intent. Asks for clarification when essential input is ambiguous instead of guessing and triggering erroneous actions.
- **B — Correct:** Few-shot examples. Includes representative input and output demonstrations in context to guide behavior and format.
- **C — Incorrect:** Prompt templates with variables. Separates fixed instruction structure from validated dynamic inputs for reuse and version management.
- **D — Incorrect:** System instruction separation. Separates trusted instructions from untrusted user and retrieved data, with external policy enforcement.

---

### NCP-AAI-179

A supported GPU should provide partitioned compute and memory resources to multiple predictable workloads. Which technology?

- **A.** Triton Inference Server
- **B.** Multi-Instance GPU (MIG)
- **C.** NCCL collective communication
- **D.** NVIDIA DCGM

**Answer: B. Multi-Instance GPU (MIG)**

**Domain:** NVIDIA platform implementation

**Rationale:** Partitions supported GPUs into instances with isolated memory and compute; verify hardware and configuration support.

**Option analysis:**

- **A — Incorrect:** Triton Inference Server. Provides inference serving, scheduling, and batching for supported model backends.
- **B — Correct:** Multi-Instance GPU (MIG). Partitions supported GPUs into instances with isolated memory and compute; verify hardware and configuration support.
- **C — Incorrect:** NCCL collective communication. Optimizes multi-GPU collective communication such as AllReduce for training and inference.
- **D — Incorrect:** NVIDIA DCGM. Provides data-center GPU health, utilization, memory, error telemetry, and diagnostics.

---

### NCP-AAI-180

Several plausible task sequences differ in cost and risk; the agent must compare them before choosing. What approach?

- **A.** Deterministic constraint solver
- **B.** Search over candidate plans
- **C.** Plan-then-execute
- **D.** Reflection and verification

**Answer: B. Search over candidate plans**

**Domain:** Cognition, planning and memory

**Rationale:** Compares alternative plans against constraints while bounding exploration cost.

**Option analysis:**

- **A — Incorrect:** Deterministic constraint solver. Uses a deterministic algorithm to solve or verify hard time, capacity, or mathematical constraints.
- **B — Correct:** Search over candidate plans. Compares alternative plans against constraints while bounding exploration cost.
- **C — Incorrect:** Plan-then-execute. Structures goals into steps before execution, then revises the plan based on results when necessary.
- **D — Incorrect:** Reflection and verification. Checks candidate results against criteria and evidence, revising discovered errors; external verification remains important.

---

### NCP-AAI-181

Retrieval recall is good but the most relevant documents are ranked low. Which second-stage technique?

- **A.** Dense vector retrieval
- **B.** Sparse keyword retrieval
- **C.** Hybrid retrieval
- **D.** Cross-encoder reranking

**Answer: D. Cross-encoder reranking**

**Domain:** Knowledge integration and data handling

**Rationale:** Reranks initial candidates with a deeper query-document relevance model at additional compute cost.

**Option analysis:**

- **A — Incorrect:** Dense vector retrieval. Retrieves semantically similar items in embedding space even without exact term matches.
- **B — Incorrect:** Sparse keyword retrieval. Retrieves exact codes, names, and rare terms through token-based search such as BM25.
- **C — Incorrect:** Hybrid retrieval. Combines lexical and vector retrieval signals to capture exact matches and semantic similarity.
- **D — Correct:** Cross-encoder reranking. Reranks initial candidates with a deeper query-document relevance model at additional compute cost.

---

### NCP-AAI-182

A caller needs an immediate validated value and the operation completes quickly. What transport pattern fits?

- **A.** Correlation identifiers
- **B.** Synchronous request-response
- **C.** Event-driven messaging
- **D.** Agent-to-agent communication

**Answer: B. Synchronous request-response**

**Domain:** Agent architecture and design

**Rationale:** Requires the caller to wait for an immediate response, making long-running operations less suitable.

**Option analysis:**

- **A — Incorrect:** Correlation identifiers. Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.
- **B — Correct:** Synchronous request-response. Requires the caller to wait for an immediate response, making long-running operations less suitable.
- **C — Incorrect:** Event-driven messaging. Decouples producers and consumers using asynchronous events; handle duplicates, ordering, and retries.
- **D — Incorrect:** Agent-to-agent communication. Enables independent agents to exchange delegated tasks, status, and results with clear identity and trust boundaries.

---

### NCP-AAI-183

Resilience tests need simulated network partitions and temporary service failures. What approach?

- **A.** Contract tests
- **B.** End-to-end scenario test
- **C.** Fault injection
- **D.** Mock tools

**Answer: C. Fault injection**

**Domain:** Agent development

**Rationale:** Introduces controlled test-environment failures to verify timeouts, fallbacks, retries, and recovery.

**Option analysis:**

- **A — Incorrect:** Contract tests. Verifies input-output compatibility against the interface contract on both implementation sides.
- **B — Incorrect:** End-to-end scenario test. Exercises the complete journey from the user requirement through tool execution to the final result.
- **C — Correct:** Fault injection. Introduces controlled test-environment failures to verify timeouts, fallbacks, retries, and recovery.
- **D — Incorrect:** Mock tools. Controls mock tool responses to test call logic and failure paths without external systems.

---

### NCP-AAI-184

A company needs traceability of agent decisions while minimizing sensitive content in logs. Which control?

- **A.** External authorization checks
- **B.** Audit logging with redaction
- **C.** Data retention and deletion policy
- **D.** Prompt injection defense in depth

**Answer: B. Audit logging with redaction**

**Domain:** Safety, ethics and compliance

**Rationale:** Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.

**Option analysis:**

- **A — Incorrect:** External authorization checks. Enforces user, resource, and action permissions separately from model-generated decisions.
- **B — Correct:** Audit logging with redaction. Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.
- **C — Incorrect:** Data retention and deletion policy. Limits storage to approved purposes and periods and provides deletion, correction, and audit procedures.
- **D — Incorrect:** Prompt injection defense in depth. Combines trust boundaries, input screening, limited tools, and output/execution policies; a prompt alone cannot fully prevent attacks.

---

### NCP-AAI-185

Requests arrive faster than agents can process them, and queue memory grows without bound. What control?

- **A.** GPU-aware orchestration
- **B.** Backpressure and bounded queues
- **C.** Horizontal replication
- **D.** Capacity planning based on load tests

**Answer: B. Backpressure and bounded queues**

**Domain:** Deployment and scaling

**Rationale:** Bounds queues and delays or rejects excess work to prevent unbounded memory growth and latency.

**Option analysis:**

- **A — Incorrect:** GPU-aware orchestration. Schedules containers based on accelerator resource requests, isolation, and topology constraints.
- **B — Correct:** Backpressure and bounded queues. Bounds queues and delays or rejects excess work to prevent unbounded memory growth and latency.
- **C — Incorrect:** Horizontal replication. Replicates independent model instances to increase throughput and availability.
- **D — Incorrect:** Capacity planning based on load tests. Estimates required servers based on representative input lengths, concurrency, GPU memory, and measured throughput.

---

### NCP-AAI-186

A single request needs simultaneous compute on shards of the same layer. What strategy?

- **A.** Tensor parallelism
- **B.** Quantization
- **C.** Speculative decoding
- **D.** Continuous batching

**Answer: A. Tensor parallelism**

**Domain:** Deployment and scaling

**Rationale:** Splits within-layer tensor computations across GPUs while accounting for communication overhead.

**Option analysis:**

- **A — Correct:** Tensor parallelism. Splits within-layer tensor computations across GPUs while accounting for communication overhead.
- **B — Incorrect:** Quantization. Uses reduced numerical precision to improve memory usage and supported hardware performance; validate accuracy.
- **C — Incorrect:** Speculative decoding. Verifies tokens proposed by a draft model or candidate generator with a target model to accelerate supported decoding.
- **D — Incorrect:** Continuous batching. Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.

---

### NCP-AAI-187

A Kubernetes platform must automate supported GPU driver and device plugin management. Which NVIDIA component?

- **A.** NVIDIA DCGM
- **B.** NCCL collective communication
- **C.** Multi-Instance GPU (MIG)
- **D.** NVIDIA GPU Operator

**Answer: D. NVIDIA GPU Operator**

**Domain:** NVIDIA platform implementation

**Rationale:** Automates supported GPU driver, device plugin, and related operational component management in Kubernetes.

**Option analysis:**

- **A — Incorrect:** NVIDIA DCGM. Provides data-center GPU health, utilization, memory, error telemetry, and diagnostics.
- **B — Incorrect:** NCCL collective communication. Optimizes multi-GPU collective communication such as AllReduce for training and inference.
- **C — Incorrect:** Multi-Instance GPU (MIG). Partitions supported GPUs into instances with isolated memory and compute; verify hardware and configuration support.
- **D — Correct:** NVIDIA GPU Operator. Automates supported GPU driver, device plugin, and related operational component management in Kubernetes.

---

### NCP-AAI-188

An autoregressive decoder recomputes attention states for all earlier tokens each step. What cache helps?

- **A.** Tensor parallelism
- **B.** Continuous batching
- **C.** KV cache
- **D.** Speculative decoding

**Answer: C. KV cache**

**Domain:** Deployment and scaling

**Rationale:** Stores past attention keys and values to avoid repeated computation; memory grows with context and concurrency.

**Option analysis:**

- **A — Incorrect:** Tensor parallelism. Splits within-layer tensor computations across GPUs while accounting for communication overhead.
- **B — Incorrect:** Continuous batching. Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.
- **C — Correct:** KV cache. Stores past attention keys and values to avoid repeated computation; memory grows with context and concurrency.
- **D — Incorrect:** Speculative decoding. Verifies tokens proposed by a draft model or candidate generator with a target model to accelerate supported decoding.

---

### NCP-AAI-189

A team needs to evaluate and profile agent workflows across existing supported frameworks. Which NVIDIA toolkit?

- **A.** NeMo Agent Toolkit
- **B.** NeMo Retriever
- **C.** NeMo Guardrails
- **D.** NVIDIA NIM

**Answer: A. NeMo Agent Toolkit**

**Domain:** NVIDIA platform implementation

**Rationale:** Connects agent frameworks and supports capabilities such as workflow evaluation and profiling according to version.

**Option analysis:**

- **A — Correct:** NeMo Agent Toolkit. Connects agent frameworks and supports capabilities such as workflow evaluation and profiling according to version.
- **B — Incorrect:** NeMo Retriever. Provides NVIDIA retrieval components for supported embedding, reranking, and information extraction workflows.
- **C — Incorrect:** NeMo Guardrails. Provides conversation and tool-flow guardrails; independent authorization remains necessary.
- **D — Incorrect:** NVIDIA NIM. Packages supported models as optimized inference microservices with standard APIs; verify hardware, model, and version support.

---

### NCP-AAI-190

A new orchestrator breaks schema compatibility; operations must quickly restore the prior stack. What capability?

- **A.** Checkpointed workflow state
- **B.** Canary rollout
- **C.** Versioned rollback
- **D.** Graceful degradation

**Answer: C. Versioned rollback**

**Domain:** Deployment and scaling

**Rationale:** Preserves versioned known-good models, prompts, and tool configuration for restoration.

**Option analysis:**

- **A — Incorrect:** Checkpointed workflow state. Persists long-running workflow progress and completed steps for safe resumption after failure.
- **B — Incorrect:** Canary rollout. Evaluates a new version on a small live-traffic percentage, expanding gradually when metrics are acceptable.
- **C — Correct:** Versioned rollback. Preserves versioned known-good models, prompts, and tool configuration for restoration.
- **D — Incorrect:** Graceful degradation. Preserves safe core functionality when optional components fail.

---

### NCP-AAI-191

An agent's recommendations systematically differ for comparable users in different demographics. What assessment?

- **A.** Bias and impact assessment
- **B.** Prompt injection defense in depth
- **C.** Data retention and deletion policy
- **D.** Audit logging with redaction

**Answer: A. Bias and impact assessment**

**Domain:** Safety, ethics and compliance

**Rationale:** Evaluates performance and adverse impact across relevant groups and use contexts, then mitigates identified issues.

**Option analysis:**

- **A — Correct:** Bias and impact assessment. Evaluates performance and adverse impact across relevant groups and use contexts, then mitigates identified issues.
- **B — Incorrect:** Prompt injection defense in depth. Combines trust boundaries, input screening, limited tools, and output/execution policies; a prompt alone cannot fully prevent attacks.
- **C — Incorrect:** Data retention and deletion policy. Limits storage to approved purposes and periods and provides deletion, correction, and audit procedures.
- **D — Incorrect:** Audit logging with redaction. Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.

---

### NCP-AAI-192

Responses from many concurrent delegated tasks arrive out of order. What allows matching responses to requests?

- **A.** Model Context Protocol (MCP)
- **B.** Event-driven messaging
- **C.** Correlation identifiers
- **D.** Synchronous request-response

**Answer: C. Correlation identifiers**

**Domain:** Agent architecture and design

**Rationale:** Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.

**Option analysis:**

- **A — Incorrect:** Model Context Protocol (MCP). Standardizes client-server connections for tools, resources, and context; authentication and authorization must still be enforced.
- **B — Incorrect:** Event-driven messaging. Decouples producers and consumers using asynchronous events; handle duplicates, ordering, and retries.
- **C — Correct:** Correlation identifiers. Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.
- **D — Incorrect:** Synchronous request-response. Requires the caller to wait for an immediate response, making long-running operations less suitable.

---

### NCP-AAI-193

A new agent release should initially serve 2% of users, with automatic rollback on degradation. Which strategy?

- **A.** Versioned rollback
- **B.** Canary rollout
- **C.** Checkpointed workflow state
- **D.** Graceful degradation

**Answer: B. Canary rollout**

**Domain:** Deployment and scaling

**Rationale:** Evaluates a new version on a small live-traffic percentage, expanding gradually when metrics are acceptable.

**Option analysis:**

- **A — Incorrect:** Versioned rollback. Preserves versioned known-good models, prompts, and tool configuration for restoration.
- **B — Correct:** Canary rollout. Evaluates a new version on a small live-traffic percentage, expanding gradually when metrics are acceptable.
- **C — Incorrect:** Checkpointed workflow state. Persists long-running workflow progress and completed steps for safe resumption after failure.
- **D — Incorrect:** Graceful degradation. Preserves safe core functionality when optional components fail.

---

### NCP-AAI-194

A read-only assistant receives credentials that can delete production records. What is the primary fix?

- **A.** Timeout and circuit breaker
- **B.** Structured tool error handling
- **C.** Scoped tool credentials
- **D.** Idempotency key

**Answer: C. Scoped tool credentials**

**Domain:** Agent development

**Rationale:** Applies least privilege to each tool so an agent cannot exercise excessive permissions.

**Option analysis:**

- **A — Incorrect:** Timeout and circuit breaker. Limits dependency wait time and temporarily blocks calls to repeatedly failing services.
- **B — Incorrect:** Structured tool error handling. Distinguishes transient and permanent failures with explicit error states to support recovery or termination.
- **C — Correct:** Scoped tool credentials. Applies least privilege to each tool so an agent cannot exercise excessive permissions.
- **D — Incorrect:** Idempotency key. Uses the same logical operation identifier to prevent repeated side effects from duplicate requests.

---

### NCP-AAI-195

Bills spike despite unchanged user volume because tasks became iterative. What should be monitored?

- **A.** Dependency health checks
- **B.** Operational SLO and error budget
- **C.** Distributed tracing
- **D.** Token and step budget alert

**Answer: D. Token and step budget alert**

**Domain:** Run, monitor and maintain

**Rationale:** Tracks calls, tokens, and execution time to detect unexpected loops or cost increases.

**Option analysis:**

- **A — Incorrect:** Dependency health checks. Checks the availability, connectivity, and readiness of retrieval, data, and model dependencies.
- **B — Incorrect:** Operational SLO and error budget. Defines success and latency targets and tolerated failure budgets to guide release and incident priorities.
- **C — Incorrect:** Distributed tracing. Correlates per-request agent, tool, retrieval, and model calls to identify bottlenecks and failures.
- **D — Correct:** Token and step budget alert. Tracks calls, tokens, and execution time to detect unexpected loops or cost increases.

---

### NCP-AAI-196

A chief agent selects specialist agents, assigns subtasks and reviews their outputs. Which pattern?

- **A.** Supervisor-worker architecture
- **B.** Deterministic workflow
- **C.** Parallel fan-out and aggregation
- **D.** Router architecture

**Answer: A. Supervisor-worker architecture**

**Domain:** Agent architecture and design

**Rationale:** Uses a supervisor to distribute tasks to specialists and consolidate and validate their results.

**Option analysis:**

- **A — Correct:** Supervisor-worker architecture. Uses a supervisor to distribute tasks to specialists and consolidate and validate their results.
- **B — Incorrect:** Deterministic workflow. Uses fixed steps and branching rules for predictable tasks that do not require high autonomy.
- **C — Incorrect:** Parallel fan-out and aggregation. Executes independent tasks concurrently and aggregates results to reduce critical-path latency.
- **D — Incorrect:** Router architecture. Routes requests to appropriate specialist paths or models, avoiding unnecessary execution.

---

### NCP-AAI-197

A new planner improves booking but may damage cancellation handling. What should be run before deployment?

- **A.** Online randomized A/B test
- **B.** Offline regression evaluation
- **C.** Hyperparameter or prompt sweep
- **D.** Golden evaluation dataset

**Answer: B. Offline regression evaluation**

**Domain:** Evaluation and tuning

**Rationale:** Tests fixed historical cases after a change to detect regressions in previously working behavior.

**Option analysis:**

- **A — Incorrect:** Online randomized A/B test. Randomly assigns comparable real users to variants to measure actual service impact.
- **B — Correct:** Offline regression evaluation. Tests fixed historical cases after a change to detect regressions in previously working behavior.
- **C — Incorrect:** Hyperparameter or prompt sweep. Compares candidate parameters or prompts against a fixed evaluation dataset to optimize quality, cost, and latency.
- **D — Incorrect:** Golden evaluation dataset. Maintains reviewed representative requests, expected outcomes, and evidence for repeatable comparison.

---

### NCP-AAI-198

Users report repeated wrong answers but feedback is not linked to evaluation examples. What process is needed?

- **A.** Feedback capture and triage
- **B.** Uncertainty and limitation disclosure
- **C.** Transparent action preview
- **D.** User correction and undo

**Answer: A. Feedback capture and triage**

**Domain:** Human-AI interaction and oversight

**Rationale:** Captures feedback and failures, triages type and severity, and feeds reviewed examples into improvements.

**Option analysis:**

- **A — Correct:** Feedback capture and triage. Captures feedback and failures, triages type and severity, and feeds reviewed examples into improvements.
- **B — Incorrect:** Uncertainty and limitation disclosure. Communicates factual uncertainty and evidence limits to support informed human judgment.
- **C — Incorrect:** Transparent action preview. Shows the proposed action, target, and side effects before execution for user verification.
- **D — Incorrect:** User correction and undo. Lets users correct inaccurate inputs or memories and revise or undo reversible outcomes.

---

### NCP-AAI-199

A clinician must review an AI suggestion with source evidence and uncertainty before deciding. What interface feature?

- **A.** Pause or kill switch
- **B.** Human escalation on uncertainty
- **C.** Human approval before execution
- **D.** Reviewer evidence panel

**Answer: D. Reviewer evidence panel**

**Domain:** Human-AI interaction and oversight

**Rationale:** Displays evidence, proposed actions, risks, and alternatives so a reviewer can make an informed decision.

**Option analysis:**

- **A — Incorrect:** Pause or kill switch. Provides operators an independent way to quickly stop unsafe behavior, preserving state and enabling recovery.
- **B — Incorrect:** Human escalation on uncertainty. Escalates to an authorized human when policy, evidence, or permissions are uncertain or the task fails.
- **C — Incorrect:** Human approval before execution. Requires an accountable human to approve the specific action and its impact before high-impact or irreversible execution.
- **D — Correct:** Reviewer evidence panel. Displays evidence, proposed actions, risks, and alternatives so a reviewer can make an informed decision.

---

### NCP-AAI-200

A long dialogue exceeds the model context but important decisions must remain available. What technique?

- **A.** Persistent episodic memory
- **B.** Context summarization
- **C.** Short-term working memory
- **D.** Memory expiration and correction

**Answer: B. Context summarization**

**Domain:** Cognition, planning and memory

**Rationale:** Compresses long history to fit context limits while checking preservation of important facts and uncertainty.

**Option analysis:**

- **A — Incorrect:** Persistent episodic memory. Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.
- **B — Correct:** Context summarization. Compresses long history to fit context limits while checking preservation of important facts and uncertainty.
- **C — Incorrect:** Short-term working memory. Stores intermediate state and results needed only during the current task or session.
- **D — Incorrect:** Memory expiration and correction. Expires, corrects, or deletes obsolete and inaccurate memory to maintain consistency and privacy.

---

## Set 5 — 50 questions

### NCP-AAI-201

A multi-agent workflow's components pass unit tests but the final process fails. Which testing scope?

- **A.** Contract tests
- **B.** Adversarial test corpus
- **C.** End-to-end scenario test
- **D.** Mock tools

**Answer: C. End-to-end scenario test**

**Domain:** Agent development

**Rationale:** Exercises the complete journey from the user requirement through tool execution to the final result.

**Option analysis:**

- **A — Incorrect:** Contract tests. Verifies input-output compatibility against the interface contract on both implementation sides.
- **B — Incorrect:** Adversarial test corpus. Includes injection, authorization bypass, and boundary cases to evaluate safety policy weaknesses.
- **C — Correct:** End-to-end scenario test. Exercises the complete journey from the user requirement through tool execution to the final result.
- **D — Incorrect:** Mock tools. Controls mock tool responses to test call logic and failure paths without external systems.

---

### NCP-AAI-202

A smaller model proposes several tokens and the target model verifies them to accelerate decoding. Which technique?

- **A.** KV cache
- **B.** Continuous batching
- **C.** Speculative decoding
- **D.** Tensor parallelism

**Answer: C. Speculative decoding**

**Domain:** Deployment and scaling

**Rationale:** Verifies tokens proposed by a draft model or candidate generator with a target model to accelerate supported decoding.

**Option analysis:**

- **A — Incorrect:** KV cache. Stores past attention keys and values to avoid repeated computation; memory grows with context and concurrency.
- **B — Incorrect:** Continuous batching. Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.
- **C — Correct:** Speculative decoding. Verifies tokens proposed by a draft model or candidate generator with a target model to accelerate supported decoding.
- **D — Incorrect:** Tensor parallelism. Splits within-layer tensor computations across GPUs while accounting for communication overhead.

---

### NCP-AAI-203

A cluster needs a consistent GPU software stack across nodes rather than manual installation on each one. What fits?

- **A.** NVIDIA DCGM
- **B.** NVIDIA GPU Operator
- **C.** Triton Inference Server
- **D.** NCCL collective communication

**Answer: B. NVIDIA GPU Operator**

**Domain:** NVIDIA platform implementation

**Rationale:** Automates supported GPU driver, device plugin, and related operational component management in Kubernetes.

**Option analysis:**

- **A — Incorrect:** NVIDIA DCGM. Provides data-center GPU health, utilization, memory, error telemetry, and diagnostics.
- **B — Correct:** NVIDIA GPU Operator. Automates supported GPU driver, device plugin, and related operational component management in Kubernetes.
- **C — Incorrect:** Triton Inference Server. Provides inference serving, scheduling, and batching for supported model backends.
- **D — Incorrect:** NCCL collective communication. Optimizes multi-GPU collective communication such as AllReduce for training and inference.

---

### NCP-AAI-204

An agent UI displays approval status only with green or red colors. What design improvement is required?

- **A.** User correction and undo
- **B.** Uncertainty and limitation disclosure
- **C.** Accessible interaction design
- **D.** Transparent action preview

**Answer: C. Accessible interaction design**

**Domain:** Human-AI interaction and oversight

**Rationale:** Supports users with different abilities, languages, and devices by making status and errors perceivable.

**Option analysis:**

- **A — Incorrect:** User correction and undo. Lets users correct inaccurate inputs or memories and revise or undo reversible outcomes.
- **B — Incorrect:** Uncertainty and limitation disclosure. Communicates factual uncertainty and evidence limits to support informed human judgment.
- **C — Correct:** Accessible interaction design. Supports users with different abilities, languages, and devices by making status and errors perceivable.
- **D — Incorrect:** Transparent action preview. Shows the proposed action, target, and side effects before execution for user verification.

---

### NCP-AAI-205

Operations needs an objective rule for when reliability degradation should halt new releases. Which practice?

- **A.** Incident runbook
- **B.** Distributed tracing
- **C.** Token and step budget alert
- **D.** Operational SLO and error budget

**Answer: D. Operational SLO and error budget**

**Domain:** Run, monitor and maintain

**Rationale:** Defines success and latency targets and tolerated failure budgets to guide release and incident priorities.

**Option analysis:**

- **A — Incorrect:** Incident runbook. Documents diagnostics, mitigation, responsible owners, and rollback steps for consistent incident response.
- **B — Incorrect:** Distributed tracing. Correlates per-request agent, tool, retrieval, and model calls to identify bottlenecks and failures.
- **C — Incorrect:** Token and step budget alert. Tracks calls, tokens, and execution time to detect unexpected loops or cost increases.
- **D — Correct:** Operational SLO and error budget. Defines success and latency targets and tolerated failure budgets to guide release and incident priorities.

---

### NCP-AAI-206

A support assistant needs to choose between ticket lookup and documentation search; no specialist coordination is needed. Which architecture?

- **A.** Single tool-using agent
- **B.** Supervisor-worker architecture
- **C.** Deterministic workflow
- **D.** Router architecture

**Answer: A. Single tool-using agent**

**Domain:** Agent architecture and design

**Rationale:** Lets one agent select tools toward a goal with low coordination overhead for simple tasks.

**Option analysis:**

- **A — Correct:** Single tool-using agent. Lets one agent select tools toward a goal with low coordination overhead for simple tasks.
- **B — Incorrect:** Supervisor-worker architecture. Uses a supervisor to distribute tasks to specialists and consolidate and validate their results.
- **C — Incorrect:** Deterministic workflow. Uses fixed steps and branching rules for predictable tasks that do not require high autonomy.
- **D — Incorrect:** Router architecture. Routes requests to appropriate specialist paths or models, avoiding unnecessary execution.

---

### NCP-AAI-207

An expensive model is temporarily unavailable, so the system offers an approved limited FAQ mode. Which strategy?

- **A.** Canary rollout
- **B.** Stateless frontend with external session state
- **C.** Graceful degradation
- **D.** Versioned rollback

**Answer: C. Graceful degradation**

**Domain:** Deployment and scaling

**Rationale:** Preserves safe core functionality when optional components fail.

**Option analysis:**

- **A — Incorrect:** Canary rollout. Evaluates a new version on a small live-traffic percentage, expanding gradually when metrics are acceptable.
- **B — Incorrect:** Stateless frontend with external session state. Stores session state externally so requests can move between independently scalable replicas.
- **C — Correct:** Graceful degradation. Preserves safe core functionality when optional components fail.
- **D — Incorrect:** Versioned rollback. Preserves versioned known-good models, prompts, and tool configuration for restoration.

---

### NCP-AAI-208

Before launch, the team must estimate GPUs for 1,000 simultaneous users at a p95 target. What activity?

- **A.** Capacity planning based on load tests
- **B.** Backpressure and bounded queues
- **C.** Horizontal replication
- **D.** GPU-aware orchestration

**Answer: A. Capacity planning based on load tests**

**Domain:** Deployment and scaling

**Rationale:** Estimates required servers based on representative input lengths, concurrency, GPU memory, and measured throughput.

**Option analysis:**

- **A — Correct:** Capacity planning based on load tests. Estimates required servers based on representative input lengths, concurrency, GPU memory, and measured throughput.
- **B — Incorrect:** Backpressure and bounded queues. Bounds queues and delays or rejects excess work to prevent unbounded memory growth and latency.
- **C — Incorrect:** Horizontal replication. Replicates independent model instances to increase throughput and availability.
- **D — Incorrect:** GPU-aware orchestration. Schedules containers based on accelerator resource requests, isolation, and topology constraints.

---

### NCP-AAI-209

An enterprise wants to self-host a supported LLM using a packaged inference microservice and standard API. Which NVIDIA offering?

- **A.** NVIDIA NIM
- **B.** NeMo Retriever
- **C.** NeMo Agent Toolkit
- **D.** TensorRT-LLM

**Answer: A. NVIDIA NIM**

**Domain:** NVIDIA platform implementation

**Rationale:** Packages supported models as optimized inference microservices with standard APIs; verify hardware, model, and version support.

**Option analysis:**

- **A — Correct:** NVIDIA NIM. Packages supported models as optimized inference microservices with standard APIs; verify hardware, model, and version support.
- **B — Incorrect:** NeMo Retriever. Provides NVIDIA retrieval components for supported embedding, reranking, and information extraction workflows.
- **C — Incorrect:** NeMo Agent Toolkit. Connects agent frameworks and supports capabilities such as workflow evaluation and profiling according to version.
- **D — Incorrect:** TensorRT-LLM. Provides LLM inference engine optimization and efficient execution on supported NVIDIA GPUs.

---

### NCP-AAI-210

A policy assistant must let users inspect supporting evidence for its recommendations. Which design?

- **A.** Abstention on insufficient evidence
- **B.** Query rewriting
- **C.** Retrieval with citations
- **D.** Knowledge graph traversal

**Answer: C. Retrieval with citations**

**Domain:** Knowledge integration and data handling

**Rationale:** Connects retrieved passages to verifiable source identifiers and checks that claims are supported.

**Option analysis:**

- **A — Incorrect:** Abstention on insufficient evidence. Acknowledges insufficient evidence or asks for more information instead of inventing facts.
- **B — Incorrect:** Query rewriting. Clarifies the retrieval query while retaining original user intent and constraints.
- **C — Correct:** Retrieval with citations. Connects retrieved passages to verifiable source identifiers and checks that claims are supported.
- **D — Incorrect:** Knowledge graph traversal. Traverses explicit entities and relationships to answer linked or multi-hop questions.

---

### NCP-AAI-211

A complex natural-language question contains unnecessary conversational words. What step creates a focused retrieval request?

- **A.** Retrieval with citations
- **B.** Abstention on insufficient evidence
- **C.** Knowledge graph traversal
- **D.** Query rewriting

**Answer: D. Query rewriting**

**Domain:** Knowledge integration and data handling

**Rationale:** Clarifies the retrieval query while retaining original user intent and constraints.

**Option analysis:**

- **A — Incorrect:** Retrieval with citations. Connects retrieved passages to verifiable source identifiers and checks that claims are supported.
- **B — Incorrect:** Abstention on insufficient evidence. Acknowledges insufficient evidence or asks for more information instead of inventing facts.
- **C — Incorrect:** Knowledge graph traversal. Traverses explicit entities and relationships to answer linked or multi-hop questions.
- **D — Correct:** Query rewriting. Clarifies the retrieval query while retaining original user intent and constraints.

---

### NCP-AAI-212

A multi-stage task has a strict completion-time objective. What should be measured instead of LLM-only speed?

- **A.** Groundedness
- **B.** End-to-end latency
- **C.** Task success rate
- **D.** Cost per successful task

**Answer: B. End-to-end latency**

**Domain:** Evaluation and tuning

**Rationale:** Measures the full elapsed time from user request to final result, including planning, tools, and inference.

**Option analysis:**

- **A — Incorrect:** Groundedness. Measures whether factual claims in an answer are supported by retrieved or supplied evidence.
- **B — Correct:** End-to-end latency. Measures the full elapsed time from user request to final result, including planning, tools, and inference.
- **C — Incorrect:** Task success rate. Measures the fraction of requested objectives that are completed according to defined success criteria.
- **D — Incorrect:** Cost per successful task. Relates model, tool, and compute costs to successfully completed tasks.

---

### NCP-AAI-213

Multiple workers propose incompatible state changes and need a deterministic arbitration rule. Which mechanism?

- **A.** Debate with independent judge
- **B.** Shared blackboard state
- **C.** Conflict resolution and ownership
- **D.** Contract-based messaging

**Answer: C. Conflict resolution and ownership**

**Domain:** Agent architecture and design

**Rationale:** Assigns write ownership and uses locking, version checks, or arbitration to prevent conflicting updates.

**Option analysis:**

- **A — Incorrect:** Debate with independent judge. Compares candidate answers and critiques to improve quality, while requiring independent verification and cost control.
- **B — Incorrect:** Shared blackboard state. Lets several agents read common task state and write coordinated results to a shared workspace.
- **C — Correct:** Conflict resolution and ownership. Assigns write ownership and uses locking, version checks, or arbitration to prevent conflicting updates.
- **D — Incorrect:** Contract-based messaging. Defines structured task and response schemas and versions to clarify intent across agents.

---

### NCP-AAI-214

Text-only tickets should use a cheap text model while image tickets require a vision-capable path. Which design?

- **A.** Multimodal model
- **B.** Modality-aware routing
- **C.** Streaming UI integration
- **D.** Asynchronous job API

**Answer: B. Modality-aware routing**

**Domain:** Agent development

**Rationale:** Selects appropriate preprocessing and model paths for input types and tasks, such as image, speech, or text.

**Option analysis:**

- **A — Incorrect:** Multimodal model. Processes multiple input modalities, such as text and images, jointly.
- **B — Correct:** Modality-aware routing. Selects appropriate preprocessing and model paths for input types and tasks, such as image, speech, or text.
- **C — Incorrect:** Streaming UI integration. Delivers tokens or progress events incrementally and clearly displays partial responses and errors.
- **D — Incorrect:** Asynchronous job API. Issues job identifiers for long-running tasks and provides separate status queries or completion notifications.

---

### NCP-AAI-215

A query uses different wording from relevant manuals but has similar meaning. Which retrieval method?

- **A.** Dense vector retrieval
- **B.** Metadata filtering
- **C.** Cross-encoder reranking
- **D.** Hybrid retrieval

**Answer: A. Dense vector retrieval**

**Domain:** Knowledge integration and data handling

**Rationale:** Retrieves semantically similar items in embedding space even without exact term matches.

**Option analysis:**

- **A — Correct:** Dense vector retrieval. Retrieves semantically similar items in embedding space even without exact term matches.
- **B — Incorrect:** Metadata filtering. Constrains retrieval candidates by dates, tenant, permissions, or other metadata.
- **C — Incorrect:** Cross-encoder reranking. Reranks initial candidates with a deeper query-document relevance model at additional compute cost.
- **D — Incorrect:** Hybrid retrieval. Combines lexical and vector retrieval signals to capture exact matches and semantic similarity.

---

### NCP-AAI-216

A production database deletion requires oversight before any side effect. Where should the approval gate sit?

- **A.** Pause or kill switch
- **B.** Human escalation on uncertainty
- **C.** Reviewer evidence panel
- **D.** Human approval before execution

**Answer: D. Human approval before execution**

**Domain:** Human-AI interaction and oversight

**Rationale:** Requires an accountable human to approve the specific action and its impact before high-impact or irreversible execution.

**Option analysis:**

- **A — Incorrect:** Pause or kill switch. Provides operators an independent way to quickly stop unsafe behavior, preserving state and enabling recovery.
- **B — Incorrect:** Human escalation on uncertainty. Escalates to an authorized human when policy, evidence, or permissions are uncertain or the task fails.
- **C — Incorrect:** Reviewer evidence panel. Displays evidence, proposed actions, risks, and alternatives so a reviewer can make an informed decision.
- **D — Correct:** Human approval before execution. Requires an accountable human to approve the specific action and its impact before high-impact or irreversible execution.

---

### NCP-AAI-217

A tool requires a destination account, but the user supplied two possible accounts. Which behavior?

- **A.** Constrained structured output
- **B.** System instruction separation
- **C.** Prompt templates with variables
- **D.** Clarification on ambiguous intent

**Answer: D. Clarification on ambiguous intent**

**Domain:** Agent development

**Rationale:** Asks for clarification when essential input is ambiguous instead of guessing and triggering erroneous actions.

**Option analysis:**

- **A — Incorrect:** Constrained structured output. Uses supported structured generation and independent validation to meet a parseable output contract.
- **B — Incorrect:** System instruction separation. Separates trusted instructions from untrusted user and retrieved data, with external policy enforcement.
- **C — Incorrect:** Prompt templates with variables. Separates fixed instruction structure from validated dynamic inputs for reuse and version management.
- **D — Correct:** Clarification on ambiguous intent. Asks for clarification when essential input is ambiguous instead of guessing and triggering erroneous actions.

---

### NCP-AAI-218

An agent should query inventory but must not have permission to change prices. What authorization approach?

- **A.** Idempotency key
- **B.** Scoped tool credentials
- **C.** Structured tool error handling
- **D.** Timeout and circuit breaker

**Answer: B. Scoped tool credentials**

**Domain:** Agent development

**Rationale:** Applies least privilege to each tool so an agent cannot exercise excessive permissions.

**Option analysis:**

- **A — Incorrect:** Idempotency key. Uses the same logical operation identifier to prevent repeated side effects from duplicate requests.
- **B — Correct:** Scoped tool credentials. Applies least privilege to each tool so an agent cannot exercise excessive permissions.
- **C — Incorrect:** Structured tool error handling. Distinguishes transient and permanent failures with explicit error states to support recovery or termination.
- **D — Incorrect:** Timeout and circuit breaker. Limits dependency wait time and temporarily blocks calls to repeatedly failing services.

---

### NCP-AAI-219

An inference pod cannot start because the scheduler ignores accelerator resource requirements. What should be configured?

- **A.** GPU-aware orchestration
- **B.** Capacity planning based on load tests
- **C.** Backpressure and bounded queues
- **D.** Horizontal replication

**Answer: A. GPU-aware orchestration**

**Domain:** Deployment and scaling

**Rationale:** Schedules containers based on accelerator resource requests, isolation, and topology constraints.

**Option analysis:**

- **A — Correct:** GPU-aware orchestration. Schedules containers based on accelerator resource requests, isolation, and topology constraints.
- **B — Incorrect:** Capacity planning based on load tests. Estimates required servers based on representative input lengths, concurrency, GPU memory, and measured throughput.
- **C — Incorrect:** Backpressure and bounded queues. Bounds queues and delays or rejects excess work to prevent unbounded memory growth and latency.
- **D — Incorrect:** Horizontal replication. Replicates independent model instances to increase throughput and availability.

---

### NCP-AAI-220

An auditor asks why a retrieved policy answer used an expired revision. What metadata enables tracing?

- **A.** Structure-aware chunking
- **B.** Version-consistent embeddings
- **C.** Incremental index updates
- **D.** Source provenance metadata

**Answer: D. Source provenance metadata**

**Domain:** Knowledge integration and data handling

**Rationale:** Associates chunks with source identifiers, versions, locations, and ingestion timestamps for traceable evidence.

**Option analysis:**

- **A — Incorrect:** Structure-aware chunking. Chunks by meaningful document units such as headings, paragraphs, and tables to preserve context.
- **B — Incorrect:** Version-consistent embeddings. Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.
- **C — Incorrect:** Incremental index updates. Detects changed, added, or deleted documents and updates affected records while maintaining consistency.
- **D — Correct:** Source provenance metadata. Associates chunks with source identifiers, versions, locations, and ingestion timestamps for traceable evidence.

---

### NCP-AAI-221

A model knows a classification task but confuses two labels with similar policy definitions. What prompt technique adds demonstrations?

- **A.** System instruction separation
- **B.** Prompt templates with variables
- **C.** Clarification on ambiguous intent
- **D.** Few-shot examples

**Answer: D. Few-shot examples**

**Domain:** Agent development

**Rationale:** Includes representative input and output demonstrations in context to guide behavior and format.

**Option analysis:**

- **A — Incorrect:** System instruction separation. Separates trusted instructions from untrusted user and retrieved data, with external policy enforcement.
- **B — Incorrect:** Prompt templates with variables. Separates fixed instruction structure from validated dynamic inputs for reuse and version management.
- **C — Incorrect:** Clarification on ambiguous intent. Asks for clarification when essential input is ambiguous instead of guessing and triggering erroneous actions.
- **D — Correct:** Few-shot examples. Includes representative input and output demonstrations in context to guide behavior and format.

---

### NCP-AAI-222

Load balancing sends successive chat requests to different replicas. How should conversation state be managed?

- **A.** Canary rollout
- **B.** Graceful degradation
- **C.** Versioned rollback
- **D.** Stateless frontend with external session state

**Answer: D. Stateless frontend with external session state**

**Domain:** Deployment and scaling

**Rationale:** Stores session state externally so requests can move between independently scalable replicas.

**Option analysis:**

- **A — Incorrect:** Canary rollout. Evaluates a new version on a small live-traffic percentage, expanding gradually when metrics are acceptable.
- **B — Incorrect:** Graceful degradation. Preserves safe core functionality when optional components fail.
- **C — Incorrect:** Versioned rollback. Preserves versioned known-good models, prompts, and tool configuration for restoration.
- **D — Correct:** Stateless frontend with external session state. Stores session state externally so requests can move between independently scalable replicas.

---

### NCP-AAI-223

A scheduling agent must satisfy hard resource and time constraints with provable checks. What component should validate the schedule?

- **A.** Search over candidate plans
- **B.** Deterministic constraint solver
- **C.** Reflection and verification
- **D.** ReAct-style iterative interaction

**Answer: B. Deterministic constraint solver**

**Domain:** Cognition, planning and memory

**Rationale:** Uses a deterministic algorithm to solve or verify hard time, capacity, or mathematical constraints.

**Option analysis:**

- **A — Incorrect:** Search over candidate plans. Compares alternative plans against constraints while bounding exploration cost.
- **B — Correct:** Deterministic constraint solver. Uses a deterministic algorithm to solve or verify hard time, capacity, or mathematical constraints.
- **C — Incorrect:** Reflection and verification. Checks candidate results against criteria and evidence, revising discovered errors; external verification remains important.
- **D — Incorrect:** ReAct-style iterative interaction. Iteratively selects actions based on observations, subject to explicit termination and resource limits.

---

### NCP-AAI-224

Two approved agent versions should be compared on live conversion under controlled assignment. Which approach?

- **A.** Golden evaluation dataset
- **B.** Online randomized A/B test
- **C.** Offline regression evaluation
- **D.** Hyperparameter or prompt sweep

**Answer: B. Online randomized A/B test**

**Domain:** Evaluation and tuning

**Rationale:** Randomly assigns comparable real users to variants to measure actual service impact.

**Option analysis:**

- **A — Incorrect:** Golden evaluation dataset. Maintains reviewed representative requests, expected outcomes, and evidence for repeatable comparison.
- **B — Correct:** Online randomized A/B test. Randomly assigns comparable real users to variants to measure actual service impact.
- **C — Incorrect:** Offline regression evaluation. Tests fixed historical cases after a change to detect regressions in previously working behavior.
- **D — Incorrect:** Hyperparameter or prompt sweep. Compares candidate parameters or prompts against a fixed evaluation dataset to optimize quality, cost, and latency.

---

### NCP-AAI-225

The workload requires optimizing autoregressive inference rather than training or document parsing. Which NVIDIA library?

- **A.** NeMo Agent Toolkit
- **B.** NeMo Retriever
- **C.** TensorRT-LLM
- **D.** NeMo Guardrails

**Answer: C. TensorRT-LLM**

**Domain:** NVIDIA platform implementation

**Rationale:** Provides LLM inference engine optimization and efficient execution on supported NVIDIA GPUs.

**Option analysis:**

- **A — Incorrect:** NeMo Agent Toolkit. Connects agent frameworks and supports capabilities such as workflow evaluation and profiling according to version.
- **B — Incorrect:** NeMo Retriever. Provides NVIDIA retrieval components for supported embedding, reranking, and information extraction workflows.
- **C — Correct:** TensorRT-LLM. Provides LLM inference engine optimization and efficient execution on supported NVIDIA GPUs.
- **D — Incorrect:** NeMo Guardrails. Provides conversation and tool-flow guardrails; independent authorization remains necessary.

---

### NCP-AAI-226

The team must know whether poor chunk selection or bad reasoning caused a failure. What evaluation approach?

- **A.** Precision@k
- **B.** Mean reciprocal rank
- **C.** Recall@k
- **D.** Retrieval-generation ablation

**Answer: D. Retrieval-generation ablation**

**Domain:** Evaluation and tuning

**Rationale:** Controls retrieval or generation while varying the other component to isolate the cause of quality failures.

**Option analysis:**

- **A — Incorrect:** Precision@k. Measures the proportion of retrieved items in the top k that are relevant.
- **B — Incorrect:** Mean reciprocal rank. Averages the inverse rank of the first relevant result, rewarding earlier relevant hits.
- **C — Incorrect:** Recall@k. Measures the proportion of all relevant documents or chunks recovered among the top k retrieval results.
- **D — Correct:** Retrieval-generation ablation. Controls retrieval or generation while varying the other component to isolate the cause of quality failures.

---

### NCP-AAI-227

An agent chooses the right workflow but sends wrong customer IDs to the lookup API. Which metric isolates that failure?

- **A.** End-to-end latency
- **B.** Tool-call accuracy
- **C.** Cost per successful task
- **D.** Task success rate

**Answer: B. Tool-call accuracy**

**Domain:** Evaluation and tuning

**Rationale:** Measures correctness of tool selection and argument values.

**Option analysis:**

- **A — Incorrect:** End-to-end latency. Measures the full elapsed time from user request to final result, including planning, tools, and inference.
- **B — Correct:** Tool-call accuracy. Measures correctness of tool selection and argument values.
- **C — Incorrect:** Cost per successful task. Relates model, tool, and compute costs to successfully completed tasks.
- **D — Incorrect:** Task success rate. Measures the fraction of requested objectives that are completed according to defined success criteria.

---

### NCP-AAI-228

A form contains labeled boxes in page images. What step converts visible content into searchable structure?

- **A.** Streaming UI integration
- **B.** Modality-aware routing
- **C.** Multimodal model
- **D.** OCR and layout extraction

**Answer: D. OCR and layout extraction**

**Domain:** Agent development

**Rationale:** Extracts searchable text and structure from scanned images for retrieval and analysis.

**Option analysis:**

- **A — Incorrect:** Streaming UI integration. Delivers tokens or progress events incrementally and clearly displays partial responses and errors.
- **B — Incorrect:** Modality-aware routing. Selects appropriate preprocessing and model paths for input types and tasks, such as image, speech, or text.
- **C — Incorrect:** Multimodal model. Processes multiple input modalities, such as text and images, jointly.
- **D — Correct:** OCR and layout extraction. Extracts searchable text and structure from scanned images for retrieval and analysis.

---

### NCP-AAI-229

An agent keeps temporary variables until the current request finishes. What memory category?

- **A.** Short-term working memory
- **B.** Context summarization
- **C.** Persistent episodic memory
- **D.** Memory expiration and correction

**Answer: A. Short-term working memory**

**Domain:** Cognition, planning and memory

**Rationale:** Stores intermediate state and results needed only during the current task or session.

**Option analysis:**

- **A — Correct:** Short-term working memory. Stores intermediate state and results needed only during the current task or session.
- **B — Incorrect:** Context summarization. Compresses long history to fit context limits while checking preservation of important facts and uncertainty.
- **C — Incorrect:** Persistent episodic memory. Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.
- **D — Incorrect:** Memory expiration and correction. Expires, corrects, or deletes obsolete and inaccurate memory to maintain consistency and privacy.

---

### NCP-AAI-230

Users usually need only the first relevant answer, so early placement matters. Which ranking metric?

- **A.** Precision@k
- **B.** Recall@k
- **C.** Retrieval-generation ablation
- **D.** Mean reciprocal rank

**Answer: D. Mean reciprocal rank**

**Domain:** Evaluation and tuning

**Rationale:** Averages the inverse rank of the first relevant result, rewarding earlier relevant hits.

**Option analysis:**

- **A — Incorrect:** Precision@k. Measures the proportion of retrieved items in the top k that are relevant.
- **B — Incorrect:** Recall@k. Measures the proportion of all relevant documents or chunks recovered among the top k retrieval results.
- **C — Incorrect:** Retrieval-generation ablation. Controls retrieval or generation while varying the other component to isolate the cause of quality failures.
- **D — Correct:** Mean reciprocal rank. Averages the inverse rank of the first relevant result, rewarding earlier relevant hits.

---

### NCP-AAI-231

An architecture must prevent cyclic execution in a fixed set of dependent tasks. Which graph?

- **A.** Bounded agent loop
- **B.** Policy enforcement layer
- **C.** Finite-state machine
- **D.** DAG orchestration

**Answer: D. DAG orchestration**

**Domain:** Agent architecture and design

**Rationale:** Expresses prerequisites and parallelizable work as an acyclic dependency graph.

**Option analysis:**

- **A — Incorrect:** Bounded agent loop. Sets maximum steps, time, cost, and explicit termination conditions to prevent indefinite looping.
- **B — Incorrect:** Policy enforcement layer. Checks permissions and permitted actions outside the LLM, rejecting requests or routing them to approval.
- **C — Incorrect:** Finite-state machine. Defines valid states and transitions, rejecting invalid progression and tracking lifecycle state.
- **D — Correct:** DAG orchestration. Expresses prerequisites and parallelizable work as an acyclic dependency graph.

---

### NCP-AAI-232

A team claims a system prompt alone prevents all attacks. What should it implement instead?

- **A.** Bias and impact assessment
- **B.** Prompt injection defense in depth
- **C.** Audit logging with redaction
- **D.** Data retention and deletion policy

**Answer: B. Prompt injection defense in depth**

**Domain:** Safety, ethics and compliance

**Rationale:** Combines trust boundaries, input screening, limited tools, and output/execution policies; a prompt alone cannot fully prevent attacks.

**Option analysis:**

- **A — Incorrect:** Bias and impact assessment. Evaluates performance and adverse impact across relevant groups and use contexts, then mitigates identified issues.
- **B — Correct:** Prompt injection defense in depth. Combines trust boundaries, input screening, limited tools, and output/execution policies; a prompt alone cannot fully prevent attacks.
- **C — Incorrect:** Audit logging with redaction. Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.
- **D — Incorrect:** Data retention and deletion policy. Limits storage to approved purposes and periods and provides deletion, correction, and audit procedures.

---

### NCP-AAI-233

High-concurrency autoregressive decoding should admit new sequences as others complete. What optimization?

- **A.** KV cache
- **B.** Tensor parallelism
- **C.** Continuous batching
- **D.** Quantization

**Answer: C. Continuous batching**

**Domain:** Deployment and scaling

**Rationale:** Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.

**Option analysis:**

- **A — Incorrect:** KV cache. Stores past attention keys and values to avoid repeated computation; memory grows with context and concurrency.
- **B — Incorrect:** Tensor parallelism. Splits within-layer tensor computations across GPUs while accounting for communication overhead.
- **C — Correct:** Continuous batching. Admits new requests into ongoing autoregressive generation schedules to improve GPU utilization.
- **D — Incorrect:** Quantization. Uses reduced numerical precision to improve memory usage and supported hardware performance; validate accuracy.

---

### NCP-AAI-234

Specialists frequently misunderstand free-form instructions from another agent. What should interfaces enforce?

- **A.** Conflict resolution and ownership
- **B.** Contract-based messaging
- **C.** Hierarchical delegation
- **D.** Shared blackboard state

**Answer: B. Contract-based messaging**

**Domain:** Agent architecture and design

**Rationale:** Defines structured task and response schemas and versions to clarify intent across agents.

**Option analysis:**

- **A — Incorrect:** Conflict resolution and ownership. Assigns write ownership and uses locking, version checks, or arbitration to prevent conflicting updates.
- **B — Correct:** Contract-based messaging. Defines structured task and response schemas and versions to clarify intent across agents.
- **C — Incorrect:** Hierarchical delegation. Recursively decomposes complex goals, limiting each delegate's responsibility and task scope.
- **D — Incorrect:** Shared blackboard state. Lets several agents read common task state and write coordinated results to a shared workspace.

---

### NCP-AAI-235

A failed workflow must be reconstructed across independently deployed services. Which observability method?

- **A.** Distributed tracing
- **B.** Incident runbook
- **C.** Operational SLO and error budget
- **D.** Token and step budget alert

**Answer: A. Distributed tracing**

**Domain:** Run, monitor and maintain

**Rationale:** Correlates per-request agent, tool, retrieval, and model calls to identify bottlenecks and failures.

**Option analysis:**

- **A — Correct:** Distributed tracing. Correlates per-request agent, tool, retrieval, and model calls to identify bottlenecks and failures.
- **B — Incorrect:** Incident runbook. Documents diagnostics, mitigation, responsible owners, and rollback steps for consistent incident response.
- **C — Incorrect:** Operational SLO and error budget. Defines success and latency targets and tolerated failure budgets to guide release and incident priorities.
- **D — Incorrect:** Token and step budget alert. Tracks calls, tokens, and execution time to detect unexpected loops or cost increases.

---

### NCP-AAI-236

A release must be tested against malicious documents and misleading user instructions. Which dataset?

- **A.** End-to-end scenario test
- **B.** Adversarial test corpus
- **C.** Contract tests
- **D.** Fault injection

**Answer: B. Adversarial test corpus**

**Domain:** Agent development

**Rationale:** Includes injection, authorization bypass, and boundary cases to evaluate safety policy weaknesses.

**Option analysis:**

- **A — Incorrect:** End-to-end scenario test. Exercises the complete journey from the user requirement through tool execution to the final result.
- **B — Correct:** Adversarial test corpus. Includes injection, authorization bypass, and boundary cases to evaluate safety policy weaknesses.
- **C — Incorrect:** Contract tests. Verifies input-output compatibility against the interface contract on both implementation sides.
- **D — Incorrect:** Fault injection. Introduces controlled test-environment failures to verify timeouts, fallbacks, retries, and recovery.

---

### NCP-AAI-237

Conversation logs contain sensitive data and must not be stored indefinitely. What governance control?

- **A.** Data retention and deletion policy
- **B.** Audit logging with redaction
- **C.** Bias and impact assessment
- **D.** External authorization checks

**Answer: A. Data retention and deletion policy**

**Domain:** Safety, ethics and compliance

**Rationale:** Limits storage to approved purposes and periods and provides deletion, correction, and audit procedures.

**Option analysis:**

- **A — Correct:** Data retention and deletion policy. Limits storage to approved purposes and periods and provides deletion, correction, and audit procedures.
- **B — Incorrect:** Audit logging with redaction. Records actions, approvers, and versions for accountability while redacting unnecessary secrets and personal data.
- **C — Incorrect:** Bias and impact assessment. Evaluates performance and adverse impact across relevant groups and use contexts, then mitigates identified issues.
- **D — Incorrect:** External authorization checks. Enforces user, resource, and action permissions separately from model-generated decisions.

---

### NCP-AAI-238

An automation creates a reversible draft with incorrect details. Users must be able to revise or revert it. What pattern?

- **A.** User correction and undo
- **B.** Feedback capture and triage
- **C.** Accessible interaction design
- **D.** Uncertainty and limitation disclosure

**Answer: A. User correction and undo**

**Domain:** Human-AI interaction and oversight

**Rationale:** Lets users correct inaccurate inputs or memories and revise or undo reversible outcomes.

**Option analysis:**

- **A — Correct:** User correction and undo. Lets users correct inaccurate inputs or memories and revise or undo reversible outcomes.
- **B — Incorrect:** Feedback capture and triage. Captures feedback and failures, triages type and severity, and feeds reviewed examples into improvements.
- **C — Incorrect:** Accessible interaction design. Supports users with different abilities, languages, and devices by making status and errors perceivable.
- **D — Incorrect:** Uncertainty and limitation disclosure. Communicates factual uncertainty and evidence limits to support informed human judgment.

---

### NCP-AAI-239

Operations needs GPU telemetry and health data from NVIDIA data-center devices. Which tool?

- **A.** NVIDIA DCGM
- **B.** NCCL collective communication
- **C.** Multi-Instance GPU (MIG)
- **D.** NVIDIA GPU Operator

**Answer: A. NVIDIA DCGM**

**Domain:** NVIDIA platform implementation

**Rationale:** Provides data-center GPU health, utilization, memory, error telemetry, and diagnostics.

**Option analysis:**

- **A — Correct:** NVIDIA DCGM. Provides data-center GPU health, utilization, memory, error telemetry, and diagnostics.
- **B — Incorrect:** NCCL collective communication. Optimizes multi-GPU collective communication such as AllReduce for training and inference.
- **C — Incorrect:** Multi-Instance GPU (MIG). Partitions supported GPUs into instances with isolated memory and compute; verify hardware and configuration support.
- **D — Incorrect:** NVIDIA GPU Operator. Automates supported GPU driver, device plugin, and related operational component management in Kubernetes.

---

### NCP-AAI-240

Several independent reviewers assess a document and an aggregator combines their findings. What pattern?

- **A.** Parallel fan-out and aggregation
- **B.** Deterministic workflow
- **C.** Supervisor-worker architecture
- **D.** Single tool-using agent

**Answer: A. Parallel fan-out and aggregation**

**Domain:** Agent architecture and design

**Rationale:** Executes independent tasks concurrently and aggregates results to reduce critical-path latency.

**Option analysis:**

- **A — Correct:** Parallel fan-out and aggregation. Executes independent tasks concurrently and aggregates results to reduce critical-path latency.
- **B — Incorrect:** Deterministic workflow. Uses fixed steps and branching rules for predictable tasks that do not require high autonomy.
- **C — Incorrect:** Supervisor-worker architecture. Uses a supervisor to distribute tasks to specialists and consolidate and validate their results.
- **D — Incorrect:** Single tool-using agent. Lets one agent select tools toward a goal with low coordination overhead for simple tasks.

---

### NCP-AAI-241

An agent must transition from draft to reviewed to approved; direct draft-to-release is invalid. Which control model?

- **A.** Bounded agent loop
- **B.** Policy enforcement layer
- **C.** DAG orchestration
- **D.** Finite-state machine

**Answer: D. Finite-state machine**

**Domain:** Agent architecture and design

**Rationale:** Defines valid states and transitions, rejecting invalid progression and tracking lifecycle state.

**Option analysis:**

- **A — Incorrect:** Bounded agent loop. Sets maximum steps, time, cost, and explicit termination conditions to prevent indefinite looping.
- **B — Incorrect:** Policy enforcement layer. Checks permissions and permitted actions outside the LLM, rejecting requests or routing them to approval.
- **C — Incorrect:** DAG orchestration. Expresses prerequisites and parallelizable work as an acyclic dependency graph.
- **D — Correct:** Finite-state machine. Defines valid states and transitions, rejecting invalid progression and tracking lifecycle state.

---

### NCP-AAI-242

A procurement agent delegates a task to an independently deployed supplier agent instead of calling a simple function. What integration pattern?

- **A.** Agent-to-agent communication
- **B.** Event-driven messaging
- **C.** Model Context Protocol (MCP)
- **D.** Correlation identifiers

**Answer: A. Agent-to-agent communication**

**Domain:** Agent architecture and design

**Rationale:** Enables independent agents to exchange delegated tasks, status, and results with clear identity and trust boundaries.

**Option analysis:**

- **A — Correct:** Agent-to-agent communication. Enables independent agents to exchange delegated tasks, status, and results with clear identity and trust boundaries.
- **B — Incorrect:** Event-driven messaging. Decouples producers and consumers using asynchronous events; handle duplicates, ordering, and retries.
- **C — Incorrect:** Model Context Protocol (MCP). Standardizes client-server connections for tools, resources, and context; authentication and authorization must still be enforced.
- **D — Incorrect:** Correlation identifiers. Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.

---

### NCP-AAI-243

An audit must correlate events from three independent agents to one user task. What should be propagated?

- **A.** Correlation identifiers
- **B.** Synchronous request-response
- **C.** Agent-to-agent communication
- **D.** Event-driven messaging

**Answer: A. Correlation identifiers**

**Domain:** Agent architecture and design

**Rationale:** Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.

**Option analysis:**

- **A — Correct:** Correlation identifiers. Propagates a common identifier through distributed requests, events, and logs to correlate one workflow.
- **B — Incorrect:** Synchronous request-response. Requires the caller to wait for an immediate response, making long-running operations less suitable.
- **C — Incorrect:** Agent-to-agent communication. Enables independent agents to exchange delegated tasks, status, and results with clear identity and trust boundaries.
- **D — Incorrect:** Event-driven messaging. Decouples producers and consumers using asynchronous events; handle duplicates, ordering, and retries.

---

### NCP-AAI-244

A query embedding model changes dimensions but the index was built with the old model. What requirement was violated?

- **A.** Version-consistent embeddings
- **B.** Chunk overlap
- **C.** Structure-aware chunking
- **D.** Incremental index updates

**Answer: A. Version-consistent embeddings**

**Domain:** Knowledge integration and data handling

**Rationale:** Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.

**Option analysis:**

- **A — Correct:** Version-consistent embeddings. Uses compatible embedding models, settings, and dimensions for queries and documents; rebuild the index when needed.
- **B — Incorrect:** Chunk overlap. Duplicates some boundary text in adjacent chunks to preserve local context; excessive overlap increases cost.
- **C — Incorrect:** Structure-aware chunking. Chunks by meaningful document units such as headings, paragraphs, and tables to preserve context.
- **D — Incorrect:** Incremental index updates. Detects changed, added, or deleted documents and updates affected records while maintaining consistency.

---

### NCP-AAI-245

Open-ended summaries lack exact labels. How can automated judging be made more reliable against expert ratings?

- **A.** Golden evaluation dataset
- **B.** Offline regression evaluation
- **C.** Online randomized A/B test
- **D.** Calibrated LLM-as-judge

**Answer: D. Calibrated LLM-as-judge**

**Domain:** Evaluation and tuning

**Rationale:** Fixes judge prompts and rubrics and compares judgments with human review to assess bias and reliability.

**Option analysis:**

- **A — Incorrect:** Golden evaluation dataset. Maintains reviewed representative requests, expected outcomes, and evidence for repeatable comparison.
- **B — Incorrect:** Offline regression evaluation. Tests fixed historical cases after a change to detect regressions in previously working behavior.
- **C — Incorrect:** Online randomized A/B test. Randomly assigns comparable real users to variants to measure actual service impact.
- **D — Correct:** Calibrated LLM-as-judge. Fixes judge prompts and rubrics and compares judgments with human review to assess bias and reliability.

---

### NCP-AAI-246

A returning authorized user expects the agent to recall previously resolved support cases. Which memory type fits?

- **A.** Short-term working memory
- **B.** Persistent episodic memory
- **C.** Memory expiration and correction
- **D.** Semantic knowledge store

**Answer: B. Persistent episodic memory**

**Domain:** Cognition, planning and memory

**Rationale:** Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.

**Option analysis:**

- **A — Incorrect:** Short-term working memory. Stores intermediate state and results needed only during the current task or session.
- **B — Correct:** Persistent episodic memory. Retrieves past interactions or episodes associated with time or sessions, subject to retention, deletion, and access controls.
- **C — Incorrect:** Memory expiration and correction. Expires, corrects, or deletes obsolete and inaccurate memory to maintain consistency and privacy.
- **D — Incorrect:** Semantic knowledge store. Stores reusable factual or document knowledge for retrieval rather than personal episode histories.

---

### NCP-AAI-247

The next step cannot be known in advance because each tool result changes the available evidence. Which approach?

- **A.** ReAct-style iterative interaction
- **B.** Search over candidate plans
- **C.** Plan-then-execute
- **D.** Deterministic constraint solver

**Answer: A. ReAct-style iterative interaction**

**Domain:** Cognition, planning and memory

**Rationale:** Iteratively selects actions based on observations, subject to explicit termination and resource limits.

**Option analysis:**

- **A — Correct:** ReAct-style iterative interaction. Iteratively selects actions based on observations, subject to explicit termination and resource limits.
- **B — Incorrect:** Search over candidate plans. Compares alternative plans against constraints while bounding exploration cost.
- **C — Incorrect:** Plan-then-execute. Structures goals into steps before execution, then revises the plan based on results when necessary.
- **D — Incorrect:** Deterministic constraint solver. Uses a deterministic algorithm to solve or verify hard time, capacity, or mathematical constraints.

---

### NCP-AAI-248

An approval screen only displays approve and deny, hiding the proposed change and evidence. What should be added?

- **A.** Pause or kill switch
- **B.** Human-on-the-loop monitoring
- **C.** Reviewer evidence panel
- **D.** Human approval before execution

**Answer: C. Reviewer evidence panel**

**Domain:** Human-AI interaction and oversight

**Rationale:** Displays evidence, proposed actions, risks, and alternatives so a reviewer can make an informed decision.

**Option analysis:**

- **A — Incorrect:** Pause or kill switch. Provides operators an independent way to quickly stop unsafe behavior, preserving state and enabling recovery.
- **B — Incorrect:** Human-on-the-loop monitoring. Allows low-risk automation while supervisors monitor outcomes and intervene on exceptions.
- **C — Correct:** Reviewer evidence panel. Displays evidence, proposed actions, risks, and alternatives so a reviewer can make an informed decision.
- **D — Incorrect:** Human approval before execution. Requires an accountable human to approve the specific action and its impact before high-impact or irreversible execution.

---

### NCP-AAI-249

Search results must belong to one product line before semantic scoring. Which retrieval mechanism?

- **A.** Sparse keyword retrieval
- **B.** Hybrid retrieval
- **C.** Metadata filtering
- **D.** Dense vector retrieval

**Answer: C. Metadata filtering**

**Domain:** Knowledge integration and data handling

**Rationale:** Constrains retrieval candidates by dates, tenant, permissions, or other metadata.

**Option analysis:**

- **A — Incorrect:** Sparse keyword retrieval. Retrieves exact codes, names, and rare terms through token-based search such as BM25.
- **B — Incorrect:** Hybrid retrieval. Combines lexical and vector retrieval signals to capture exact matches and semantic similarity.
- **C — Correct:** Metadata filtering. Constrains retrieval candidates by dates, tenant, permissions, or other metadata.
- **D — Incorrect:** Dense vector retrieval. Retrieves semantically similar items in embedding space even without exact term matches.

---

### NCP-AAI-250

A downstream search service is repeatedly unavailable and slows all agents. What resilience pattern?

- **A.** Structured tool error handling
- **B.** JSON schema validation
- **C.** Scoped tool credentials
- **D.** Timeout and circuit breaker

**Answer: D. Timeout and circuit breaker**

**Domain:** Agent development

**Rationale:** Limits dependency wait time and temporarily blocks calls to repeatedly failing services.

**Option analysis:**

- **A — Incorrect:** Structured tool error handling. Distinguishes transient and permanent failures with explicit error states to support recovery or termination.
- **B — Incorrect:** JSON schema validation. Validates tool argument types, required fields, and allowed values before execution.
- **C — Incorrect:** Scoped tool credentials. Applies least privilege to each tool so an agent cannot exercise excessive permissions.
- **D — Correct:** Timeout and circuit breaker. Limits dependency wait time and temporarily blocks calls to repeatedly failing services.

---

## Official references

- [Official NCP-AAI certification and blueprint](https://www.nvidia.com/en-us/learn/certification/agentic-ai-professional/)
- [NVIDIA documentation](https://docs.nvidia.com/)
- [NVIDIA NeMo](https://docs.nvidia.com/nemo/)
- [NeMo Agent Toolkit](https://docs.nvidia.com/nemo/agent-toolkit/latest/)
- [Agent Toolkit evaluation](https://docs.nvidia.com/nemo/agent-toolkit/latest/workflows/evaluate.html)
- [Agent Toolkit profiling](https://docs.nvidia.com/nemo/agent-toolkit/latest/improve-workflows/profiler.html)
- [NIM LLM/VLM documentation](https://docs.nvidia.com/nim/large-language-models/about-nim-llm/nim-offerings)
