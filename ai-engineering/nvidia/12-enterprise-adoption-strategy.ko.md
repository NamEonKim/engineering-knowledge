# 기업 규모별 NVIDIA 도입 전략 및 개발·운영 체계

[English version](12-enterprise-adoption-strategy.md) · [목차](README.ko.md)

## 규모별 계획 예시
| 임직원 | 시작 구성 | 조직·목표 |
|---|---|---|
| 1~10 | 호스팅 API/임대 GPU/Docker | 앱 개발자·MVP |
| 10~50 | API 또는 검증된 GPU NIM 노드 | 개발자/데이터 책임자·사내 AI |
| 50~300 | 관리형/Private GPU, RAG, IAM | AI·플랫폼 책임자·반복 업무 |
| 300~1,000 | K8s GPU Pool·Operator·Registry·MLOps | 플랫폼/SRE/보안·부서 통합 |
| 1,000~10,000 | 공유 GPU Cluster·학습/추론 거버넌스 | AI 플랫폼 팀 및 제품팀 |
| 10,000+ | 멀티리전·하이브리드·필요 시 DGX/HGX | 대규모 용량·규제·비용 배부 |

이는 법적 기업 분류나 NVIDIA 사용 한계/견적이 아닙니다. 모델 메모리, 사용자 피크, 데이터 보안, 가용성, 네트워크, 운영 역량이 중요합니다.

## 단계별 PoV
Discover: 업무 책임자·현재 비용/오류·기준 KPI. Prepare: 승인 데이터·설계·지원 매트릭스·예산·위험·Sandbox. Explore: API/자체, CPU/GPU, 모델·런타임 비교. Realize: MVP와 CI/CD·동시부하 품질/지연/비용/보안 테스트. Deploy: UAT·Canary·Rollback·Runbook. Run: SLO·FinOps·접근 회전·모델 평가·릴리스·실현 효과. 근거 없는 확장을 금지합니다.

## 언어별 저장소와 라이브러리
| 스택 | 프로젝트 구조 및 의존성 | CI/CD |
|---|---|---|
| Python/PyTorch/NeMo | src/, tests/, pyproject.toml, uv.lock 또는 Hash 제약 | pytest, ruff, mypy, GPU Smoke |
| C++/CUDA/TensorRT | src/, include/, CMakeLists.txt, CMakePresets.json, 필요 시 vcpkg/Conan | 경고·CTest·GPU Sanitizer/Benchmark |
| Java/Spring Boot | src/main, src/test, pom.xml/build.gradle, Wrapper/BOM | Unit/Integration/Contract, 빌드 |
| TypeScript | src/, package.json, lock, tsconfig | Frozen Install, Lint/Types/Test/Build |
| ROS 2 | robot_ws/src, package.xml, CMake/ament, launch | rosdep/colcon, 시뮬레이션, 안전한 HIL |
| 플랫폼 | infra/, charts/, overlays/, policies/, Terraform lock | Plan, Helm Render, Schema, 보안, 승인 |

Monorepo 예시를 아래에 제공합니다. 팀별 독립 릴리스가 필요하면 Polyrepo도 가능합니다. Git에 가중치/비밀/민감 원본/엔진/Terraform State를 넣지 않고 Digest·Provenance·Schema·Manifest를 기록합니다. Branch Protection·CODEOWNERS·PR 리뷰, CI Action 신뢰 SHA 고정, 외부 Fork의 GPU runner/비밀 접근 차단을 권장합니다. Python·OS·Driver·CUDA·Architecture·Framework·Image·Model·Dataset·Chart 호환 매트릭스를 유지합니다.

## RACI 및 릴리스
업무 책임자는 범위/편익, 플랫폼은 용량·드라이버·배포, AI팀은 모델·검증, 데이터 책임자는 원천 접근, 보안팀은 위협/접근, SRE는 SLO/복구, 재무는 실현 절감액을 승인합니다. 품질, 타 사용자 누출 0건, 지연/비용, 복구 및 불변 아티팩트를 Gate로 설정하고 dev→stage→prod 승인 배포를 수행합니다.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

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

## 재현 가능한 빌드 및 라이브러리 업그레이드

승인 버전에서 Lockfile을 생성하고 빌드 정의와 함께 커밋합니다. CI는 Frozen/Locked Install을 사용하며 운영 빌드 중 임의 업데이트를 하지 않습니다. pip는 호환 도구로 전이 의존성 Hash를 생성해 --require-hashes로 설치합니다. Maven BOM 및 Wrapper를 고정하고 의존성 수렴 검증·승인 Artifact Repository를 적용합니다. C++은 CUDA Architecture를 지정한 CMake Preset과 ABI 호환 바이너리 또는 대상별 재빌드를 관리합니다. TypeScript는 하나의 Lockfile과 npm ci(또는 pnpm Frozen)를 사용합니다. ROS는 배포판·OS·메시지 타입·승인 컨테이너/rosdep DB를 맞춥니다. 라이브러리 변경은 별도 PR에서 Lock Diff·CVE·라이선스·계약 영향·Smoke/성능 회귀·마이그레이션·Rollback을 검토합니다. 아래 명령은 프로젝트 설정이 준비된 경우의 예이며 독립 실행 프로젝트가 아닙니다.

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

## 공식 참고 자료

- [NVIDIA AI Enterprise](https://docs.nvidia.com/ai-enterprise/)
- [Enterprise reference architecture](https://docs.nvidia.com/reference-architectures/enterprise-rag-deployment-guide/enterprise-ra-overview)
- [AI Enterprise licensing](https://docs.nvidia.com/ai-enterprise/planning-resource/licensing-guide/licensing/)
- [GPU Operator](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** GPU 용량·라이선스·운영팀 부족

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 조달·지원 계약·워크로드 inventory·책임자 검토 |
| 개발/통합·운영 진단 | GPU 사용률·대기열·비용 및 미지원 조합 추적 |
| 장애 시 완화·복구 | 단계별 공급 계획, PoC 게이트와 중단 기준 적용 |
| 종료 및 검수 | 실제 부하·비용·DR 및 운영자 인수검사 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
