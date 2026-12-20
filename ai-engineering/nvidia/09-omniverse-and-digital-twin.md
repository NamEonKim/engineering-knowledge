# Omniverse, OpenUSD and Industrial Digital Twins

[한국어 버전](09-omniverse-and-digital-twin.ko.md) · [Handbook index](README.md)

## Business purpose
A digital twin is a model of a real or planned physical system that supports simulation and operational insight. It is not merely a 3D visualization, and simulation accuracy requires calibration against actual sensors and engineering models. Omniverse libraries/SDKs and Kit enable OpenUSD-centered applications, extensions and industrial workflows; OpenUSD is an interoperable scene description standard, not a simulation solver. Existing customer deployments vary by version and product.

## Architecture and data ownership
| Input | Owner | Twin use |
|---|---|---|
| CAD/PLM | Engineering | Geometry/configuration |
| MES/WMS | Manufacturing/logistics | Work order and movement |
| IoT/SCADA | OT | Sensor state, time series |
| ERP | Finance/planning | Material supply, costing, order |
| Physics solver | Engineering | Validated thermal/mechanical model |
| OpenUSD assets | Digital twin team | Scene composition, variants |

Use stable asset IDs and coordinate units, reference CAD versions, separate geometry from live telemetry, map simulation state to timestamps and preserve lineage. Validate sensor precision, scene scale and physics parameters. Network-segment OT; prefer historian or read-only broker instead of direct PLC writes. Visualize predictive results as estimates, not measured state.

## Implementation
1. Select a bottleneck: line layout, AGV congestion, energy/thermal analysis or equipment downtime.
2. Import CAD/URDF and build a reference USD scene. Assign units, axes, collision materials and object identifiers. Confirm geometry and physical dimensions with engineering.
3. Connect sanitized read-only telemetry; replay historical data at known timestamps. Use validated physics or PhysicsNeMo surrogate where appropriate; train on representative solver data and verify against held-out operating points.
4. Compare baseline and virtual alternatives (throughput, collisions, temperature, travel time, energy). Test discrepancies and decide only after physical validation.
5. Deploy visualization to approved viewers, version assets and integrate KPI events to MES/ERP via API.

## Repo and library management
twin/assets/{geometry,materials,scenes}/, extensions/, telemetry/, schemas/, tests/, docs/, pipelines/. Keep large USD textures/binaries in artifact or asset storage/Git LFS as approved; Git tracks source layers, manifests, IDs and extension code. Pin OpenUSD/Kit SDK, extensions, physics library and GPU driver to a validated release; do not combine incompatible plugin versions. Python and C++ are common; validate pxr import in the same USD distribution. CI checks asset paths, schema, units, missing references and Python extension tests; authorized GPU runner renders a known scene and validates simulation tolerances. CD publishes immutable asset/extension versions after engineering sign-off.

## Lab
Create a simple OpenUSD cube representing a station (not a physically accurate twin). Use the official USD Python bindings from a supported distribution. Reopen and verify prim and units. Actual Omniverse app runtime, live connector and physics require their release-specific setup.

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

~~~python
from pxr import Usd, UsdGeom
stage = Usd.Stage.CreateNew("station.usda")
UsdGeom.SetStageMetersPerUnit(stage, 1.0)
UsdGeom.SetStageUpAxis(stage, UsdGeom.Tokens.z)
root = UsdGeom.Xform.Define(stage, "/Factory")
stage.SetDefaultPrim(root.GetPrim())
station = UsdGeom.Cube.Define(stage, "/Factory/StationA")
station.CreateSizeAttr(1.0)
stage.GetRootLayer().Save()
reopened = Usd.Stage.Open("station.usda")
assert reopened.GetPrimAtPath("/Factory/StationA").IsValid()
assert UsdGeom.GetStageMetersPerUnit(reopened) == 1.0
~~~
~~~mermaid
flowchart LR
  CAD[CAD and PLM] --> USD[Versioned OpenUSD scene]
  MES[MES and IoT historian] --> MAP[Read-only telemetry mapping]
  MAP --> USD
  USD --> SIM[Simulation and validated physics]
  SIM --> KPI[Measured vs predicted KPI]
  KPI --> ENG[Engineering review]
  ENG --> ERP[Approved ERP planning update]
~~~

## Official references

- [Omniverse OpenUSD developer guide](https://docs.omniverse.nvidia.com/dev-guide/latest/dev-usd.html)
- [Omniverse documentation](https://docs.omniverse.nvidia.com/)
- [Foxconn digital twins](https://www.nvidia.com/en-us/case-studies/foxconn-develops-physical-ai-enabled-smart-factories-with-digital-twins/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** coordinate, unit and USD asset mismatch

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | review asset revision, coordinate system and metersPerUnit |
| Development/integration and diagnosis | compare representative scene measurements, transforms and resolver logs |
| Mitigation and recovery | restore verified stage snapshot, isolate reference changes |
| Exit and acceptance | verify dimensions, sensor timestamps and reproducibility |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
