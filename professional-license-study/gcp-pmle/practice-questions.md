# Google Cloud Professional Machine Learning Engineer (PMLE) — 250 practice questions

[한국어](practice-questions.ko.md) · [Study index](../README.md)

Original, unofficial study material based on the exam blueprint consulted on 2026-12-25. These are not leaked exam items or official questions, and they do not guarantee a pass. Practice 125 concepts through two scenarios each, grouped into five study sets of 50. Answers and explanations follow each question.

Before scheduling the exam, check the official blueprint and current product features and support conditions.

## Study coverage

| Domain | Approx. official weight | Practice items |
|---|---:|---:|
| Low-code AI solutions | 13% | 30 |
| Data and model collaboration | 16% | 40 |
| Scaling and training ML models | 21% | 50 |
| Serving and scaling models | 20% | 50 |
| Automating ML pipelines | 18% | 50 |
| Monitoring AI solutions | 13% | 30 |
| Total | — | 250 |

Published weights are approximate, and this study allocation differs slightly from the actual exam.

## Set 1 — 50 questions

### PMLE-001

Input volume stays normal, but explanation scores show the model relies much more on ZIP code. Which signal?

- **A.** Training-serving skew
- **B.** Feature attribution drift
- **C.** Data drift
- **D.** Label-based performance monitoring

**Answer: B. Feature attribution drift**

**Domain:** Monitoring AI solutions

**Rationale:** Occurs when the distribution of feature contributions to predictions changes from a reference.

**Option analysis:**

- **A — Incorrect:** Training-serving skew. Occurs when training and serving inputs or feature transformations do not match.
- **B — Correct:** Feature attribution drift. Occurs when the distribution of feature contributions to predictions changes from a reference.
- **C — Incorrect:** Data drift. Occurs when the distribution of input features changes over time; it does not necessarily imply reduced accuracy.
- **D — Incorrect:** Label-based performance monitoring. Joins delayed ground-truth outcomes with predictions to calculate actual production accuracy, error, or recall.

---

### PMLE-002

A historical run cannot be reproduced because its source table was overwritten. What should be retained?

- **A.** Versioned dataset snapshots
- **B.** Pinned dependency versions
- **C.** Cloud Build CI/CD
- **D.** Infrastructure as code

**Answer: A. Versioned dataset snapshots**

**Domain:** Automating ML pipelines

**Rationale:** Preserves the exact training dataset version for investigation and reproducibility.

**Option analysis:**

- **A — Correct:** Versioned dataset snapshots. Preserves the exact training dataset version for investigation and reproducibility.
- **B — Incorrect:** Pinned dependency versions. Pins library and runtime versions to reduce differences caused by changing dependencies.
- **C — Incorrect:** Cloud Build CI/CD. Automates testing, container builds, and approved delivery steps on code changes.
- **D — Incorrect:** Infrastructure as code. Defines infrastructure in version-controlled declarations to reduce environment drift and support review.

---

### PMLE-003

A nightly batch prediction job already exists and only needs scheduled invocation. What component?

- **A.** Managed Apache Airflow
- **B.** Pub/Sub event trigger
- **C.** Cloud Scheduler
- **D.** Managed ML Pipelines

**Answer: C. Cloud Scheduler**

**Domain:** Automating ML pipelines

**Rationale:** Provides managed cron triggers; use an orchestrator for complex dependencies.

**Option analysis:**

- **A — Incorrect:** Managed Apache Airflow. Provides Python DAG scheduling and orchestration across multiple business and data systems.
- **B — Incorrect:** Pub/Sub event trigger. Starts work in response to asynchronous messages while accounting for duplicate delivery.
- **C — Correct:** Cloud Scheduler. Provides managed cron triggers; use an orchestrator for complex dependencies.
- **D — Incorrect:** Managed ML Pipelines. Orchestrates reusable ML DAGs and manages dependencies and artifacts for training, evaluation, and registration.

---

### PMLE-004

An unchanged expensive preprocessing step runs for every model experiment. What optimization is safe if input identity is captured?

- **A.** Targeted retry and backoff
- **B.** Pipeline artifact caching
- **C.** Idempotent components
- **D.** Explicit artifact contract

**Answer: B. Pipeline artifact caching**

**Domain:** Automating ML pipelines

**Rationale:** Reuses outputs of pure steps when inputs, code, and configuration are identical.

**Option analysis:**

- **A — Incorrect:** Targeted retry and backoff. Retries only recoverable steps within limits while handling permanent failures and duplicate side effects.
- **B — Correct:** Pipeline artifact caching. Reuses outputs of pure steps when inputs, code, and configuration are identical.
- **C — Incorrect:** Idempotent components. Prevents duplicate side effects when the same input or event is processed again.
- **D — Incorrect:** Explicit artifact contract. Defines and validates artifact formats, schemas, versions, and output locations between components.

---

### PMLE-005

A pipeline retry must not append the same prediction rows twice. What property is required?

- **A.** Targeted retry and backoff
- **B.** Pipeline artifact caching
- **C.** Idempotent components
- **D.** Explicit artifact contract

**Answer: C. Idempotent components**

**Domain:** Automating ML pipelines

**Rationale:** Prevents duplicate side effects when the same input or event is processed again.

**Option analysis:**

- **A — Incorrect:** Targeted retry and backoff. Retries only recoverable steps within limits while handling permanent failures and duplicate side effects.
- **B — Incorrect:** Pipeline artifact caching. Reuses outputs of pure steps when inputs, code, and configuration are identical.
- **C — Correct:** Idempotent components. Prevents duplicate side effects when the same input or event is processed again.
- **D — Incorrect:** Explicit artifact contract. Defines and validates artifact formats, schemas, versions, and output locations between components.

---

### PMLE-006

A source occasionally publishes empty training partitions. What should block the pipeline before compute is allocated?

- **A.** Continuous training pipeline
- **B.** Model-quality promotion gate
- **C.** Data readiness gate
- **D.** Drift-triggered investigation and retraining

**Answer: C. Data readiness gate**

**Domain:** Automating ML pipelines

**Rationale:** Starts training only when required labels, schema, volume, and freshness are satisfied.

**Option analysis:**

- **A — Incorrect:** Continuous training pipeline. Automates repeated training, evaluation, and registration on validated data, separately from deployment approval if needed.
- **B — Incorrect:** Model-quality promotion gate. Compares candidate performance, safety, and cost against the baseline; deploy only if approved criteria pass.
- **C — Correct:** Data readiness gate. Starts training only when required labels, schema, volume, and freshness are satisfied.
- **D — Incorrect:** Drift-triggered investigation and retraining. Investigates changes in data or quality and triggers retraining when validated new data warrants it.

---

### PMLE-007

A team wants natural-language summaries from mixed text and visual evidence rather than a fixed classifier. Which option?

- **A.** Imagen
- **B.** Document AI
- **C.** Gemini multimodal model
- **D.** Cloud Translation API

**Answer: C. Gemini multimodal model**

**Domain:** Low-code AI solutions

**Rationale:** Understands multiple input modalities and generates natural-language responses; evaluate quality for the intended task.

**Option analysis:**

- **A — Incorrect:** Imagen. Generates images from prompts, rather than recognizing existing images.
- **B — Incorrect:** Document AI. Provides managed document processing for extracting layout and structured fields.
- **C — Correct:** Gemini multimodal model. Understands multiple input modalities and generates natural-language responses; evaluate quality for the intended task.
- **D — Incorrect:** Cloud Translation API. Translates text between supported languages and can use glossaries where supported.

---

### PMLE-008

After release, prediction errors exceed the SLO. The prior verified artifact is available. What immediate action restores service?

- **A.** Blue-green deployment
- **B.** Shadow deployment
- **C.** A/B experiment
- **D.** Versioned rollback

**Answer: D. Versioned rollback**

**Domain:** Serving and scaling models

**Rationale:** Retains known-good model and configuration versions for recovery.

**Option analysis:**

- **A — Incorrect:** Blue-green deployment. Maintains parallel old and new environments and switches traffic for rapid restoration.
- **B — Incorrect:** Shadow deployment. Mirrors live requests to a candidate without using its predictions for user responses or production decisions.
- **C — Incorrect:** A/B experiment. Randomly assigns comparable user groups to model versions to measure business outcomes.
- **D — Correct:** Versioned rollback. Retains known-good model and configuration versions for recovery.

---

### PMLE-009

Production uses different categorical encoding from training. What design reduces the mismatch?

- **A.** Private prediction endpoint
- **B.** Online feature lookup
- **C.** Shared preprocessing artifact
- **D.** Prebuilt serving container

**Answer: C. Shared preprocessing artifact**

**Domain:** Serving and scaling models

**Rationale:** Reuses the same fitted transformations for training and serving to reduce skew.

**Option analysis:**

- **A — Incorrect:** Private prediction endpoint. Restricts public internet exposure using supported private connectivity and access controls.
- **B — Incorrect:** Online feature lookup. Fetches recent online features at low latency while managing timestamps, freshness, and missing values.
- **C — Correct:** Shared preprocessing artifact. Reuses the same fitted transformations for training and serving to reduce skew.
- **D — Incorrect:** Prebuilt serving container. Simplifies deployment of standard artifacts using a supported framework and version.

---

### PMLE-010

An analyst must score email opt-outs from a table using a linear decision boundary and avoid a Python service. What should they train?

- **A.** BigQuery ML k-means
- **B.** BigQuery ML ARIMA_PLUS
- **C.** BigQuery ML linear regression
- **D.** BigQuery ML logistic regression

**Answer: D. BigQuery ML logistic regression**

**Domain:** Low-code AI solutions

**Rationale:** Predicts binary outcome probabilities directly from SQL data and provides interpretable coefficients without a separate training server.

**Option analysis:**

- **A — Incorrect:** BigQuery ML k-means. Clusters unlabeled examples by distance in feature space; scaling features is important when their ranges differ.
- **B — Incorrect:** BigQuery ML ARIMA_PLUS. Models trends and seasonality in chronological numerical observations to forecast future values.
- **C — Incorrect:** BigQuery ML linear regression. Predicts a continuous target as a linear combination of features with interpretable coefficients.
- **D — Correct:** BigQuery ML logistic regression. Predicts binary outcome probabilities directly from SQL data and provides interpretable coefficients without a separate training server.

---

### PMLE-011

Multiple images per patient appear in the dataset. How should train/test splitting avoid patient identity leakage?

- **A.** Point-in-time joins
- **B.** Group-based split
- **C.** Sensitive Data Protection de-identification
- **D.** Chronological split

**Answer: B. Group-based split**

**Domain:** Data and model collaboration

**Rationale:** Keeps correlated observations such as records from one patient or user in one partition, reducing overly optimistic evaluation.

**Option analysis:**

- **A — Incorrect:** Point-in-time joins. Joins only values that were available at the prediction timestamp, preventing future information leakage.
- **B — Correct:** Group-based split. Keeps correlated observations such as records from one patient or user in one partition, reducing overly optimistic evaluation.
- **C — Incorrect:** Sensitive Data Protection de-identification. Detects and transforms sensitive data through masking or tokenization, alongside access controls and re-identification risk management.
- **D — Incorrect:** Chronological split. Trains on earlier observations and validates on later observations, simulating prediction of unseen future data.

---

### PMLE-012

End-to-end AI latency spikes, but it is unclear whether retrieval or inference is responsible. What observability technique?

- **A.** Distributed tracing
- **B.** Latency percentile monitoring
- **C.** Error-rate alerting
- **D.** Cost and token monitoring

**Answer: A. Distributed tracing**

**Domain:** Monitoring AI solutions

**Rationale:** Connects service calls in a request to identify individual latency and failure points.

**Option analysis:**

- **A — Correct:** Distributed tracing. Connects service calls in a request to identify individual latency and failure points.
- **B — Incorrect:** Latency percentile monitoring. Measures tail latency, such as p95 and p99, to expose slow requests hidden by averages.
- **C — Incorrect:** Error-rate alerting. Tracks request error rates and triggers mitigation or investigation when reliability targets are breached.
- **D — Incorrect:** Cost and token monitoring. Tracks per-request tokens, cost, and expenditure trends to detect inefficient usage and budget anomalies.

---

### PMLE-013

Policies change daily and responses must cite current source passages. Which architecture minimizes retraining?

- **A.** Retrieval-augmented generation (RAG)
- **B.** Prompt engineering
- **C.** Model selection and benchmarking
- **D.** Supervised fine-tuning

**Answer: A. Retrieval-augmented generation (RAG)**

**Domain:** Low-code AI solutions

**Rationale:** Retrieves up-to-date external evidence into context to improve grounding and keep knowledge current.

**Option analysis:**

- **A — Correct:** Retrieval-augmented generation (RAG). Retrieves up-to-date external evidence into context to improve grounding and keep knowledge current.
- **B — Incorrect:** Prompt engineering. Adjusts behavior by changing instructions, examples, or output constraints without updating model weights.
- **C — Incorrect:** Model selection and benchmarking. Compares quality, cost, latency, and availability on representative data to select the best-fit model.
- **D — Incorrect:** Supervised fine-tuning. Learns desired behavior from instruction-response examples; it does not replace retrieval of current facts.

---

### PMLE-014

A large LLM handles simple intent classification; a small benchmarked model meets the quality target. What change?

- **A.** Streaming generation
- **B.** Bounded retry with exponential backoff
- **C.** Load testing against SLOs
- **D.** Smaller task-fit model

**Answer: D. Smaller task-fit model**

**Domain:** Serving and scaling models

**Rationale:** Selects a smaller model that satisfies measured quality requirements to reduce cost or latency.

**Option analysis:**

- **A — Incorrect:** Streaming generation. Delivers generated tokens as they become available, improving time to first perceived response.
- **B — Incorrect:** Bounded retry with exponential backoff. Retries transient failures a limited number of times with increasing delays to prevent retry storms.
- **C — Incorrect:** Load testing against SLOs. Measures latency, errors, and throughput using representative concurrency, input length, and traffic.
- **D — Correct:** Smaller task-fit model. Selects a smaller model that satisfies measured quality requirements to reduce cost or latency.

---

### PMLE-015

A new model must retain behavior on a curated set of historical edge cases. Which control?

- **A.** Separate staging environment
- **B.** Integration smoke test
- **C.** Automated regression suite
- **D.** Manual approval gate

**Answer: C. Automated regression suite**

**Domain:** Automating ML pipelines

**Rationale:** Reruns previously passing representative cases to detect regressions after model, code, or prompt changes.

**Option analysis:**

- **A — Incorrect:** Separate staging environment. Validates compatibility, permissions, and load in an environment isolated from production.
- **B — Incorrect:** Integration smoke test. Connects real components to verify basic request, response, and dependency behavior after deployment.
- **C — Correct:** Automated regression suite. Reruns previously passing representative cases to detect regressions after model, code, or prompt changes.
- **D — Incorrect:** Manual approval gate. Requires an accountable reviewer to assess evidence and impact before promoting high-risk deployments.

---

### PMLE-016

A chatbot has access to all HR files, although each user should see only their department's records. What design principle?

- **A.** Subgroup fairness evaluation
- **B.** Model explainability
- **C.** VPC Service Controls
- **D.** Data access minimization

**Answer: D. Data access minimization**

**Domain:** Monitoring AI solutions

**Rationale:** Uses only necessary information and minimizes permissions, logging, and retention.

**Option analysis:**

- **A — Incorrect:** Subgroup fairness evaluation. Compares appropriate error rates or other metrics across relevant groups, then investigates harmful disparities.
- **B — Incorrect:** Model explainability. Uses feature attribution or similar methods to understand prediction factors without interpreting them as causal proof.
- **C — Incorrect:** VPC Service Controls. Establishes service perimeters for supported APIs to reduce unauthorized exfiltration risk alongside IAM.
- **D — Correct:** Data access minimization. Uses only necessary information and minimizes permissions, logging, and retention.

---

### PMLE-017

A custom framework requires a specific inference server and library versions. What should be deployed?

- **A.** Private prediction endpoint
- **B.** Online feature lookup
- **C.** Shared preprocessing artifact
- **D.** Custom serving container

**Answer: D. Custom serving container**

**Domain:** Serving and scaling models

**Rationale:** Packages custom runtime, dependencies, and serving logic while satisfying health and prediction contracts.

**Option analysis:**

- **A — Incorrect:** Private prediction endpoint. Restricts public internet exposure using supported private connectivity and access controls.
- **B — Incorrect:** Online feature lookup. Fetches recent online features at low latency while managing timestamps, freshness, and missing values.
- **C — Incorrect:** Shared preprocessing artifact. Reuses the same fitted transformations for training and serving to reduce skew.
- **D — Correct:** Custom serving container. Packages custom runtime, dependencies, and serving logic while satisfying health and prediction contracts.

---

### PMLE-018

A distributed job needs parallel reads from many partitions instead of a single source bottleneck. What technique?

- **A.** Training data sharding
- **B.** Stratified sampling
- **C.** Early stopping
- **D.** Prefetch and parallel input loading

**Answer: A. Training data sharding**

**Domain:** Scaling and training ML models

**Rationale:** Distributes data files or partitions across workers for efficient parallel reads.

**Option analysis:**

- **A — Correct:** Training data sharding. Distributes data files or partitions across workers for efficient parallel reads.
- **B — Incorrect:** Stratified sampling. Preserves proportions of labels or designated strata to improve sample representativeness.
- **C — Incorrect:** Early stopping. Stops training when validation metrics stop improving, reducing cost and overfitting.
- **D — Incorrect:** Prefetch and parallel input loading. Overlaps data loading with training to reduce accelerator waiting time.

---

### PMLE-019

A security model misses many known incidents. Which metric measures coverage of actual incidents?

- **A.** Precision
- **B.** Groundedness evaluation
- **C.** Recall
- **D.** F1 score

**Answer: C. Recall**

**Domain:** Data and model collaboration

**Rationale:** Measures the proportion of actual positives detected; useful when false negatives are expensive.

**Option analysis:**

- **A — Incorrect:** Precision. Measures the proportion of predicted positives that are actually positive; useful when false positives are expensive.
- **B — Incorrect:** Groundedness evaluation. Measures whether generated statements are supported by the supplied evidence.
- **C — Correct:** Recall. Measures the proportion of actual positives detected; useful when false negatives are expensive.
- **D — Incorrect:** F1 score. Uses the harmonic mean of precision and recall to balance both metrics.

---

### PMLE-020

A bespoke XGBoost container requires scalable managed compute and writes artifacts to Cloud Storage. Which approach?

- **A.** GPU acceleration
- **B.** CPU training
- **C.** Managed AutoML training
- **D.** Managed custom training

**Answer: D. Managed custom training**

**Domain:** Scaling and training ML models

**Rationale:** Runs custom frameworks, containers, and training code as managed jobs.

**Option analysis:**

- **A — Incorrect:** GPU acceleration. Accelerates parallel matrix computation in supported deep-learning frameworks; verify memory and utilization.
- **B — Incorrect:** CPU training. Can be cost-effective for small tabular models or workloads that do not benefit from accelerators.
- **C — Incorrect:** Managed AutoML training. Automates model search and training for supported tasks, reducing custom model code.
- **D — Correct:** Managed custom training. Runs custom frameworks, containers, and training code as managed jobs.

---

### PMLE-021

A registered classifier must serve individual real-time requests without operating the inference cluster. What fits?

- **A.** Batch inference
- **B.** Managed online prediction
- **C.** Cloud Run container serving
- **D.** GKE inference deployment

**Answer: B. Managed online prediction**

**Domain:** Serving and scaling models

**Rationale:** Invokes deployed models synchronously through managed scalable serving.

**Option analysis:**

- **A — Incorrect:** Batch inference. Processes stored inputs asynchronously in bulk, often without a real-time endpoint.
- **B — Correct:** Managed online prediction. Invokes deployed models synchronously through managed scalable serving.
- **C — Incorrect:** Cloud Run container serving. Deploys HTTP containers with managed infrastructure and request-based scaling in supported configurations.
- **D — Incorrect:** GKE inference deployment. Provides Kubernetes-level control over networking, scheduling, and accelerator placement.

---

### PMLE-022

A new serving image must prove feature vectors match the training transformer for reference inputs. Which test?

- **A.** Manual approval gate
- **B.** Automated regression suite
- **C.** Integration smoke test
- **D.** Train-serving transformation test

**Answer: D. Train-serving transformation test**

**Domain:** Automating ML pipelines

**Rationale:** Checks that identical raw inputs produce equivalent feature values in both paths.

**Option analysis:**

- **A — Incorrect:** Manual approval gate. Requires an accountable reviewer to assess evidence and impact before promoting high-risk deployments.
- **B — Incorrect:** Automated regression suite. Reruns previously passing representative cases to detect regressions after model, code, or prompt changes.
- **C — Incorrect:** Integration smoke test. Connects real components to verify basic request, response, and dependency behavior after deployment.
- **D — Correct:** Train-serving transformation test. Checks that identical raw inputs produce equivalent feature values in both paths.

---

### PMLE-023

Approved endpoint networking and IAM configuration should be repeatable across projects. What approach?

- **A.** Versioned dataset snapshots
- **B.** Pinned dependency versions
- **C.** Artifact Registry
- **D.** Infrastructure as code

**Answer: D. Infrastructure as code**

**Domain:** Automating ML pipelines

**Rationale:** Defines infrastructure in version-controlled declarations to reduce environment drift and support review.

**Option analysis:**

- **A — Incorrect:** Versioned dataset snapshots. Preserves the exact training dataset version for investigation and reproducibility.
- **B — Incorrect:** Pinned dependency versions. Pins library and runtime versions to reduce differences caused by changing dependencies.
- **C — Incorrect:** Artifact Registry. Stores versioned container images and supported packages for reuse in deployment environments.
- **D — Correct:** Infrastructure as code. Defines infrastructure in version-controlled declarations to reduce environment drift and support review.

---

### PMLE-024

Many requests repeat identical immutable product descriptions under the same model version. Which cost optimization?

- **A.** Minimum warm instances
- **B.** Request batching
- **C.** Prediction caching
- **D.** Autoscaling replicas

**Answer: C. Prediction caching**

**Domain:** Serving and scaling models

**Rationale:** Reuses eligible repeated input results while considering model version, authorization, and expiry.

**Option analysis:**

- **A — Incorrect:** Minimum warm instances. Keeps instances ready during idle periods, reducing cold-start delays at additional cost.
- **B — Incorrect:** Request batching. Combines multiple inference inputs for computational efficiency while controlling queue delay.
- **C — Correct:** Prediction caching. Reuses eligible repeated input results while considering model version, authorization, and expiry.
- **D — Incorrect:** Autoscaling replicas. Adjusts replicas based on throughput, latency, or related metrics; configure reliable capacity limits.

---

### PMLE-025

Labels arrive reliably each Friday and a weekly refreshed model is required. Which policy fits?

- **A.** Model-quality promotion gate
- **B.** Continuous training pipeline
- **C.** Schedule-based retraining
- **D.** Data readiness gate

**Answer: C. Schedule-based retraining**

**Domain:** Automating ML pipelines

**Rationale:** Retrains at predictable data refresh intervals and applies quality gates.

**Option analysis:**

- **A — Incorrect:** Model-quality promotion gate. Compares candidate performance, safety, and cost against the baseline; deploy only if approved criteria pass.
- **B — Incorrect:** Continuous training pipeline. Automates repeated training, evaluation, and registration on validated data, separately from deployment approval if needed.
- **C — Correct:** Schedule-based retraining. Retrains at predictable data refresh intervals and applies quality gates.
- **D — Incorrect:** Data readiness gate. Starts training only when required labels, schema, volume, and freshness are satisfied.

---

### PMLE-026

A hiring model's impact must be assessed across relevant protected groups rather than only an aggregate score. What fits?

- **A.** Model Armor and input/output filtering
- **B.** VPC Service Controls
- **C.** Subgroup fairness evaluation
- **D.** Model explainability

**Answer: C. Subgroup fairness evaluation**

**Domain:** Monitoring AI solutions

**Rationale:** Compares appropriate error rates or other metrics across relevant groups, then investigates harmful disparities.

**Option analysis:**

- **A — Incorrect:** Model Armor and input/output filtering. Screens prompts and outputs for risky content, malicious prompting, and sensitive data exposure as part of layered authorization controls.
- **B — Incorrect:** VPC Service Controls. Establishes service perimeters for supported APIs to reduce unauthorized exfiltration risk alongside IAM.
- **C — Correct:** Subgroup fairness evaluation. Compares appropriate error rates or other metrics across relevant groups, then investigates harmful disparities.
- **D — Incorrect:** Model explainability. Uses feature attribution or similar methods to understand prediction factors without interpreting them as causal proof.

---

### PMLE-027

A tiny tabular logistic model trains in seconds on a laptop. Which compute should be evaluated first for cloud cost?

- **A.** GPU acceleration
- **B.** Managed AutoML training
- **C.** Managed custom training
- **D.** CPU training

**Answer: D. CPU training**

**Domain:** Scaling and training ML models

**Rationale:** Can be cost-effective for small tabular models or workloads that do not benefit from accelerators.

**Option analysis:**

- **A — Incorrect:** GPU acceleration. Accelerates parallel matrix computation in supported deep-learning frameworks; verify memory and utilization.
- **B — Incorrect:** Managed AutoML training. Automates model search and training for supported tasks, reducing custom model code.
- **C — Incorrect:** Managed custom training. Runs custom frameworks, containers, and training code as managed jobs.
- **D — Correct:** CPU training. Can be cost-effective for small tabular models or workloads that do not benefit from accelerators.

---

### PMLE-028

A model's historically reliable rule becomes inaccurate after a policy change, even on similar inputs. What phenomenon?

- **A.** Data drift
- **B.** Feature attribution drift
- **C.** Concept drift
- **D.** Training-serving skew

**Answer: C. Concept drift**

**Domain:** Monitoring AI solutions

**Rationale:** Occurs when the relationship between inputs and outcomes changes, making former prediction rules obsolete.

**Option analysis:**

- **A — Incorrect:** Data drift. Occurs when the distribution of input features changes over time; it does not necessarily imply reduced accuracy.
- **B — Incorrect:** Feature attribution drift. Occurs when the distribution of feature contributions to predictions changes from a reference.
- **C — Correct:** Concept drift. Occurs when the relationship between inputs and outcomes changes, making former prediction rules obsolete.
- **D — Incorrect:** Training-serving skew. Occurs when training and serving inputs or feature transformations do not match.

---

### PMLE-029

Latency increases with irrelevant conversation history. What should be changed before changing model weights?

- **A.** Retrieval-augmented generation (RAG)
- **B.** Prompt engineering
- **C.** Supervised fine-tuning
- **D.** Context optimization

**Answer: D. Context optimization**

**Domain:** Low-code AI solutions

**Rationale:** Reduces irrelevant input while preserving necessary evidence, thereby reducing token cost and latency.

**Option analysis:**

- **A — Incorrect:** Retrieval-augmented generation (RAG). Retrieves up-to-date external evidence into context to improve grounding and keep knowledge current.
- **B — Incorrect:** Prompt engineering. Adjusts behavior by changing instructions, examples, or output constraints without updating model weights.
- **C — Incorrect:** Supervised fine-tuning. Learns desired behavior from instruction-response examples; it does not replace retrieval of current facts.
- **D — Correct:** Context optimization. Reduces irrelevant input while preserving necessary evidence, thereby reducing token cost and latency.

---

### PMLE-030

A representative sample fits comfortably in memory and needs quick missing-value inspection in a notebook. What fits?

- **A.** BigQuery SQL transformations
- **B.** Feature Store
- **C.** In-memory pandas
- **D.** Managed Spark

**Answer: C. In-memory pandas**

**Domain:** Data and model collaboration

**Rationale:** Supports fast exploration and transformation of small datasets; the available memory of one machine limits scale.

**Option analysis:**

- **A — Incorrect:** BigQuery SQL transformations. Performs aggregations, joins, and transformations where the warehouse data already resides, reducing data movement.
- **B — Incorrect:** Feature Store. Centralizes reusable feature definitions, management, and online serving to improve consistency across teams.
- **C — Correct:** In-memory pandas. Supports fast exploration and transformation of small datasets; the available memory of one machine limits scale.
- **D — Incorrect:** Managed Spark. Reuses existing Spark or PySpark distributed transformations at scale.

---

### PMLE-031

GPU utilization is low while workers wait for image decoding. Which optimization addresses the bottleneck?

- **A.** Gradient accumulation
- **B.** Prefetch and parallel input loading
- **C.** Stratified sampling
- **D.** Early stopping

**Answer: B. Prefetch and parallel input loading**

