# NVIDIA Enterprise AI Ecosystem: Technology and Workload Map

[한국어 버전](01-nvidia-ecosystem-overview.ko.md) · [Handbook index](README.md)

## Scope and taxonomy
NVIDIA provides hardware, low-level acceleration, AI frameworks, optimized serving components and enterprise software. They are not interchangeable frameworks. Use the following map to select a layer based on business outcomes instead of installing everything. Documentation baseline: December 2026; check release-specific compatibility and licensing.

| Layer | Technologies | Purpose | Typical language or interface |
|---|---|---|---|
| Hardware | Data center GPUs, DGX/HGX, Jetson | Training, inference, edge | Driver and system APIs |
| Compute | CUDA, cuBLAS, cuDNN, NCCL | Kernels, math, neural nets, collectives | CUDA C++, Python bindings |
| Model development | PyTorch, NeMo, Megatron Core, Transformer Engine | Training and customization | Python |
| Inference | TensorRT, TensorRT-LLM, NIM, Triton, Dynamo | Engine optimization and serving | C++, Python, HTTP/gRPC |
| Data science | RAPIDS cuDF, cuML, cuGraph | DataFrames, ML, graphs | Python, CUDA/C++ |
| Platform | AI Enterprise, NGC, GPU Operator, Container Toolkit, DCGM | Supported stack, images, scheduling, telemetry | YAML, Helm, Linux, APIs |
| Physical AI | Omniverse, OpenUSD, Isaac, PhysicsNeMo, Cosmos | Digital twins, robotics, physics and world models | Python, C++, USD, ROS 2 |
| Vertical | Metropolis/DeepStream, cuOpt, MONAI/BioNeMo, DRIVE | Video analytics, optimization, life sciences, vehicles | SDK/API, Python/C++ |

PyTorch is an independent open-source framework, not an NVIDIA proprietary product. NIM is a packaging and serving approach; Triton is a multi-framework server; TensorRT is a compiler/runtime. AI Enterprise provides supported software and infrastructure components; license and package boundaries vary. Model weights have their own terms.

## Selection logic
- Document assistant: begin with an existing model/API and retrieval; self-host NIM only if cost, privacy, latency or availability justifies it.
- High-volume LLM: benchmark NIM or TensorRT-LLM along with alternatives such as vLLM, compare quality and tokens/second at the same SLO.
- Image classifier: export a trained model, test TensorRT, serve through Triton or an application.
- Tabular ETL: profile CPU first, then try cuDF for large vectorized workloads.
- Manufacturing: combine MES telemetry, Omniverse/OpenUSD and simulation; use Isaac for robotics rather than an LLM alone.
- HPC: choose optimized math libraries before writing custom CUDA kernels.

## Enterprise design criteria
Evaluate data classification, input shape, peak demand, memory footprint, latency (p95/p99), model accuracy, safety, GPU support, operating costs and team capability. Keep baseline CPU/API alternatives; no GPU purchase should precede a workload benchmark. For delivery details see [infrastructure](03-gpu-infrastructure-and-kubernetes.md) and [adoption](12-enterprise-adoption-strategy.md).

## Engineering boundaries
A service contract, model registry, artifact digest, reproducible environment, permissions, observability and rollback are more important than a long vendor tool list. Use the architecture below as a logical map, not a claim every layer must run in the same cluster.

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

~~~mermaid
flowchart TD
  APP[Business applications ERP CRM MES] --> API[API and policy gateway]
  API --> INF[NIM or Triton or TensorRT-LLM]
  TRAIN[NeMo and PyTorch training] --> REG[Model and artifact registry]
  REG --> INF
  DATA[RAPIDS data engineering] --> TRAIN
  TWIN[Omniverse and Isaac] --> SIM[Physical simulation]
  INF --> K[Kubernetes and GPU Operator]
  TRAIN --> K
  SIM --> K
  K --> GPU[CUDA libraries and GPU hardware]
~~~

## Official references

- [NVIDIA AI Enterprise documentation](https://docs.nvidia.com/ai-enterprise/)
- [CUDA programming guide](https://docs.nvidia.com/cuda/cuda-programming-guide/)
- [NeMo documentation](https://docs.nvidia.com/nemo/)
- [Omniverse OpenUSD](https://docs.omniverse.nvidia.com/dev-guide/latest/dev-usd.html)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** driver/runtime incompatibility

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check supported GPU/OS/driver/container matrix |
| Development/integration and diagnosis | compare host and container GPU detection |
| Mitigation and recovery | return to verified digest/driver combination, avoid blind upgrade |
| Exit and acceptance | smoke-test GPU compute and recognition after reboot |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
