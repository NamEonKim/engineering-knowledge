# Model Training, NeMo and Distributed Fine-tuning

[한국어 버전](04-ai-model-training-and-nemo.ko.md) · [Handbook index](README.md)

## Training versus adaptation
Pretraining is expensive and requires substantial corpus governance. Fine-tuning adapts existing weights to a target task; supervised fine-tuning uses labeled examples, PEFT/LoRA changes a subset of parameters. RAG supplies fresh knowledge at inference and is not training. Establish a held-out dataset and baseline before increasing GPU capacity.

NeMo Framework provides Python-based generative model training, using Megatron Core and Transformer Engine for large language/multimodal workloads; PyTorch / Lightning are important foundations. NeMo is a family, not the same thing as NIM or an agent framework.

| Parallelism | What it splits | Tradeoff |
|---|---|---|
| Data (DDP) | Mini-batch per process | Gradient synchronization, replicated weights |
| Tensor | Tensor operations inside layers | Fast interconnect required |
| Pipeline | Model stages | Pipeline bubbles, microbatch tuning |
| Expert | Mixture-of-experts routing | All-to-all traffic and imbalance |
| Sharded state | Parameters, gradients, optimizer state | Communication and checkpoint complexity |

## Technical workflow
1. Capture rights, data lineage, PII removal, duplicate checks and train/validation/test split. Avoid evaluation leakage.
2. Choose model license, tokenizer, precision, context, LoRA targets, batch/gradient accumulation, optimizer and learning rate. Test a tiny dataset for loss decrease.
3. Run a fixed-seed baseline on one GPU then benchmark multi-GPU with NCCL, record effective batch and peak VRAM. Mixed precision can reduce memory but requires numerical verification.
4. Record the exact NeMo recipe/config, checkpoint format, model/tokenizer revision, package and image digest; use release-specific NeMo documentation rather than copying an incompatible trainer API.
5. Save checkpoint and metrics to approved storage; test resume after interruption. Compare quality, hallucination, refusal, bias and latency. Promote only approved artifact to registry.
6. Export/serve using a supported NIM or TensorRT-LLM path only if model, adapter and architecture are supported.

## Repo management
training/configs/{base,finetune}.yaml, training/train.py, data/manifest.json, scripts/, evals/, tests/, pyproject.toml, lockfile. Store model weights in access-controlled object/model storage or Git LFS only if approved. Keep dataset IDs and hashes in Git, not private data. Unit tests run on CPU; GPU smoke job uses a tiny synthetic set and short run. Nightly or manually triggered full training is budget-capped, checkpointed and tagged; use experiment tracker and reproducible model card.

## Lab
The original PyTorch example below is an educational precursor to NeMo distributed workflows, not a NeMo API reproduction. Run in a compatible PyTorch/CUDA container. It trains a tiny linear classifier with distributed data parallel; NCCL requires NVIDIA GPUs. Use torchrun on the configured number of GPUs; verify WORLD_SIZE, rank and device binding. Never launch unbounded training in CI.

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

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

## Official references

- [NeMo Framework introduction](https://docs.nvidia.com/nemo-framework/user-guide/latest/nemotoolkit/starthere/intro.html)
- [NeMo documentation](https://docs.nvidia.com/nemo/)
- [NCCL](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/)
- [PyTorch DDP](https://docs.pytorch.org/docs/stable/generated/torch.nn.parallel.DistributedDataParallel.html)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** training hang or incompatible checkpoint

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify identical image/data versions, topology and storage |
| Development/integration and diagnosis | compare per-rank steps, NCCL logs, utilization and manifest |
| Mitigation and recovery | stop and resume verified checkpoint with data order and optimizer state |
| Exit and acceptance | verify loss-step continuity and restore drill |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