**Domain:** Scaling and training ML models

**Rationale:** Overlaps data loading with training to reduce accelerator waiting time.

**Option analysis:**

- **A — Incorrect:** Gradient accumulation. Accumulates gradients from small microbatches to achieve a larger effective batch.
- **B — Correct:** Prefetch and parallel input loading. Overlaps data loading with training to reduce accelerator waiting time.
- **C — Incorrect:** Stratified sampling. Preserves proportions of labels or designated strata to improve sample representativeness.
- **D — Incorrect:** Early stopping. Stops training when validation metrics stop improving, reducing cost and overfitting.

---

### PMLE-032

A team wants to detect and transform PII before sending text to an AI pipeline. Which capability?

- **A.** Chronological split
- **B.** Group-based split
- **C.** Sensitive Data Protection de-identification
- **D.** Schema and range validation

**Answer: C. Sensitive Data Protection de-identification**

**Domain:** Data and model collaboration

**Rationale:** Detects and transforms sensitive data through masking or tokenization, alongside access controls and re-identification risk management.

**Option analysis:**

- **A — Incorrect:** Chronological split. Trains on earlier observations and validates on later observations, simulating prediction of unseen future data.
- **B — Incorrect:** Group-based split. Keeps correlated observations such as records from one patient or user in one partition, reducing overly optimistic evaluation.
- **C — Correct:** Sensitive Data Protection de-identification. Detects and transforms sensitive data through masking or tokenization, alongside access controls and re-identification risk management.
- **D — Incorrect:** Schema and range validation. Validates types, required fields, and allowed ranges to detect violated input contracts early.

---

### PMLE-033

A worker failure destroys hours of optimization progress. What should be saved periodically?

- **A.** Mixed precision
- **B.** Data parallelism
- **C.** Model parallelism
- **D.** Checkpointing

**Answer: D. Checkpointing**

**Domain:** Scaling and training ML models

**Rationale:** Periodically saves training state so the job can resume after failure.

**Option analysis:**

- **A — Incorrect:** Mixed precision. Uses lower precision for supported operations to reduce memory and compute cost while verifying numerical stability.
- **B — Incorrect:** Data parallelism. Distributes different mini-batches across replicated models and synchronizes gradients.
- **C — Incorrect:** Model parallelism. Partitions model parameters or computation across devices when a single device cannot hold the model.
- **D — Correct:** Checkpointing. Periodically saves training state so the job can resume after failure.

---

### PMLE-034

A team wants paired predictions from a candidate and live model while users receive only live predictions. What fits?

- **A.** Versioned rollback
- **B.** Canary deployment
- **C.** Blue-green deployment
- **D.** Shadow deployment

**Answer: D. Shadow deployment**

**Domain:** Serving and scaling models

**Rationale:** Mirrors live requests to a candidate without using its predictions for user responses or production decisions.

**Option analysis:**

- **A — Incorrect:** Versioned rollback. Retains known-good model and configuration versions for recovery.
- **B — Incorrect:** Canary deployment. Exposes a small percentage of traffic to a new version, then expands or rolls back based on metrics.
- **C — Incorrect:** Blue-green deployment. Maintains parallel old and new environments and switches traffic for rapid restoration.
- **D — Correct:** Shadow deployment. Mirrors live requests to a candidate without using its predictions for user responses or production decisions.

---

### PMLE-035

Both training and validation error are high for a simple model despite adequate optimization. What should be tried?

- **A.** Increase model capacity or useful features
- **B.** Reduce learning rate and inspect gradients
- **C.** Regularization or early stopping
- **D.** Hyperparameter tuning

**Answer: A. Increase model capacity or useful features**

**Domain:** Scaling and training ML models

**Rationale:** May reduce bias when both training and validation performance are poor.

**Option analysis:**

- **A — Correct:** Increase model capacity or useful features. May reduce bias when both training and validation performance are poor.
- **B — Incorrect:** Reduce learning rate and inspect gradients. Diagnoses unstable optimization caused by excessively large updates or exploding gradients.
- **C — Incorrect:** Regularization or early stopping. Reduces overfitting when validation performance deteriorates relative to training performance.
- **D — Incorrect:** Hyperparameter tuning. Compares learning rates, depths, and other configurations to optimize a validation objective.

---

### PMLE-036

A large model memorizes training examples and generalizes poorly. What adjustment can improve generalization?

- **A.** Increase model capacity or useful features
- **B.** Regularization or early stopping
- **C.** Hyperparameter tuning
- **D.** Class weighting or resampling

**Answer: B. Regularization or early stopping**

**Domain:** Scaling and training ML models

**Rationale:** Reduces overfitting when validation performance deteriorates relative to training performance.

**Option analysis:**

- **A — Incorrect:** Increase model capacity or useful features. May reduce bias when both training and validation performance are poor.
- **B — Correct:** Regularization or early stopping. Reduces overfitting when validation performance deteriorates relative to training performance.
- **C — Incorrect:** Hyperparameter tuning. Compares learning rates, depths, and other configurations to optimize a validation objective.
- **D — Incorrect:** Class weighting or resampling. Adjusts the contribution of rare classes during training; evaluate on a representative distribution.

---

### PMLE-037

A retailer forecasts weekly demand with recurring annual seasonality. Which model family directly addresses the temporal structure?

- **A.** Transformer language model
- **B.** Seasonal time-series model
- **C.** Gradient-boosted trees
- **D.** Convolutional neural network

**Answer: B. Seasonal time-series model**

**Domain:** Scaling and training ML models

**Rationale:** Uses temporal dependencies such as trends, periodicity, and autocorrelation to forecast future observations.

**Option analysis:**

- **A — Incorrect:** Transformer language model. Uses attention and contextual token representation for complex language tasks.
- **B — Correct:** Seasonal time-series model. Uses temporal dependencies such as trends, periodicity, and autocorrelation to forecast future observations.
- **C — Incorrect:** Gradient-boosted trees. Provides a strong baseline for structured data with nonlinear relationships and feature interactions.
- **D — Incorrect:** Convolutional neural network. Exploits local spatial patterns in images.

---

### PMLE-038

A rent predictor must report typical absolute error in dollars, with no squared penalty. Which metric?

- **A.** Precision
- **B.** Mean absolute error
- **C.** Recall
- **D.** F1 score

**Answer: B. Mean absolute error**

**Domain:** Data and model collaboration

**Rationale:** Averages absolute prediction errors and is interpretable in the original target units.

**Option analysis:**

- **A — Incorrect:** Precision. Measures the proportion of predicted positives that are actually positive; useful when false positives are expensive.
- **B — Correct:** Mean absolute error. Averages absolute prediction errors and is interpretable in the original target units.
- **C — Incorrect:** Recall. Measures the proportion of actual positives detected; useful when false negatives are expensive.
- **D — Incorrect:** F1 score. Uses the harmonic mean of precision and recall to balance both metrics.

---

### PMLE-039

Users complain the interface appears frozen until long completions finish. What change improves perceived responsiveness?

- **A.** Streaming generation
- **B.** Bounded retry with exponential backoff
- **C.** Load testing against SLOs
- **D.** Smaller task-fit model

**Answer: A. Streaming generation**

**Domain:** Serving and scaling models

**Rationale:** Delivers generated tokens as they become available, improving time to first perceived response.

**Option analysis:**

- **A — Correct:** Streaming generation. Delivers generated tokens as they become available, improving time to first perceived response.
- **B — Incorrect:** Bounded retry with exponential backoff. Retries transient failures a limited number of times with increasing delays to prevent retry storms.
- **C — Incorrect:** Load testing against SLOs. Measures latency, errors, and throughput using representative concurrency, input length, and traffic.
- **D — Incorrect:** Smaller task-fit model. Selects a smaller model that satisfies measured quality requirements to reduce cost or latency.

---

### PMLE-040

A model must fit smaller serving hardware without deleting its layers, subject to accuracy testing. What fits?

- **A.** Minimum warm instances
- **B.** Request batching
- **C.** Prediction caching
- **D.** Model quantization

**Answer: D. Model quantization**

**Domain:** Serving and scaling models

**Rationale:** Reduces weight or activation precision to improve memory and supported hardware efficiency; validate quality.

**Option analysis:**

- **A — Incorrect:** Minimum warm instances. Keeps instances ready during idle periods, reducing cold-start delays at additional cost.
- **B — Incorrect:** Request batching. Combines multiple inference inputs for computational efficiency while controlling queue delay.
- **C — Incorrect:** Prediction caching. Reuses eligible repeated input results while considering model version, authorization, and expiry.
- **D — Correct:** Model quantization. Reduces weight or activation precision to improve memory and supported hardware efficiency; validate quality.

---

### PMLE-041

A terabyte-scale table is in BigQuery; features need daily joins and aggregates. Which processing approach minimizes data movement?

- **A.** Dataflow with Apache Beam
- **B.** In-memory pandas
- **C.** BigQuery SQL transformations
- **D.** Feature Store

**Answer: C. BigQuery SQL transformations**

**Domain:** Data and model collaboration

**Rationale:** Performs aggregations, joins, and transformations where the warehouse data already resides, reducing data movement.

**Option analysis:**

- **A — Incorrect:** Dataflow with Apache Beam. Offers managed distributed batch and streaming computation, including event-time and windowing support.
- **B — Incorrect:** In-memory pandas. Supports fast exploration and transformation of small datasets; the available memory of one machine limits scale.
- **C — Correct:** BigQuery SQL transformations. Performs aggregations, joins, and transformations where the warehouse data already resides, reducing data movement.
- **D — Incorrect:** Feature Store. Centralizes reusable feature definitions, management, and online serving to improve consistency across teams.

---

### PMLE-042

A stateless custom inference HTTP container has intermittent traffic and needs little infrastructure management. Which service?

- **A.** Managed online prediction
- **B.** Cloud Run container serving
- **C.** Batch inference
- **D.** GKE inference deployment

**Answer: B. Cloud Run container serving**

**Domain:** Serving and scaling models

**Rationale:** Deploys HTTP containers with managed infrastructure and request-based scaling in supported configurations.

**Option analysis:**

- **A — Incorrect:** Managed online prediction. Invokes deployed models synchronously through managed scalable serving.
- **B — Correct:** Cloud Run container serving. Deploys HTTP containers with managed infrastructure and request-based scaling in supported configurations.
- **C — Incorrect:** Batch inference. Processes stored inputs asynchronously in bulk, often without a real-time endpoint.
- **D — Incorrect:** GKE inference deployment. Provides Kubernetes-level control over networking, scheduling, and accelerator placement.

---

### PMLE-043

Scientists need private interactive Jupyter-style experiments on Google Cloud with managed compute. What fits?

- **A.** Model Registry
- **B.** Least-privilege service account
- **C.** ML Metadata lineage
- **D.** Managed Workbench or Colab Enterprise

**Answer: D. Managed Workbench or Colab Enterprise**

**Domain:** Data and model collaboration

**Rationale:** Provides interactive notebook experimentation with organizational security and access controls.

**Option analysis:**

- **A — Incorrect:** Model Registry. Manages model versions, lifecycle, and deployment candidates.
- **B — Incorrect:** Least-privilege service account. Limits a workload to necessary resources and actions; avoid shared keys and excessive privileges.
- **C — Incorrect:** ML Metadata lineage. Tracks provenance and relationships among datasets, executions, models, and other artifacts.
- **D — Correct:** Managed Workbench or Colab Enterprise. Provides interactive notebook experimentation with organizational security and access controls.

---

### PMLE-044

An e-commerce site must translate descriptions while preserving approved brand terminology. Which API?

- **A.** Document AI
- **B.** Cloud Vision API
- **C.** Imagen
- **D.** Cloud Translation API

**Answer: D. Cloud Translation API**

**Domain:** Low-code AI solutions

**Rationale:** Translates text between supported languages and can use glossaries where supported.

**Option analysis:**

- **A — Incorrect:** Document AI. Provides managed document processing for extracting layout and structured fields.
- **B — Incorrect:** Cloud Vision API. Provides pretrained visual recognition capabilities, such as object, label, and text detection in images.
- **C — Incorrect:** Imagen. Generates images from prompts, rather than recognizing existing images.
- **D — Correct:** Cloud Translation API. Translates text between supported languages and can use glossaries where supported.

---

### PMLE-045

A utility needs weekly forecasts from historical daily demand and wants SQL-managed time-series training. Which model?

- **A.** BigQuery ML linear regression
- **B.** BigQuery ML ARIMA_PLUS
- **C.** BigQuery ML logistic regression
- **D.** Managed AutoML image classification

**Answer: B. BigQuery ML ARIMA_PLUS**

**Domain:** Low-code AI solutions

**Rationale:** Models trends and seasonality in chronological numerical observations to forecast future values.

**Option analysis:**

- **A — Incorrect:** BigQuery ML linear regression. Predicts a continuous target as a linear combination of features with interpretable coefficients.
- **B — Correct:** BigQuery ML ARIMA_PLUS. Models trends and seasonality in chronological numerical observations to forecast future values.
- **C — Incorrect:** BigQuery ML logistic regression. Predicts binary outcome probabilities directly from SQL data and provides interpretable coefficients without a separate training server.
- **D — Incorrect:** Managed AutoML image classification. Trains a custom image classifier from labeled images, reducing manual model-development effort.

---

### PMLE-046

An automated judge conflicts with subject-matter experts on nuanced responses. What should calibrate the evaluation?

- **A.** Latency percentile monitoring
- **B.** Human review of sampled outputs
- **C.** Error-rate alerting
- **D.** Cost and token monitoring

**Answer: B. Human review of sampled outputs**

**Domain:** Monitoring AI solutions

**Rationale:** Uses expert assessment of representative outputs to uncover quality and safety problems that automated metrics miss.

**Option analysis:**

- **A — Incorrect:** Latency percentile monitoring. Measures tail latency, such as p95 and p99, to expose slow requests hidden by averages.
- **B — Correct:** Human review of sampled outputs. Uses expert assessment of representative outputs to uncover quality and safety problems that automated metrics miss.
- **C — Incorrect:** Error-rate alerting. Tracks request error rates and triggers mitigation or investigation when reliability targets are breached.
- **D — Incorrect:** Cost and token monitoring. Tracks per-request tokens, cost, and expenditure trends to detect inefficient usage and budget anomalies.

---

### PMLE-047

A task depends on contextual relationships between tokens and generates flexible responses rather than fixed labels. What fits?

- **A.** Gradient-boosted trees
- **B.** Regularized linear model
- **C.** Transformer language model
- **D.** Convolutional neural network

**Answer: C. Transformer language model**

**Domain:** Scaling and training ML models

**Rationale:** Uses attention and contextual token representation for complex language tasks.

**Option analysis:**

- **A — Incorrect:** Gradient-boosted trees. Provides a strong baseline for structured data with nonlinear relationships and feature interactions.
- **B — Incorrect:** Regularized linear model. Maintains interpretable relationships while regularization can reduce overfitting.
- **C — Correct:** Transformer language model. Uses attention and contextual token representation for complex language tasks.
- **D — Incorrect:** Convolutional neural network. Exploits local spatial patterns in images.

---

### PMLE-048

A pipeline should initiate when an upstream dataset-ready event is published rather than at a fixed time. Which trigger?

- **A.** Ray distributed execution
- **B.** Cloud Scheduler
- **C.** Pub/Sub event trigger
- **D.** Managed ML Pipelines

**Answer: C. Pub/Sub event trigger**

**Domain:** Automating ML pipelines

**Rationale:** Starts work in response to asynchronous messages while accounting for duplicate delivery.

**Option analysis:**

- **A — Incorrect:** Ray distributed execution. Distributes Python tasks and actors for parallel ML processing and training.
- **B — Incorrect:** Cloud Scheduler. Provides managed cron triggers; use an orchestrator for complex dependencies.
- **C — Correct:** Pub/Sub event trigger. Starts work in response to asynchronous messages while accounting for duplicate delivery.
- **D — Incorrect:** Managed ML Pipelines. Orchestrates reusable ML DAGs and manages dependencies and artifacts for training, evaluation, and registration.

---

### PMLE-049

An engineer must trace a bad model back through preprocessing outputs and training executions. What should be captured?

- **A.** Experiments tracking
- **B.** Model Registry
- **C.** Managed Workbench or Colab Enterprise
- **D.** ML Metadata lineage

**Answer: D. ML Metadata lineage**

**Domain:** Data and model collaboration

**Rationale:** Tracks provenance and relationships among datasets, executions, models, and other artifacts.

**Option analysis:**

- **A — Incorrect:** Experiments tracking. Records parameters and metrics per run, allowing reproducible comparison of model experiments.
- **B — Incorrect:** Model Registry. Manages model versions, lifecycle, and deployment candidates.
- **C — Incorrect:** Managed Workbench or Colab Enterprise. Provides interactive notebook experimentation with organizational security and access controls.
- **D — Correct:** ML Metadata lineage. Tracks provenance and relationships among datasets, executions, models, and other artifacts.

---

### PMLE-050

A team needs separate domain adaptations but cannot afford to update every foundation-model parameter. What fits?

- **A.** Parameter-efficient fine-tuning
- **B.** Mixed precision
- **C.** Data parallelism
- **D.** Model parallelism

**Answer: A. Parameter-efficient fine-tuning**

**Domain:** Scaling and training ML models

**Rationale:** Freezes most base weights and learns a small number of additional parameters, reducing adaptation cost.

**Option analysis:**

- **A — Correct:** Parameter-efficient fine-tuning. Freezes most base weights and learns a small number of additional parameters, reducing adaptation cost.
- **B — Incorrect:** Mixed precision. Uses lower precision for supported operations to reduce memory and compute cost while verifying numerical stability.
- **C — Incorrect:** Data parallelism. Distributes different mini-batches across replicated models and synchronizes gradients.
- **D — Incorrect:** Model parallelism. Partitions model parameters or computation across devices when a single device cannot hold the model.

---

## Set 2 — 50 questions

### PMLE-051

Before changing serving SKU, the team should compare throughput and latency at realistic peak load. What should it run?

- **A.** Smaller task-fit model
- **B.** Load testing against SLOs
- **C.** Streaming generation
- **D.** Maximum output token limit

**Answer: B. Load testing against SLOs**

**Domain:** Serving and scaling models

**Rationale:** Measures latency, errors, and throughput using representative concurrency, input length, and traffic.

**Option analysis:**

- **A — Incorrect:** Smaller task-fit model. Selects a smaller model that satisfies measured quality requirements to reduce cost or latency.
- **B — Correct:** Load testing against SLOs. Measures latency, errors, and throughput using representative concurrency, input length, and traffic.
- **C — Incorrect:** Streaming generation. Delivers generated tokens as they become available, improving time to first perceived response.
- **D — Incorrect:** Maximum output token limit. Limits completion length to control cost and worst-case latency; verify that required output is not truncated.

---

### PMLE-052

A property firm wants an explainable baseline for numeric rent from structured attributes already in BigQuery. Which model?

- **A.** Managed AutoML image classification
- **B.** BigQuery ML ARIMA_PLUS
- **C.** BigQuery ML k-means
- **D.** BigQuery ML linear regression

**Answer: D. BigQuery ML linear regression**

**Domain:** Low-code AI solutions

**Rationale:** Predicts a continuous target as a linear combination of features with interpretable coefficients.

**Option analysis:**

- **A — Incorrect:** Managed AutoML image classification. Trains a custom image classifier from labeled images, reducing manual model-development effort.
- **B — Incorrect:** BigQuery ML ARIMA_PLUS. Models trends and seasonality in chronological numerical observations to forecast future values.
- **C — Incorrect:** BigQuery ML k-means. Clusters unlabeled examples by distance in feature space; scaling features is important when their ranges differ.
- **D — Correct:** BigQuery ML linear regression. Predicts a continuous target as a linear combination of features with interpretable coefficients.

---

### PMLE-053

A generative app needs a managed protective layer to inspect prompts and responses for risky content. Which capability?

- **A.** VPC Service Controls
- **B.** Model explainability
- **C.** Subgroup fairness evaluation
- **D.** Model Armor and input/output filtering

**Answer: D. Model Armor and input/output filtering**

**Domain:** Monitoring AI solutions

**Rationale:** Screens prompts and outputs for risky content, malicious prompting, and sensitive data exposure as part of layered authorization controls.

**Option analysis:**

- **A — Incorrect:** VPC Service Controls. Establishes service perimeters for supported APIs to reduce unauthorized exfiltration risk alongside IAM.
- **B — Incorrect:** Model explainability. Uses feature attribution or similar methods to understand prediction factors without interpreting them as causal proof.
- **C — Incorrect:** Subgroup fairness evaluation. Compares appropriate error rates or other metrics across relevant groups, then investigates harmful disparities.
- **D — Correct:** Model Armor and input/output filtering. Screens prompts and outputs for risky content, malicious prompting, and sensitive data exposure as part of layered authorization controls.

---

### PMLE-054

A marketing prototype must return an image asset rather than a translation or a list of recognized objects. Which option?

- **A.** Document AI
- **B.** Imagen
- **C.** Cloud Translation API
- **D.** Gemini multimodal model

**Answer: B. Imagen**

**Domain:** Low-code AI solutions

**Rationale:** Generates images from prompts, rather than recognizing existing images.

**Option analysis:**

- **A — Incorrect:** Document AI. Provides managed document processing for extracting layout and structured fields.
- **B — Correct:** Imagen. Generates images from prompts, rather than recognizing existing images.
- **C — Incorrect:** Cloud Translation API. Translates text between supported languages and can use glossaries where supported.
- **D — Incorrect:** Gemini multimodal model. Understands multiple input modalities and generates natural-language responses; evaluate quality for the intended task.

---

### PMLE-055

A linear baseline cannot represent known nonlinear relationships and underfits. Which remedy is most relevant?

- **A.** Class weighting or resampling
- **B.** Reduce learning rate and inspect gradients
- **C.** Increase model capacity or useful features
- **D.** Hyperparameter tuning

**Answer: C. Increase model capacity or useful features**

**Domain:** Scaling and training ML models

**Rationale:** May reduce bias when both training and validation performance are poor.

**Option analysis:**

- **A — Incorrect:** Class weighting or resampling. Adjusts the contribution of rare classes during training; evaluate on a representative distribution.
- **B — Incorrect:** Reduce learning rate and inspect gradients. Diagnoses unstable optimization caused by excessively large updates or exploding gradients.
- **C — Correct:** Increase model capacity or useful features. May reduce bias when both training and validation performance are poor.
- **D — Incorrect:** Hyperparameter tuning. Compares learning rates, depths, and other configurations to optimize a validation objective.

---

### PMLE-056

Prompt updates fix one issue but may reintroduce previously solved failures. What should CI run?

- **A.** Automated regression suite
- **B.** Train-serving transformation test
- **C.** Integration smoke test
- **D.** Separate staging environment

**Answer: A. Automated regression suite**

**Domain:** Automating ML pipelines

**Rationale:** Reruns previously passing representative cases to detect regressions after model, code, or prompt changes.

**Option analysis:**

- **A — Correct:** Automated regression suite. Reruns previously passing representative cases to detect regressions after model, code, or prompt changes.
- **B — Incorrect:** Train-serving transformation test. Checks that identical raw inputs produce equivalent feature values in both paths.
- **C — Incorrect:** Integration smoke test. Connects real components to verify basic request, response, and dependency behavior after deployment.
- **D — Incorrect:** Separate staging environment. Validates compatibility, permissions, and load in an environment isolated from production.

---

### PMLE-057

A pipeline should allow independent checks in parallel but block registration until both finish. What structure?

- **A.** Explicit artifact contract
- **B.** Pipeline artifact caching
- **C.** Dependency-aware DAG
- **D.** Idempotent components

**Answer: C. Dependency-aware DAG**

**Domain:** Automating ML pipelines

**Rationale:** Runs downstream tasks only after successful prerequisites and required artifacts are ready.

**Option analysis:**

- **A — Incorrect:** Explicit artifact contract. Defines and validates artifact formats, schemas, versions, and output locations between components.
- **B — Incorrect:** Pipeline artifact caching. Reuses outputs of pure steps when inputs, code, and configuration are identical.
- **C — Correct:** Dependency-aware DAG. Runs downstream tasks only after successful prerequisites and required artifacts are ready.
- **D — Incorrect:** Idempotent components. Prevents duplicate side effects when the same input or event is processed again.

---

### PMLE-058

A SQL-first data team must compute lag features from relational records inside the warehouse. What fits?

- **A.** In-memory pandas
- **B.** Dataflow with Apache Beam
- **C.** BigQuery SQL transformations
- **D.** Feature Store

**Answer: C. BigQuery SQL transformations**

**Domain:** Data and model collaboration

**Rationale:** Performs aggregations, joins, and transformations where the warehouse data already resides, reducing data movement.

**Option analysis:**

- **A — Incorrect:** In-memory pandas. Supports fast exploration and transformation of small datasets; the available memory of one machine limits scale.
- **B — Incorrect:** Dataflow with Apache Beam. Offers managed distributed batch and streaming computation, including event-time and windowing support.
- **C — Correct:** BigQuery SQL transformations. Performs aggregations, joins, and transformations where the warehouse data already resides, reducing data movement.
- **D — Incorrect:** Feature Store. Centralizes reusable feature definitions, management, and online serving to improve consistency across teams.

---

### PMLE-059

A serving SLO requires 99% of requests below a limit. What should be measured?

- **A.** Distributed tracing
- **B.** Human review of sampled outputs
- **C.** Cost and token monitoring
- **D.** Latency percentile monitoring

**Answer: D. Latency percentile monitoring**

**Domain:** Monitoring AI solutions

**Rationale:** Measures tail latency, such as p95 and p99, to expose slow requests hidden by averages.

**Option analysis:**

- **A — Incorrect:** Distributed tracing. Connects service calls in a request to identify individual latency and failure points.
- **B — Incorrect:** Human review of sampled outputs. Uses expert assessment of representative outputs to uncover quality and safety problems that automated metrics miss.
- **C — Incorrect:** Cost and token monitoring. Tracks per-request tokens, cost, and expenditure trends to detect inefficient usage and budget anomalies.
- **D — Correct:** Latency percentile monitoring. Measures tail latency, such as p95 and p99, to expose slow requests hidden by averages.

---

### PMLE-060

A fully validated parallel environment should replace the current one with a reversible traffic switch. Which pattern?

- **A.** Canary deployment
- **B.** Blue-green deployment
- **C.** A/B experiment
- **D.** Versioned rollback

**Answer: B. Blue-green deployment**

**Domain:** Serving and scaling models

**Rationale:** Maintains parallel old and new environments and switches traffic for rapid restoration.

**Option analysis:**

- **A — Incorrect:** Canary deployment. Exposes a small percentage of traffic to a new version, then expands or rolls back based on metrics.
- **B — Correct:** Blue-green deployment. Maintains parallel old and new environments and switches traffic for rapid restoration.
- **C — Incorrect:** A/B experiment. Randomly assigns comparable user groups to model versions to measure business outcomes.
- **D — Incorrect:** Versioned rollback. Retains known-good model and configuration versions for recovery.

---

### PMLE-061

A short-answer application occasionally generates thousands of unnecessary tokens. What direct control?

- **A.** Maximum output token limit
- **B.** Smaller task-fit model
- **C.** Streaming generation
- **D.** Load testing against SLOs

**Answer: A. Maximum output token limit**

**Domain:** Serving and scaling models

**Rationale:** Limits completion length to control cost and worst-case latency; verify that required output is not truncated.

**Option analysis:**

- **A — Correct:** Maximum output token limit. Limits completion length to control cost and worst-case latency; verify that required output is not truncated.
- **B — Incorrect:** Smaller task-fit model. Selects a smaller model that satisfies measured quality requirements to reduce cost or latency.
- **C — Incorrect:** Streaming generation. Delivers generated tokens as they become available, improving time to first perceived response.
- **D — Incorrect:** Load testing against SLOs. Measures latency, errors, and throughput using representative concurrency, input length, and traffic.

---

### PMLE-062

A team wants strong prediction on mixed engineered tabular features without training a deep network. What fits?

- **A.** Regularized linear model
- **B.** Transformer language model
- **C.** Seasonal time-series model
- **D.** Gradient-boosted trees

**Answer: D. Gradient-boosted trees**

**Domain:** Scaling and training ML models

**Rationale:** Provides a strong baseline for structured data with nonlinear relationships and feature interactions.

**Option analysis:**

