# RAPIDS Data Engineering: cuDF, cuML and GPU ETL

[한국어 버전](07-rapids-data-engineering.ko.md) · [Handbook index](README.md)

## When RAPIDS helps
RAPIDS accelerates data workflows with CUDA libraries. cuDF implements GPU DataFrames; cudf.pandas accelerates compatible pandas operations and falls back to CPU for others. cuML implements accelerated ML algorithms; cuGraph handles graph processing. Dask integration can distribute compatible workloads. GPU does not make all Python code faster: transfer, small tables, unsupported operations, storage I/O and memory may dominate.

## Migration process
- Profile existing pandas/Spark/SQL pipeline with representative data volume and types. Identify joins, groupby, feature engineering and model fitting vs I/O.
- Start with cudf.pandas or native cuDF for a contained task; compare nulls, timestamps, categoricals, sort order, precision and join cardinality to CPU baseline.
- Use parquet column selection, predicate pushdown, partitioning, batching and appropriate memory pools. Inspect CPU fallback and spilling; monitor memory and disk.
- Use cuML only for supported estimators; compare evaluation with sklearn and ensure deterministic split and metrics.
- Scale to supported distributed workers only after single-GPU profiling; consider data locality and interconnect.

## Practical data project
Extract authorized aggregate ERP movements; compute warehouse/sku sales and stock turnover without copying personal data. Keep ERP transactions authoritative; GPU analytics results are derived, read-only. The sample uses synthetic quantities and amounts, validates groupby values and demonstrates source/derived distinction. Do not aggregate unlike currencies.

## Repo and library lifecycle
etl/src/{extract,transform,validate}/, schemas/, tests/, notebooks/, jobs/, data/sample/, pyproject.toml, environment.yml or lock file. Pin RAPIDS version and supported Python/CUDA environment using official install selector or release container; avoid mixing packages from incompatible CUDA generations/channels. Pin parquet schema and currency precision. CPU tests validate transformations; GPU integration checks parity and benchmark; CI runs representative sample, larger load tests budgeted separately. CD builds immutable scheduled job image, dry-run staging, compare totals and rollback if schema/quality differs.

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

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

## Official references

- [NVIDIA cuDF](https://developer.nvidia.com/topics/ai/data-science/cuda-x-data-science-libraries/cudf)
- [cuDF pandas accelerator](https://docs.nvidia.com/cudf/26.12/cudf_pandas/index.html)
- [RAPIDS documentation](https://docs.rapids.ai/)
- [cuML API](https://docs.rapids.ai/api/cuml/stable/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** GPU dataframe OOM or unsupported operation

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify dtype, VRAM and CUDA compatibility |
| Development/integration and diagnosis | observe partition sizes, transfers and spill |
| Mitigation and recovery | reduce partitions or choose validated CPU fallback |
| Exit and acceptance | compare same-data aggregates and end-to-end cost |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
