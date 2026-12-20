# AI 모델 학습, NeMo 및 분산 파인튜닝

[English version](04-ai-model-training-and-nemo.md) · [목차](README.ko.md)

## 학습과 적응
사전학습은 대규모 데이터·연산·데이터 거버넌스가 필요합니다. 파인튜닝은 기존 가중치를 특정 업무에 맞추며 SFT는 정답 데이터를, PEFT/LoRA는 일부 파라미터/어댑터를 활용합니다. RAG는 추론 시 최신 지식을 제공하는 방식이지 학습이 아닙니다. 기준 모델·별도 평가셋을 검증합니다.

NeMo Framework는 Python 기반 생성형 AI 모델 학습 도구이며 LLM/멀티모달 모델에서 Megatron Core 및 Transformer Engine을 활용합니다. PyTorch/Lightning 기반이며 NIM 또는 에이전트 프레임워크 자체와 다릅니다.

| 병렬화 | 분할 대상 | 고려점 |
|---|---|---|
| Data/DDP | 프로세스별 미니배치 | Gradient 동기화·가중치 복제 |
| Tensor | 레이어 내부 텐서 | 고속 인터커넥트 |
| Pipeline | 모델 단계 | Bubble·Microbatch |
| Expert | MoE 전문가 | All-to-all 및 부하 불균형 |
| Sharded state | 파라미터·Gradient·Optimizer | 통신·체크포인트 복잡도 |

## 개발 절차
1. 데이터 사용권, 계보, 개인정보 제거, 중복 및 학습/검증/테스트 분리. 평가 누수를 금지합니다.
2. 모델 라이선스, Tokenizer, 정밀도·Context, LoRA 대상, Batch/Accumulation, Optimizer, 학습률을 결정하고 소량 데이터로 loss 감소를 검증합니다.
3. 단일 GPU 기준과 NCCL 멀티 GPU를 비교해 유효 배치·메모리 최고값을 기록합니다. 혼합 정밀도는 정확도와 수치 안정성을 검증합니다.
4. NeMo 레시피·설정, 체크포인트·모델/Tokenizer revision, 이미지 digest 및 패키지를 기록합니다. 버전별 공식 학습 API를 사용합니다.
5. 승인 스토리지에 체크포인트와 지표를 저장하고 중단 후 재개를 테스트합니다. 정확도·환각·안전·편향·응답속도를 비교합니다.
6. 지원 모델·어댑터일 경우 NIM/TensorRT-LLM로 변환 및 서빙합니다.

## 저장소·CI/CD
training/configs/, training/train.py, data/manifest.json, scripts/, evals/, tests/, pyproject.toml, lockfile. 모델 가중치와 실제 데이터는 보호된 모델/객체 저장소에서 관리하고 Git에는 데이터셋 ID와 해시를 보관합니다. CPU 단위 테스트와 단시간 가상 데이터 GPU smoke test를 실행하고 본학습은 별도 예산·체크포인트·승인 트리거로 관리합니다. 모델 카드 및 실험 추적을 기록합니다.

## 실습
아래 코드는 NeMo 자체 API가 아니라 분산 학습의 기초인 PyTorch DDP 예제입니다. 호환 PyTorch/CUDA 컨테이너에서 torchrun으로 실행하며 NCCL은 NVIDIA GPU가 필요합니다. rank와 GPU 매핑을 검사하고 CI에서 무제한 학습을 실행하지 않습니다.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

~~~python
# train.py: torchrun --standalone --nproc-per-node=2 train.py
import os
import torch
import torch.distributed as dist
from torch.nn.parallel import DistributedDataParallel as DDP

def main():
    rank = int(os.environ["LOCAL_RANK"])
    torch.cuda.set_device(rank)
    dist.init_process_group("nccl")
    try:
        torch.manual_seed(7 + rank)
        device = torch.device("cuda", rank)
        model = DDP(torch.nn.Linear(4, 2).to(device), device_ids=[rank])
        opt = torch.optim.AdamW(model.parameters(), lr=0.01)
        for _ in range(20):
            x = torch.randn(32, 4, device=device)
            y = (x[:, 0] > 0).long()
            opt.zero_grad()
            loss = torch.nn.functional.cross_entropy(model(x), y)
            loss.backward()
            opt.step()
        if dist.get_rank() == 0:
            print("final local loss", float(loss.detach()))
    finally:
        dist.destroy_process_group()

if __name__ == "__main__":
    main()
~~~
~~~mermaid
flowchart LR
  D[Curated data] --> S[Train validation test split]
  S --> T[NeMo recipe or PyTorch training]
  T --> C[Checkpoint and experiment tracker]
  C --> E[Held-out evaluation and safety]
  E --> G{Passed gates}
  G -->|Yes| R[Approved model registry]
  G -->|No| T
~~~

## 공식 참고 자료

- [NeMo Framework introduction](https://docs.nvidia.com/nemo-framework/user-guide/latest/nemotoolkit/starthere/intro.html)
- [NeMo documentation](https://docs.nvidia.com/nemo/)
- [NCCL](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/)
- [PyTorch DDP](https://docs.pytorch.org/docs/stable/generated/torch.nn.parallel.DistributedDataParallel.html)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 분산 학습 hang·checkpoint 불일치

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 동일 이미지·데이터 버전·GPU topology·스토리지 용량 검증 |
| 개발/통합·운영 진단 | rank별 step·NCCL 로그·GPU 이용률·checkpoint manifest 비교 |
| 장애 시 완화·복구 | job 중단 후 검증된 checkpoint에서 재개; 데이터 순서·optimizer 상태 보존 |
| 종료 및 검수 | loss/step 연속성과 checkpoint 복원 실험 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
