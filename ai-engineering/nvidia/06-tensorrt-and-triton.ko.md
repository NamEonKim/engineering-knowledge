# TensorRT, TensorRT-LLM, Triton 및 Dynamo: 운영 추론

[English version](06-tensorrt-and-triton.md) · [목차](README.ko.md)

## 추론 계층 구분
| 기술 | 목적 | 인터페이스 |
|---|---|---|
| TensorRT | 학습 모델 최적화 엔진으로 컴파일 | C++/Python, trtexec |
| TensorRT-LLM | LLM 특화 스케줄·KV 캐시·병렬화 | Python/CLI/API |
| Triton | 여러 프레임워크 모델 서빙 및 배칭 | HTTP/gRPC, 모델 저장소 |
| NIM | 사전 패키징 모델 서비스 | 모델별 HTTP API |
| Dynamo | 분산 추론 라우팅·오케스트레이션 | 릴리스별 서비스 |

엔진은 버전·하드웨어·설정에 의존할 수 있어 이식성을 가정하지 말고 필요 시 재빌드합니다. FP32/FP16/INT8/FP8 등 지원 정밀도를 품질과 함께 검증합니다. 양자화의 품질 손실·Calibration·KV Cache·Context 및 동시요청을 고려합니다.

## 개발 절차
1. PyTorch 등에서 지원 ONNX 형태로 Export 후 동적 크기 및 수치 일치를 검증합니다.
2. 호환 TensorRT 환경에서 trtexec를 확인합니다. pip wheel만으로 CLI가 설치되지 않을 수 있습니다.
3. Triton 모델 저장소에 모델 버전과 config.pbtxt의 backend, 입출력 타입·배치를 정의하고 모델 metadata/readiness로 테스트합니다.
4. 무상태 모델의 Dynamic Batching을 실제 동시성에서 조절합니다. 큐 지연과 처리량이 상충할 수 있으며 상태 모델은 별도 스케줄러가 필요합니다. LLM inflight batching과 KV cache를 구분합니다.
5. TensorRT-LLM의 공식 컨테이너 및 trtllm-serve로 지원 모델을 서빙하고 필요 시 Dynamo 분산 런타임을 평가합니다.

## 저장소 및 배포
models/classifier/{config.pbtxt,1/model.onnx}, exports/, benchmarks/, deploy/, src/clients/, tests/. 엔진·가중치는 아티팩트 저장소에 두고 GPU 아키텍처·TRT/CUDA·입력 Shape·모델 Hash·빌드 인수로 식별합니다. 서빙 이미지와 Client SDK를 고정하고 CI에서 Export 수치 일치, 모델 로딩, 잘못된 Shape, 배치·지연, 보안 검사를 수행합니다. CD에서 신규/기존 버전을 병행하고 부하 테스트 후 승격하며 롤백 가능한 엔진과 모델을 유지합니다.

## 성능 검증
p50/p95/p99, 동등 품질의 처리량, 메모리·큐 시간, TTFT 및 토큰 간 지연을 측정합니다. 워밍업, 입출력 길이, 동시성, 모델 버전, 정밀도를 기록하고 품질/지연 없는 최대 TPS를 의사결정에 사용하지 않습니다.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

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

## 가상 모델 Export

Triton 실습용 가상 모델을 models/classifier/1/model.onnx로 복사합니다. 실제 학습 가중치는 승인 후 사용합니다. TensorRT에서 동적 배치를 컴파일할 경우 FEATURES의 min/opt/max shape을 설정합니다. 앞선 고정 Shape CLI 예제는 고정 입력 ONNX 모델을 가정합니다.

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

## 공식 참고 자료

- [TensorRT docs](https://docs.nvidia.com/deeplearning/tensorrt/latest/index.html)
- [Build first engine](https://docs.nvidia.com/deeplearning/tensorrt/latest/getting-started/build-your-first-engine.html)
- [TensorRT-LLM quickstart](https://nvidia.github.io/TensorRT-LLM/quick-start-guide.html)
- [Triton batchers](https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/batcher.html)
- [Dynamo Triton backend](https://docs.nvidia.com/dynamo/dev/knowledge-base/modular-components/backends/triton/overview)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 엔진 비호환·dynamic shape 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 빌드/서빙 GPU·TensorRT 버전 및 model config 비교 |
| 개발/통합·운영 진단 | Triton model readiness 및 shape·dtype·batch 오류 확인 |
| 장애 시 완화·복구 | 타깃 환경에서 엔진 재빌드 또는 이전 model version 복귀 |
| 종료 및 검수 | CPU/기준 모델과 수치·부하·메모리 비교 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