- **A — Incorrect:** Regularized linear model. Maintains interpretable relationships while regularization can reduce overfitting.
- **B — Incorrect:** Transformer language model. Uses attention and contextual token representation for complex language tasks.
- **C — Incorrect:** Seasonal time-series model. Uses temporal dependencies such as trends, periodicity, and autocorrelation to forecast future observations.
- **D — Correct:** Gradient-boosted trees. Provides a strong baseline for structured data with nonlinear relationships and feature interactions.

---

### PMLE-063

A moderation classifier incorrectly blocks many legitimate messages. Which positive-class metric should be emphasized?

- **A.** Mean absolute error
- **B.** Recall
- **C.** F1 score
- **D.** Precision

**Answer: D. Precision**

**Domain:** Data and model collaboration

**Rationale:** Measures the proportion of predicted positives that are actually positive; useful when false positives are expensive.

**Option analysis:**

- **A — Incorrect:** Mean absolute error. Averages absolute prediction errors and is interpretable in the original target units.
- **B — Incorrect:** Recall. Measures the proportion of actual positives detected; useful when false negatives are expensive.
- **C — Incorrect:** F1 score. Uses the harmonic mean of precision and recall to balance both metrics.
- **D — Correct:** Precision. Measures the proportion of predicted positives that are actually positive; useful when false positives are expensive.

---

### PMLE-064

Auditors require understandable model rationale without treating attribution as proof of causation. What should be used?

- **A.** Model Armor and input/output filtering
- **B.** Subgroup fairness evaluation
- **C.** Data access minimization
- **D.** Model explainability

**Answer: D. Model explainability**

**Domain:** Monitoring AI solutions

**Rationale:** Uses feature attribution or similar methods to understand prediction factors without interpreting them as causal proof.

**Option analysis:**

- **A — Incorrect:** Model Armor and input/output filtering. Screens prompts and outputs for risky content, malicious prompting, and sensitive data exposure as part of layered authorization controls.
- **B — Incorrect:** Subgroup fairness evaluation. Compares appropriate error rates or other metrics across relevant groups, then investigates harmful disparities.
- **C — Incorrect:** Data access minimization. Uses only necessary information and minimizes permissions, logging, and retention.
- **D — Correct:** Model explainability. Uses feature attribution or similar methods to understand prediction factors without interpreting them as causal proof.

---

### PMLE-065

An LLM already knows the task but ignores required JSON field names. What is the lowest-cost first experiment?

- **A.** Prompt engineering
- **B.** Supervised fine-tuning
- **C.** Model selection and benchmarking
- **D.** Retrieval-augmented generation (RAG)

**Answer: A. Prompt engineering**

**Domain:** Low-code AI solutions

**Rationale:** Adjusts behavior by changing instructions, examples, or output constraints without updating model weights.

**Option analysis:**

- **A — Correct:** Prompt engineering. Adjusts behavior by changing instructions, examples, or output constraints without updating model weights.
- **B — Incorrect:** Supervised fine-tuning. Learns desired behavior from instruction-response examples; it does not replace retrieval of current facts.
- **C — Incorrect:** Model selection and benchmarking. Compares quality, cost, latency, and availability on representative data to select the best-fit model.
- **D — Incorrect:** Retrieval-augmented generation (RAG). Retrieves up-to-date external evidence into context to improve grounding and keep knowledge current.

---

### PMLE-066

A notebook training job only needs read access to one dataset and write access to one bucket. How should it authenticate?

- **A.** Model Registry
- **B.** Managed Workbench or Colab Enterprise
- **C.** ML Metadata lineage
- **D.** Least-privilege service account

**Answer: D. Least-privilege service account**

**Domain:** Data and model collaboration

**Rationale:** Limits a workload to necessary resources and actions; avoid shared keys and excessive privileges.

**Option analysis:**

- **A — Incorrect:** Model Registry. Manages model versions, lifecycle, and deployment candidates.
- **B — Incorrect:** Managed Workbench or Colab Enterprise. Provides interactive notebook experimentation with organizational security and access controls.
- **C — Incorrect:** ML Metadata lineage. Tracks provenance and relationships among datasets, executions, models, and other artifacts.
- **D — Correct:** Least-privilege service account. Limits a workload to necessary resources and actions; avoid shared keys and excessive privileges.

---

### PMLE-067

A stable domain extraction task needs systematic behavior adaptation; current facts are not the problem. Which technique?

- **A.** Supervised fine-tuning
- **B.** Retrieval-augmented generation (RAG)
- **C.** Context optimization
- **D.** Model selection and benchmarking

**Answer: A. Supervised fine-tuning**

**Domain:** Low-code AI solutions

**Rationale:** Learns desired behavior from instruction-response examples; it does not replace retrieval of current facts.

**Option analysis:**

- **A — Correct:** Supervised fine-tuning. Learns desired behavior from instruction-response examples; it does not replace retrieval of current facts.
- **B — Incorrect:** Retrieval-augmented generation (RAG). Retrieves up-to-date external evidence into context to improve grounding and keep knowledge current.
- **C — Incorrect:** Context optimization. Reduces irrelevant input while preserving necessary evidence, thereby reducing token cost and latency.
- **D — Incorrect:** Model selection and benchmarking. Compares quality, cost, latency, and availability on representative data to select the best-fit model.

---

### PMLE-068

Automated retraining produced a model worse than production. What prevents its release?

- **A.** Schedule-based retraining
- **B.** Continuous training pipeline
- **C.** Data readiness gate
- **D.** Model-quality promotion gate

**Answer: D. Model-quality promotion gate**

**Domain:** Automating ML pipelines

**Rationale:** Compares candidate performance, safety, and cost against the baseline; deploy only if approved criteria pass.

**Option analysis:**

- **A — Incorrect:** Schedule-based retraining. Retrains at predictable data refresh intervals and applies quality gates.
- **B — Incorrect:** Continuous training pipeline. Automates repeated training, evaluation, and registration on validated data, separately from deployment approval if needed.
- **C — Incorrect:** Data readiness gate. Starts training only when required labels, schema, volume, and freshness are satisfied.
- **D — Correct:** Model-quality promotion gate. Compares candidate performance, safety, and cost against the baseline; deploy only if approved criteria pass.

---

### PMLE-069

A screening system must catch as many actual defects as possible. Which metric measures that?

- **A.** Recall
- **B.** Mean absolute error
- **C.** F1 score
- **D.** Precision

**Answer: A. Recall**

**Domain:** Data and model collaboration

**Rationale:** Measures the proportion of actual positives detected; useful when false negatives are expensive.

**Option analysis:**

- **A — Correct:** Recall. Measures the proportion of actual positives detected; useful when false negatives are expensive.
- **B — Incorrect:** Mean absolute error. Averages absolute prediction errors and is interpretable in the original target units.
- **C — Incorrect:** F1 score. Uses the harmonic mean of precision and recall to balance both metrics.
- **D — Incorrect:** Precision. Measures the proportion of predicted positives that are actually positive; useful when false positives are expensive.

---

### PMLE-070

A serving platform requires custom Kubernetes scheduling and sidecars for several model containers. Which service?

- **A.** GKE inference deployment
- **B.** Edge inference
- **C.** Batch inference
- **D.** Managed online prediction

**Answer: A. GKE inference deployment**

**Domain:** Serving and scaling models

**Rationale:** Provides Kubernetes-level control over networking, scheduling, and accelerator placement.

**Option analysis:**

- **A — Correct:** GKE inference deployment. Provides Kubernetes-level control over networking, scheduling, and accelerator placement.
- **B — Incorrect:** Edge inference. Executes locally on devices without relying on network connectivity or central round-trip latency.
- **C — Incorrect:** Batch inference. Processes stored inputs asynchronously in bulk, often without a real-time endpoint.
- **D — Incorrect:** Managed online prediction. Invokes deployed models synchronously through managed scalable serving.

---

### PMLE-071

An assistant must reason jointly over a product photograph and a written troubleshooting question. Which model family?

- **A.** Gemini multimodal model
- **B.** Document AI
- **C.** Cloud Vision API
- **D.** Imagen

**Answer: A. Gemini multimodal model**

**Domain:** Low-code AI solutions

**Rationale:** Understands multiple input modalities and generates natural-language responses; evaluate quality for the intended task.

**Option analysis:**

- **A — Correct:** Gemini multimodal model. Understands multiple input modalities and generates natural-language responses; evaluate quality for the intended task.
- **B — Incorrect:** Document AI. Provides managed document processing for extracting layout and structured fields.
- **C — Incorrect:** Cloud Vision API. Provides pretrained visual recognition capabilities, such as object, label, and text detection in images.
- **D — Incorrect:** Imagen. Generates images from prompts, rather than recognizing existing images.

---

### PMLE-072

A smaller experimental split should preserve the prevalence of a rare class. What sampling method?

- **A.** Gradient accumulation
- **B.** Stratified sampling
- **C.** Early stopping
- **D.** Prefetch and parallel input loading

**Answer: B. Stratified sampling**

**Domain:** Scaling and training ML models

**Rationale:** Preserves proportions of labels or designated strata to improve sample representativeness.

**Option analysis:**

- **A — Incorrect:** Gradient accumulation. Accumulates gradients from small microbatches to achieve a larger effective batch.
- **B — Correct:** Stratified sampling. Preserves proportions of labels or designated strata to improve sample representativeness.
- **C — Incorrect:** Early stopping. Stops training when validation metrics stop improving, reducing cost and overfitting.
- **D — Incorrect:** Prefetch and parallel input loading. Overlaps data loading with training to reduce accelerator waiting time.

---

### PMLE-073

A high-impact model release requires a documented sign-off separate from successful CI. What control?

- **A.** Integration smoke test
- **B.** Manual approval gate
- **C.** Automated regression suite
- **D.** Train-serving transformation test

**Answer: B. Manual approval gate**

**Domain:** Automating ML pipelines

**Rationale:** Requires an accountable reviewer to assess evidence and impact before promoting high-risk deployments.

**Option analysis:**

- **A — Incorrect:** Integration smoke test. Connects real components to verify basic request, response, and dependency behavior after deployment.
- **B — Correct:** Manual approval gate. Requires an accountable reviewer to assess evidence and impact before promoting high-risk deployments.
- **C — Incorrect:** Automated regression suite. Reruns previously passing representative cases to detect regressions after model, code, or prompt changes.
- **D — Incorrect:** Train-serving transformation test. Checks that identical raw inputs produce equivalent feature values in both paths.

---

### PMLE-074

Actual default outcomes arrive after 90 days. How should true production recall be measured?

- **A.** Label-based performance monitoring
- **B.** Feature attribution drift
- **C.** Training-serving skew
- **D.** Concept drift

**Answer: A. Label-based performance monitoring**

**Domain:** Monitoring AI solutions

**Rationale:** Joins delayed ground-truth outcomes with predictions to calculate actual production accuracy, error, or recall.

**Option analysis:**

- **A — Correct:** Label-based performance monitoring. Joins delayed ground-truth outcomes with predictions to calculate actual production accuracy, error, or recall.
- **B — Incorrect:** Feature attribution drift. Occurs when the distribution of feature contributions to predictions changes from a reference.
- **C — Incorrect:** Training-serving skew. Occurs when training and serving inputs or feature transformations do not match.
- **D — Incorrect:** Concept drift. Occurs when the relationship between inputs and outcomes changes, making former prediction rules obsolete.

---

### PMLE-075

An alert compares today's input distribution with the reference distribution and finds a change. What phenomenon?

- **A.** Concept drift
- **B.** Data drift
- **C.** Label-based performance monitoring
- **D.** Feature attribution drift

**Answer: B. Data drift**

**Domain:** Monitoring AI solutions

**Rationale:** Occurs when the distribution of input features changes over time; it does not necessarily imply reduced accuracy.

**Option analysis:**

- **A — Incorrect:** Concept drift. Occurs when the relationship between inputs and outcomes changes, making former prediction rules obsolete.
- **B — Correct:** Data drift. Occurs when the distribution of input features changes over time; it does not necessarily imply reduced accuracy.
- **C — Incorrect:** Label-based performance monitoring. Joins delayed ground-truth outcomes with predictions to calculate actual production accuracy, error, or recall.
- **D — Incorrect:** Feature attribution drift. Occurs when the distribution of feature contributions to predictions changes from a reference.

---

### PMLE-076

The highest-scoring experiment must be identified with its exact hyperparameters. Which capability?

- **A.** Model Registry
- **B.** Experiments tracking
- **C.** Managed Workbench or Colab Enterprise
- **D.** ML Metadata lineage

**Answer: B. Experiments tracking**

**Domain:** Data and model collaboration

**Rationale:** Records parameters and metrics per run, allowing reproducible comparison of model experiments.

**Option analysis:**

- **A — Incorrect:** Model Registry. Manages model versions, lifecycle, and deployment candidates.
- **B — Correct:** Experiments tracking. Records parameters and metrics per run, allowing reproducible comparison of model experiments.
- **C — Incorrect:** Managed Workbench or Colab Enterprise. Provides interactive notebook experimentation with organizational security and access controls.
- **D — Incorrect:** ML Metadata lineage. Tracks provenance and relationships among datasets, executions, models, and other artifacts.

---

### PMLE-077

An endpoint cannot run expensive warehouse joins on every request. What serving-side feature mechanism fits?

- **A.** Prebuilt serving container
- **B.** Custom serving container
- **C.** Shared preprocessing artifact
- **D.** Online feature lookup

**Answer: D. Online feature lookup**

**Domain:** Serving and scaling models

**Rationale:** Fetches recent online features at low latency while managing timestamps, freshness, and missing values.

**Option analysis:**

- **A — Incorrect:** Prebuilt serving container. Simplifies deployment of standard artifacts using a supported framework and version.
- **B — Incorrect:** Custom serving container. Packages custom runtime, dependencies, and serving logic while satisfying health and prediction contracts.
- **C — Incorrect:** Shared preprocessing artifact. Reuses the same fitted transformations for training and serving to reduce skew.
- **D — Correct:** Online feature lookup. Fetches recent online features at low latency while managing timestamps, freshness, and missing values.

---

### PMLE-078

A stateless endpoint needs more serving capacity only when measured load grows. What should be configured?

- **A.** Request batching
- **B.** Autoscaling replicas
- **C.** Model quantization
- **D.** Prediction caching

**Answer: B. Autoscaling replicas**

**Domain:** Serving and scaling models

**Rationale:** Adjusts replicas based on throughput, latency, or related metrics; configure reliable capacity limits.

**Option analysis:**

- **A — Incorrect:** Request batching. Combines multiple inference inputs for computational efficiency while controlling queue delay.
- **B — Correct:** Autoscaling replicas. Adjusts replicas based on throughput, latency, or related metrics; configure reliable capacity limits.
- **C — Incorrect:** Model quantization. Reduces weight or activation precision to improve memory and supported hardware efficiency; validate quality.
- **D — Incorrect:** Prediction caching. Reuses eligible repeated input results while considering model version, authorization, and expiry.

---

### PMLE-079

A device requires millisecond decisions locally and cannot reliably reach a cloud endpoint. Which option?

- **A.** GKE inference deployment
- **B.** Edge inference
- **C.** Managed online prediction
- **D.** Batch inference

**Answer: B. Edge inference**

**Domain:** Serving and scaling models

**Rationale:** Executes locally on devices without relying on network connectivity or central round-trip latency.

**Option analysis:**

- **A — Incorrect:** GKE inference deployment. Provides Kubernetes-level control over networking, scheduling, and accelerator placement.
- **B — Correct:** Edge inference. Executes locally on devices without relying on network connectivity or central round-trip latency.
- **C — Incorrect:** Managed online prediction. Invokes deployed models synchronously through managed scalable serving.
- **D — Incorrect:** Batch inference. Processes stored inputs asynchronously in bulk, often without a real-time endpoint.

---

### PMLE-080

A PyTorch image model relies on CUDA-compatible kernels and matrix operations. Which accelerator?

- **A.** TPU acceleration
- **B.** GPU acceleration
- **C.** CPU training
- **D.** Managed AutoML training

**Answer: B. GPU acceleration**

**Domain:** Scaling and training ML models

**Rationale:** Accelerates parallel matrix computation in supported deep-learning frameworks; verify memory and utilization.

**Option analysis:**

- **A — Incorrect:** TPU acceleration. Accelerates XLA-compatible tensor workloads; verify framework and workload compatibility.
- **B — Correct:** GPU acceleration. Accelerates parallel matrix computation in supported deep-learning frameworks; verify memory and utilization.
- **C — Incorrect:** CPU training. Can be cost-effective for small tabular models or workloads that do not benefit from accelerators.
- **D — Incorrect:** Managed AutoML training. Automates model search and training for supported tasks, reducing custom model code.

---

### PMLE-081

The team wants higher accelerator throughput without changing dataset size or model topology. Which numerical strategy?

- **A.** Model parallelism
- **B.** Data parallelism
- **C.** Mixed precision
- **D.** Checkpointing

**Answer: C. Mixed precision**

**Domain:** Scaling and training ML models

**Rationale:** Uses lower precision for supported operations to reduce memory and compute cost while verifying numerical stability.

**Option analysis:**

- **A — Incorrect:** Model parallelism. Partitions model parameters or computation across devices when a single device cannot hold the model.
- **B — Incorrect:** Data parallelism. Distributes different mini-batches across replicated models and synchronizes gradients.
- **C — Correct:** Mixed precision. Uses lower precision for supported operations to reduce memory and compute cost while verifying numerical stability.
- **D — Incorrect:** Checkpointing. Periodically saves training state so the job can resume after failure.

---

### PMLE-082

Historical customer snapshots contain later balance updates. What prevents future-data leakage during training?

- **A.** Point-in-time joins
- **B.** Schema and range validation
- **C.** Sensitive Data Protection de-identification
- **D.** Group-based split

**Answer: A. Point-in-time joins**

**Domain:** Data and model collaboration

**Rationale:** Joins only values that were available at the prediction timestamp, preventing future information leakage.

**Option analysis:**

- **A — Correct:** Point-in-time joins. Joins only values that were available at the prediction timestamp, preventing future information leakage.
- **B — Incorrect:** Schema and range validation. Validates types, required fields, and allowed ranges to detect violated input contracts early.
- **C — Incorrect:** Sensitive Data Protection de-identification. Detects and transforms sensitive data through masking or tokenization, alongside access controls and re-identification risk management.
- **D — Incorrect:** Group-based split. Keeps correlated observations such as records from one patient or user in one partition, reducing overly optimistic evaluation.

---

### PMLE-083

A team wants automated comparison of tree depth and learning-rate combinations on a fixed validation objective. What capability?

- **A.** Increase model capacity or useful features
- **B.** Reduce learning rate and inspect gradients
- **C.** Regularization or early stopping
- **D.** Hyperparameter tuning

**Answer: D. Hyperparameter tuning**

**Domain:** Scaling and training ML models

**Rationale:** Compares learning rates, depths, and other configurations to optimize a validation objective.

**Option analysis:**

- **A — Incorrect:** Increase model capacity or useful features. May reduce bias when both training and validation performance are poor.
- **B — Incorrect:** Reduce learning rate and inspect gradients. Diagnoses unstable optimization caused by excessively large updates or exploding gradients.
- **C — Incorrect:** Regularization or early stopping. Reduces overfitting when validation performance deteriorates relative to training performance.
- **D — Correct:** Hyperparameter tuning. Compares learning rates, depths, and other configurations to optimize a validation objective.

---

### PMLE-084

A new source sends age as text and negative values break preprocessing. What gate should catch the issue?

- **A.** Point-in-time joins
- **B.** Schema and range validation
- **C.** Chronological split
- **D.** Group-based split

**Answer: B. Schema and range validation**

**Domain:** Data and model collaboration

**Rationale:** Validates types, required fields, and allowed ranges to detect violated input contracts early.

**Option analysis:**

- **A — Incorrect:** Point-in-time joins. Joins only values that were available at the prediction timestamp, preventing future information leakage.
- **B — Correct:** Schema and range validation. Validates types, required fields, and allowed ranges to detect violated input contracts early.
- **C — Incorrect:** Chronological split. Trains on earlier observations and validates on later observations, simulating prediction of unseen future data.
- **D — Incorrect:** Group-based split. Keeps correlated observations such as records from one patient or user in one partition, reducing overly optimistic evaluation.

---

### PMLE-085

A Pub/Sub event may be delivered twice; both deliveries must not create duplicate model registrations. What design?

- **A.** Pipeline artifact caching
- **B.** Dependency-aware DAG
- **C.** Targeted retry and backoff
- **D.** Idempotent components

**Answer: D. Idempotent components**

**Domain:** Automating ML pipelines

**Rationale:** Prevents duplicate side effects when the same input or event is processed again.

**Option analysis:**

- **A — Incorrect:** Pipeline artifact caching. Reuses outputs of pure steps when inputs, code, and configuration are identical.
- **B — Incorrect:** Dependency-aware DAG. Runs downstream tasks only after successful prerequisites and required artifacts are ready.
- **C — Incorrect:** Targeted retry and backoff. Retries only recoverable steps within limits while handling permanent failures and duplicate side effects.
- **D — Correct:** Idempotent components. Prevents duplicate side effects when the same input or event is processed again.

---

### PMLE-086

A Git commit should run pipeline tests and build a training container before promotion. Which managed capability?

- **A.** Artifact Registry
- **B.** Versioned dataset snapshots
- **C.** Cloud Build CI/CD
- **D.** Infrastructure as code

**Answer: C. Cloud Build CI/CD**

**Domain:** Automating ML pipelines

**Rationale:** Automates testing, container builds, and approved delivery steps on code changes.

**Option analysis:**

- **A — Incorrect:** Artifact Registry. Stores versioned container images and supported packages for reuse in deployment environments.
- **B — Incorrect:** Versioned dataset snapshots. Preserves the exact training dataset version for investigation and reproducibility.
- **C — Correct:** Cloud Build CI/CD. Automates testing, container builds, and approved delivery steps on code changes.
- **D — Incorrect:** Infrastructure as code. Defines infrastructure in version-controlled declarations to reduce environment drift and support review.

---

### PMLE-087

A pipeline must pull a previously approved serving image rather than rebuild it differently. Where is it stored?

- **A.** Versioned dataset snapshots
- **B.** Artifact Registry
- **C.** Pinned dependency versions
- **D.** Cloud Build CI/CD

**Answer: B. Artifact Registry**

**Domain:** Automating ML pipelines

**Rationale:** Stores versioned container images and supported packages for reuse in deployment environments.

**Option analysis:**

- **A — Incorrect:** Versioned dataset snapshots. Preserves the exact training dataset version for investigation and reproducibility.
- **B — Correct:** Artifact Registry. Stores versioned container images and supported packages for reuse in deployment environments.
- **C — Incorrect:** Pinned dependency versions. Pins library and runtime versions to reduce differences caused by changing dependencies.
- **D — Incorrect:** Cloud Build CI/CD. Automates testing, container builds, and approved delivery steps on code changes.

---

### PMLE-088

A system must generate contextual natural-language summaries of long support conversations. Which model family?

- **A.** Gradient-boosted trees
- **B.** Transformer language model
- **C.** Seasonal time-series model
- **D.** Regularized linear model

**Answer: B. Transformer language model**

**Domain:** Scaling and training ML models

**Rationale:** Uses attention and contextual token representation for complex language tasks.

**Option analysis:**

- **A — Incorrect:** Gradient-boosted trees. Provides a strong baseline for structured data with nonlinear relationships and feature interactions.
- **B — Correct:** Transformer language model. Uses attention and contextual token representation for complex language tasks.
- **C — Incorrect:** Seasonal time-series model. Uses temporal dependencies such as trends, periodicity, and autocorrelation to forecast future observations.
- **D — Incorrect:** Regularized linear model. Maintains interpretable relationships while regularization can reduce overfitting.

---

### PMLE-089

A prototype needs a baseline classifier built with managed model selection and minimal coding. Which solution?

- **A.** CPU training
- **B.** Managed AutoML training
- **C.** GPU acceleration
- **D.** TPU acceleration

**Answer: B. Managed AutoML training**

**Domain:** Scaling and training ML models

**Rationale:** Automates model search and training for supported tasks, reducing custom model code.

**Option analysis:**

- **A — Incorrect:** CPU training. Can be cost-effective for small tabular models or workloads that do not benefit from accelerators.
- **B — Correct:** Managed AutoML training. Automates model search and training for supported tasks, reducing custom model code.
- **C — Incorrect:** GPU acceleration. Accelerates parallel matrix computation in supported deep-learning frameworks; verify memory and utilization.
- **D — Incorrect:** TPU acceleration. Accelerates XLA-compatible tensor workloads; verify framework and workload compatibility.

---

### PMLE-090

A stable batch business process specifies monthly model refresh. What retraining trigger is simplest?

- **A.** Schedule-based retraining
- **B.** Data readiness gate
- **C.** Drift-triggered investigation and retraining
- **D.** Continuous training pipeline

**Answer: A. Schedule-based retraining**

**Domain:** Automating ML pipelines

**Rationale:** Retrains at predictable data refresh intervals and applies quality gates.

**Option analysis:**

- **A — Correct:** Schedule-based retraining. Retrains at predictable data refresh intervals and applies quality gates.
- **B — Incorrect:** Data readiness gate. Starts training only when required labels, schema, volume, and freshness are satisfied.
- **C — Incorrect:** Drift-triggered investigation and retraining. Investigates changes in data or quality and triggers retraining when validated new data warrants it.
- **D — Incorrect:** Continuous training pipeline. Automates repeated training, evaluation, and registration on validated data, separately from deployment approval if needed.

---

### PMLE-091

A team wants to limit the blast radius of an unproven model version. Which rollout?

- **A.** Canary deployment
- **B.** Shadow deployment
- **C.** Versioned rollback
- **D.** A/B experiment

**Answer: A. Canary deployment**

**Domain:** Serving and scaling models

**Rationale:** Exposes a small percentage of traffic to a new version, then expands or rolls back based on metrics.

**Option analysis:**

- **A — Correct:** Canary deployment. Exposes a small percentage of traffic to a new version, then expands or rolls back based on metrics.
- **B — Incorrect:** Shadow deployment. Mirrors live requests to a candidate without using its predictions for user responses or production decisions.
- **C — Incorrect:** Versioned rollback. Retains known-good model and configuration versions for recovery.
- **D — Incorrect:** A/B experiment. Randomly assigns comparable user groups to model versions to measure business outcomes.

---

### PMLE-092

An LLM's user count is unchanged but bills double after prompts become longer. What should be monitored?

- **A.** Cost and token monitoring
- **B.** Error-rate alerting
- **C.** Human review of sampled outputs
- **D.** Latency percentile monitoring

**Answer: A. Cost and token monitoring**

**Domain:** Monitoring AI solutions

**Rationale:** Tracks per-request tokens, cost, and expenditure trends to detect inefficient usage and budget anomalies.

**Option analysis:**

- **A — Correct:** Cost and token monitoring. Tracks per-request tokens, cost, and expenditure trends to detect inefficient usage and budget anomalies.
- **B — Incorrect:** Error-rate alerting. Tracks request error rates and triggers mitigation or investigation when reliability targets are breached.
- **C — Incorrect:** Human review of sampled outputs. Uses expert assessment of representative outputs to uncover quality and safety problems that automated metrics miss.
- **D — Incorrect:** Latency percentile monitoring. Measures tail latency, such as p95 and p99, to expose slow requests hidden by averages.

---

### PMLE-093

A transformer cannot fit on one accelerator even with a small batch. Which distributed strategy directly shards the model?

- **A.** Parameter-efficient fine-tuning
- **B.** Mixed precision
- **C.** Model parallelism
- **D.** Checkpointing

**Answer: C. Model parallelism**

**Domain:** Scaling and training ML models

**Rationale:** Partitions model parameters or computation across devices when a single device cannot hold the model.

**Option analysis:**

- **A — Incorrect:** Parameter-efficient fine-tuning. Freezes most base weights and learns a small number of additional parameters, reducing adaptation cost.
- **B — Incorrect:** Mixed precision. Uses lower precision for supported operations to reduce memory and compute cost while verifying numerical stability.
- **C — Correct:** Model parallelism. Partitions model parameters or computation across devices when a single device cannot hold the model.
- **D — Incorrect:** Checkpointing. Periodically saves training state so the job can resume after failure.

---

### PMLE-094

A dataset contains product photos paired with one of several category names. A managed service should train the classifier. What fits?

- **A.** Managed AutoML image classification
- **B.** BigQuery ML k-means
- **C.** BigQuery ML ARIMA_PLUS
- **D.** BigQuery ML logistic regression

**Answer: A. Managed AutoML image classification**

**Domain:** Low-code AI solutions

**Rationale:** Trains a custom image classifier from labeled images, reducing manual model-development effort.

