# CUDA 및 GPU 프로그래밍: 개발 실무

[English version](02-cuda-and-gpu-programming.md) · [목차](README.ko.md)

## GPU 실행 및 메모리
GPU는 다수의 스레드를 블록 및 그리드로 묶어 병렬 처리합니다. Warp 실행, 연속적인 메모리 접근, 불필요한 호스트↔GPU 복사 감소가 핵심입니다. CPU는 직렬 처리와 오케스트레이션을 수행하며 전역 메모리·대역폭·레지스터·공유메모리가 제한 요소가 될 수 있습니다.

| 라이브러리 | 목적 | 사용 |
|---|---|---|
| cuBLAS | 행렬/벡터 연산 | 선형대수 |
| cuDNN | 딥러닝 기본 연산 | 학습/추론 |
| NCCL | GPU 집단통신 | All-reduce, Broadcast |
| CUDA Runtime | 메모리 및 실행 API | C++ 커널 |
| CuPy | NumPy 유사 GPU 배열 | 벡터화 Python |
| CUDA Python | Python GPU 제어 | 고급 워크플로 |

## 개발 환경
지원 매트릭스로 OS·드라이버·툴킷·프레임워크 조합을 선정합니다. nvidia-smi의 CUDA 버전은 드라이버 지원 수준이지 툴킷 설치 증거가 아닙니다. CUDA C++ 컴파일 시 nvcc 버전도 확인합니다. PyTorch Wheel/컨테이너는 필요한 런타임 라이브러리를 포함할 수 있으므로 호스트 드라이버 호환을 우선 확인합니다.

Python은 CuPy/PyTorch로 시작하고 병목이 확인된 경우만 커널을 작성합니다. C++은 CMake/nvcc로 지원 아키텍처를 지정하고 Python 바인딩이 필요하면 wheel/shared library를 구성합니다. 비연속 배열 및 메모리 부족 시 동작을 테스트합니다.

## 저장소와 라이브러리
src/kernels/*.cu, include/, bindings/, tests/, benchmarks/, CMakeLists.txt, pyproject.toml을 사용합니다. 컴파일러·툴킷·드라이버 제약·wheel·컨테이너 digest·compute capability를 기록합니다. CPU CI에서 정적 검사·단위 테스트, 전용 GPU runner에서 수치 일치·sanitizer·성능을 검증합니다. 오류 해결을 위해 무작정 CUDA를 중복 설치하지 않습니다.

## 실습
가상 배열에서 NumPy 결과와 비교하고 워밍업·동기화 후 측정합니다. 아래는 GPU 메모리에 이미 있는 배열의 연산만 측정하므로 할당·PCIe 복사는 별도 측정합니다. GPU 메모리를 넘으면 청크 처리를 시험하고 작은 벤치마크를 실제 비용 절감으로 해석하지 않습니다. Nsight Systems/Compute로 병목을 분석합니다.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

~~~bash
nvidia-smi
nvcc --version # only when a compiler/toolkit is installed
~~~
~~~cpp
// vector_add.cu: compile with nvcc -O2 vector_add.cu -o vector_add
#include <cuda_runtime.h>
#include <cstdio>
#include <cstdlib>
#define CHECK(call) do { cudaError_t e=(call); if(e!=cudaSuccess) {  std::fprintf(stderr,"%s\n",cudaGetErrorString(e)); std::exit(1); } } while(0)
__global__ void add(const float* a,const float* b,float* c,int n) {
  int i=blockIdx.x*blockDim.x+threadIdx.x;
  if(i<n) c[i]=a[i]+b[i];
}
int main() {
  constexpr int n=4; float a[n]={1,2,3,4}, b[n]={4,3,2,1}, c[n];
  float *da,*db,*dc;
  CHECK(cudaMalloc((void**)&da,sizeof(a)));
  CHECK(cudaMalloc((void**)&db,sizeof(b)));
  CHECK(cudaMalloc((void**)&dc,sizeof(c)));
  CHECK(cudaMemcpy(da,a,sizeof(a),cudaMemcpyHostToDevice));
  CHECK(cudaMemcpy(db,b,sizeof(b),cudaMemcpyHostToDevice));
  add<<<1,32>>>(da,db,dc,n);
  CHECK(cudaGetLastError());
  CHECK(cudaMemcpy(c,dc,sizeof(c),cudaMemcpyDeviceToHost));
  for(float v:c) if(v!=5) return 2;
  CHECK(cudaFree(da)); CHECK(cudaFree(db)); CHECK(cudaFree(dc));
  return 0;
}
~~~
~~~python
import numpy as np
import cupy as cp
from time import perf_counter
x = np.arange(1_000_000, dtype=np.float32)
g = cp.asarray(x)
_ = g * 2
cp.cuda.Stream.null.synchronize()
t = perf_counter()
y = g * 2
cp.cuda.Stream.null.synchronize()
print("resident GPU operation seconds", perf_counter() - t)
np.testing.assert_allclose(cp.asnumpy(y), x * 2)
~~~

## 공식 참고 자료

- [CUDA programming guide](https://docs.nvidia.com/cuda/cuda-programming-guide/)
- [CUDA Python introduction](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/intro-to-cuda-python.html)
- [Multi-GPU systems](https://docs.nvidia.com/cuda/cuda-programming-guide/03-advanced/multi-gpu-systems.html)
- [NCCL docs](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** CUDA OOM·잘못된 커널 결과

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | nvidia-smi, nvcc --version 및 compute capability 확인 |
| 개발/통합·운영 진단 | CPU 기준값과 비교; 동기화 위치, peak allocated memory와 sanitizer 결과 확인 |
| 장애 시 완화·복구 | 배치·청크 축소, 오류 커널 이전 버전 복원 |
| 종료 및 검수 | 허용 오차·메모리·동기화 포함 latency 측정 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
