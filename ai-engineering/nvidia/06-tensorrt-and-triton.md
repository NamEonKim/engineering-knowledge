# TensorRT, TensorRT-LLM, Triton and Dynamo: Production Inference

[한국어 버전](06-tensorrt-and-triton.ko.md) · [Handbook index](README.md)

## Distinguish the serving stack
| Technology | Purpose | Interface |
|---|---|---|
| TensorRT | Compile trained network to optimized engine | C++/Python, trtexec |
| TensorRT-LLM | Optimize LLM inference with specialized scheduling/cache/parallelism | Python/CLI, supported APIs |
| Triton | Serve multiple model frameworks, instance groups, batching | HTTP/gRPC, model repository |
| NIM | Pre-packaged optimized model services | Model-specific HTTP APIs |
| Dynamo | Distributed inference routing/orchestration with supported runtimes | Release-specific distributed services |

An engine compiled for a particular version, configuration and hardware may not be portable to another GPU or runtime; verify support and rebuild when required. Compare FP32/FP16/INT8/FP8 and other supported modes against task quality. Calibration and quantization do not guarantee acceptable quality. KV cache and input/output tokens affect LLM capacity; use correct context and concurrency when benchmarking.

## Implementation steps
1. Export a tested model from PyTorch to ONNX as supported; verify numerical parity including dynamic dimensions.
2. Install a compatible TensorRT environment with trtexec; pip package alone may not include the CLI. Build engine for target shapes and run a benchmark.
3. For Triton, organize a model repository with version numbers and config.pbtxt specifying backend, input/output types and batch dimensions. Validate with model metadata and readiness endpoint.
4. Tune dynamic batching for stateless models: measure throughput vs queue delay at real concurrency. Stateful model workflows require their appropriate scheduler. LLM inflight batching and KV cache are different from basic Triton dynamic batching.
5. For LLMs, use a tested TensorRT-LLM release/container and trtllm-serve; choose supported model and precision. Distributed deployments may evaluate Dynamo where required.

## Repo and CI
models/classifier/{config.pbtxt,1/model.onnx}, exports/, benchmarks/, deploy/, src/clients/, tests/. Engine binary and model weights go to artifact storage, not normal Git. Version engine with GPU architecture, TRT/CUDA versions, batch/shape profile, model hash, build parameters. Pin serving image and Python client SDK. CI verifies export parity, loads model, tests invalid shape, batch and latency, scans artifact; CD stages old and new versions and promotes after load test. Keep previous engine and model compatible, never silently substitute model versions.

## Benchmark methodology
Compare p50/p95/p99, throughput at equal quality, GPU memory, queue time, TTFT and inter-token latency for LLM. Record warm-up, input/output lengths, concurrency, model version, precision and runtime; avoid reporting maximum tokens/sec without latency and quality.

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

~~~bash
# Fixed-shape ONNX model lab. For dynamic shapes set optimization profiles.
trtexec --onnx=classifier.onnx --saveEngine=classifier.plan
trtexec --loadEngine=classifier.plan
# LLM-specific example; requires approved release, weights and compatible GPU.
trtllm-serve "$MODEL_ID" --host 127.0.0.1 --port 8000
~~~
~~~protobuf
# models/classifier/config.pbtxt
# Assumes ONNX graph with input FEATURES [batch,4], output LOGITS [batch,2].
name: "classifier"
backend: "onnxruntime"
max_batch_size: 8
input [{ name: "FEATURES" data_type: TYPE_FP32 dims: [4] }]
output [{ name: "LOGITS" data_type: TYPE_FP32 dims: [2] }]
dynamic_batching { max_queue_delay_microseconds: 1000 }
~~~
~~~python
# triton client lab: tritonclient[http], numpy; model and names must match.
import numpy as np
import tritonclient.http as http
client = http.InferenceServerClient(url="localhost:8000")
assert client.is_model_ready("classifier")
x = np.array([[1, 2, 3, 4]], dtype=np.float32)
inp = http.InferInput("FEATURES", x.shape, "FP32")
inp.set_data_from_numpy(x)
response = client.infer("classifier", [inp],
                        outputs=[http.InferRequestedOutput("LOGITS")])
assert response.as_numpy("LOGITS").shape == (1, 2)
~~~

## Synthetic model export

Export this synthetic model to models/classifier/1/model.onnx for the Triton lab; use real trained weights only after approval. For TensorRT dynamic-batch compilation, configure min/opt/max shapes for FEATURES; the earlier fixed-shape CLI example assumes a fixed-shape ONNX model.

~~~python
# export_classifier.py: use a tested torch + onnx environment.
import torch
model = torch.nn.Linear(4, 2).eval()
dummy = torch.zeros(1, 4)
torch.onnx.export(model, dummy, "classifier.onnx",
    input_names=["FEATURES"], output_names=["LOGITS"],
    dynamic_axes={"FEATURES": {0: "batch"}, "LOGITS": {0: "batch"}},
    opset_version=17, dynamo=False)
# This synthetic export has untrained weights; it tests serving mechanics only.
~~~

## Official references

- [TensorRT docs](https://docs.nvidia.com/deeplearning/tensorrt/latest/index.html)
- [Build first engine](https://docs.nvidia.com/deeplearning/tensorrt/latest/getting-started/build-your-first-engine.html)
- [TensorRT-LLM quickstart](https://nvidia.github.io/TensorRT-LLM/quick-start-guide.html)
- [Triton batchers](https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/batcher.html)
- [Dynamo Triton backend](https://docs.nvidia.com/dynamo/dev/knowledge-base/modular-components/backends/triton/overview)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** engine incompatibility and dynamic-shape failure

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | compare build/serve GPU, TensorRT and model config |
| Development/integration and diagnosis | inspect model readiness, shape, dtype and batch errors |
| Mitigation and recovery | rebuild for target or restore previous model version |
| Exit and acceptance | compare numeric results, load and memory against reference |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