**Option analysis:**

- **A — Correct:** Managed AutoML image classification. Trains a custom image classifier from labeled images, reducing manual model-development effort.
- **B — Incorrect:** BigQuery ML k-means. Clusters unlabeled examples by distance in feature space; scaling features is important when their ranges differ.
- **C — Incorrect:** BigQuery ML ARIMA_PLUS. Models trends and seasonality in chronological numerical observations to forecast future values.
- **D — Incorrect:** BigQuery ML logistic regression. Predicts binary outcome probabilities directly from SQL data and provides interpretable coefficients without a separate training server.

---

### PMLE-095

Accelerator profiling shows gaps between batches caused by data loading. What should be optimized first?

- **A.** Gradient accumulation
- **B.** Prefetch and parallel input loading
- **C.** Early stopping
- **D.** Stratified sampling

**Answer: B. Prefetch and parallel input loading**

**Domain:** Scaling and training ML models

**Rationale:** Overlaps data loading with training to reduce accelerator waiting time.

**Option analysis:**

- **A — Incorrect:** Gradient accumulation. Accumulates gradients from small microbatches to achieve a larger effective batch.
- **B — Correct:** Prefetch and parallel input loading. Overlaps data loading with training to reduce accelerator waiting time.
- **C — Incorrect:** Early stopping. Stops training when validation metrics stop improving, reducing cost and overfitting.
- **D — Incorrect:** Stratified sampling. Preserves proportions of labels or designated strata to improve sample representativeness.

---

### PMLE-096

An internal model must be reachable only through approved private connectivity. Which endpoint design?

- **A.** Shared preprocessing artifact
- **B.** Custom serving container
- **C.** Online feature lookup
- **D.** Private prediction endpoint

**Answer: D. Private prediction endpoint**

**Domain:** Serving and scaling models

**Rationale:** Restricts public internet exposure using supported private connectivity and access controls.

**Option analysis:**

- **A — Incorrect:** Shared preprocessing artifact. Reuses the same fitted transformations for training and serving to reduce skew.
- **B — Incorrect:** Custom serving container. Packages custom runtime, dependencies, and serving logic while satisfying health and prediction contracts.
- **C — Incorrect:** Online feature lookup. Fetches recent online features at low latency while managing timestamps, freshness, and missing values.
- **D — Correct:** Private prediction endpoint. Restricts public internet exposure using supported private connectivity and access controls.

---

### PMLE-097

The first request after idle violates latency SLO; later requests are fast. Which configuration addresses the cause?

- **A.** Minimum warm instances
- **B.** Prediction caching
- **C.** Request batching
- **D.** Model quantization

**Answer: A. Minimum warm instances**

**Domain:** Serving and scaling models

**Rationale:** Keeps instances ready during idle periods, reducing cold-start delays at additional cost.

**Option analysis:**

- **A — Correct:** Minimum warm instances. Keeps instances ready during idle periods, reducing cold-start delays at additional cost.
- **B — Incorrect:** Prediction caching. Reuses eligible repeated input results while considering model version, authorization, and expiry.
- **C — Incorrect:** Request batching. Combines multiple inference inputs for computational efficiency while controlling queue delay.
- **D — Incorrect:** Model quantization. Reduces weight or activation precision to improve memory and supported hardware efficiency; validate quality.

---

### PMLE-098

Pub/Sub events arrive late and require event-time window aggregates continuously. Which managed processing service?

- **A.** Dataflow with Apache Beam
- **B.** Managed Spark
- **C.** BigQuery SQL transformations
- **D.** Feature Store

**Answer: A. Dataflow with Apache Beam**

**Domain:** Data and model collaboration

**Rationale:** Offers managed distributed batch and streaming computation, including event-time and windowing support.

**Option analysis:**

- **A — Correct:** Dataflow with Apache Beam. Offers managed distributed batch and streaming computation, including event-time and windowing support.
- **B — Incorrect:** Managed Spark. Reuses existing Spark or PySpark distributed transformations at scale.
- **C — Incorrect:** BigQuery SQL transformations. Performs aggregations, joins, and transformations where the warehouse data already resides, reducing data movement.
- **D — Incorrect:** Feature Store. Centralizes reusable feature definitions, management, and online serving to improve consistency across teams.

---

### PMLE-099

A workflow spans ETL and external service operations with mature Airflow operators. Which orchestration environment?

- **A.** Managed ML Pipelines
- **B.** Cloud Scheduler
- **C.** Managed Apache Airflow
- **D.** Pub/Sub event trigger

**Answer: C. Managed Apache Airflow**

**Domain:** Automating ML pipelines

**Rationale:** Provides Python DAG scheduling and orchestration across multiple business and data systems.

**Option analysis:**

- **A — Incorrect:** Managed ML Pipelines. Orchestrates reusable ML DAGs and manages dependencies and artifacts for training, evaluation, and registration.
- **B — Incorrect:** Cloud Scheduler. Provides managed cron triggers; use an orchestrator for complex dependencies.
- **C — Correct:** Managed Apache Airflow. Provides Python DAG scheduling and orchestration across multiple business and data systems.
- **D — Incorrect:** Pub/Sub event trigger. Starts work in response to asynchronous messages while accounting for duplicate delivery.

---

### PMLE-100

A team needs repeatable preprocess-train-evaluate-register workflows with tracked artifacts. Which managed ML capability?

- **A.** Cloud Scheduler
- **B.** Pub/Sub event trigger
- **C.** Managed ML Pipelines
- **D.** Ray distributed execution

**Answer: C. Managed ML Pipelines**

**Domain:** Automating ML pipelines

**Rationale:** Orchestrates reusable ML DAGs and manages dependencies and artifacts for training, evaluation, and registration.

**Option analysis:**

- **A — Incorrect:** Cloud Scheduler. Provides managed cron triggers; use an orchestrator for complex dependencies.
- **B — Incorrect:** Pub/Sub event trigger. Starts work in response to asynchronous messages while accounting for duplicate delivery.
- **C — Correct:** Managed ML Pipelines. Orchestrates reusable ML DAGs and manages dependencies and artifacts for training, evaluation, and registration.
- **D — Incorrect:** Ray distributed execution. Distributes Python tasks and actors for parallel ML processing and training.

---

## Set 3 — 50 questions

### PMLE-101

Serving missing values are replaced with zero, but training used the median. Which mismatch?

- **A.** Training-serving skew
- **B.** Data drift
- **C.** Feature attribution drift
- **D.** Concept drift

**Answer: A. Training-serving skew**

**Domain:** Monitoring AI solutions

**Rationale:** Occurs when training and serving inputs or feature transformations do not match.

**Option analysis:**

- **A — Correct:** Training-serving skew. Occurs when training and serving inputs or feature transformations do not match.
- **B — Incorrect:** Data drift. Occurs when the distribution of input features changes over time; it does not necessarily imply reduced accuracy.
- **C — Incorrect:** Feature attribution drift. Occurs when the distribution of feature contributions to predictions changes from a reference.
- **D — Incorrect:** Concept drift. Occurs when the relationship between inputs and outcomes changes, making former prediction rules obsolete.

---

### PMLE-102

Authorized accounts should not freely export protected service data to resources outside an approved perimeter. What mechanism?

- **A.** Data access minimization
- **B.** Model explainability
- **C.** VPC Service Controls
- **D.** Model Armor and input/output filtering

**Answer: C. VPC Service Controls**

**Domain:** Monitoring AI solutions

**Rationale:** Establishes service perimeters for supported APIs to reduce unauthorized exfiltration risk alongside IAM.

**Option analysis:**

- **A — Incorrect:** Data access minimization. Uses only necessary information and minimizes permissions, logging, and retention.
- **B — Incorrect:** Model explainability. Uses feature attribution or similar methods to understand prediction factors without interpreting them as causal proof.
- **C — Correct:** VPC Service Controls. Establishes service perimeters for supported APIs to reduce unauthorized exfiltration risk alongside IAM.
- **D — Incorrect:** Model Armor and input/output filtering. Screens prompts and outputs for risky content, malicious prompting, and sensitive data exposure as part of layered authorization controls.

---

### PMLE-103

A multi-hour training job uses interruptible machines and should avoid restarting from scratch. What control?

- **A.** Checkpointing
- **B.** Model parallelism
- **C.** Parameter-efficient fine-tuning
- **D.** Mixed precision

**Answer: A. Checkpointing**

**Domain:** Scaling and training ML models

**Rationale:** Periodically saves training state so the job can resume after failure.

**Option analysis:**

- **A — Correct:** Checkpointing. Periodically saves training state so the job can resume after failure.
- **B — Incorrect:** Model parallelism. Partitions model parameters or computation across devices when a single device cannot hold the model.
- **C — Incorrect:** Parameter-efficient fine-tuning. Freezes most base weights and learns a small number of additional parameters, reducing adaptation cost.
- **D — Incorrect:** Mixed precision. Uses lower precision for supported operations to reduce memory and compute cost while verifying numerical stability.

---

### PMLE-104

The target effective batch does not fit GPU memory but microbatches do. Which technique?

- **A.** Stratified sampling
- **B.** Gradient accumulation
- **C.** Early stopping
- **D.** Training data sharding

**Answer: B. Gradient accumulation**

**Domain:** Scaling and training ML models

**Rationale:** Accumulates gradients from small microbatches to achieve a larger effective batch.

**Option analysis:**

- **A — Incorrect:** Stratified sampling. Preserves proportions of labels or designated strata to improve sample representativeness.
- **B — Correct:** Gradient accumulation. Accumulates gradients from small microbatches to achieve a larger effective batch.
- **C — Incorrect:** Early stopping. Stops training when validation metrics stop improving, reducing cost and overfitting.
- **D — Incorrect:** Training data sharding. Distributes data files or partitions across workers for efficient parallel reads.

---

### PMLE-105

A retailer has no customer segment labels and wants groups based on normalized spending patterns in SQL. Which method?

- **A.** BigQuery ML linear regression
- **B.** BigQuery ML k-means
- **C.** BigQuery ML logistic regression
- **D.** Managed AutoML image classification

**Answer: B. BigQuery ML k-means**

**Domain:** Low-code AI solutions

**Rationale:** Clusters unlabeled examples by distance in feature space; scaling features is important when their ranges differ.

**Option analysis:**

- **A — Incorrect:** BigQuery ML linear regression. Predicts a continuous target as a linear combination of features with interpretable coefficients.
- **B — Correct:** BigQuery ML k-means. Clusters unlabeled examples by distance in feature space; scaling features is important when their ranges differ.
- **C — Incorrect:** BigQuery ML logistic regression. Predicts binary outcome probabilities directly from SQL data and provides interpretable coefficients without a separate training server.
- **D — Incorrect:** Managed AutoML image classification. Trains a custom image classifier from labeled images, reducing manual model-development effort.

---

### PMLE-106

A checkout decision requires a response within a request and managed model endpoints. Which approach?

- **A.** Managed online prediction
- **B.** Batch inference
- **C.** GKE inference deployment
- **D.** Cloud Run container serving

**Answer: A. Managed online prediction**

**Domain:** Serving and scaling models

**Rationale:** Invokes deployed models synchronously through managed scalable serving.

**Option analysis:**

- **A — Correct:** Managed online prediction. Invokes deployed models synchronously through managed scalable serving.
- **B — Incorrect:** Batch inference. Processes stored inputs asynchronously in bulk, often without a real-time endpoint.
- **C — Incorrect:** GKE inference deployment. Provides Kubernetes-level control over networking, scheduling, and accelerator placement.
- **D — Incorrect:** Cloud Run container serving. Deploys HTTP containers with managed infrastructure and request-based scaling in supported configurations.

---

### PMLE-107

One pipeline must process unbounded clickstream data using Beam transforms. Where should it run?

- **A.** Dataflow with Apache Beam
- **B.** Managed Spark
- **C.** In-memory pandas
- **D.** Feature Store

**Answer: A. Dataflow with Apache Beam**

**Domain:** Data and model collaboration

**Rationale:** Offers managed distributed batch and streaming computation, including event-time and windowing support.

**Option analysis:**

- **A — Correct:** Dataflow with Apache Beam. Offers managed distributed batch and streaming computation, including event-time and windowing support.
- **B — Incorrect:** Managed Spark. Reuses existing Spark or PySpark distributed transformations at scale.
- **C — Incorrect:** In-memory pandas. Supports fast exploration and transformation of small datasets; the available memory of one machine limits scale.
- **D — Incorrect:** Feature Store. Centralizes reusable feature definitions, management, and online serving to improve consistency across teams.

---

### PMLE-108

A demand forecaster was randomly split across dates and reports unrealistically high validation quality. Which split is better?

- **A.** Chronological split
- **B.** Schema and range validation
- **C.** Point-in-time joins
- **D.** Sensitive Data Protection de-identification

**Answer: A. Chronological split**

**Domain:** Data and model collaboration

**Rationale:** Trains on earlier observations and validates on later observations, simulating prediction of unseen future data.

**Option analysis:**

- **A — Correct:** Chronological split. Trains on earlier observations and validates on later observations, simulating prediction of unseen future data.
- **B — Incorrect:** Schema and range validation. Validates types, required fields, and allowed ranges to detect violated input contracts early.
- **C — Incorrect:** Point-in-time joins. Joins only values that were available at the prediction timestamp, preventing future information leakage.
- **D — Incorrect:** Sensitive Data Protection de-identification. Detects and transforms sensitive data through masking or tokenization, alongside access controls and re-identification risk management.

---

### PMLE-109

A representative validation set needs class proportions similar to the source distribution. Which method?

- **A.** Stratified sampling
- **B.** Gradient accumulation
- **C.** Prefetch and parallel input loading
- **D.** Early stopping

**Answer: A. Stratified sampling**

**Domain:** Scaling and training ML models

**Rationale:** Preserves proportions of labels or designated strata to improve sample representativeness.

**Option analysis:**

- **A — Correct:** Stratified sampling. Preserves proportions of labels or designated strata to improve sample representativeness.
- **B — Incorrect:** Gradient accumulation. Accumulates gradients from small microbatches to achieve a larger effective batch.
- **C — Incorrect:** Prefetch and parallel input loading. Overlaps data loading with training to reduce accelerator waiting time.
- **D — Incorrect:** Early stopping. Stops training when validation metrics stop improving, reducing cost and overfitting.

---

### PMLE-110

A support classifier will serve previously unseen companies; tickets of the same company must not cross partitions. What approach?

- **A.** Schema and range validation
- **B.** Group-based split
- **C.** Sensitive Data Protection de-identification
- **D.** Chronological split

**Answer: B. Group-based split**

**Domain:** Data and model collaboration

**Rationale:** Keeps correlated observations such as records from one patient or user in one partition, reducing overly optimistic evaluation.

**Option analysis:**

- **A — Incorrect:** Schema and range validation. Validates types, required fields, and allowed ranges to detect violated input contracts early.
- **B — Correct:** Group-based split. Keeps correlated observations such as records from one patient or user in one partition, reducing overly optimistic evaluation.
- **C — Incorrect:** Sensitive Data Protection de-identification. Detects and transforms sensitive data through masking or tokenization, alongside access controls and re-identification risk management.
- **D — Incorrect:** Chronological split. Trains on earlier observations and validates on later observations, simulating prediction of unseen future data.

---

### PMLE-111

A demand planner wants prediction intervals for a seasonal series rather than customer classes. Which option?

- **A.** BigQuery ML ARIMA_PLUS
- **B.** BigQuery ML logistic regression
- **C.** BigQuery ML linear regression
- **D.** BigQuery ML k-means

**Answer: A. BigQuery ML ARIMA_PLUS**

**Domain:** Low-code AI solutions

**Rationale:** Models trends and seasonality in chronological numerical observations to forecast future values.

**Option analysis:**

- **A — Correct:** BigQuery ML ARIMA_PLUS. Models trends and seasonality in chronological numerical observations to forecast future values.
- **B — Incorrect:** BigQuery ML logistic regression. Predicts binary outcome probabilities directly from SQL data and provides interpretable coefficients without a separate training server.
- **C — Incorrect:** BigQuery ML linear regression. Predicts a continuous target as a linear combination of features with interpretable coefficients.
- **D — Incorrect:** BigQuery ML k-means. Clusters unlabeled examples by distance in feature space; scaling features is important when their ranges differ.

---

### PMLE-112

A framework already supports TPU execution and dense tensor operations dominate. Which hardware option is specifically relevant?

- **A.** CPU training
- **B.** TPU acceleration
- **C.** GPU acceleration
- **D.** Managed custom training

**Answer: B. TPU acceleration**

**Domain:** Scaling and training ML models

**Rationale:** Accelerates XLA-compatible tensor workloads; verify framework and workload compatibility.

**Option analysis:**

- **A — Incorrect:** CPU training. Can be cost-effective for small tabular models or workloads that do not benefit from accelerators.
- **B — Correct:** TPU acceleration. Accelerates XLA-compatible tensor workloads; verify framework and workload compatibility.
- **C — Incorrect:** GPU acceleration. Accelerates parallel matrix computation in supported deep-learning frameworks; verify memory and utilization.
- **D — Incorrect:** Managed custom training. Runs custom frameworks, containers, and training code as managed jobs.

---

### PMLE-113

Overall accuracy is high, but one demographic group may have more false negatives. What evaluation?

- **A.** Model explainability
- **B.** Data access minimization
- **C.** VPC Service Controls
- **D.** Subgroup fairness evaluation

**Answer: D. Subgroup fairness evaluation**

**Domain:** Monitoring AI solutions

**Rationale:** Compares appropriate error rates or other metrics across relevant groups, then investigates harmful disparities.

**Option analysis:**

- **A — Incorrect:** Model explainability. Uses feature attribution or similar methods to understand prediction factors without interpreting them as causal proof.
- **B — Incorrect:** Data access minimization. Uses only necessary information and minimizes permissions, logging, and retention.
- **C — Incorrect:** VPC Service Controls. Establishes service perimeters for supported APIs to reduce unauthorized exfiltration risk alongside IAM.
- **D — Correct:** Subgroup fairness evaluation. Compares appropriate error rates or other metrics across relevant groups, then investigates harmful disparities.

---

### PMLE-114

A team wants a smaller model but cannot accept an unknown reduction in task success. What should precede migration?

- **A.** Model selection and benchmarking
- **B.** Prompt engineering
- **C.** Context optimization
- **D.** Supervised fine-tuning

**Answer: A. Model selection and benchmarking**

**Domain:** Low-code AI solutions

**Rationale:** Compares quality, cost, latency, and availability on representative data to select the best-fit model.

**Option analysis:**

- **A — Correct:** Model selection and benchmarking. Compares quality, cost, latency, and availability on representative data to select the best-fit model.
- **B — Incorrect:** Prompt engineering. Adjusts behavior by changing instructions, examples, or output constraints without updating model weights.
- **C — Incorrect:** Context optimization. Reduces irrelevant input while preserving necessary evidence, thereby reducing token cost and latency.
- **D — Incorrect:** Supervised fine-tuning. Learns desired behavior from instruction-response examples; it does not replace retrieval of current facts.

---

### PMLE-115

A workflow needs structured fields and page-level information from purchase forms. Select the specialized API.

- **A.** Gemini multimodal model
- **B.** Imagen
- **C.** Cloud Vision API
- **D.** Document AI

**Answer: D. Document AI**

**Domain:** Low-code AI solutions

**Rationale:** Provides managed document processing for extracting layout and structured fields.

**Option analysis:**

- **A — Incorrect:** Gemini multimodal model. Understands multiple input modalities and generates natural-language responses; evaluate quality for the intended task.
- **B — Incorrect:** Imagen. Generates images from prompts, rather than recognizing existing images.
- **C — Incorrect:** Cloud Vision API. Provides pretrained visual recognition capabilities, such as object, label, and text detection in images.
- **D — Correct:** Document AI. Provides managed document processing for extracting layout and structured fields.

---

### PMLE-116

A short transient service outage should not cause synchronized retry storms. What pattern?

- **A.** Bounded retry with exponential backoff
- **B.** Streaming generation
- **C.** Smaller task-fit model
- **D.** Load testing against SLOs

**Answer: A. Bounded retry with exponential backoff**

**Domain:** Serving and scaling models

**Rationale:** Retries transient failures a limited number of times with increasing delays to prevent retry storms.

**Option analysis:**

- **A — Correct:** Bounded retry with exponential backoff. Retries transient failures a limited number of times with increasing delays to prevent retry storms.
- **B — Incorrect:** Streaming generation. Delivers generated tokens as they become available, improving time to first perceived response.
- **C — Incorrect:** Smaller task-fit model. Selects a smaller model that satisfies measured quality requirements to reduce cost or latency.
- **D — Incorrect:** Load testing against SLOs. Measures latency, errors, and throughput using representative concurrency, input length, and traffic.

---

### PMLE-117

Three online models need consistent reusable customer features maintained centrally. Which capability?

- **A.** In-memory pandas
- **B.** BigQuery SQL transformations
- **C.** Dataflow with Apache Beam
- **D.** Feature Store

**Answer: D. Feature Store**

**Domain:** Data and model collaboration

**Rationale:** Centralizes reusable feature definitions, management, and online serving to improve consistency across teams.

**Option analysis:**

- **A — Incorrect:** In-memory pandas. Supports fast exploration and transformation of small datasets; the available memory of one machine limits scale.
- **B — Incorrect:** BigQuery SQL transformations. Performs aggregations, joins, and transformations where the warehouse data already resides, reducing data movement.
- **C — Incorrect:** Dataflow with Apache Beam. Offers managed distributed batch and streaming computation, including event-time and windowing support.
- **D — Correct:** Feature Store. Centralizes reusable feature definitions, management, and online serving to improve consistency across teams.

---

### PMLE-118

Auditing requires reconstructing the exact rows used for training, subject to retention policy. What fits?

- **A.** Versioned dataset snapshots
- **B.** Cloud Build CI/CD
- **C.** Infrastructure as code
- **D.** Pinned dependency versions

**Answer: A. Versioned dataset snapshots**

**Domain:** Automating ML pipelines

**Rationale:** Preserves the exact training dataset version for investigation and reproducibility.

**Option analysis:**

- **A — Correct:** Versioned dataset snapshots. Preserves the exact training dataset version for investigation and reproducibility.
- **B — Incorrect:** Cloud Build CI/CD. Automates testing, container builds, and approved delivery steps on code changes.
- **C — Incorrect:** Infrastructure as code. Defines infrastructure in version-controlled declarations to reduce environment drift and support review.
- **D — Incorrect:** Pinned dependency versions. Pins library and runtime versions to reduce differences caused by changing dependencies.

---

### PMLE-119

A generative app passes format checks but may give subtly misleading advice. What supplemental assessment?

- **A.** Latency percentile monitoring
- **B.** Cost and token monitoring
- **C.** Error-rate alerting
- **D.** Human review of sampled outputs

**Answer: D. Human review of sampled outputs**

**Domain:** Monitoring AI solutions

**Rationale:** Uses expert assessment of representative outputs to uncover quality and safety problems that automated metrics miss.

**Option analysis:**

- **A — Incorrect:** Latency percentile monitoring. Measures tail latency, such as p95 and p99, to expose slow requests hidden by averages.
- **B — Incorrect:** Cost and token monitoring. Tracks per-request tokens, cost, and expenditure trends to detect inefficient usage and budget anomalies.
- **C — Incorrect:** Error-rate alerting. Tracks request error rates and triggers mitigation or investigation when reliability targets are breached.
- **D — Correct:** Human review of sampled outputs. Uses expert assessment of representative outputs to uncover quality and safety problems that automated metrics miss.

---

### PMLE-120

A design team needs to synthesize original product-background images from textual descriptions. Which model family?

- **A.** Gemini multimodal model
- **B.** Document AI
- **C.** Imagen
- **D.** Cloud Vision API

**Answer: C. Imagen**

**Domain:** Low-code AI solutions

**Rationale:** Generates images from prompts, rather than recognizing existing images.

**Option analysis:**

- **A — Incorrect:** Gemini multimodal model. Understands multiple input modalities and generates natural-language responses; evaluate quality for the intended task.
- **B — Incorrect:** Document AI. Provides managed document processing for extracting layout and structured fields.
- **C — Correct:** Imagen. Generates images from prompts, rather than recognizing existing images.
- **D — Incorrect:** Cloud Vision API. Provides pretrained visual recognition capabilities, such as object, label, and text detection in images.

---

### PMLE-121

An auditor asks which dataset snapshot produced the deployed model. Which capability answers this?

- **A.** Least-privilege service account
- **B.** Experiments tracking
- **C.** ML Metadata lineage
- **D.** Managed Workbench or Colab Enterprise

**Answer: C. ML Metadata lineage**

**Domain:** Data and model collaboration

**Rationale:** Tracks provenance and relationships among datasets, executions, models, and other artifacts.

**Option analysis:**

- **A — Incorrect:** Least-privilege service account. Limits a workload to necessary resources and actions; avoid shared keys and excessive privileges.
- **B — Incorrect:** Experiments tracking. Records parameters and metrics per run, allowing reproducible comparison of model experiments.
- **C — Correct:** ML Metadata lineage. Tracks provenance and relationships among datasets, executions, models, and other artifacts.
- **D — Incorrect:** Managed Workbench or Colab Enterprise. Provides interactive notebook experimentation with organizational security and access controls.

---

### PMLE-122

The same source code fails after a transitive library upgrade. What reproducibility control?

- **A.** Pinned dependency versions
- **B.** Versioned dataset snapshots
- **C.** Artifact Registry
- **D.** Infrastructure as code

**Answer: A. Pinned dependency versions**

**Domain:** Automating ML pipelines

**Rationale:** Pins library and runtime versions to reduce differences caused by changing dependencies.

**Option analysis:**

- **A — Correct:** Pinned dependency versions. Pins library and runtime versions to reduce differences caused by changing dependencies.
- **B — Incorrect:** Versioned dataset snapshots. Preserves the exact training dataset version for investigation and reproducibility.
- **C — Incorrect:** Artifact Registry. Stores versioned container images and supported packages for reuse in deployment environments.
- **D — Incorrect:** Infrastructure as code. Defines infrastructure in version-controlled declarations to reduce environment drift and support review.

---

### PMLE-123

A standard supported XGBoost artifact needs no custom dependencies. How can deployment effort be minimized?

- **A.** Custom serving container
- **B.** Online feature lookup
- **C.** Prebuilt serving container
- **D.** Private prediction endpoint

**Answer: C. Prebuilt serving container**

**Domain:** Serving and scaling models

**Rationale:** Simplifies deployment of standard artifacts using a supported framework and version.

**Option analysis:**

- **A — Incorrect:** Custom serving container. Packages custom runtime, dependencies, and serving logic while satisfying health and prediction contracts.
- **B — Incorrect:** Online feature lookup. Fetches recent online features at low latency while managing timestamps, freshness, and missing values.
- **C — Correct:** Prebuilt serving container. Simplifies deployment of standard artifacts using a supported framework and version.
- **D — Incorrect:** Private prediction endpoint. Restricts public internet exposure using supported private connectivity and access controls.

---

### PMLE-124

A candidate must satisfy accuracy and fairness thresholds before entering the registry's deployable stage. What control?

- **A.** Continuous training pipeline
- **B.** Model-quality promotion gate
- **C.** Schedule-based retraining
- **D.** Drift-triggered investigation and retraining

**Answer: B. Model-quality promotion gate**

**Domain:** Automating ML pipelines

**Rationale:** Compares candidate performance, safety, and cost against the baseline; deploy only if approved criteria pass.

**Option analysis:**

- **A — Incorrect:** Continuous training pipeline. Automates repeated training, evaluation, and registration on validated data, separately from deployment approval if needed.
- **B — Correct:** Model-quality promotion gate. Compares candidate performance, safety, and cost against the baseline; deploy only if approved criteria pass.
- **C — Incorrect:** Schedule-based retraining. Retrains at predictable data refresh intervals and applies quality gates.
- **D — Incorrect:** Drift-triggered investigation and retraining. Investigates changes in data or quality and triggers retraining when validated new data warrants it.

---

### PMLE-125

An expensive deterministic inference is recomputed for repeated authorized inputs. What can avoid redundant work?

- **A.** Minimum warm instances
- **B.** Autoscaling replicas
- **C.** Request batching
- **D.** Prediction caching

**Answer: D. Prediction caching**

**Domain:** Serving and scaling models

**Rationale:** Reuses eligible repeated input results while considering model version, authorization, and expiry.

**Option analysis:**

