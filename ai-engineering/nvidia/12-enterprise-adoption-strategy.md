# Enterprise Adoption Strategy: Architecture, Teams and Delivery

[한국어 버전](12-enterprise-adoption-strategy.ko.md) · [Handbook index](README.md)

## Size is a planning proxy
| Employees (illustrative) | Starting architecture | Team and goal |
|---|---|---|
| 1–10 | Hosted model API or rented GPU, Docker | App engineer, customer MVP |
| 10–50 | API or one tested GPU node with NIM | Engineer/data owner, internal assistant |
| 50–300 | Managed or private GPU serving, RAG, IAM | AI engineer/platform owner, repeatable workloads |
| 300–1,000 | GPU pools, Kubernetes, operator, registry, MLOps | Platform/SRE/security, multi-department |
| 1,000–10,000 | Shared GPU clusters, governed serving/training, enterprise support | AI platform team and product squads |
| 10,000+ | Multi-region/on-prem/cloud hybrid, potentially DGX/HGX scale | Capacity planning, regulated governance, cost attribution |

These are not NVIDIA customer size limits or procurement quotations. Workload volume, model memory, availability, peak concurrency, privacy, connectivity and operational capability are stronger sizing criteria.

## Proof of value stages
Discover: process owner, cost, failure rate and baseline. Prepare: approved data, architecture, support matrix, budget, risk and sandbox. Explore: compare hosted API vs self-hosted, CPU vs GPU and suitable model runtimes. Realize: build MVP and CI/CD, test quality/latency/cost/security at target concurrency. Deploy: UAT, canary, rollback and operational runbooks. Run: SLO, FinOps, rotation, model evaluation, release cadence and benefit review. No scaling decision without evidence.

## Language and framework repository patterns
| Stack | Layout and dependency management | CI/CD |
|---|---|---|
| Python/PyTorch/NeMo | src/, tests/, pyproject.toml, uv.lock or approved hashed constraints | pytest, ruff, mypy, build, GPU smoke |
| C++/CUDA/TensorRT | src/, include/, CMakeLists.txt, CMakePresets.json, vcpkg/Conan where applicable | compiler warnings, CTest, GPU sanitizer/benchmark |
| Java/Spring Boot | src/main, src/test, pom.xml or build.gradle, wrapper, dependency BOM | unit/integration, Maven/Gradle build, API contract |
| TypeScript agent/UI | src/, package.json, package-lock/pnpm-lock, tsconfig | frozen install, lint/types, tests, build |
| ROS 2 | robot_ws/src, package.xml, CMake/ament, launch | rosdep/colcon, simulator and HIL in safe lab |
| Platform | infra/, charts/, overlays/, policies/, Terraform lockfile | plan, Helm template, schema, security and approvals |

A sample monorepo is below; a polyrepo is appropriate when teams and release cadences differ. Never keep weights, secrets, raw sensitive data, generated engines or Terraform state in source Git. Store artifact digests, provenance, schemas and version manifests. Branch protection, CODEOWNERS and reviewed PRs are mandatory for production. Pin build actions by trusted commit SHA; for GPU runners use controlled secrets and never run untrusted fork code. Maintain compatibility matrix including Python, OS, driver, CUDA, architecture, framework, image, model, dataset and deployment chart.

## Delivery and RACI
Business owner approves scope/benefit; platform owner owns capacity, driver and deployment; AI team owns model/evaluation; data owner approves source permissions; security reviews threats and access; SRE owns SLO/recovery; finance validates realized savings. Set release gates: quality baseline met, no cross-tenant leakage, latency/cost target, rollback, disaster recovery and tagged immutable artifacts. A three-environment path dev→stage→prod with human approval is preferable to deploying every PR.

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

~~~text
enterprise-ai/
  apps/agent-api/           # Python/FastAPI
  apps/erp-gateway/         # Java/Spring Boot
  apps/web/                 # TypeScript
  libs/cuda-kernels/        # C++/CUDA
  training/configs/
  serving/models/           # configs/manifests only
  data/schemas/
  evals/fixtures/           # synthetic
  simulation/extensions/
  robot_ws/src/
  infra/terraform/
  deploy/charts/
  deploy/overlays/{dev,stage,prod}/
  policies/
  docs/adr/
  .github/workflows/
  CODEOWNERS
~~~
~~~yaml
# CI blueprint: replace action placeholders with verified immutable commit SHAs.
name: validation
on:
  pull_request:
  workflow_dispatch:
