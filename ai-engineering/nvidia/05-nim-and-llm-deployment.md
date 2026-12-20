# NVIDIA NIM: Model Deployment and API Engineering

[한국어 버전](05-nim-and-llm-deployment.ko.md) · [Handbook index](README.md)

## What NIM is
NIM packages supported models as optimized inference microservices. Use it when a supported model/runtime profile meets quality, throughput and operational requirements. API Catalog hosted endpoints and self-hosted NGC containers have different data, entitlement and infrastructure responsibilities. Model weights, containers and enterprise production support may have separate terms; current eligible public NIMs may not require an NGC key, while gated models and production branch images may require credentials.

## Self-hosted development
Check prerequisites for the exact NIM release, supported GPU/VRAM, driver, model profile, disk cache, container runtime and credentials. For a model-specific container, obtain its exact approved image/tag from the catalog. Mount a writable cache with minimum permissions, bind local development to localhost, and verify health and served model ID. Model-free NIMs have a different configuration contract; follow their release guide rather than using the sample unchanged.

## API and platform design
The sample client uses the OpenAI-compatible interface exposed by supported LLM NIMs. It reads the served model ID and sends synthetic data. Put TLS, user authentication, rate limiting, request size, privacy filtering, timeout, correlation IDs and observability in an API gateway. Never expose an unauthenticated local NIM to the internet. Use separate embedding/reranking services when needed; not all NIMs implement chat.

| Decision | Measure |
|---|---|
| Model | Task accuracy and safety vs baseline |
| Profile/precision | VRAM, throughput, quality |
| Streaming | TTFT and inter-token latency |
| Scale | Queue duration, p95, cost per successful request |
| Health | Readiness after download/load; liveness during execution |

## Repo, dependencies and CI/CD
services/inference/{src,tests}/, deploy/nim/, configs/models.yaml, evals/, Dockerfile, pyproject.toml and lockfile. Record image digest, exact model revision, profile, tokenizer, API schema, license and cache policy. Use environment variables or secret manager, not repository keys. CI mocks API responses, runs schema/timeout/error tests, scans image, then authorized GPU smoke tests actual model list, basic completions and capacity. CD establishes readiness before traffic, starts with canary, promotes only quality and SLO passes, rolls back model and image together. Kubernetes NIM Operator may manage deployment where supported; see [infrastructure](03-gpu-infrastructure-and-kubernetes.md).

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

~~~bash
# Set NIM_IMAGE to a validated model-specific image including its version/digest.
# Provide registry/model credentials using the official release instructions.
mkdir -p "$HOME/.cache/nim-lab"
docker run --rm --gpus all -p 127.0.0.1:8000:8000   -e NGC_API_KEY -v "$HOME/.cache/nim-lab:/opt/nim/.cache"   "$NIM_IMAGE"
# In another terminal:
curl --fail http://127.0.0.1:8000/v1/models
~~~
~~~python
# client.py: dependency openai, lock a tested version.
import os
from openai import OpenAI
client = OpenAI(base_url=os.getenv("NIM_BASE_URL", "http://127.0.0.1:8000/v1"),
                api_key=os.getenv("NIM_API_KEY", "local-not-secret"),
                timeout=30.0, max_retries=0)
models = client.models.list().data
if not models:
    raise RuntimeError("No served models")
r = client.chat.completions.create(
    model=models[0].id,
    messages=[{"role":"user","content":"Explain stock reconciliation in one sentence."}],
    max_tokens=80, temperature=0
)
print(r.choices[0].message.content)
~~~
~~~mermaid
flowchart LR
  U[Authorized client] --> GW[TLS authenticated gateway and quotas]
  GW --> N[NIM inference replicas]
  N --> V[Model cache and approved artifact]
  N --> GPU[Supported GPU]
  N --> M[Metrics and traces]
  M --> S[Scaling and alerts]
~~~

## Official references

- [NIM LLM/VLM quickstart](https://docs.nvidia.com/nim/large-language-models/get-started/quickstart)
- [Prerequisites](https://docs.nvidia.com/nim/large-language-models/get-started/prerequisites)
- [NIM Operator](https://docs.nvidia.com/nim-operator/latest/)
- [NVIDIA AI Enterprise support](https://docs.nvidia.com/ai-enterprise/planning-resource/support-guide/overview/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** model load failure and cold start

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify model entitlement, cache, GPU capacity and image compatibility |
| Development/integration and diagnosis | inspect startup logs, readiness, GPU memory and downloads |
| Mitigation and recovery | retain warm replica and route to verified image |
| Exit and acceptance | smoke test input and verify TTFT, p95 and errors |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