- **A — Incorrect:** Minimum warm instances. Keeps instances ready during idle periods, reducing cold-start delays at additional cost.
- **B — Incorrect:** Autoscaling replicas. Adjusts replicas based on throughput, latency, or related metrics; configure reliable capacity limits.
- **C — Incorrect:** Request batching. Combines multiple inference inputs for computational efficiency while controlling queue delay.
- **D — Correct:** Prediction caching. Reuses eligible repeated input results while considering model version, authorization, and expiry.

---

### PMLE-126

A chatbot must display partial text as soon as it is produced rather than waiting for the entire answer. Which response mode?

- **A.** Load testing against SLOs
- **B.** Smaller task-fit model
- **C.** Streaming generation
- **D.** Bounded retry with exponential backoff

**Answer: C. Streaming generation**

**Domain:** Serving and scaling models

**Rationale:** Delivers generated tokens as they become available, improving time to first perceived response.

**Option analysis:**

- **A — Incorrect:** Load testing against SLOs. Measures latency, errors, and throughput using representative concurrency, input length, and traffic.
- **B — Incorrect:** Smaller task-fit model. Selects a smaller model that satisfies measured quality requirements to reduce cost or latency.
- **C — Correct:** Streaming generation. Delivers generated tokens as they become available, improving time to first perceived response.
- **D — Incorrect:** Bounded retry with exponential backoff. Retries transient failures a limited number of times with increasing delays to prevent retry storms.

---

### PMLE-127

The deployed service must use the exact scaler fitted during training. Which mechanism?

- **A.** Custom serving container
- **B.** Shared preprocessing artifact
- **C.** Online feature lookup
- **D.** Private prediction endpoint

**Answer: B. Shared preprocessing artifact**

**Domain:** Serving and scaling models

**Rationale:** Reuses the same fitted transformations for training and serving to reduce skew.

**Option analysis:**

- **A — Incorrect:** Custom serving container. Packages custom runtime, dependencies, and serving logic while satisfying health and prediction contracts.
- **B — Correct:** Shared preprocessing artifact. Reuses the same fitted transformations for training and serving to reduce skew.
- **C — Incorrect:** Online feature lookup. Fetches recent online features at low latency while managing timestamps, freshness, and missing values.
- **D — Incorrect:** Private prediction endpoint. Restricts public internet exposure using supported private connectivity and access controls.

---

### PMLE-128

Loss oscillates wildly and becomes NaN immediately after increasing learning rate. What is the best first response?

- **A.** Increase model capacity or useful features
- **B.** Reduce learning rate and inspect gradients
- **C.** Class weighting or resampling
- **D.** Hyperparameter tuning

**Answer: B. Reduce learning rate and inspect gradients**

**Domain:** Scaling and training ML models

**Rationale:** Diagnoses unstable optimization caused by excessively large updates or exploding gradients.

**Option analysis:**

- **A — Incorrect:** Increase model capacity or useful features. May reduce bias when both training and validation performance are poor.
- **B — Correct:** Reduce learning rate and inspect gradients. Diagnoses unstable optimization caused by excessively large updates or exploding gradients.
- **C — Incorrect:** Class weighting or resampling. Adjusts the contribution of rare classes during training; evaluate on a representative distribution.
- **D — Incorrect:** Hyperparameter tuning. Compares learning rates, depths, and other configurations to optimize a validation objective.

---

### PMLE-129

Workers maintain full copies of a model and aggregate gradients. What is this pattern?

- **A.** Model parallelism
- **B.** Data parallelism
- **C.** Parameter-efficient fine-tuning
- **D.** Checkpointing

**Answer: B. Data parallelism**

**Domain:** Scaling and training ML models

**Rationale:** Distributes different mini-batches across replicated models and synchronizes gradients.

**Option analysis:**

- **A — Incorrect:** Model parallelism. Partitions model parameters or computation across devices when a single device cannot hold the model.
- **B — Correct:** Data parallelism. Distributes different mini-batches across replicated models and synchronizes gradients.
- **C — Incorrect:** Parameter-efficient fine-tuning. Freezes most base weights and learns a small number of additional parameters, reducing adaptation cost.
- **D — Incorrect:** Checkpointing. Periodically saves training state so the job can resume after failure.

---

### PMLE-130

A team has a custom PyTorch loss and wants managed training jobs rather than maintaining VM lifecycle. What fits?

- **A.** TPU acceleration
- **B.** GPU acceleration
- **C.** Managed custom training
- **D.** Managed AutoML training

**Answer: C. Managed custom training**

**Domain:** Scaling and training ML models

**Rationale:** Runs custom frameworks, containers, and training code as managed jobs.

**Option analysis:**

- **A — Incorrect:** TPU acceleration. Accelerates XLA-compatible tensor workloads; verify framework and workload compatibility.
- **B — Incorrect:** GPU acceleration. Accelerates parallel matrix computation in supported deep-learning frameworks; verify memory and utilization.
- **C — Correct:** Managed custom training. Runs custom frameworks, containers, and training code as managed jobs.
- **D — Incorrect:** Managed AutoML training. Automates model search and training for supported tasks, reducing custom model code.

---

### PMLE-131

Manual trials of regularization strengths are too slow; the budget allows parallel trials. What should be used?

- **A.** Hyperparameter tuning
- **B.** Class weighting or resampling
- **C.** Reduce learning rate and inspect gradients
- **D.** Increase model capacity or useful features

**Answer: A. Hyperparameter tuning**

**Domain:** Scaling and training ML models

**Rationale:** Compares learning rates, depths, and other configurations to optimize a validation objective.

**Option analysis:**

- **A — Correct:** Hyperparameter tuning. Compares learning rates, depths, and other configurations to optimize a validation objective.
- **B — Incorrect:** Class weighting or resampling. Adjusts the contribution of rare classes during training; evaluate on a representative distribution.
- **C — Incorrect:** Reduce learning rate and inspect gradients. Diagnoses unstable optimization caused by excessively large updates or exploding gradients.
- **D — Incorrect:** Increase model capacity or useful features. May reduce bias when both training and validation performance are poor.

---

### PMLE-132

A tabular churn problem has nonlinear interactions and moderate data volume. Which model is a strong baseline?

- **A.** Transformer language model
- **B.** Gradient-boosted trees
- **C.** Seasonal time-series model
- **D.** Convolutional neural network

**Answer: B. Gradient-boosted trees**

**Domain:** Scaling and training ML models

**Rationale:** Provides a strong baseline for structured data with nonlinear relationships and feature interactions.

**Option analysis:**

- **A — Incorrect:** Transformer language model. Uses attention and contextual token representation for complex language tasks.
- **B — Correct:** Gradient-boosted trees. Provides a strong baseline for structured data with nonlinear relationships and feature interactions.
- **C — Incorrect:** Seasonal time-series model. Uses temporal dependencies such as trends, periodicity, and autocorrelation to forecast future observations.
- **D — Incorrect:** Convolutional neural network. Exploits local spatial patterns in images.

---

### PMLE-133

A replacement endpoint must deploy a specific registered model version instead of a notebook's latest output. Which facility?

- **A.** ML Metadata lineage
- **B.** Experiments tracking
- **C.** Managed Workbench or Colab Enterprise
- **D.** Model Registry

**Answer: D. Model Registry**

**Domain:** Data and model collaboration

**Rationale:** Manages model versions, lifecycle, and deployment candidates.

**Option analysis:**

- **A — Incorrect:** ML Metadata lineage. Tracks provenance and relationships among datasets, executions, models, and other artifacts.
- **B — Incorrect:** Experiments tracking. Records parameters and metrics per run, allowing reproducible comparison of model experiments.
- **C — Incorrect:** Managed Workbench or Colab Enterprise. Provides interactive notebook experimentation with organizational security and access controls.
- **D — Correct:** Model Registry. Manages model versions, lifecycle, and deployment candidates.

---

### PMLE-134

An API sometimes returns a recoverable error; retrying the entire workflow is wasteful. What strategy?

- **A.** Targeted retry and backoff
- **B.** Pipeline artifact caching
- **C.** Dependency-aware DAG
- **D.** Idempotent components

**Answer: A. Targeted retry and backoff**

**Domain:** Automating ML pipelines

**Rationale:** Retries only recoverable steps within limits while handling permanent failures and duplicate side effects.

**Option analysis:**

- **A — Correct:** Targeted retry and backoff. Retries only recoverable steps within limits while handling permanent failures and duplicate side effects.
- **B — Incorrect:** Pipeline artifact caching. Reuses outputs of pure steps when inputs, code, and configuration are identical.
- **C — Incorrect:** Dependency-aware DAG. Runs downstream tasks only after successful prerequisites and required artifacts are ready.
- **D — Incorrect:** Idempotent components. Prevents duplicate side effects when the same input or event is processed again.

---

### PMLE-135

New labeled data arrives regularly and the team wants automated training plus evaluation rather than manual notebooks. Which practice?

- **A.** Drift-triggered investigation and retraining
- **B.** Data readiness gate
- **C.** Continuous training pipeline
- **D.** Model-quality promotion gate

**Answer: C. Continuous training pipeline**

**Domain:** Automating ML pipelines

**Rationale:** Automates repeated training, evaluation, and registration on validated data, separately from deployment approval if needed.

**Option analysis:**

- **A — Incorrect:** Drift-triggered investigation and retraining. Investigates changes in data or quality and triggers retraining when validated new data warrants it.
- **B — Incorrect:** Data readiness gate. Starts training only when required labels, schema, volume, and freshness are satisfied.
- **C — Correct:** Continuous training pipeline. Automates repeated training, evaluation, and registration on validated data, separately from deployment approval if needed.
- **D — Incorrect:** Model-quality promotion gate. Compares candidate performance, safety, and cost against the baseline; deploy only if approved criteria pass.

---

### PMLE-136

A model with very high precision but very low recall should score poorly on a balanced metric. What fits?

- **A.** Precision
- **B.** F1 score
- **C.** Groundedness evaluation
- **D.** Mean absolute error

**Answer: B. F1 score**

**Domain:** Data and model collaboration

**Rationale:** Uses the harmonic mean of precision and recall to balance both metrics.

**Option analysis:**

- **A — Incorrect:** Precision. Measures the proportion of predicted positives that are actually positive; useful when false positives are expensive.
- **B — Correct:** F1 score. Uses the harmonic mean of precision and recall to balance both metrics.
- **C — Incorrect:** Groundedness evaluation. Measures whether generated statements are supported by the supplied evidence.
- **D — Incorrect:** Mean absolute error. Averages absolute prediction errors and is interpretable in the original target units.

---

### PMLE-137

Producers and ML consumers should be decoupled using asynchronous notifications. What mechanism?

- **A.** Cloud Scheduler
- **B.** Ray distributed execution
- **C.** Managed ML Pipelines
- **D.** Pub/Sub event trigger

**Answer: D. Pub/Sub event trigger**

**Domain:** Automating ML pipelines

**Rationale:** Starts work in response to asynchronous messages while accounting for duplicate delivery.

**Option analysis:**

- **A — Incorrect:** Cloud Scheduler. Provides managed cron triggers; use an orchestrator for complex dependencies.
- **B — Incorrect:** Ray distributed execution. Distributes Python tasks and actors for parallel ML processing and training.
- **C — Incorrect:** Managed ML Pipelines. Orchestrates reusable ML DAGs and manages dependencies and artifacts for training, evaluation, and registration.
- **D — Correct:** Pub/Sub event trigger. Starts work in response to asynchronous messages while accounting for duplicate delivery.

---

### PMLE-138

Feature distributions remain stable, but the relationship between those features and fraud labels changes. What issue?

- **A.** Data drift
- **B.** Concept drift
- **C.** Feature attribution drift
- **D.** Training-serving skew

**Answer: B. Concept drift**

**Domain:** Monitoring AI solutions

**Rationale:** Occurs when the relationship between inputs and outcomes changes, making former prediction rules obsolete.

**Option analysis:**

- **A — Incorrect:** Data drift. Occurs when the distribution of input features changes over time; it does not necessarily imply reduced accuracy.
- **B — Correct:** Concept drift. Occurs when the relationship between inputs and outcomes changes, making former prediction rules obsolete.
- **C — Incorrect:** Feature attribution drift. Occurs when the distribution of feature contributions to predictions changes from a reference.
- **D — Incorrect:** Training-serving skew. Occurs when training and serving inputs or feature transformations do not match.

---

### PMLE-139

A model returns invalid responses even while CPU and latency are normal. What availability indicator?

- **A.** Distributed tracing
- **B.** Cost and token monitoring
- **C.** Error-rate alerting
- **D.** Human review of sampled outputs

**Answer: C. Error-rate alerting**

**Domain:** Monitoring AI solutions

**Rationale:** Tracks request error rates and triggers mitigation or investigation when reliability targets are breached.

**Option analysis:**

- **A — Incorrect:** Distributed tracing. Connects service calls in a request to identify individual latency and failure points.
- **B — Incorrect:** Cost and token monitoring. Tracks per-request tokens, cost, and expenditure trends to detect inefficient usage and budget anomalies.
- **C — Correct:** Error-rate alerting. Tracks request error rates and triggers mitigation or investigation when reliability targets are breached.
- **D — Incorrect:** Human review of sampled outputs. Uses expert assessment of representative outputs to uncover quality and safety problems that automated metrics miss.

---

### PMLE-140

Two recommendation models must be compared using randomized users and conversion rates. What approach?

- **A.** Shadow deployment
- **B.** A/B experiment
- **C.** Canary deployment
- **D.** Versioned rollback

**Answer: B. A/B experiment**

**Domain:** Serving and scaling models

**Rationale:** Randomly assigns comparable user groups to model versions to measure business outcomes.

**Option analysis:**

- **A — Incorrect:** Shadow deployment. Mirrors live requests to a candidate without using its predictions for user responses or production decisions.
- **B — Correct:** A/B experiment. Randomly assigns comparable user groups to model versions to measure business outcomes.
- **C — Incorrect:** Canary deployment. Exposes a small percentage of traffic to a new version, then expands or rolls back based on metrics.
- **D — Incorrect:** Versioned rollback. Retains known-good model and configuration versions for recovery.

---

### PMLE-141

A fraud alert creates expensive manual investigations. Which metric directly measures the fraction of alerts that are truly fraud?

- **A.** F1 score
- **B.** Precision
- **C.** Mean absolute error
- **D.** Recall

**Answer: B. Precision**

**Domain:** Data and model collaboration

**Rationale:** Measures the proportion of predicted positives that are actually positive; useful when false positives are expensive.

**Option analysis:**

- **A — Incorrect:** F1 score. Uses the harmonic mean of precision and recall to balance both metrics.
- **B — Correct:** Precision. Measures the proportion of predicted positives that are actually positive; useful when false positives are expensive.
- **C — Incorrect:** Mean absolute error. Averages absolute prediction errors and is interpretable in the original target units.
- **D — Incorrect:** Recall. Measures the proportion of actual positives detected; useful when false negatives are expensive.

---

### PMLE-142

A score table is refreshed once per day from historical records. Which inference strategy minimizes idle serving?

- **A.** Cloud Run container serving
- **B.** Managed online prediction
- **C.** Batch inference
- **D.** Edge inference

**Answer: C. Batch inference**

**Domain:** Serving and scaling models

**Rationale:** Processes stored inputs asynchronously in bulk, often without a real-time endpoint.

**Option analysis:**

- **A — Incorrect:** Cloud Run container serving. Deploys HTTP containers with managed infrastructure and request-based scaling in supported configurations.
- **B — Incorrect:** Managed online prediction. Invokes deployed models synchronously through managed scalable serving.
- **C — Correct:** Batch inference. Processes stored inputs asynchronously in bulk, often without a real-time endpoint.
- **D — Incorrect:** Edge inference. Executes locally on devices without relying on network connectivity or central round-trip latency.

---

### PMLE-143

A regulated credit model cannot go live until a designated reviewer accepts fairness evidence. What gate?

- **A.** Integration smoke test
- **B.** Manual approval gate
- **C.** Automated regression suite
- **D.** Train-serving transformation test

**Answer: B. Manual approval gate**

**Domain:** Automating ML pipelines

**Rationale:** Requires an accountable reviewer to assess evidence and impact before promoting high-risk deployments.

**Option analysis:**

- **A — Incorrect:** Integration smoke test. Connects real components to verify basic request, response, and dependency behavior after deployment.
- **B — Correct:** Manual approval gate. Requires an accountable reviewer to assess evidence and impact before promoting high-risk deployments.
- **C — Incorrect:** Automated regression suite. Reruns previously passing representative cases to detect regressions after model, code, or prompt changes.
- **D — Incorrect:** Train-serving transformation test. Checks that identical raw inputs produce equivalent feature values in both paths.

---

### PMLE-144

Evaluation sometimes starts before training creates the model artifact. What should define execution order?

- **A.** Pipeline artifact caching
- **B.** Idempotent components
- **C.** Dependency-aware DAG
- **D.** Explicit artifact contract

**Answer: C. Dependency-aware DAG**

**Domain:** Automating ML pipelines

**Rationale:** Runs downstream tasks only after successful prerequisites and required artifacts are ready.

**Option analysis:**

- **A — Incorrect:** Pipeline artifact caching. Reuses outputs of pure steps when inputs, code, and configuration are identical.
- **B — Incorrect:** Idempotent components. Prevents duplicate side effects when the same input or event is processed again.
- **C — Correct:** Dependency-aware DAG. Runs downstream tasks only after successful prerequisites and required artifacts are ready.
- **D — Incorrect:** Explicit artifact contract. Defines and validates artifact formats, schemas, versions, and output locations between components.

---

### PMLE-145

A chatbot sends entire manuals for simple queries and exceeds its token budget. What is the direct remedy?

- **A.** Context optimization
- **B.** Supervised fine-tuning
- **C.** Prompt engineering
- **D.** Model selection and benchmarking

**Answer: A. Context optimization**

**Domain:** Low-code AI solutions

**Rationale:** Reduces irrelevant input while preserving necessary evidence, thereby reducing token cost and latency.

**Option analysis:**

- **A — Correct:** Context optimization. Reduces irrelevant input while preserving necessary evidence, thereby reducing token cost and latency.
- **B — Incorrect:** Supervised fine-tuning. Learns desired behavior from instruction-response examples; it does not replace retrieval of current facts.
- **C — Incorrect:** Prompt engineering. Adjusts behavior by changing instructions, examples, or output constraints without updating model weights.
- **D — Incorrect:** Model selection and benchmarking. Compares quality, cost, latency, and availability on representative data to select the best-fit model.

---

### PMLE-146

A sparse tabular dataset has many correlated features; a transparent baseline is required. What fits?

- **A.** Regularized linear model
- **B.** Gradient-boosted trees
- **C.** Convolutional neural network
- **D.** Seasonal time-series model

**Answer: A. Regularized linear model**

**Domain:** Scaling and training ML models

**Rationale:** Maintains interpretable relationships while regularization can reduce overfitting.

**Option analysis:**

- **A — Correct:** Regularized linear model. Maintains interpretable relationships while regularization can reduce overfitting.
- **B — Incorrect:** Gradient-boosted trees. Provides a strong baseline for structured data with nonlinear relationships and feature interactions.
- **C — Incorrect:** Convolutional neural network. Exploits local spatial patterns in images.
- **D — Incorrect:** Seasonal time-series model. Uses temporal dependencies such as trends, periodicity, and autocorrelation to forecast future observations.

---

### PMLE-147

A team wants realistic endpoint testing without live customer traffic or production write access. What environment?

- **A.** Separate staging environment
- **B.** Integration smoke test
- **C.** Train-serving transformation test
- **D.** Automated regression suite

**Answer: A. Separate staging environment**

**Domain:** Automating ML pipelines

**Rationale:** Validates compatibility, permissions, and load in an environment isolated from production.

**Option analysis:**

- **A — Correct:** Separate staging environment. Validates compatibility, permissions, and load in an environment isolated from production.
- **B — Incorrect:** Integration smoke test. Connects real components to verify basic request, response, and dependency behavior after deployment.
- **C — Incorrect:** Train-serving transformation test. Checks that identical raw inputs produce equivalent feature values in both paths.
- **D — Incorrect:** Automated regression suite. Reruns previously passing representative cases to detect regressions after model, code, or prompt changes.

---

### PMLE-148

A GPU endpoint has many small simultaneous requests and low utilization. Latency allows a short queue. What technique?

- **A.** Autoscaling replicas
- **B.** Minimum warm instances
- **C.** Request batching
- **D.** Model quantization

**Answer: C. Request batching**

**Domain:** Serving and scaling models

**Rationale:** Combines multiple inference inputs for computational efficiency while controlling queue delay.

**Option analysis:**

- **A — Incorrect:** Autoscaling replicas. Adjusts replicas based on throughput, latency, or related metrics; configure reliable capacity limits.
- **B — Incorrect:** Minimum warm instances. Keeps instances ready during idle periods, reducing cold-start delays at additional cost.
- **C — Correct:** Request batching. Combines multiple inference inputs for computational efficiency while controlling queue delay.
- **D — Incorrect:** Model quantization. Reduces weight or activation precision to improve memory and supported hardware efficiency; validate quality.

---

### PMLE-149

A new feature schema is incompatible with a just-deployed model. Which release recovery mechanism is appropriate?

- **A.** Blue-green deployment
- **B.** A/B experiment
- **C.** Versioned rollback
- **D.** Canary deployment

**Answer: C. Versioned rollback**

**Domain:** Serving and scaling models

**Rationale:** Retains known-good model and configuration versions for recovery.

**Option analysis:**

- **A — Incorrect:** Blue-green deployment. Maintains parallel old and new environments and switches traffic for rapid restoration.
- **B — Incorrect:** A/B experiment. Randomly assigns comparable user groups to model versions to measure business outcomes.
- **C — Correct:** Versioned rollback. Retains known-good model and configuration versions for recovery.
- **D — Incorrect:** Canary deployment. Exposes a small percentage of traffic to a new version, then expands or rolls back based on metrics.

---

### PMLE-150

Existing Python ML code uses Ray actors and distributed tasks. Which execution framework should be retained?

- **A.** Managed Apache Airflow
- **B.** Ray distributed execution
- **C.** Managed ML Pipelines
- **D.** Cloud Scheduler

**Answer: B. Ray distributed execution**

**Domain:** Automating ML pipelines

**Rationale:** Distributes Python tasks and actors for parallel ML processing and training.

**Option analysis:**

- **A — Incorrect:** Managed Apache Airflow. Provides Python DAG scheduling and orchestration across multiple business and data systems.
- **B — Correct:** Ray distributed execution. Distributes Python tasks and actors for parallel ML processing and training.
- **C — Incorrect:** Managed ML Pipelines. Orchestrates reusable ML DAGs and manages dependencies and artifacts for training, evaluation, and registration.
- **D — Incorrect:** Cloud Scheduler. Provides managed cron triggers; use an orchestrator for complex dependencies.

---

## Set 4 — 50 questions

### PMLE-151

A new pipeline version may corrupt production outputs. Where should end-to-end validation run first?

- **A.** Manual approval gate
- **B.** Automated regression suite
- **C.** Separate staging environment
- **D.** Train-serving transformation test

**Answer: C. Separate staging environment**

**Domain:** Automating ML pipelines

**Rationale:** Validates compatibility, permissions, and load in an environment isolated from production.

**Option analysis:**

- **A — Incorrect:** Manual approval gate. Requires an accountable reviewer to assess evidence and impact before promoting high-risk deployments.
- **B — Incorrect:** Automated regression suite. Reruns previously passing representative cases to detect regressions after model, code, or prompt changes.
- **C — Correct:** Separate staging environment. Validates compatibility, permissions, and load in an environment isolated from production.
- **D — Incorrect:** Train-serving transformation test. Checks that identical raw inputs produce equivalent feature values in both paths.

---

### PMLE-152

Customer behavior changes unpredictably and input-distribution alerts require a verified response. Which policy?

- **A.** Data readiness gate
- **B.** Drift-triggered investigation and retraining
- **C.** Model-quality promotion gate
- **D.** Continuous training pipeline

**Answer: B. Drift-triggered investigation and retraining**

**Domain:** Automating ML pipelines

**Rationale:** Investigates changes in data or quality and triggers retraining when validated new data warrants it.

**Option analysis:**

- **A — Incorrect:** Data readiness gate. Starts training only when required labels, schema, volume, and freshness are satisfied.
- **B — Correct:** Drift-triggered investigation and retraining. Investigates changes in data or quality and triggers retraining when validated new data warrants it.
- **C — Incorrect:** Model-quality promotion gate. Compares candidate performance, safety, and cost against the baseline; deploy only if approved criteria pass.
- **D — Incorrect:** Continuous training pipeline. Automates repeated training, evaluation, and registration on validated data, separately from deployment approval if needed.

---

### PMLE-153

A classifier has imbalanced labels and the team needs one threshold-dependent metric balancing precision and recall. Which?

- **A.** F1 score
- **B.** Mean absolute error
- **C.** Precision
- **D.** Recall

**Answer: A. F1 score**

**Domain:** Data and model collaboration

**Rationale:** Uses the harmonic mean of precision and recall to balance both metrics.

**Option analysis:**

- **A — Correct:** F1 score. Uses the harmonic mean of precision and recall to balance both metrics.
- **B — Incorrect:** Mean absolute error. Averages absolute prediction errors and is interpretable in the original target units.
- **C — Incorrect:** Precision. Measures the proportion of predicted positives that are actually positive; useful when false positives are expensive.
- **D — Incorrect:** Recall. Measures the proportion of actual positives detected; useful when false negatives are expensive.

---

### PMLE-154

A model predicts the majority class for virtually every observation in an imbalanced dataset. What training adjustment?

- **A.** Increase model capacity or useful features
- **B.** Reduce learning rate and inspect gradients
- **C.** Class weighting or resampling
- **D.** Hyperparameter tuning

**Answer: C. Class weighting or resampling**

**Domain:** Scaling and training ML models

**Rationale:** Adjusts the contribution of rare classes during training; evaluate on a representative distribution.

**Option analysis:**

- **A — Incorrect:** Increase model capacity or useful features. May reduce bias when both training and validation performance are poor.
- **B — Incorrect:** Reduce learning rate and inspect gradients. Diagnoses unstable optimization caused by excessively large updates or exploding gradients.
- **C — Correct:** Class weighting or resampling. Adjusts the contribution of rare classes during training; evaluate on a representative distribution.
- **D — Incorrect:** Hyperparameter tuning. Compares learning rates, depths, and other configurations to optimize a validation objective.

---

### PMLE-155

Staging and production ML resources differ due to manual console changes. What practice reduces divergence?

- **A.** Cloud Build CI/CD
- **B.** Versioned dataset snapshots
- **C.** Infrastructure as code
- **D.** Pinned dependency versions

**Answer: C. Infrastructure as code**

**Domain:** Automating ML pipelines

**Rationale:** Defines infrastructure in version-controlled declarations to reduce environment drift and support review.

**Option analysis:**

- **A — Incorrect:** Cloud Build CI/CD. Automates testing, container builds, and approved delivery steps on code changes.
- **B — Incorrect:** Versioned dataset snapshots. Preserves the exact training dataset version for investigation and reproducibility.
- **C — Correct:** Infrastructure as code. Defines infrastructure in version-controlled declarations to reduce environment drift and support review.
- **D — Incorrect:** Pinned dependency versions. Pins library and runtime versions to reduce differences caused by changing dependencies.

---

### PMLE-156

A team wants repeatable build and delivery of serving code driven by repository changes. What fits?

- **A.** Cloud Build CI/CD
- **B.** Versioned dataset snapshots
- **C.** Artifact Registry
- **D.** Pinned dependency versions

**Answer: A. Cloud Build CI/CD**

**Domain:** Automating ML pipelines

**Rationale:** Automates testing, container builds, and approved delivery steps on code changes.

**Option analysis:**

- **A — Correct:** Cloud Build CI/CD. Automates testing, container builds, and approved delivery steps on code changes.
- **B — Incorrect:** Versioned dataset snapshots. Preserves the exact training dataset version for investigation and reproducibility.
- **C — Incorrect:** Artifact Registry. Stores versioned container images and supported packages for reuse in deployment environments.
- **D — Incorrect:** Pinned dependency versions. Pins library and runtime versions to reduce differences caused by changing dependencies.

---

### PMLE-157

Thousands of reviewed instruction-response pairs exist and prompting alone fails to reproduce the desired specialized style. What next?

- **A.** Retrieval-augmented generation (RAG)
- **B.** Context optimization
- **C.** Model selection and benchmarking
- **D.** Supervised fine-tuning

**Answer: D. Supervised fine-tuning**

**Domain:** Low-code AI solutions