permissions:
  contents: read
jobs:
  cpu-validation:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@REPLACE_WITH_VERIFIED_SHA
      - uses: actions/setup-python@REPLACE_WITH_VERIFIED_SHA
        with:
          python-version: "3.12"
      - run: python -m pip install --require-hashes -r requirements-ci.txt
      - run: python -m pytest tests/unit
  gpu-validation:
    if: github.event_name == 'workflow_dispatch'
    needs: cpu-validation
    runs-on: [self-hosted, linux, gpu, protected]
    steps:
      - uses: actions/checkout@REPLACE_WITH_VERIFIED_SHA
      - run: nvidia-smi
      - run: ./scripts/gpu-smoke.sh
# Configure protected runner groups, trusted branches, approval and workload timeout externally.
~~~
~~~mermaid
flowchart LR
  B[Business baseline and data review] --> P[PoV]
  P --> E[Quality cost and security gates]
  E --> S[Staging]
  S --> C[Canary]
  C --> O[Production and SLO]
  O --> R[Quarterly ROI and release review]
  R --> B
~~~

## Reproducible build and upgrade procedure

Initialize the lockfile using approved dependency versions and commit it with the build definition. In CI use frozen/locked installs; never update dependencies during a production build. For pip, generate hashed transitive constraints with a supported tool and install with --require-hashes. Pin a Maven BOM and wrapper; use dependency convergence checks and approved artifact repositories. For C++ use a versioned CMake preset specifying CUDA architectures; keep ABI-compatible compiled dependencies and rebuild for target architectures. For TypeScript commit exactly one lockfile and use npm ci (or the equivalent frozen pnpm command). ROS packages require matching ROS distribution, OS and message types; use the approved container or rosdep database. Upgrade via a dedicated PR containing lock diff, CVE/licensing review, affected contracts, smoke and performance regression, migration notes and rollback. The commands assume configured project files; they are not a standalone project.

~~~bash
# Run in each stack's directory; choose compatible version constraints first.
# Python (uv-managed service)
uv lock
uv sync --locked
uv run --locked pytest tests/unit
# Java (Maven wrapper committed)
./mvnw -B verify
# TypeScript (npm lockfile committed)
npm ci
npm test
# C++/CUDA (CMake preset checked into repo; requires compatible compiler)
cmake --preset gpu-release
cmake --build --preset gpu-release
ctest --preset gpu-release
# ROS 2 workspace, provisioned with the target ROS distribution
rosdep install --from-paths src --ignore-src -r -y
colcon build
colcon test
~~~
~~~yaml
# Example compatibility-manifest.yaml; placeholders are release gates, not defaults.
platform:
  os: REPLACE_WITH_VALIDATED_OS
  gpu_model: REPLACE_WITH_VALIDATED_GPU
  driver_version: REPLACE_WITH_VALIDATED_DRIVER
  cuda_runtime: REPLACE_WITH_VALIDATED_CUDA
  python: REPLACE_WITH_VALIDATED_PYTHON
  container_digest: REPLACE_WITH_SHA256_DIGEST
application:
  lockfile_sha256: REPLACE_WITH_SHA256
  framework_version: REPLACE_WITH_VALIDATED_VERSION
  model_revision: REPLACE_WITH_IMMUTABLE_REVISION
  tokenizer_revision: REPLACE_WITH_IMMUTABLE_REVISION
  dataset_manifest_sha256: REPLACE_WITH_SHA256
  license_review: REPLACE_WITH_REVIEW_RECORD
deployment:
  helm_chart_version: REPLACE_WITH_VALIDATED_VERSION
  api_schema_version: v1
  rollback_artifact_digest: REPLACE_WITH_SHA256_DIGEST
~~~

## Official references

- [NVIDIA AI Enterprise](https://docs.nvidia.com/ai-enterprise/)
- [Enterprise reference architecture](https://docs.nvidia.com/reference-architectures/enterprise-rag-deployment-guide/enterprise-ra-overview)
- [AI Enterprise licensing](https://docs.nvidia.com/ai-enterprise/planning-resource/licensing-guide/licensing/)
- [GPU Operator](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** capacity, licensing and ownership gaps

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | review procurement, support, workload inventory and owners |
| Development/integration and diagnosis | track utilization, queues, cost and unsupported combinations |
| Mitigation and recovery | phase supply, apply pilot gates and stop criteria |
| Exit and acceptance | validate load, cost, DR and operator acceptance |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
