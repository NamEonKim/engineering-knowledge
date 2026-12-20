# NVIDIA NIM: 모델 배포 및 API 개발

[English version](05-nim-and-llm-deployment.md) · [목차](README.ko.md)

## NIM의 역할
NIM은 지원 모델을 최적화된 추론 마이크로서비스 형태로 제공합니다. 품질·처리량·운영 요건에 맞을 때 사용합니다. API Catalog 호스팅과 NGC 자체 배포는 데이터 위치·사용권·인프라 책임이 다릅니다. 가중치·컨테이너·기업 지원은 별도 조건일 수 있으며 현재 일부 공개 NIM에는 NGC 키가 필요하지 않지만 gated 모델/Production Branch는 인증이 필요할 수 있습니다.

## 자체 배포 실습
정확한 NIM 릴리스의 지원 GPU·VRAM·드라이버·모델 프로파일·디스크 캐시·런타임·자격증명을 확인합니다. 모델별 이미지와 태그를 공식 카탈로그에서 선택합니다. 쓰기 가능한 캐시를 최소권한으로 연결하고 로컬 접속만 열어 Health 및 모델 ID를 확인합니다. Model-free NIM은 설정 방식이 달라 해당 버전 가이드를 따라야 합니다.

## API 및 운영 설계
아래 클라이언트는 지원 LLM NIM의 OpenAI 호환 API로 모델 목록을 읽고 가상 요청을 보냅니다. API Gateway에서 TLS·인증·Rate Limit·요청 크기·개인정보 필터·Timeout·Correlation ID·관측을 적용합니다. 인증 없는 서비스를 인터넷에 노출하지 않습니다. Embedding/Reranking API는 별도 서비스일 수 있고 모든 NIM에 채팅 API가 있지는 않습니다.

| 항목 | 지표 |
|---|---|
| 모델 | 기준 대비 품질·안전 |
| Profile/정밀도 | VRAM·처리량·정확도 |
| Streaming | TTFT·토큰 간 지연 |
| 확장 | 큐 시간·p95·성공 요청 비용 |
| 상태 | 다운로드/적재 후 readiness, 실행 중 liveness |

## Git과 CI/CD
services/inference/{src,tests}/, deploy/nim/, configs/models.yaml, evals/, Dockerfile, pyproject.toml 및 lockfile. 이미지 digest/모델 revision/profile/tokenizer/API schema/라이선스/캐시를 기록합니다. 키는 환경변수·Vault에서 주입합니다. CI는 Mock 응답·Schema/Timeout/Error·스캔·GPU Smoke 테스트를 포함합니다. CD는 readiness부터 확인하고 Canary 품질/SLO를 검증하며 모델과 이미지를 함께 롤백합니다. 지원 환경에서 NIM Operator를 적용합니다.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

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

## 공식 참고 자료

- [NIM LLM/VLM quickstart](https://docs.nvidia.com/nim/large-language-models/get-started/quickstart)
- [Prerequisites](https://docs.nvidia.com/nim/large-language-models/get-started/prerequisites)
- [NIM Operator](https://docs.nvidia.com/nim-operator/latest/)
- [NVIDIA AI Enterprise support](https://docs.nvidia.com/ai-enterprise/planning-resource/support-guide/overview/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 모델 다운로드/초기화 실패·긴 cold start

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 모델 접근권한·캐시 공간·GPU 용량·이미지 호환 확인 |
| 개발/통합·운영 진단 | startup 로그, readiness, GPU memory, 다운로드 오류 확인 |
| 장애 시 완화·복구 | warm replica 유지, 검증된 이미지로 트래픽 복귀 |
| 종료 및 검수 | 실제 입력 smoke test, TTFT·p95·오류율 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