**Rationale:** Learns desired behavior from instruction-response examples; it does not replace retrieval of current facts.

**Option analysis:**

- **A — Incorrect:** Retrieval-augmented generation (RAG). Retrieves up-to-date external evidence into context to improve grounding and keep knowledge current.
- **B — Incorrect:** Context optimization. Reduces irrelevant input while preserving necessary evidence, thereby reducing token cost and latency.
- **C — Incorrect:** Model selection and benchmarking. Compares quality, cost, latency, and availability on representative data to select the best-fit model.
- **D — Correct:** Supervised fine-tuning. Learns desired behavior from instruction-response examples; it does not replace retrieval of current facts.

---

### PMLE-158

Operations needs an intact previous stack ready when routing all traffic to a new stack. What strategy?

- **A.** A/B experiment
- **B.** Versioned rollback
- **C.** Canary deployment
- **D.** Blue-green deployment

**Answer: D. Blue-green deployment**

**Domain:** Serving and scaling models

**Rationale:** Maintains parallel old and new environments and switches traffic for rapid restoration.

**Option analysis:**

- **A — Incorrect:** A/B experiment. Randomly assigns comparable user groups to model versions to measure business outcomes.
- **B — Incorrect:** Versioned rollback. Retains known-good model and configuration versions for recovery.
- **C — Incorrect:** Canary deployment. Exposes a small percentage of traffic to a new version, then expands or rolls back based on metrics.
- **D — Correct:** Blue-green deployment. Maintains parallel old and new environments and switches traffic for rapid restoration.

---

### PMLE-159

Raw transcripts contain phone numbers that are unnecessary for model training. What should happen before sharing the corpus?

- **A.** Sensitive Data Protection de-identification
- **B.** Chronological split
- **C.** Group-based split
- **D.** Point-in-time joins

**Answer: A. Sensitive Data Protection de-identification**

**Domain:** Data and model collaboration

**Rationale:** Detects and transforms sensitive data through masking or tokenization, alongside access controls and re-identification risk management.

**Option analysis:**

- **A — Correct:** Sensitive Data Protection de-identification. Detects and transforms sensitive data through masking or tokenization, alongside access controls and re-identification risk management.
- **B — Incorrect:** Chronological split. Trains on earlier observations and validates on later observations, simulating prediction of unseen future data.
- **C — Incorrect:** Group-based split. Keeps correlated observations such as records from one patient or user in one partition, reducing overly optimistic evaluation.
- **D — Incorrect:** Point-in-time joins. Joins only values that were available at the prediction timestamp, preventing future information leakage.

---

### PMLE-160

A team wants collaborative notebooks integrated with governed cloud datasets instead of sharing local notebooks. Which environment?

- **A.** Experiments tracking
- **B.** Least-privilege service account
- **C.** Model Registry
- **D.** Managed Workbench or Colab Enterprise

**Answer: D. Managed Workbench or Colab Enterprise**

**Domain:** Data and model collaboration

**Rationale:** Provides interactive notebook experimentation with organizational security and access controls.

**Option analysis:**

- **A — Incorrect:** Experiments tracking. Records parameters and metrics per run, allowing reproducible comparison of model experiments.
- **B — Incorrect:** Least-privilege service account. Limits a workload to necessary resources and actions; avoid shared keys and excessive privileges.
- **C — Incorrect:** Model Registry. Manages model versions, lifecycle, and deployment candidates.
- **D — Correct:** Managed Workbench or Colab Enterprise. Provides interactive notebook experimentation with organizational security and access controls.

---

### PMLE-161

A risk model must be tested against production requests without affecting approvals. Which technique?

- **A.** Canary deployment
- **B.** Shadow deployment
- **C.** A/B experiment
- **D.** Blue-green deployment

**Answer: B. Shadow deployment**

**Domain:** Serving and scaling models

**Rationale:** Mirrors live requests to a candidate without using its predictions for user responses or production decisions.

**Option analysis:**

- **A — Incorrect:** Canary deployment. Exposes a small percentage of traffic to a new version, then expands or rolls back based on metrics.
- **B — Correct:** Shadow deployment. Mirrors live requests to a candidate without using its predictions for user responses or production decisions.
- **C — Incorrect:** A/B experiment. Randomly assigns comparable user groups to model versions to measure business outcomes.
- **D — Incorrect:** Blue-green deployment. Maintains parallel old and new environments and switches traffic for rapid restoration.

---

### PMLE-162

A pipeline must verify the built container can load its model and answer a minimal request. Which test?

- **A.** Train-serving transformation test
- **B.** Integration smoke test
- **C.** Manual approval gate
- **D.** Automated regression suite

**Answer: B. Integration smoke test**

**Domain:** Automating ML pipelines

**Rationale:** Connects real components to verify basic request, response, and dependency behavior after deployment.

**Option analysis:**

- **A — Incorrect:** Train-serving transformation test. Checks that identical raw inputs produce equivalent feature values in both paths.
- **B — Correct:** Integration smoke test. Connects real components to verify basic request, response, and dependency behavior after deployment.
- **C — Incorrect:** Manual approval gate. Requires an accountable reviewer to assess evidence and impact before promoting high-risk deployments.
- **D — Incorrect:** Automated regression suite. Reruns previously passing representative cases to detect regressions after model, code, or prompt changes.

---

### PMLE-163

A daily retraining endpoint must be invoked at 02:00 with a simple cron trigger. Which service?

- **A.** Managed ML Pipelines
- **B.** Cloud Scheduler
- **C.** Managed Apache Airflow
- **D.** Pub/Sub event trigger

**Answer: B. Cloud Scheduler**

**Domain:** Automating ML pipelines

**Rationale:** Provides managed cron triggers; use an orchestrator for complex dependencies.

**Option analysis:**

- **A — Incorrect:** Managed ML Pipelines. Orchestrates reusable ML DAGs and manages dependencies and artifacts for training, evaluation, and registration.
- **B — Correct:** Cloud Scheduler. Provides managed cron triggers; use an orchestrator for complex dependencies.
- **C — Incorrect:** Managed Apache Airflow. Provides Python DAG scheduling and orchestration across multiple business and data systems.
- **D — Incorrect:** Pub/Sub event trigger. Starts work in response to asynchronous messages while accounting for duplicate delivery.

---

### PMLE-164

A service must avoid scale-from-zero startup delays and the budget permits idle capacity. What fits?

- **A.** Prediction caching
- **B.** Minimum warm instances
- **C.** Autoscaling replicas
- **D.** Request batching

**Answer: B. Minimum warm instances**

**Domain:** Serving and scaling models

**Rationale:** Keeps instances ready during idle periods, reducing cold-start delays at additional cost.

**Option analysis:**

- **A — Incorrect:** Prediction caching. Reuses eligible repeated input results while considering model version, authorization, and expiry.
- **B — Correct:** Minimum warm instances. Keeps instances ready during idle periods, reducing cold-start delays at additional cost.
- **C — Incorrect:** Autoscaling replicas. Adjusts replicas based on throughput, latency, or related metrics; configure reliable capacity limits.
- **D — Incorrect:** Request batching. Combines multiple inference inputs for computational efficiency while controlling queue delay.

---

### PMLE-165

A bank stores labeled default records in BigQuery and needs interpretable binary probabilities entirely in SQL. Which approach fits?

- **A.** Managed AutoML image classification
- **B.** BigQuery ML ARIMA_PLUS
- **C.** BigQuery ML logistic regression
- **D.** BigQuery ML k-means

**Answer: C. BigQuery ML logistic regression**

**Domain:** Low-code AI solutions

**Rationale:** Predicts binary outcome probabilities directly from SQL data and provides interpretable coefficients without a separate training server.

**Option analysis:**

- **A — Incorrect:** Managed AutoML image classification. Trains a custom image classifier from labeled images, reducing manual model-development effort.
- **B — Incorrect:** BigQuery ML ARIMA_PLUS. Models trends and seasonality in chronological numerical observations to forecast future values.
- **C — Correct:** BigQuery ML logistic regression. Predicts binary outcome probabilities directly from SQL data and provides interpretable coefficients without a separate training server.
- **D — Incorrect:** BigQuery ML k-means. Clusters unlabeled examples by distance in feature space; scaling features is important when their ranges differ.

---

### PMLE-166

A marketing analyst predicts continuous campaign revenue and needs feature coefficients, not class probabilities. Which approach?

- **A.** BigQuery ML k-means
- **B.** Managed AutoML image classification
- **C.** BigQuery ML linear regression
- **D.** BigQuery ML ARIMA_PLUS

**Answer: C. BigQuery ML linear regression**

**Domain:** Low-code AI solutions

**Rationale:** Predicts a continuous target as a linear combination of features with interpretable coefficients.

**Option analysis:**

- **A — Incorrect:** BigQuery ML k-means. Clusters unlabeled examples by distance in feature space; scaling features is important when their ranges differ.
- **B — Incorrect:** Managed AutoML image classification. Trains a custom image classifier from labeled images, reducing manual model-development effort.
- **C — Correct:** BigQuery ML linear regression. Predicts a continuous target as a linear combination of features with interpretable coefficients.
- **D — Incorrect:** BigQuery ML ARIMA_PLUS. Models trends and seasonality in chronological numerical observations to forecast future values.

---

### PMLE-167

An existing PySpark preprocessing library must migrate to managed Google Cloud compute without rewriting transforms. Which approach?

- **A.** Managed Spark
- **B.** BigQuery SQL transformations
- **C.** In-memory pandas
- **D.** Dataflow with Apache Beam

**Answer: A. Managed Spark**

**Domain:** Data and model collaboration

**Rationale:** Reuses existing Spark or PySpark distributed transformations at scale.

**Option analysis:**

- **A — Correct:** Managed Spark. Reuses existing Spark or PySpark distributed transformations at scale.
- **B — Incorrect:** BigQuery SQL transformations. Performs aggregations, joins, and transformations where the warehouse data already resides, reducing data movement.
- **C — Incorrect:** In-memory pandas. Supports fast exploration and transformation of small datasets; the available memory of one machine limits scale.
- **D — Incorrect:** Dataflow with Apache Beam. Offers managed distributed batch and streaming computation, including event-time and windowing support.

---

### PMLE-168

An analyst needs to understand which input features contributed to a particular prediction. Which capability?

- **A.** Model explainability
- **B.** Data access minimization
- **C.** Subgroup fairness evaluation
- **D.** Model Armor and input/output filtering

**Answer: A. Model explainability**

**Domain:** Monitoring AI solutions

**Rationale:** Uses feature attribution or similar methods to understand prediction factors without interpreting them as causal proof.

**Option analysis:**

- **A — Correct:** Model explainability. Uses feature attribution or similar methods to understand prediction factors without interpreting them as causal proof.
- **B — Incorrect:** Data access minimization. Uses only necessary information and minimizes permissions, logging, and retention.
- **C — Incorrect:** Subgroup fairness evaluation. Compares appropriate error rates or other metrics across relevant groups, then investigates harmful disparities.
- **D — Incorrect:** Model Armor and input/output filtering. Screens prompts and outputs for risky content, malicious prompting, and sensitive data exposure as part of layered authorization controls.

---

### PMLE-169

A model needs a proprietary runtime and custom preprocessing unavailable in standard images. Which packaging approach?

- **A.** Custom serving container
- **B.** Online feature lookup
- **C.** Prebuilt serving container
- **D.** Shared preprocessing artifact

**Answer: A. Custom serving container**

**Domain:** Serving and scaling models

**Rationale:** Packages custom runtime, dependencies, and serving logic while satisfying health and prediction contracts.

**Option analysis:**

- **A — Correct:** Custom serving container. Packages custom runtime, dependencies, and serving logic while satisfying health and prediction contracts.
- **B — Incorrect:** Online feature lookup. Fetches recent online features at low latency while managing timestamps, freshness, and missing values.
- **C — Incorrect:** Prebuilt serving container. Simplifies deployment of standard artifacts using a supported framework and version.
- **D — Incorrect:** Shared preprocessing artifact. Reuses the same fitted transformations for training and serving to reduce skew.

---

### PMLE-170

Production customer ages shift substantially while label relationships have not yet been evaluated. What is detected?

- **A.** Concept drift
- **B.** Training-serving skew
- **C.** Data drift
- **D.** Feature attribution drift

**Answer: C. Data drift**

**Domain:** Monitoring AI solutions

**Rationale:** Occurs when the distribution of input features changes over time; it does not necessarily imply reduced accuracy.

**Option analysis:**

- **A — Incorrect:** Concept drift. Occurs when the relationship between inputs and outcomes changes, making former prediction rules obsolete.
- **B — Incorrect:** Training-serving skew. Occurs when training and serving inputs or feature transformations do not match.
- **C — Correct:** Data drift. Occurs when the distribution of input features changes over time; it does not necessarily imply reduced accuracy.
- **D — Incorrect:** Feature attribution drift. Occurs when the distribution of feature contributions to predictions changes from a reference.

---

### PMLE-171

Training diverges despite valid inputs and optimizer steps are huge. Which adjustment is relevant?

- **A.** Regularization or early stopping
- **B.** Class weighting or resampling
- **C.** Increase model capacity or useful features
- **D.** Reduce learning rate and inspect gradients

**Answer: D. Reduce learning rate and inspect gradients**

**Domain:** Scaling and training ML models

**Rationale:** Diagnoses unstable optimization caused by excessively large updates or exploding gradients.

**Option analysis:**

- **A — Incorrect:** Regularization or early stopping. Reduces overfitting when validation performance deteriorates relative to training performance.
- **B — Incorrect:** Class weighting or resampling. Adjusts the contribution of rare classes during training; evaluate on a representative distribution.
- **C — Incorrect:** Increase model capacity or useful features. May reduce bias when both training and validation performance are poor.
- **D — Correct:** Reduce learning rate and inspect gradients. Diagnoses unstable optimization caused by excessively large updates or exploding gradients.

---

### PMLE-172

An engineer wants to update weights after several small forward/backward passes. What is this?

- **A.** Early stopping
- **B.** Training data sharding
- **C.** Gradient accumulation
- **D.** Prefetch and parallel input loading

**Answer: C. Gradient accumulation**

**Domain:** Scaling and training ML models

**Rationale:** Accumulates gradients from small microbatches to achieve a larger effective batch.

**Option analysis:**

- **A — Incorrect:** Early stopping. Stops training when validation metrics stop improving, reducing cost and overfitting.
- **B — Incorrect:** Training data sharding. Distributes data files or partitions across workers for efficient parallel reads.
- **C — Correct:** Gradient accumulation. Accumulates gradients from small microbatches to achieve a larger effective batch.
- **D — Incorrect:** Prefetch and parallel input loading. Overlaps data loading with training to reduce accelerator waiting time.

---

### PMLE-173

An app needs to detect common objects in uploaded photographs rather than summarize long documents. Which service?

- **A.** Cloud Vision API
- **B.** Imagen
- **C.** Cloud Translation API
- **D.** Document AI

**Answer: A. Cloud Vision API**

**Domain:** Low-code AI solutions

**Rationale:** Provides pretrained visual recognition capabilities, such as object, label, and text detection in images.

**Option analysis:**

- **A — Correct:** Cloud Vision API. Provides pretrained visual recognition capabilities, such as object, label, and text detection in images.
- **B — Incorrect:** Imagen. Generates images from prompts, rather than recognizing existing images.
- **C — Incorrect:** Cloud Translation API. Translates text between supported languages and can use glossaries where supported.
- **D — Incorrect:** Document AI. Provides managed document processing for extracting layout and structured fields.

---

### PMLE-174

A factory camera must reject defects even when internet connectivity fails. Which deployment location?

- **A.** Managed online prediction
- **B.** Batch inference
- **C.** Cloud Run container serving
- **D.** Edge inference

**Answer: D. Edge inference**

**Domain:** Serving and scaling models

**Rationale:** Executes locally on devices without relying on network connectivity or central round-trip latency.

**Option analysis:**

- **A — Incorrect:** Managed online prediction. Invokes deployed models synchronously through managed scalable serving.
- **B — Incorrect:** Batch inference. Processes stored inputs asynchronously in bulk, often without a real-time endpoint.
- **C — Incorrect:** Cloud Run container serving. Deploys HTTP containers with managed infrastructure and request-based scaling in supported configurations.
- **D — Correct:** Edge inference. Executes locally on devices without relying on network connectivity or central round-trip latency.

---

### PMLE-175

A supported GPU training job is memory-bound and could use half-precision tensor operations. Which technique?

- **A.** Checkpointing
- **B.** Model parallelism
- **C.** Mixed precision
- **D.** Parameter-efficient fine-tuning

**Answer: C. Mixed precision**

**Domain:** Scaling and training ML models

**Rationale:** Uses lower precision for supported operations to reduce memory and compute cost while verifying numerical stability.

**Option analysis:**

- **A — Incorrect:** Checkpointing. Periodically saves training state so the job can resume after failure.
- **B — Incorrect:** Model parallelism. Partitions model parameters or computation across devices when a single device cannot hold the model.
- **C — Correct:** Mixed precision. Uses lower precision for supported operations to reduce memory and compute cost while verifying numerical stability.
- **D — Incorrect:** Parameter-efficient fine-tuning. Freezes most base weights and learns a small number of additional parameters, reducing adaptation cost.

---

### PMLE-176

A model works for single requests; launch requires evidence that p95 latency holds under 500 concurrent sessions. What test?

- **A.** Maximum output token limit
- **B.** Streaming generation
- **C.** Bounded retry with exponential backoff
- **D.** Load testing against SLOs

**Answer: D. Load testing against SLOs**

**Domain:** Serving and scaling models

**Rationale:** Measures latency, errors, and throughput using representative concurrency, input length, and traffic.

**Option analysis:**

- **A — Incorrect:** Maximum output token limit. Limits completion length to control cost and worst-case latency; verify that required output is not truncated.
- **B — Incorrect:** Streaming generation. Delivers generated tokens as they become available, improving time to first perceived response.
- **C — Incorrect:** Bounded retry with exponential backoff. Retries transient failures a limited number of times with increasing delays to prevent retry storms.
- **D — Correct:** Load testing against SLOs. Measures latency, errors, and throughput using representative concurrency, input length, and traffic.

---

### PMLE-177

A regulated team needs a simple model with interpretable coefficients and reduced overfitting. Which choice?

- **A.** Seasonal time-series model
- **B.** Gradient-boosted trees
- **C.** Transformer language model
- **D.** Regularized linear model

**Answer: D. Regularized linear model**

**Domain:** Scaling and training ML models

**Rationale:** Maintains interpretable relationships while regularization can reduce overfitting.

**Option analysis:**

- **A — Incorrect:** Seasonal time-series model. Uses temporal dependencies such as trends, periodicity, and autocorrelation to forecast future observations.
- **B — Incorrect:** Gradient-boosted trees. Provides a strong baseline for structured data with nonlinear relationships and feature interactions.
- **C — Incorrect:** Transformer language model. Uses attention and contextual token representation for complex language tasks.
- **D — Correct:** Regularized linear model. Maintains interpretable relationships while regularization can reduce overfitting.

---

### PMLE-178

Twenty extra epochs provide no validation improvement. Which policy avoids wasted compute?

- **A.** Stratified sampling
- **B.** Early stopping
- **C.** Prefetch and parallel input loading
- **D.** Training data sharding

**Answer: B. Early stopping**

**Domain:** Scaling and training ML models

**Rationale:** Stops training when validation metrics stop improving, reducing cost and overfitting.

**Option analysis:**

- **A — Incorrect:** Stratified sampling. Preserves proportions of labels or designated strata to improve sample representativeness.
- **B — Correct:** Early stopping. Stops training when validation metrics stop improving, reducing cost and overfitting.
- **C — Incorrect:** Prefetch and parallel input loading. Overlaps data loading with training to reduce accelerator waiting time.
- **D — Incorrect:** Training data sharding. Distributes data files or partitions across workers for efficient parallel reads.

---

### PMLE-179

A team wants governed feature discovery and low-latency access at inference rather than duplicating feature logic. What fits?

- **A.** In-memory pandas
- **B.** Feature Store
- **C.** Dataflow with Apache Beam
- **D.** Managed Spark

**Answer: B. Feature Store**

**Domain:** Data and model collaboration

**Rationale:** Centralizes reusable feature definitions, management, and online serving to improve consistency across teams.

**Option analysis:**

- **A — Incorrect:** In-memory pandas. Supports fast exploration and transformation of small datasets; the available memory of one machine limits scale.
- **B — Correct:** Feature Store. Centralizes reusable feature definitions, management, and online serving to improve consistency across teams.
- **C — Incorrect:** Dataflow with Apache Beam. Offers managed distributed batch and streaming computation, including event-time and windowing support.
- **D — Incorrect:** Managed Spark. Reuses existing Spark or PySpark distributed transformations at scale.

---

### PMLE-180

An HR chatbot must answer only from access-controlled handbooks that are updated frequently. What should ground generation?

- **A.** Prompt engineering
- **B.** Retrieval-augmented generation (RAG)
- **C.** Context optimization
- **D.** Supervised fine-tuning

**Answer: B. Retrieval-augmented generation (RAG)**

**Domain:** Low-code AI solutions

**Rationale:** Retrieves up-to-date external evidence into context to improve grounding and keep knowledge current.

**Option analysis:**

- **A — Incorrect:** Prompt engineering. Adjusts behavior by changing instructions, examples, or output constraints without updating model weights.
- **B — Correct:** Retrieval-augmented generation (RAG). Retrieves up-to-date external evidence into context to improve grounding and keep knowledge current.
- **C — Incorrect:** Context optimization. Reduces irrelevant input while preserving necessary evidence, thereby reducing token cost and latency.
- **D — Incorrect:** Supervised fine-tuning. Learns desired behavior from instruction-response examples; it does not replace retrieval of current facts.

---

### PMLE-181

A preprocessing-heavy pipeline mostly performs string operations and has no accelerator kernels. Which resource is suitable?

- **A.** CPU training
- **B.** TPU acceleration
- **C.** Managed AutoML training
- **D.** Managed custom training

**Answer: A. CPU training**

**Domain:** Scaling and training ML models

**Rationale:** Can be cost-effective for small tabular models or workloads that do not benefit from accelerators.

**Option analysis:**

- **A — Correct:** CPU training. Can be cost-effective for small tabular models or workloads that do not benefit from accelerators.
- **B — Incorrect:** TPU acceleration. Accelerates XLA-compatible tensor workloads; verify framework and workload compatibility.
- **C — Incorrect:** Managed AutoML training. Automates model search and training for supported tasks, reducing custom model code.
- **D — Incorrect:** Managed custom training. Runs custom frameworks, containers, and training code as managed jobs.

---

### PMLE-182

A large model's memory footprint is the main serving constraint; reduced numerical precision may be acceptable. Which technique?

- **A.** Request batching
- **B.** Model quantization
- **C.** Prediction caching
- **D.** Minimum warm instances

**Answer: B. Model quantization**

**Domain:** Serving and scaling models

**Rationale:** Reduces weight or activation precision to improve memory and supported hardware efficiency; validate quality.

**Option analysis:**

- **A — Incorrect:** Request batching. Combines multiple inference inputs for computational efficiency while controlling queue delay.
- **B — Correct:** Model quantization. Reduces weight or activation precision to improve memory and supported hardware efficiency; validate quality.
- **C — Incorrect:** Prediction caching. Reuses eligible repeated input results while considering model version, authorization, and expiry.
- **D — Incorrect:** Minimum warm instances. Keeps instances ready during idle periods, reducing cold-start delays at additional cost.

---

### PMLE-183

Several trials vary learning rate and batch size. How can researchers compare their metrics reproducibly?

- **A.** Experiments tracking
- **B.** Model Registry
- **C.** Managed Workbench or Colab Enterprise
- **D.** ML Metadata lineage

**Answer: A. Experiments tracking**

**Domain:** Data and model collaboration

**Rationale:** Records parameters and metrics per run, allowing reproducible comparison of model experiments.

**Option analysis:**

- **A — Correct:** Experiments tracking. Records parameters and metrics per run, allowing reproducible comparison of model experiments.
- **B — Incorrect:** Model Registry. Manages model versions, lifecycle, and deployment candidates.
- **C — Incorrect:** Managed Workbench or Colab Enterprise. Provides interactive notebook experimentation with organizational security and access controls.
- **D — Incorrect:** ML Metadata lineage. Tracks provenance and relationships among datasets, executions, models, and other artifacts.

---

### PMLE-184

Images have spatial structure and shared local patterns. Which architecture exploits this inductive bias?

- **A.** Convolutional neural network
- **B.** Regularized linear model
- **C.** Transformer language model
- **D.** Gradient-boosted trees

**Answer: A. Convolutional neural network**

**Domain:** Scaling and training ML models

**Rationale:** Exploits local spatial patterns in images.

**Option analysis:**

- **A — Correct:** Convolutional neural network. Exploits local spatial patterns in images.
- **B — Incorrect:** Regularized linear model. Maintains interpretable relationships while regularization can reduce overfitting.
- **C — Incorrect:** Transformer language model. Uses attention and contextual token representation for complex language tasks.
- **D — Incorrect:** Gradient-boosted trees. Provides a strong baseline for structured data with nonlinear relationships and feature interactions.

---

### PMLE-185

A training job should stop if a required column disappears, even when row count is normal. What control?

- **A.** Sensitive Data Protection de-identification
- **B.** Point-in-time joins
- **C.** Schema and range validation
- **D.** Group-based split

**Answer: C. Schema and range validation**

**Domain:** Data and model collaboration

**Rationale:** Validates types, required fields, and allowed ranges to detect violated input contracts early.

**Option analysis:**

- **A — Incorrect:** Sensitive Data Protection de-identification. Detects and transforms sensitive data through masking or tokenization, alongside access controls and re-identification risk management.
- **B — Incorrect:** Point-in-time joins. Joins only values that were available at the prediction timestamp, preventing future information leakage.
- **C — Correct:** Schema and range validation. Validates types, required fields, and allowed ranges to detect violated input contracts early.
- **D — Incorrect:** Group-based split. Keeps correlated observations such as records from one patient or user in one partition, reducing overly optimistic evaluation.

---

### PMLE-186

A training process ingests unnecessary identity fields and grants broad access. What risk-reduction principle?

- **A.** Subgroup fairness evaluation
- **B.** VPC Service Controls
- **C.** Model Armor and input/output filtering
- **D.** Data access minimization

**Answer: D. Data access minimization**

**Domain:** Monitoring AI solutions

**Rationale:** Uses only necessary information and minimizes permissions, logging, and retention.

**Option analysis:**

- **A — Incorrect:** Subgroup fairness evaluation. Compares appropriate error rates or other metrics across relevant groups, then investigates harmful disparities.
- **B — Incorrect:** VPC Service Controls. Establishes service perimeters for supported APIs to reduce unauthorized exfiltration risk alongside IAM.
- **C — Incorrect:** Model Armor and input/output filtering. Screens prompts and outputs for risky content, malicious prompting, and sensitive data exposure as part of layered authorization controls.
- **D — Correct:** Data access minimization. Uses only necessary information and minimizes permissions, logging, and retention.

---

### PMLE-187

A production service needs repeatable model refresh with artifact lineage and quality checks. What is the overall pattern?

- **A.** Drift-triggered investigation and retraining
- **B.** Continuous training pipeline
- **C.** Model-quality promotion gate
- **D.** Schedule-based retraining

**Answer: B. Continuous training pipeline**

**Domain:** Automating ML pipelines

**Rationale:** Automates repeated training, evaluation, and registration on validated data, separately from deployment approval if needed.

**Option analysis:**

- **A — Incorrect:** Drift-triggered investigation and retraining. Investigates changes in data or quality and triggers retraining when validated new data warrants it.
- **B — Correct:** Continuous training pipeline. Automates repeated training, evaluation, and registration on validated data, separately from deployment approval if needed.
- **C — Incorrect:** Model-quality promotion gate. Compares candidate performance, safety, and cost against the baseline; deploy only if approved criteria pass.
- **D — Incorrect:** Schedule-based retraining. Retrains at predictable data refresh intervals and applies quality gates.

---

### PMLE-188

A model pipeline requires dependent containerized steps with reproducible parameters. What fits?

- **A.** Managed ML Pipelines
- **B.** Cloud Scheduler
- **C.** Ray distributed execution
- **D.** Managed Apache Airflow

**Answer: A. Managed ML Pipelines**

**Domain:** Automating ML pipelines

**Rationale:** Orchestrates reusable ML DAGs and manages dependencies and artifacts for training, evaluation, and registration.

**Option analysis:**

