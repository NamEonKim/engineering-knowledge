# RAPIDS 데이터 엔지니어링: cuDF, cuML 및 GPU ETL

[English version](07-rapids-data-engineering.md) · [목차](README.ko.md)

## RAPIDS의 역할
cuDF는 GPU DataFrame, cudf.pandas는 지원 연산의 GPU 가속 및 미지원 연산 CPU fallback, cuML은 ML 알고리즘, cuGraph는 그래프 처리입니다. Dask 연동은 지원 분산 워크로드를 확장합니다. 작은 데이터·복사·스토리지 I/O·미지원 연산·메모리 병목 때문에 GPU가 항상 빠르지 않습니다.

## 이전 전략
- 기존 pandas/Spark/SQL 파이프라인의 실제 데이터 크기와 타입을 측정하고 Join/Groupby/Feature/학습과 I/O를 구분합니다.
- cudf.pandas 또는 cuDF의 제한된 업무부터 시작하고 Null, Timestamp, 정렬, 범주, 정밀도 및 Join cardinality를 CPU 기준과 비교합니다.
- Parquet 컬럼 선택·필터·파티션·배치·메모리 풀을 활용하고 CPU fallback·Spill·메모리·디스크를 관측합니다.
- 지원되는 cuML 모델만 적용하고 sklearn과 동일한 분할 및 지표로 검증합니다.
- 단일 GPU 결과를 검증한 후 분산 처리와 데이터 위치/인터커넥트를 고려합니다.

## ERP 데이터 실습
승인된 가상 재고 이동에서 창고 및 SKU별 수량·매출을 분석하고 원천 거래는 ERP에 유지합니다. GPU 결과는 읽기용 파생 데이터입니다. 개인정보는 수집하지 않고 다른 통화를 함부로 합산하지 않습니다. 아래 그룹 연산을 CPU 결과와 대사합니다.

## Git·라이브러리·배포
etl/src/{extract,transform,validate}/, schemas/, tests/, notebooks/, jobs/, data/sample/, pyproject.toml, environment.yml 또는 lockfile. 공식 설치 Selector/릴리스 컨테이너에서 RAPIDS·Python·CUDA 조합을 고정하고 다른 CUDA 세대 및 패키지 채널을 무분별하게 혼합하지 않습니다. Parquet schema 및 통화 정밀도를 고정합니다. CPU 변환 테스트와 GPU 수치 일치 및 성능 테스트를 진행하며 대규모 부하는 별도 예산으로 실행합니다. 이미지 불변 배포 → staging dry-run → 원천 대사 → 이상 시 롤백.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

~~~python
import pandas as pd
import cudf
rows = {"warehouse":["A","A","B"], "sku":["X","X","X"],
        "units":[2,3,4], "amount_krw":[2000,3000,4000]}
cpu = pd.DataFrame(rows)
gpu = cudf.DataFrame(rows)
keys = ["warehouse","sku"]
expected = cpu.groupby(keys)[["units","amount_krw"]].sum().sort_index()
actual = gpu.groupby(keys)[["units","amount_krw"]].sum().to_pandas().sort_index()
pd.testing.assert_frame_equal(actual, expected, check_dtype=False)
assert int(actual["amount_krw"].sum()) == 9000
~~~
~~~bash
# pandas accelerator mode; use a release that supports target Python/CUDA.
python -m cudf.pandas etl.py
~~~
~~~mermaid
flowchart LR
  ERP[Authorized ERP export] --> P[Partitioned parquet]
  P --> G[cuDF transform]
  G --> V[CPU parity and reconciled totals]
  V --> M[cuML optional forecasting]
  V --> BI[Governed BI dataset]
~~~

## 공식 참고 자료

- [NVIDIA cuDF](https://developer.nvidia.com/topics/ai/data-science/cuda-x-data-science-libraries/cudf)
- [cuDF pandas accelerator](https://docs.nvidia.com/cudf/26.12/cudf_pandas/index.html)
- [RAPIDS documentation](https://docs.rapids.ai/)
- [cuML API](https://docs.rapids.ai/api/cuml/stable/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** GPU dataframe OOM·지원하지 않는 연산

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 데이터 dtype·VRAM·CUDA 호환 확인 |
| 개발/통합·운영 진단 | partition별 크기와 CPU/GPU 전송·spill 관찰 |
| 장애 시 완화·복구 | partition 축소, 검증된 CPU fallback 선택 |
| 종료 및 검수 | 동일 데이터 집계 결과·전체 실행비용 비교 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
