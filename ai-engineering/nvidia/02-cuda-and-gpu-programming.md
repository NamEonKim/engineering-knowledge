# CUDA and GPU Programming: Development Workflow

[한국어 버전](02-cuda-and-gpu-programming.ko.md) · [Handbook index](README.md)

## GPU execution and memory
A GPU runs many threads concurrently, grouped into blocks and grids. Warp-level execution, memory coalescing and avoiding unnecessary host-device transfers are important. CPU is still responsible for orchestration and serial work. Global memory capacity, bandwidth, register pressure and shared memory can limit real performance.

| Library | Purpose | Preferred use |
|---|---|---|
| cuBLAS | Matrix/vector math | Dense linear algebra |
| cuDNN | Deep-learning primitives | Training and inference framework |
| NCCL | GPU collectives | All-reduce, broadcast across GPUs |
| CUDA Runtime | Device/thread/memory APIs | Custom C++ kernels |
| CuPy | NumPy-like GPU arrays | Vectorized Python |
| CUDA Python | Python GPU control and libraries | Advanced direct CUDA workflows |

## Development workflow
Choose a supported operating system, GPU driver and toolkit/framework combination from the matrix. Confirm GPU availability with nvidia-smi. A PyTorch wheel or container can include its CUDA runtime dependencies; the host driver must be compatible. The CUDA version shown by nvidia-smi is the driver's supported CUDA level, not proof the toolkit is installed. Check nvcc --version only if compiling CUDA C++.

Python developers should start with CuPy or PyTorch and avoid custom kernels unless profiling identifies a specific bottleneck. C++ developers use CMake and nvcc; select supported compute targets, build a wheel/shared library if exposing functionality through Python, and test device allocation failures and non-contiguous shapes.

## Repository and dependency management
Maintain src/kernels/*.cu, include/, bindings/, tests/, benchmarks/, CMakeLists.txt and pyproject.toml. Pin compiler, toolkit, driver constraints, wheel and container digests; record compute capability. CI uses CPU syntax/unit checks and an isolated labeled GPU runner for numerical parity, sanitizer and benchmark tests. Avoid installing an arbitrary system CUDA toolkit just because a Python package reports an error.

## Lab
Use synthetic vectors, validate NumPy parity, warm up and synchronize before timing. The sample measures resident data only, not allocation or PCIe transfer time: benchmark end-to-end separately. Test arrays that exceed device memory and switch to chunked processing; avoid a small benchmark being used as a business savings claim. Use Nsight Systems/Compute when authorized to inspect kernels and transfers.

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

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

## Official references

- [CUDA programming guide](https://docs.nvidia.com/cuda/cuda-programming-guide/)
- [CUDA Python introduction](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/intro-to-cuda-python.html)
- [Multi-GPU systems](https://docs.nvidia.com/cuda/cuda-programming-guide/03-advanced/multi-gpu-systems.html)
- [NCCL docs](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** CUDA OOM or incorrect kernel result

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check nvidia-smi, nvcc and compute capability |
| Development/integration and diagnosis | compare CPU oracle, synchronization, peak memory and sanitizer output |
| Mitigation and recovery | reduce batch/chunk size, restore previous kernel |
| Exit and acceptance | validate tolerance, memory and synchronized latency |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