- **A — Correct:** Managed ML Pipelines. Orchestrates reusable ML DAGs and manages dependencies and artifacts for training, evaluation, and registration.
- **B — Incorrect:** Cloud Scheduler. Provides managed cron triggers; use an orchestrator for complex dependencies.
- **C — Incorrect:** Ray distributed execution. Distributes Python tasks and actors for parallel ML processing and training.
- **D — Incorrect:** Managed Apache Airflow. Provides Python DAG scheduling and orchestration across multiple business and data systems.

---

### PMLE-189

An endpoint's main cost comes from excessive model capacity for a narrow task. What should be considered?

- **A.** Bounded retry with exponential backoff
- **B.** Maximum output token limit
- **C.** Smaller task-fit model
- **D.** Load testing against SLOs

**Answer: C. Smaller task-fit model**

**Domain:** Serving and scaling models

**Rationale:** Selects a smaller model that satisfies measured quality requirements to reduce cost or latency.

**Option analysis:**

- **A — Incorrect:** Bounded retry with exponential backoff. Retries transient failures a limited number of times with increasing delays to prevent retry storms.
- **B — Incorrect:** Maximum output token limit. Limits completion length to control cost and worst-case latency; verify that required output is not truncated.
- **C — Correct:** Smaller task-fit model. Selects a smaller model that satisfies measured quality requirements to reduce cost or latency.
- **D — Incorrect:** Load testing against SLOs. Measures latency, errors, and throughput using representative concurrency, input length, and traffic.

---

### PMLE-190

Teams own separate pipeline components and need compatible typed outputs. What should they define?

- **A.** Idempotent components
- **B.** Explicit artifact contract
- **C.** Dependency-aware DAG
- **D.** Pipeline artifact caching

**Answer: B. Explicit artifact contract**

**Domain:** Automating ML pipelines

**Rationale:** Defines and validates artifact formats, schemas, versions, and output locations between components.

**Option analysis:**

- **A — Incorrect:** Idempotent components. Prevents duplicate side effects when the same input or event is processed again.
- **B — Correct:** Explicit artifact contract. Defines and validates artifact formats, schemas, versions, and output locations between components.
- **C — Incorrect:** Dependency-aware DAG. Runs downstream tasks only after successful prerequisites and required artifacts are ready.
- **D — Incorrect:** Pipeline artifact caching. Reuses outputs of pure steps when inputs, code, and configuration are identical.

---

### PMLE-191

A transient storage error fails one pipeline step. Valid upstream artifacts should be retained. What recovery strategy?

- **A.** Targeted retry and backoff
- **B.** Dependency-aware DAG
- **C.** Pipeline artifact caching
- **D.** Explicit artifact contract

**Answer: A. Targeted retry and backoff**

**Domain:** Automating ML pipelines

**Rationale:** Retries only recoverable steps within limits while handling permanent failures and duplicate side effects.

**Option analysis:**

- **A — Correct:** Targeted retry and backoff. Retries only recoverable steps within limits while handling permanent failures and duplicate side effects.
- **B — Incorrect:** Dependency-aware DAG. Runs downstream tasks only after successful prerequisites and required artifacts are ready.
- **C — Incorrect:** Pipeline artifact caching. Reuses outputs of pure steps when inputs, code, and configuration are identical.
- **D — Incorrect:** Explicit artifact contract. Defines and validates artifact formats, schemas, versions, and output locations between components.

---

### PMLE-192

A monitoring system compares distributions of model explanation values over time. Which drift type?

- **A.** Feature attribution drift
- **B.** Concept drift
- **C.** Label-based performance monitoring
- **D.** Training-serving skew

**Answer: A. Feature attribution drift**

**Domain:** Monitoring AI solutions

**Rationale:** Occurs when the distribution of feature contributions to predictions changes from a reference.

**Option analysis:**

- **A — Correct:** Feature attribution drift. Occurs when the distribution of feature contributions to predictions changes from a reference.
- **B — Incorrect:** Concept drift. Occurs when the relationship between inputs and outcomes changes, making former prediction rules obsolete.
- **C — Incorrect:** Label-based performance monitoring. Joins delayed ground-truth outcomes with predictions to calculate actual production accuracy, error, or recall.
- **D — Incorrect:** Training-serving skew. Occurs when training and serving inputs or feature transformations do not match.

---

### PMLE-193

A small CPU model is packaged in a standard HTTP container; the team wants serverless operation. What fits?

- **A.** Edge inference
- **B.** Managed online prediction
- **C.** Batch inference
- **D.** Cloud Run container serving

**Answer: D. Cloud Run container serving**

**Domain:** Serving and scaling models

**Rationale:** Deploys HTTP containers with managed infrastructure and request-based scaling in supported configurations.

**Option analysis:**

- **A — Incorrect:** Edge inference. Executes locally on devices without relying on network connectivity or central round-trip latency.
- **B — Incorrect:** Managed online prediction. Invokes deployed models synchronously through managed scalable serving.
- **C — Incorrect:** Batch inference. Processes stored inputs asynchronously in bulk, often without a real-time endpoint.
- **D — Correct:** Cloud Run container serving. Deploys HTTP containers with managed infrastructure and request-based scaling in supported configurations.

---

### PMLE-194

Average latency is stable, yet a small share of requests time out. What metric best exposes the tail?

- **A.** Latency percentile monitoring
- **B.** Cost and token monitoring
- **C.** Human review of sampled outputs
- **D.** Distributed tracing

**Answer: A. Latency percentile monitoring**

**Domain:** Monitoring AI solutions

**Rationale:** Measures tail latency, such as p95 and p99, to expose slow requests hidden by averages.

**Option analysis:**

- **A — Correct:** Latency percentile monitoring. Measures tail latency, such as p95 and p99, to expose slow requests hidden by averages.
- **B — Incorrect:** Cost and token monitoring. Tracks per-request tokens, cost, and expenditure trends to detect inefficient usage and budget anomalies.
- **C — Incorrect:** Human review of sampled outputs. Uses expert assessment of representative outputs to uncover quality and safety problems that automated metrics miss.
- **D — Incorrect:** Distributed tracing. Connects service calls in a request to identify individual latency and failure points.

---

### PMLE-195

A regulated workload prohibits public ingress to its serving API. What deployment option should be chosen?

- **A.** Online feature lookup
- **B.** Custom serving container
- **C.** Private prediction endpoint
- **D.** Shared preprocessing artifact

**Answer: C. Private prediction endpoint**

**Domain:** Serving and scaling models

**Rationale:** Restricts public internet exposure using supported private connectivity and access controls.

**Option analysis:**

- **A — Incorrect:** Online feature lookup. Fetches recent online features at low latency while managing timestamps, freshness, and missing values.
- **B — Incorrect:** Custom serving container. Packages custom runtime, dependencies, and serving logic while satisfying health and prediction contracts.
- **C — Correct:** Private prediction endpoint. Restricts public internet exposure using supported private connectivity and access controls.
- **D — Incorrect:** Shared preprocessing artifact. Reuses the same fitted transformations for training and serving to reduce skew.

---

### PMLE-196

A business team has labeled training samples but cannot maintain custom training code. Which managed path?

- **A.** GPU acceleration
- **B.** Managed custom training
- **C.** Managed AutoML training
- **D.** TPU acceleration

**Answer: C. Managed AutoML training**

**Domain:** Scaling and training ML models

**Rationale:** Automates model search and training for supported tasks, reducing custom model code.

**Option analysis:**

- **A — Incorrect:** GPU acceleration. Accelerates parallel matrix computation in supported deep-learning frameworks; verify memory and utilization.
- **B — Incorrect:** Managed custom training. Runs custom frameworks, containers, and training code as managed jobs.
- **C — Correct:** Managed AutoML training. Automates model search and training for supported tasks, reducing custom model code.
- **D — Incorrect:** TPU acceleration. Accelerates XLA-compatible tensor workloads; verify framework and workload compatibility.

---

### PMLE-197

Multiple tasks should share a frozen base model with compact trainable adapters. Which technique?

- **A.** Data parallelism
- **B.** Parameter-efficient fine-tuning
- **C.** Mixed precision
- **D.** Model parallelism

**Answer: B. Parameter-efficient fine-tuning**

**Domain:** Scaling and training ML models

**Rationale:** Freezes most base weights and learns a small number of additional parameters, reducing adaptation cost.

**Option analysis:**

- **A — Incorrect:** Data parallelism. Distributes different mini-batches across replicated models and synchronizes gradients.
- **B — Correct:** Parameter-efficient fine-tuning. Freezes most base weights and learns a small number of additional parameters, reducing adaptation cost.
- **C — Incorrect:** Mixed precision. Uses lower precision for supported operations to reduce memory and compute cost while verifying numerical stability.
- **D — Incorrect:** Model parallelism. Partitions model parameters or computation across devices when a single device cannot hold the model.

---

### PMLE-198

A generative answer cites a source but invents a claim not present there. Which dimension detects this?

- **A.** Groundedness evaluation
- **B.** Precision
- **C.** Mean absolute error
- **D.** Recall

**Answer: A. Groundedness evaluation**

**Domain:** Data and model collaboration

**Rationale:** Measures whether generated statements are supported by the supplied evidence.

**Option analysis:**

- **A — Correct:** Groundedness evaluation. Measures whether generated statements are supported by the supplied evidence.
- **B — Incorrect:** Precision. Measures the proportion of predicted positives that are actually positive; useful when false positives are expensive.
- **C — Incorrect:** Mean absolute error. Averages absolute prediction errors and is interpretable in the original target units.
- **D — Incorrect:** Recall. Measures the proportion of actual positives detected; useful when false negatives are expensive.

---

### PMLE-199

A finance team must extract supplier name and totals from scanned invoices without building OCR and layout models. Which service?

- **A.** Imagen
- **B.** Document AI
- **C.** Gemini multimodal model
- **D.** Cloud Translation API

**Answer: B. Document AI**

**Domain:** Low-code AI solutions

**Rationale:** Provides managed document processing for extracting layout and structured fields.

**Option analysis:**

- **A — Incorrect:** Imagen. Generates images from prompts, rather than recognizing existing images.
- **B — Correct:** Document AI. Provides managed document processing for extracting layout and structured fields.
- **C — Incorrect:** Gemini multimodal model. Understands multiple input modalities and generates natural-language responses; evaluate quality for the intended task.
- **D — Incorrect:** Cloud Translation API. Translates text between supported languages and can use glossaries where supported.

---

### PMLE-200

A single request crosses preprocessing, model inference and postprocessing services. How can its critical path be identified?

- **A.** Human review of sampled outputs
- **B.** Error-rate alerting
- **C.** Cost and token monitoring
- **D.** Distributed tracing

**Answer: D. Distributed tracing**

**Domain:** Monitoring AI solutions

**Rationale:** Connects service calls in a request to identify individual latency and failure points.

**Option analysis:**

- **A — Incorrect:** Human review of sampled outputs. Uses expert assessment of representative outputs to uncover quality and safety problems that automated metrics miss.
- **B — Incorrect:** Error-rate alerting. Tracks request error rates and triggers mitigation or investigation when reliability targets are breached.
- **C — Incorrect:** Cost and token monitoring. Tracks per-request tokens, cost, and expenditure trends to detect inefficient usage and budget anomalies.
- **D — Correct:** Distributed tracing. Connects service calls in a request to identify individual latency and failure points.

---

## Set 5 — 50 questions

### PMLE-201

A photo archive needs generic labels such as bicycle and dog, without custom training. Which API?

- **A.** Cloud Translation API
- **B.** Document AI
- **C.** Cloud Vision API
- **D.** Imagen

**Answer: C. Cloud Vision API**

**Domain:** Low-code AI solutions

**Rationale:** Provides pretrained visual recognition capabilities, such as object, label, and text detection in images.

**Option analysis:**

- **A — Incorrect:** Cloud Translation API. Translates text between supported languages and can use glossaries where supported.
- **B — Incorrect:** Document AI. Provides managed document processing for extracting layout and structured fields.
- **C — Correct:** Cloud Vision API. Provides pretrained visual recognition capabilities, such as object, label, and text detection in images.
- **D — Incorrect:** Imagen. Generates images from prompts, rather than recognizing existing images.

---

### PMLE-202

A scientist explores a 20 MB CSV interactively and needs minimal setup, not distributed execution. Which tool?

- **A.** In-memory pandas
- **B.** Dataflow with Apache Beam
- **C.** Managed Spark
- **D.** Feature Store

**Answer: A. In-memory pandas**

**Domain:** Data and model collaboration

**Rationale:** Supports fast exploration and transformation of small datasets; the available memory of one machine limits scale.

**Option analysis:**

- **A — Correct:** In-memory pandas. Supports fast exploration and transformation of small datasets; the available memory of one machine limits scale.
- **B — Incorrect:** Dataflow with Apache Beam. Offers managed distributed batch and streaming computation, including event-time and windowing support.
- **C — Incorrect:** Managed Spark. Reuses existing Spark or PySpark distributed transformations at scale.
- **D — Incorrect:** Feature Store. Centralizes reusable feature definitions, management, and online serving to improve consistency across teams.

---

### PMLE-203

A RAG bot gives fluent answers that contradict its retrieved passages. What should be measured?

- **A.** F1 score
- **B.** Precision
- **C.** Recall
- **D.** Groundedness evaluation

**Answer: D. Groundedness evaluation**

**Domain:** Data and model collaboration

**Rationale:** Measures whether generated statements are supported by the supplied evidence.

**Option analysis:**

- **A — Incorrect:** F1 score. Uses the harmonic mean of precision and recall to balance both metrics.
- **B — Incorrect:** Precision. Measures the proportion of predicted positives that are actually positive; useful when false positives are expensive.
- **C — Incorrect:** Recall. Measures the proportion of actual positives detected; useful when false negatives are expensive.
- **D — Correct:** Groundedness evaluation. Measures whether generated statements are supported by the supplied evidence.

---

### PMLE-204

The team wants more inferences per GPU execution while respecting a maximum queue delay. Which optimization?

- **A.** Prediction caching
- **B.** Minimum warm instances
- **C.** Request batching
- **D.** Model quantization

**Answer: C. Request batching**

**Domain:** Serving and scaling models

**Rationale:** Combines multiple inference inputs for computational efficiency while controlling queue delay.

**Option analysis:**

- **A — Incorrect:** Prediction caching. Reuses eligible repeated input results while considering model version, authorization, and expiry.
- **B — Incorrect:** Minimum warm instances. Keeps instances ready during idle periods, reducing cold-start delays at additional cost.
- **C — Correct:** Request batching. Combines multiple inference inputs for computational efficiency while controlling queue delay.
- **D — Incorrect:** Model quantization. Reduces weight or activation precision to improve memory and supported hardware efficiency; validate quality.

---

### PMLE-205

A team exports a model in a supported format and wants to avoid authoring an HTTP server. What fits?

- **A.** Shared preprocessing artifact
- **B.** Online feature lookup
- **C.** Prebuilt serving container
- **D.** Custom serving container

**Answer: C. Prebuilt serving container**

**Domain:** Serving and scaling models

**Rationale:** Simplifies deployment of standard artifacts using a supported framework and version.

**Option analysis:**

- **A — Incorrect:** Shared preprocessing artifact. Reuses the same fitted transformations for training and serving to reduce skew.
- **B — Incorrect:** Online feature lookup. Fetches recent online features at low latency while managing timestamps, freshness, and missing values.
- **C — Correct:** Prebuilt serving container. Simplifies deployment of standard artifacts using a supported framework and version.
- **D — Incorrect:** Custom serving container. Packages custom runtime, dependencies, and serving logic while satisfying health and prediction contracts.

---

### PMLE-206

A team needs distributed Python compute across many independent preprocessing workers with Ray APIs. What fits?

- **A.** Ray distributed execution
- **B.** Pub/Sub event trigger
- **C.** Cloud Scheduler
- **D.** Managed Apache Airflow

**Answer: A. Ray distributed execution**

**Domain:** Automating ML pipelines

**Rationale:** Distributes Python tasks and actors for parallel ML processing and training.

**Option analysis:**

- **A — Correct:** Ray distributed execution. Distributes Python tasks and actors for parallel ML processing and training.
- **B — Incorrect:** Pub/Sub event trigger. Starts work in response to asynchronous messages while accounting for duplicate delivery.
- **C — Incorrect:** Cloud Scheduler. Provides managed cron triggers; use an orchestrator for complex dependencies.
- **D — Incorrect:** Managed Apache Airflow. Provides Python DAG scheduling and orchestration across multiple business and data systems.

---

### PMLE-207

An analyst wants cluster centroids to summarize groups of similar store behavior without a target column. Which model?

- **A.** BigQuery ML logistic regression
- **B.** BigQuery ML ARIMA_PLUS
- **C.** Managed AutoML image classification
- **D.** BigQuery ML k-means

**Answer: D. BigQuery ML k-means**

**Domain:** Low-code AI solutions

**Rationale:** Clusters unlabeled examples by distance in feature space; scaling features is important when their ranges differ.

**Option analysis:**

- **A — Incorrect:** BigQuery ML logistic regression. Predicts binary outcome probabilities directly from SQL data and provides interpretable coefficients without a separate training server.
- **B — Incorrect:** BigQuery ML ARIMA_PLUS. Models trends and seasonality in chronological numerical observations to forecast future values.
- **C — Incorrect:** Managed AutoML image classification. Trains a custom image classifier from labeled images, reducing manual model-development effort.
- **D — Correct:** BigQuery ML k-means. Clusters unlabeled examples by distance in feature space; scaling features is important when their ranges differ.

---

### PMLE-208

Training loss falls while validation loss rises after several epochs. What is an appropriate mitigation?

- **A.** Class weighting or resampling
- **B.** Hyperparameter tuning
- **C.** Increase model capacity or useful features
- **D.** Regularization or early stopping

**Answer: D. Regularization or early stopping**

**Domain:** Scaling and training ML models

**Rationale:** Reduces overfitting when validation performance deteriorates relative to training performance.

**Option analysis:**

- **A — Incorrect:** Class weighting or resampling. Adjusts the contribution of rare classes during training; evaluate on a representative distribution.
- **B — Incorrect:** Hyperparameter tuning. Compares learning rates, depths, and other configurations to optimize a validation objective.
- **C — Incorrect:** Increase model capacity or useful features. May reduce bias when both training and validation performance are poor.
- **D — Correct:** Regularization or early stopping. Reduces overfitting when validation performance deteriorates relative to training performance.

---

### PMLE-209

An application sees prompt injection attempts in user text and needs screening as part of defense in depth. Which control?

- **A.** Subgroup fairness evaluation
- **B.** Data access minimization
- **C.** Model Armor and input/output filtering
- **D.** VPC Service Controls

**Answer: C. Model Armor and input/output filtering**

**Domain:** Monitoring AI solutions

**Rationale:** Screens prompts and outputs for risky content, malicious prompting, and sensitive data exposure as part of layered authorization controls.

**Option analysis:**

- **A — Incorrect:** Subgroup fairness evaluation. Compares appropriate error rates or other metrics across relevant groups, then investigates harmful disparities.
- **B — Incorrect:** Data access minimization. Uses only necessary information and minimizes permissions, logging, and retention.
- **C — Correct:** Model Armor and input/output filtering. Screens prompts and outputs for risky content, malicious prompting, and sensitive data exposure as part of layered authorization controls.
- **D — Incorrect:** VPC Service Controls. Establishes service perimeters for supported APIs to reduce unauthorized exfiltration risk alongside IAM.

---

### PMLE-210

Labels are delayed this week; training must not run on incomplete outcomes. Which validation gate?

- **A.** Schedule-based retraining
- **B.** Continuous training pipeline
- **C.** Data readiness gate
- **D.** Model-quality promotion gate

**Answer: C. Data readiness gate**

**Domain:** Automating ML pipelines

**Rationale:** Starts training only when required labels, schema, volume, and freshness are satisfied.

**Option analysis:**

- **A — Incorrect:** Schedule-based retraining. Retrains at predictable data refresh intervals and applies quality gates.
- **B — Incorrect:** Continuous training pipeline. Automates repeated training, evaluation, and registration on validated data, separately from deployment approval if needed.
- **C — Correct:** Data readiness gate. Starts training only when required labels, schema, volume, and freshness are satisfied.
- **D — Incorrect:** Model-quality promotion gate. Compares candidate performance, safety, and cost against the baseline; deploy only if approved criteria pass.

---

### PMLE-211

Many workers contend for the same giant sequential input file. How should training data be organized?

- **A.** Training data sharding
- **B.** Early stopping
- **C.** Prefetch and parallel input loading
- **D.** Gradient accumulation

**Answer: A. Training data sharding**

**Domain:** Scaling and training ML models

**Rationale:** Distributes data files or partitions across workers for efficient parallel reads.

**Option analysis:**

- **A — Correct:** Training data sharding. Distributes data files or partitions across workers for efficient parallel reads.
- **B — Incorrect:** Early stopping. Stops training when validation metrics stop improving, reducing cost and overfitting.
- **C — Incorrect:** Prefetch and parallel input loading. Overlaps data loading with training to reduce accelerator waiting time.
- **D — Incorrect:** Gradient accumulation. Accumulates gradients from small microbatches to achieve a larger effective batch.

---

### PMLE-212

A forecasting team values easily explained average magnitude of errors in units sold. Which metric?

- **A.** Groundedness evaluation
- **B.** Recall
- **C.** F1 score
- **D.** Mean absolute error

**Answer: D. Mean absolute error**

**Domain:** Data and model collaboration

**Rationale:** Averages absolute prediction errors and is interpretable in the original target units.

**Option analysis:**

- **A — Incorrect:** Groundedness evaluation. Measures whether generated statements are supported by the supplied evidence.
- **B — Incorrect:** Recall. Measures the proportion of actual positives detected; useful when false negatives are expensive.
- **C — Incorrect:** F1 score. Uses the harmonic mean of precision and recall to balance both metrics.
- **D — Correct:** Mean absolute error. Averages absolute prediction errors and is interpretable in the original target units.

---

### PMLE-213

A new model should receive 5% of live traffic initially; expand only if error and latency remain acceptable. Which strategy?

- **A.** Versioned rollback
- **B.** A/B experiment
- **C.** Canary deployment
- **D.** Blue-green deployment

**Answer: C. Canary deployment**

**Domain:** Serving and scaling models

**Rationale:** Exposes a small percentage of traffic to a new version, then expands or rolls back based on metrics.

**Option analysis:**

- **A — Incorrect:** Versioned rollback. Retains known-good model and configuration versions for recovery.
- **B — Incorrect:** A/B experiment. Randomly assigns comparable user groups to model versions to measure business outcomes.
- **C — Correct:** Canary deployment. Exposes a small percentage of traffic to a new version, then expands or rolls back based on metrics.
- **D — Incorrect:** Blue-green deployment. Maintains parallel old and new environments and switches traffic for rapid restoration.

---

### PMLE-214

An organization wants statistically meaningful evidence of a candidate model's business impact versus baseline. Which strategy?

- **A.** Versioned rollback
- **B.** Shadow deployment
- **C.** Canary deployment
- **D.** A/B experiment

**Answer: D. A/B experiment**

**Domain:** Serving and scaling models

**Rationale:** Randomly assigns comparable user groups to model versions to measure business outcomes.

**Option analysis:**

- **A — Incorrect:** Versioned rollback. Retains known-good model and configuration versions for recovery.
- **B — Incorrect:** Shadow deployment. Mirrors live requests to a candidate without using its predictions for user responses or production decisions.
- **C — Incorrect:** Canary deployment. Exposes a small percentage of traffic to a new version, then expands or rolls back based on metrics.
- **D — Correct:** A/B experiment. Randomly assigns comparable user groups to model versions to measure business outcomes.

---

### PMLE-215

The target is tomorrow's load and observations are regularly spaced with autocorrelation. What approach fits?

- **A.** Gradient-boosted trees
- **B.** Convolutional neural network
- **C.** Seasonal time-series model
- **D.** Regularized linear model

**Answer: C. Seasonal time-series model**

**Domain:** Scaling and training ML models

**Rationale:** Uses temporal dependencies such as trends, periodicity, and autocorrelation to forecast future observations.

**Option analysis:**

- **A — Incorrect:** Gradient-boosted trees. Provides a strong baseline for structured data with nonlinear relationships and feature interactions.
- **B — Incorrect:** Convolutional neural network. Exploits local spatial patterns in images.
- **C — Correct:** Seasonal time-series model. Uses temporal dependencies such as trends, periodicity, and autocorrelation to forecast future observations.
- **D — Incorrect:** Regularized linear model. Maintains interpretable relationships while regularization can reduce overfitting.

---

### PMLE-216

A deep model is slow on CPU and its architecture fits accelerator memory. What should be benchmarked for parallel compute?

- **A.** TPU acceleration
- **B.** Managed custom training
- **C.** CPU training
- **D.** GPU acceleration

**Answer: D. GPU acceleration**

**Domain:** Scaling and training ML models

**Rationale:** Accelerates parallel matrix computation in supported deep-learning frameworks; verify memory and utilization.

**Option analysis:**

- **A — Incorrect:** TPU acceleration. Accelerates XLA-compatible tensor workloads; verify framework and workload compatibility.
- **B — Incorrect:** Managed custom training. Runs custom frameworks, containers, and training code as managed jobs.
- **C — Incorrect:** CPU training. Can be cost-effective for small tabular models or workloads that do not benefit from accelerators.
- **D — Correct:** GPU acceleration. Accelerates parallel matrix computation in supported deep-learning frameworks; verify memory and utilization.

---

### PMLE-217

A candidate endpoint deploys successfully but may not deserialize request payloads. What check before traffic?

- **A.** Manual approval gate
- **B.** Integration smoke test
- **C.** Train-serving transformation test
- **D.** Automated regression suite

**Answer: B. Integration smoke test**

**Domain:** Automating ML pipelines

**Rationale:** Connects real components to verify basic request, response, and dependency behavior after deployment.

**Option analysis:**

- **A — Incorrect:** Manual approval gate. Requires an accountable reviewer to assess evidence and impact before promoting high-risk deployments.
- **B — Correct:** Integration smoke test. Connects real components to verify basic request, response, and dependency behavior after deployment.
- **C — Incorrect:** Train-serving transformation test. Checks that identical raw inputs produce equivalent feature values in both paths.
- **D — Incorrect:** Automated regression suite. Reruns previously passing representative cases to detect regressions after model, code, or prompt changes.

---

### PMLE-218

The team must bound completion length for a fixed-format response. Which parameter policy?

- **A.** Load testing against SLOs
- **B.** Bounded retry with exponential backoff
- **C.** Streaming generation
- **D.** Maximum output token limit

**Answer: D. Maximum output token limit**

**Domain:** Serving and scaling models

**Rationale:** Limits completion length to control cost and worst-case latency; verify that required output is not truncated.

**Option analysis:**

- **A — Incorrect:** Load testing against SLOs. Measures latency, errors, and throughput using representative concurrency, input length, and traffic.
- **B — Incorrect:** Bounded retry with exponential backoff. Retries transient failures a limited number of times with increasing delays to prevent retry storms.
- **C — Incorrect:** Streaming generation. Delivers generated tokens as they become available, improving time to first perceived response.
- **D — Correct:** Maximum output token limit. Limits completion length to control cost and worst-case latency; verify that required output is not truncated.

---

### PMLE-219

A monitoring breach prompts review of data quality and, if warranted, retraining rather than blind redeployment. What policy?

- **A.** Schedule-based retraining
- **B.** Model-quality promotion gate
- **C.** Data readiness gate
- **D.** Drift-triggered investigation and retraining

**Answer: D. Drift-triggered investigation and retraining**

**Domain:** Automating ML pipelines

**Rationale:** Investigates changes in data or quality and triggers retraining when validated new data warrants it.

**Option analysis:**

- **A — Incorrect:** Schedule-based retraining. Retrains at predictable data refresh intervals and applies quality gates.
- **B — Incorrect:** Model-quality promotion gate. Compares candidate performance, safety, and cost against the baseline; deploy only if approved criteria pass.
- **C — Incorrect:** Data readiness gate. Starts training only when required labels, schema, volume, and freshness are satisfied.
- **D — Correct:** Drift-triggered investigation and retraining. Investigates changes in data or quality and triggers retraining when validated new data warrants it.

---

### PMLE-220

A network's layers are partitioned across devices because weights exceed available memory. Which approach?

- **A.** Checkpointing
- **B.** Model parallelism
- **C.** Parameter-efficient fine-tuning
- **D.** Data parallelism

**Answer: B. Model parallelism**

**Domain:** Scaling and training ML models

**Rationale:** Partitions model parameters or computation across devices when a single device cannot hold the model.

