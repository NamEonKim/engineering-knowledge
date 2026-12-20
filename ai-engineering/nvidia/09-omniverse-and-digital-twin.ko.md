# Omniverse, OpenUSD 및 산업용 디지털 트윈

[English version](09-omniverse-and-digital-twin.md) · [목차](README.ko.md)

## 사업 목적
디지털 트윈은 실제 또는 계획 중인 물리 시스템의 모델로 시뮬레이션과 운영 분석을 지원합니다. 단순 3D 이미지가 아니며 센서·공학 데이터로 정확도를 검증합니다. Omniverse 라이브러리/SDK 및 Kit는 OpenUSD 기반 앱·Extension·산업 워크플로를 지원합니다. OpenUSD는 상호운용 장면 기술 표준이지 물리 Solver 자체가 아닙니다.

| 입력 | 책임자 | 활용 |
|---|---|---|
| CAD/PLM | 엔지니어링 | 형상·설정 |
| MES/WMS | 제조·물류 | 작업지시·이동 |
| IoT/SCADA | OT | 센서·시계열 |
| ERP | 재무·계획 | 자재·원가·주문 |
| 물리 Solver | 엔지니어 | 열·기계 모델 |
| OpenUSD Asset | 트윈 팀 | 장면 구성·Variant |

Asset ID·좌표 단위·CAD 버전을 기록하고 형상과 실시간 Telemetry를 분리하며 타임스탬프와 계보를 유지합니다. 센서 정확도와 물리 파라미터를 검증합니다. OT 네트워크 격리 및 읽기 전용 Historian/Broker를 사용하고 PLC 직접 제어 대신 분석을 분리합니다. 예측은 실측과 구분합니다.

## 구축
1. 생산라인 레이아웃·AGV 혼잡·냉각·설비 장애 등 병목을 선정합니다.
2. CAD/URDF를 USD로 가져와 단위·축·충돌·재질·객체 ID를 지정하고 실측 형상과 검증합니다.
3. 비식별 읽기 Telemetry와 과거 재생을 연결하고 필요 시 PhysicsNeMo 대리 모델을 대표 Solver 데이터로 학습 후 별도 검증합니다.
4. 처리량·충돌·온도·이동시간·전력의 기준과 대안을 비교하고 실제 물리 검증 후 적용합니다.
5. 승인된 뷰어에 배포하고 Asset 버전 및 MES/ERP KPI API를 관리합니다.

## 개발 언어 및 Git
twin/assets/{geometry,materials,scenes}/, extensions/, telemetry/, schemas/, tests/, docs/, pipelines/. 대형 USD/Texture는 승인된 Asset 저장소/Git LFS로 관리하고 Git에는 레이어·Manifest·ID·Extension 소스를 기록합니다. OpenUSD/Kit SDK·Extension·물리 라이브러리·GPU Driver를 호환 릴리스로 고정합니다. Python/C++이 주로 사용됩니다. CI에서 Asset 경로·Schema·단위·누락 참조·Extension 테스트, 보호된 GPU runner에서 렌더와 수치 허용오차를 확인합니다. 엔지니어링 승인 후 불변 Asset/Extension 버전으로 배포합니다.

## 실습
아래는 공정 Station을 나타낸 단순 USD Cube 예제이며 물리적으로 정확한 트윈이 아닙니다. 지원 USD Python 배포판에서 pxr을 사용하고 재열기·Prim·단위를 검증합니다. Omniverse 런타임 및 실시간 연결, 물리 설정은 버전에 맞는 공식 문서를 따릅니다.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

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

## 공식 참고 자료

- [Omniverse OpenUSD developer guide](https://docs.omniverse.nvidia.com/dev-guide/latest/dev-usd.html)
- [Omniverse documentation](https://docs.omniverse.nvidia.com/)
- [Foxconn digital twins](https://www.nvidia.com/en-us/case-studies/foxconn-develops-physical-ai-enabled-smart-factories-with-digital-twins/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 좌표·단위·USD asset 참조 불일치

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | USD asset 버전·좌표계·metersPerUnit 검토 |
| 개발/통합·운영 진단 | 대표 장면에서 실제 측정값과 변환 계층, asset resolver 로그 비교 |
| 장애 시 완화·복구 | 검증된 stage snapshot으로 복귀, 원격 참조 변경 분리 |
| 종료 및 검수 | 치수·센서 타임스탬프·재현성 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