**Option analysis:**

- **A — Incorrect:** Checkpointing. Periodically saves training state so the job can resume after failure.
- **B — Correct:** Model parallelism. Partitions model parameters or computation across devices when a single device cannot hold the model.
- **C — Incorrect:** Parameter-efficient fine-tuning. Freezes most base weights and learns a small number of additional parameters, reducing adaptation cost.
- **D — Incorrect:** Data parallelism. Distributes different mini-batches across replicated models and synchronizes gradients.

---

### PMLE-221

A custom model must recognize local surface defects from image pixels. Which architecture is appropriate?

- **A.** Regularized linear model
- **B.** Transformer language model
- **C.** Convolutional neural network
- **D.** Seasonal time-series model

**Answer: C. Convolutional neural network**

**Domain:** Scaling and training ML models

**Rationale:** Exploits local spatial patterns in images.

**Option analysis:**

- **A — Incorrect:** Regularized linear model. Maintains interpretable relationships while regularization can reduce overfitting.
- **B — Incorrect:** Transformer language model. Uses attention and contextual token representation for complex language tasks.
- **C — Correct:** Convolutional neural network. Exploits local spatial patterns in images.
- **D — Incorrect:** Seasonal time-series model. Uses temporal dependencies such as trends, periodicity, and autocorrelation to forecast future observations.

---

### PMLE-222

The team needs actual forecasting MAE, not only distribution alerts. What should be monitored?

- **A.** Data drift
- **B.** Feature attribution drift
- **C.** Label-based performance monitoring
- **D.** Training-serving skew

**Answer: C. Label-based performance monitoring**

**Domain:** Monitoring AI solutions

**Rationale:** Joins delayed ground-truth outcomes with predictions to calculate actual production accuracy, error, or recall.

**Option analysis:**

- **A — Incorrect:** Data drift. Occurs when the distribution of input features changes over time; it does not necessarily imply reduced accuracy.
- **B — Incorrect:** Feature attribution drift. Occurs when the distribution of feature contributions to predictions changes from a reference.
- **C — Correct:** Label-based performance monitoring. Joins delayed ground-truth outcomes with predictions to calculate actual production accuracy, error, or recall.
- **D — Incorrect:** Training-serving skew. Occurs when training and serving inputs or feature transformations do not match.

---

### PMLE-223

The same event has a different feature value in training and serving due to timezone handling. What issue?

- **A.** Concept drift
- **B.** Training-serving skew
- **C.** Data drift
- **D.** Label-based performance monitoring

**Answer: B. Training-serving skew**

**Domain:** Monitoring AI solutions

**Rationale:** Occurs when training and serving inputs or feature transformations do not match.

**Option analysis:**

- **A — Incorrect:** Concept drift. Occurs when the relationship between inputs and outcomes changes, making former prediction rules obsolete.
- **B — Correct:** Training-serving skew. Occurs when training and serving inputs or feature transformations do not match.
- **C — Incorrect:** Data drift. Occurs when the distribution of input features changes over time; it does not necessarily imply reduced accuracy.
- **D — Incorrect:** Label-based performance monitoring. Joins delayed ground-truth outcomes with predictions to calculate actual production accuracy, error, or recall.

---

### PMLE-224

A product team wants to alter answer tone with a few examples without retraining. What should it try?

- **A.** Prompt engineering
- **B.** Model selection and benchmarking
- **C.** Supervised fine-tuning
- **D.** Context optimization

**Answer: A. Prompt engineering**

**Domain:** Low-code AI solutions

**Rationale:** Adjusts behavior by changing instructions, examples, or output constraints without updating model weights.

**Option analysis:**

- **A — Correct:** Prompt engineering. Adjusts behavior by changing instructions, examples, or output constraints without updating model weights.
- **B — Incorrect:** Model selection and benchmarking. Compares quality, cost, latency, and availability on representative data to select the best-fit model.
- **C — Incorrect:** Supervised fine-tuning. Learns desired behavior from instruction-response examples; it does not replace retrieval of current facts.
- **D — Incorrect:** Context optimization. Reduces irrelevant input while preserving necessary evidence, thereby reducing token cost and latency.

---

### PMLE-225

Identical deterministic components should reuse successful outputs across runs. Which capability?

- **A.** Explicit artifact contract
- **B.** Idempotent components
- **C.** Pipeline artifact caching
- **D.** Targeted retry and backoff

**Answer: C. Pipeline artifact caching**

**Domain:** Automating ML pipelines

**Rationale:** Reuses outputs of pure steps when inputs, code, and configuration are identical.

**Option analysis:**

- **A — Incorrect:** Explicit artifact contract. Defines and validates artifact formats, schemas, versions, and output locations between components.
- **B — Incorrect:** Idempotent components. Prevents duplicate side effects when the same input or event is processed again.
- **C — Correct:** Pipeline artifact caching. Reuses outputs of pure steps when inputs, code, and configuration are identical.
- **D — Incorrect:** Targeted retry and backoff. Retries only recoverable steps within limits while handling permanent failures and duplicate side effects.

---

### PMLE-226

A preprocessing refactor changes tokenization on only one path. Which regression check catches it?

- **A.** Separate staging environment
- **B.** Manual approval gate
- **C.** Integration smoke test
- **D.** Train-serving transformation test

**Answer: D. Train-serving transformation test**

**Domain:** Automating ML pipelines

**Rationale:** Checks that identical raw inputs produce equivalent feature values in both paths.

**Option analysis:**

- **A — Incorrect:** Separate staging environment. Validates compatibility, permissions, and load in an environment isolated from production.
- **B — Incorrect:** Manual approval gate. Requires an accountable reviewer to assess evidence and impact before promoting high-risk deployments.
- **C — Incorrect:** Integration smoke test. Connects real components to verify basic request, response, and dependency behavior after deployment.
- **D — Correct:** Train-serving transformation test. Checks that identical raw inputs produce equivalent feature values in both paths.

---

### PMLE-227

A large JAX workload is designed for XLA and needs scalable tensor compute on Google Cloud. Which accelerator merits evaluation?

- **A.** Managed custom training
- **B.** GPU acceleration
- **C.** TPU acceleration
- **D.** CPU training

**Answer: C. TPU acceleration**

**Domain:** Scaling and training ML models

**Rationale:** Accelerates XLA-compatible tensor workloads; verify framework and workload compatibility.

**Option analysis:**

- **A — Incorrect:** Managed custom training. Runs custom frameworks, containers, and training code as managed jobs.
- **B — Incorrect:** GPU acceleration. Accelerates parallel matrix computation in supported deep-learning frameworks; verify memory and utilization.
- **C — Correct:** TPU acceleration. Accelerates XLA-compatible tensor workloads; verify framework and workload compatibility.
- **D — Incorrect:** CPU training. Can be cost-effective for small tabular models or workloads that do not benefit from accelerators.

---

### PMLE-228

A training pipeline must avoid resolving different Python packages each run. What should be enforced?

- **A.** Infrastructure as code
- **B.** Pinned dependency versions
- **C.** Cloud Build CI/CD
- **D.** Versioned dataset snapshots

**Answer: B. Pinned dependency versions**

**Domain:** Automating ML pipelines

**Rationale:** Pins library and runtime versions to reduce differences caused by changing dependencies.

**Option analysis:**

- **A — Incorrect:** Infrastructure as code. Defines infrastructure in version-controlled declarations to reduce environment drift and support review.
- **B — Correct:** Pinned dependency versions. Pins library and runtime versions to reduce differences caused by changing dependencies.
- **C — Incorrect:** Cloud Build CI/CD. Automates testing, container builds, and approved delivery steps on code changes.
- **D — Incorrect:** Versioned dataset snapshots. Preserves the exact training dataset version for investigation and reproducibility.

---

### PMLE-229

A fraud model accidentally uses chargebacks recorded days after each transaction. How should features be constructed?

- **A.** Schema and range validation
- **B.** Point-in-time joins
- **C.** Group-based split
- **D.** Sensitive Data Protection de-identification

**Answer: B. Point-in-time joins**

**Domain:** Data and model collaboration

**Rationale:** Joins only values that were available at the prediction timestamp, preventing future information leakage.

**Option analysis:**

- **A — Incorrect:** Schema and range validation. Validates types, required fields, and allowed ranges to detect violated input contracts early.
- **B — Correct:** Point-in-time joins. Joins only values that were available at the prediction timestamp, preventing future information leakage.
- **C — Incorrect:** Group-based split. Keeps correlated observations such as records from one patient or user in one partition, reducing overly optimistic evaluation.
- **D — Incorrect:** Sensitive Data Protection de-identification. Detects and transforms sensitive data through masking or tokenization, alongside access controls and re-identification risk management.

---

### PMLE-230

A regulated organization wants to reduce exfiltration of sensitive data from supported cloud APIs across trust boundaries. Which control?

- **A.** Model Armor and input/output filtering
- **B.** Data access minimization
- **C.** Model explainability
- **D.** VPC Service Controls

**Answer: D. VPC Service Controls**

**Domain:** Monitoring AI solutions

**Rationale:** Establishes service perimeters for supported APIs to reduce unauthorized exfiltration risk alongside IAM.

**Option analysis:**

- **A — Incorrect:** Model Armor and input/output filtering. Screens prompts and outputs for risky content, malicious prompting, and sensitive data exposure as part of layered authorization controls.
- **B — Incorrect:** Data access minimization. Uses only necessary information and minimizes permissions, logging, and retention.
- **C — Incorrect:** Model explainability. Uses feature attribution or similar methods to understand prediction factors without interpreting them as causal proof.
- **D — Correct:** VPC Service Controls. Establishes service perimeters for supported APIs to reduce unauthorized exfiltration risk alongside IAM.

---

### PMLE-231

A team already operates Kubernetes and requires fine control over GPU pod placement. What fits?

- **A.** Edge inference
- **B.** Cloud Run container serving
- **C.** Managed online prediction
- **D.** GKE inference deployment

**Answer: D. GKE inference deployment**

**Domain:** Serving and scaling models

**Rationale:** Provides Kubernetes-level control over networking, scheduling, and accelerator placement.

**Option analysis:**

- **A — Incorrect:** Edge inference. Executes locally on devices without relying on network connectivity or central round-trip latency.
- **B — Incorrect:** Cloud Run container serving. Deploys HTTP containers with managed infrastructure and request-based scaling in supported configurations.
- **C — Incorrect:** Managed online prediction. Invokes deployed models synchronously through managed scalable serving.
- **D — Correct:** GKE inference deployment. Provides Kubernetes-level control over networking, scheduling, and accelerator placement.

---

### PMLE-232

Nightly predictions for ten million products do not require immediate responses. Which mode?

- **A.** Batch inference
- **B.** Edge inference
- **C.** Cloud Run container serving
- **D.** Managed online prediction

**Answer: A. Batch inference**

**Domain:** Serving and scaling models

**Rationale:** Processes stored inputs asynchronously in bulk, often without a real-time endpoint.

**Option analysis:**

- **A — Correct:** Batch inference. Processes stored inputs asynchronously in bulk, often without a real-time endpoint.
- **B — Incorrect:** Edge inference. Executes locally on devices without relying on network connectivity or central round-trip latency.
- **C — Incorrect:** Cloud Run container serving. Deploys HTTP containers with managed infrastructure and request-based scaling in supported configurations.
- **D — Incorrect:** Managed online prediction. Invokes deployed models synchronously through managed scalable serving.

---

### PMLE-233

A real-time fraud model needs recent transaction aggregates that are precomputed centrally. How should it obtain them?

- **A.** Shared preprocessing artifact
- **B.** Private prediction endpoint
- **C.** Custom serving container
- **D.** Online feature lookup

**Answer: D. Online feature lookup**

**Domain:** Serving and scaling models

**Rationale:** Fetches recent online features at low latency while managing timestamps, freshness, and missing values.

**Option analysis:**

- **A — Incorrect:** Shared preprocessing artifact. Reuses the same fitted transformations for training and serving to reduce skew.
- **B — Incorrect:** Private prediction endpoint. Restricts public internet exposure using supported private connectivity and access controls.
- **C — Incorrect:** Custom serving container. Packages custom runtime, dependencies, and serving logic while satisfying health and prediction contracts.
- **D — Correct:** Online feature lookup. Fetches recent online features at low latency while managing timestamps, freshness, and missing values.

---

### PMLE-234

A managed model API intermittently returns rate-limit errors during bursts. What client behavior is appropriate?

- **A.** Bounded retry with exponential backoff
- **B.** Maximum output token limit
- **C.** Smaller task-fit model
- **D.** Load testing against SLOs

**Answer: A. Bounded retry with exponential backoff**

**Domain:** Serving and scaling models

**Rationale:** Retries transient failures a limited number of times with increasing delays to prevent retry storms.

**Option analysis:**

- **A — Correct:** Bounded retry with exponential backoff. Retries transient failures a limited number of times with increasing delays to prevent retry storms.
- **B — Incorrect:** Maximum output token limit. Limits completion length to control cost and worst-case latency; verify that required output is not truncated.
- **C — Incorrect:** Smaller task-fit model. Selects a smaller model that satisfies measured quality requirements to reduce cost or latency.
- **D — Incorrect:** Load testing against SLOs. Measures latency, errors, and throughput using representative concurrency, input length, and traffic.

---

### PMLE-235

Training containers must be stored by immutable digest and shared with authorized runners. Which service?

- **A.** Infrastructure as code
- **B.** Cloud Build CI/CD
- **C.** Pinned dependency versions
- **D.** Artifact Registry

**Answer: D. Artifact Registry**

**Domain:** Automating ML pipelines

**Rationale:** Stores versioned container images and supported packages for reuse in deployment environments.

**Option analysis:**

- **A — Incorrect:** Infrastructure as code. Defines infrastructure in version-controlled declarations to reduce environment drift and support review.
- **B — Incorrect:** Cloud Build CI/CD. Automates testing, container builds, and approved delivery steps on code changes.
- **C — Incorrect:** Pinned dependency versions. Pins library and runtime versions to reduce differences caused by changing dependencies.
- **D — Correct:** Artifact Registry. Stores versioned container images and supported packages for reuse in deployment environments.

---

### PMLE-236

A model fits one GPU but throughput is inadequate; training examples can be split across identical workers. Which strategy?

- **A.** Model parallelism
- **B.** Data parallelism
- **C.** Checkpointing
- **D.** Parameter-efficient fine-tuning

**Answer: B. Data parallelism**

**Domain:** Scaling and training ML models

**Rationale:** Distributes different mini-batches across replicated models and synchronizes gradients.

**Option analysis:**

- **A — Incorrect:** Model parallelism. Partitions model parameters or computation across devices when a single device cannot hold the model.
- **B — Correct:** Data parallelism. Distributes different mini-batches across replicated models and synchronizes gradients.
- **C — Incorrect:** Checkpointing. Periodically saves training state so the job can resume after failure.
- **D — Incorrect:** Parameter-efficient fine-tuning. Freezes most base weights and learns a small number of additional parameters, reducing adaptation cost.

---

### PMLE-237

A team needs evidence that context trimming reduced the cost per completed request. Which metrics?

- **A.** Cost and token monitoring
- **B.** Error-rate alerting
- **C.** Latency percentile monitoring
- **D.** Human review of sampled outputs

**Answer: A. Cost and token monitoring**

**Domain:** Monitoring AI solutions

**Rationale:** Tracks per-request tokens, cost, and expenditure trends to detect inefficient usage and budget anomalies.

**Option analysis:**

- **A — Correct:** Cost and token monitoring. Tracks per-request tokens, cost, and expenditure trends to detect inefficient usage and budget anomalies.
- **B — Incorrect:** Error-rate alerting. Tracks request error rates and triggers mitigation or investigation when reliability targets are breached.
- **C — Incorrect:** Latency percentile monitoring. Measures tail latency, such as p95 and p99, to expose slow requests hidden by averages.
- **D — Incorrect:** Human review of sampled outputs. Uses expert assessment of representative outputs to uncover quality and safety problems that automated metrics miss.

---

### PMLE-238

The release team needs an approved, versioned model artifact for deployment. Where should it be organized?

- **A.** Experiments tracking
- **B.** Model Registry
- **C.** Least-privilege service account
- **D.** Managed Workbench or Colab Enterprise

**Answer: B. Model Registry**

**Domain:** Data and model collaboration

**Rationale:** Manages model versions, lifecycle, and deployment candidates.

**Option analysis:**

- **A — Incorrect:** Experiments tracking. Records parameters and metrics per run, allowing reproducible comparison of model experiments.
- **B — Correct:** Model Registry. Manages model versions, lifecycle, and deployment candidates.
- **C — Incorrect:** Least-privilege service account. Limits a workload to necessary resources and actions; avoid shared keys and excessive privileges.
- **D — Incorrect:** Managed Workbench or Colab Enterprise. Provides interactive notebook experimentation with organizational security and access controls.

---

### PMLE-239

A model deployed next month will predict unseen weeks; evaluation must simulate that ordering. What should be used?

- **A.** Point-in-time joins
- **B.** Group-based split
- **C.** Sensitive Data Protection de-identification
- **D.** Chronological split

**Answer: D. Chronological split**

**Domain:** Data and model collaboration

**Rationale:** Trains on earlier observations and validates on later observations, simulating prediction of unseen future data.

**Option analysis:**

- **A — Incorrect:** Point-in-time joins. Joins only values that were available at the prediction timestamp, preventing future information leakage.
- **B — Incorrect:** Group-based split. Keeps correlated observations such as records from one patient or user in one partition, reducing overly optimistic evaluation.
- **C — Incorrect:** Sensitive Data Protection de-identification. Detects and transforms sensitive data through masking or tokenization, alongside access controls and re-identification risk management.
- **D — Correct:** Chronological split. Trains on earlier observations and validates on later observations, simulating prediction of unseen future data.

---

### PMLE-240

A company already has Airflow DAGs coordinating warehouse jobs, vendors and ML tasks. Which service preserves the orchestration style?

- **A.** Managed Apache Airflow
- **B.** Managed ML Pipelines
- **C.** Cloud Scheduler
- **D.** Pub/Sub event trigger

**Answer: A. Managed Apache Airflow**

**Domain:** Automating ML pipelines

**Rationale:** Provides Python DAG scheduling and orchestration across multiple business and data systems.

**Option analysis:**

- **A — Correct:** Managed Apache Airflow. Provides Python DAG scheduling and orchestration across multiple business and data systems.
- **B — Incorrect:** Managed ML Pipelines. Orchestrates reusable ML DAGs and manages dependencies and artifacts for training, evaluation, and registration.
- **C — Incorrect:** Cloud Scheduler. Provides managed cron triggers; use an orchestrator for complex dependencies.
- **D — Incorrect:** Pub/Sub event trigger. Starts work in response to asynchronous messages while accounting for duplicate delivery.

---

### PMLE-241

Traffic increases sharply during peak hours and individual replicas are already saturated. Which capability?

- **A.** Prediction caching
- **B.** Minimum warm instances
- **C.** Model quantization
- **D.** Autoscaling replicas

**Answer: D. Autoscaling replicas**

**Domain:** Serving and scaling models

**Rationale:** Adjusts replicas based on throughput, latency, or related metrics; configure reliable capacity limits.

**Option analysis:**

- **A — Incorrect:** Prediction caching. Reuses eligible repeated input results while considering model version, authorization, and expiry.
- **B — Incorrect:** Minimum warm instances. Keeps instances ready during idle periods, reducing cold-start delays at additional cost.
- **C — Incorrect:** Model quantization. Reduces weight or activation precision to improve memory and supported hardware efficiency; validate quality.
- **D — Correct:** Autoscaling replicas. Adjusts replicas based on throughput, latency, or related metrics; configure reliable capacity limits.

---

### PMLE-242

Factory inspectors have labeled images of five proprietary defect types and little ML coding capacity. Which path?

- **A.** BigQuery ML ARIMA_PLUS
- **B.** BigQuery ML k-means
- **C.** BigQuery ML logistic regression
- **D.** Managed AutoML image classification

**Answer: D. Managed AutoML image classification**

**Domain:** Low-code AI solutions

**Rationale:** Trains a custom image classifier from labeled images, reducing manual model-development effort.

**Option analysis:**

- **A — Incorrect:** BigQuery ML ARIMA_PLUS. Models trends and seasonality in chronological numerical observations to forecast future values.
- **B — Incorrect:** BigQuery ML k-means. Clusters unlabeled examples by distance in feature space; scaling features is important when their ranges differ.
- **C — Incorrect:** BigQuery ML logistic regression. Predicts binary outcome probabilities directly from SQL data and provides interpretable coefficients without a separate training server.
- **D — Correct:** Managed AutoML image classification. Trains a custom image classifier from labeled images, reducing manual model-development effort.

---

### PMLE-243

Customer support must translate tickets between supported languages using a dedicated managed service. What fits?

- **A.** Cloud Translation API
- **B.** Imagen
- **C.** Document AI
- **D.** Gemini multimodal model

**Answer: A. Cloud Translation API**

**Domain:** Low-code AI solutions

**Rationale:** Translates text between supported languages and can use glossaries where supported.

**Option analysis:**

- **A — Correct:** Cloud Translation API. Translates text between supported languages and can use glossaries where supported.
- **B — Incorrect:** Imagen. Generates images from prompts, rather than recognizing existing images.
- **C — Incorrect:** Document AI. Provides managed document processing for extracting layout and structured fields.
- **D — Incorrect:** Gemini multimodal model. Understands multiple input modalities and generates natural-language responses; evaluate quality for the intended task.

---

### PMLE-244

A shared experiment environment runs automated jobs without using an engineer's broad personal credentials. What is best?

- **A.** Model Registry
- **B.** Least-privilege service account
- **C.** Managed Workbench or Colab Enterprise
- **D.** Experiments tracking

**Answer: B. Least-privilege service account**

**Domain:** Data and model collaboration

**Rationale:** Limits a workload to necessary resources and actions; avoid shared keys and excessive privileges.

**Option analysis:**

- **A — Incorrect:** Model Registry. Manages model versions, lifecycle, and deployment candidates.
- **B — Correct:** Least-privilege service account. Limits a workload to necessary resources and actions; avoid shared keys and excessive privileges.
- **C — Incorrect:** Managed Workbench or Colab Enterprise. Provides interactive notebook experimentation with organizational security and access controls.
- **D — Incorrect:** Experiments tracking. Records parameters and metrics per run, allowing reproducible comparison of model experiments.

---

### PMLE-245

A large batch job depends on Spark DataFrame semantics and custom distributed UDFs. Which environment fits?

- **A.** Feature Store
- **B.** BigQuery SQL transformations
- **C.** Managed Spark
- **D.** In-memory pandas

**Answer: C. Managed Spark**

**Domain:** Data and model collaboration

**Rationale:** Reuses existing Spark or PySpark distributed transformations at scale.

**Option analysis:**

- **A — Incorrect:** Feature Store. Centralizes reusable feature definitions, management, and online serving to improve consistency across teams.
- **B — Incorrect:** BigQuery SQL transformations. Performs aggregations, joins, and transformations where the warehouse data already resides, reducing data movement.
- **C — Correct:** Managed Spark. Reuses existing Spark or PySpark distributed transformations at scale.
- **D — Incorrect:** In-memory pandas. Supports fast exploration and transformation of small datasets; the available memory of one machine limits scale.

---

### PMLE-246

The training step expects Parquet, but the previous step changes to CSV silently. What control prevents integration failure?

- **A.** Targeted retry and backoff
- **B.** Explicit artifact contract
- **C.** Dependency-aware DAG
- **D.** Pipeline artifact caching

**Answer: B. Explicit artifact contract**

**Domain:** Automating ML pipelines

**Rationale:** Defines and validates artifact formats, schemas, versions, and output locations between components.

**Option analysis:**

- **A — Incorrect:** Targeted retry and backoff. Retries only recoverable steps within limits while handling permanent failures and duplicate side effects.
- **B — Correct:** Explicit artifact contract. Defines and validates artifact formats, schemas, versions, and output locations between components.
- **C — Incorrect:** Dependency-aware DAG. Runs downstream tasks only after successful prerequisites and required artifacts are ready.
- **D — Incorrect:** Pipeline artifact caching. Reuses outputs of pure steps when inputs, code, and configuration are identical.

---

### PMLE-247

Rare positive labels are important but their loss contribution is dominated by negatives. What should be tried?

- **A.** Class weighting or resampling
- **B.** Increase model capacity or useful features
- **C.** Reduce learning rate and inspect gradients
- **D.** Regularization or early stopping

**Answer: A. Class weighting or resampling**

**Domain:** Scaling and training ML models

**Rationale:** Adjusts the contribution of rare classes during training; evaluate on a representative distribution.

**Option analysis:**

- **A — Correct:** Class weighting or resampling. Adjusts the contribution of rare classes during training; evaluate on a representative distribution.
- **B — Incorrect:** Increase model capacity or useful features. May reduce bias when both training and validation performance are poor.
- **C — Incorrect:** Reduce learning rate and inspect gradients. Diagnoses unstable optimization caused by excessively large updates or exploding gradients.
- **D — Incorrect:** Regularization or early stopping. Reduces overfitting when validation performance deteriorates relative to training performance.

---

### PMLE-248

A new endpoint returns HTTP 5xx for a growing fraction of calls. Which monitoring signal should alert?

- **A.** Distributed tracing
- **B.** Human review of sampled outputs
- **C.** Latency percentile monitoring
- **D.** Error-rate alerting

**Answer: D. Error-rate alerting**

**Domain:** Monitoring AI solutions

**Rationale:** Tracks request error rates and triggers mitigation or investigation when reliability targets are breached.

**Option analysis:**

- **A — Incorrect:** Distributed tracing. Connects service calls in a request to identify individual latency and failure points.
- **B — Incorrect:** Human review of sampled outputs. Uses expert assessment of representative outputs to uncover quality and safety problems that automated metrics miss.
- **C — Incorrect:** Latency percentile monitoring. Measures tail latency, such as p95 and p99, to expose slow requests hidden by averages.
- **D — Correct:** Error-rate alerting. Tracks request error rates and triggers mitigation or investigation when reliability targets are breached.

---

### PMLE-249

Two Model Garden candidates meet basic functionality. How should an architect choose based on accuracy and serving cost?

- **A.** Context optimization
- **B.** Prompt engineering
- **C.** Model selection and benchmarking
- **D.** Retrieval-augmented generation (RAG)

**Answer: C. Model selection and benchmarking**

**Domain:** Low-code AI solutions

**Rationale:** Compares quality, cost, latency, and availability on representative data to select the best-fit model.

**Option analysis:**

- **A — Incorrect:** Context optimization. Reduces irrelevant input while preserving necessary evidence, thereby reducing token cost and latency.
- **B — Incorrect:** Prompt engineering. Adjusts behavior by changing instructions, examples, or output constraints without updating model weights.
- **C — Correct:** Model selection and benchmarking. Compares quality, cost, latency, and availability on representative data to select the best-fit model.
- **D — Incorrect:** Retrieval-augmented generation (RAG). Retrieves up-to-date external evidence into context to improve grounding and keep knowledge current.

---

### PMLE-250

A trial should halt after several evaluations without better validation performance. Which approach?

- **A.** Prefetch and parallel input loading
- **B.** Gradient accumulation
- **C.** Early stopping
- **D.** Stratified sampling

**Answer: C. Early stopping**

**Domain:** Scaling and training ML models

**Rationale:** Stops training when validation metrics stop improving, reducing cost and overfitting.

**Option analysis:**

- **A — Incorrect:** Prefetch and parallel input loading. Overlaps data loading with training to reduce accelerator waiting time.
- **B — Incorrect:** Gradient accumulation. Accumulates gradients from small microbatches to achieve a larger effective batch.
- **C — Correct:** Early stopping. Stops training when validation metrics stop improving, reducing cost and overfitting.
- **D — Incorrect:** Stratified sampling. Preserves proportions of labels or designated strata to improve sample representativeness.

---

## Official references

- [Official PMLE certification page](https://cloud.google.com/learn/certification/machine-learning-engineer)
- [PMLE exam guide (June 2026)](https://services.google.com/fh/files/misc/professional_machine_learning_engineer_exam_guide_english_new.pdf)
- [Google Cloud documentation](https://docs.cloud.google.com/)
- [Model Registry](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/model-registry/introduction)
- [Feature Store](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/overview)
- [ML Pipelines](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/pipelines/introduction)
- [Model Monitoring](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/model-monitoring/overview)
- [AI/ML performance optimization](https://docs.cloud.google.com/architecture/framework/perspectives/ai-ml/performance-optimization)
