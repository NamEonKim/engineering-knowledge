# Isaac Robotics, Physical AI 및 엣지 배포

[English version](10-isaac-robotics-and-physical-ai.md) · [목차](README.ko.md)

## 기술 선택
| 기술 | 역할 | 개발 언어 |
|---|---|---|
| Isaac Sim | 물리 가상환경·센서·합성데이터 | Python, USD, C++ |
| Isaac Lab | 강화학습·모방학습 | Python/PyTorch |
| Isaac ROS | 가속 ROS 2 패키지 | C++/Python/ROS Message |
| Jetson/JetPack | 임베디드 GPU 및 소프트웨어 | Linux/C++/Python |
| Cosmos | Physical AI 세계 모델 | Python/API |
| DeepStream/Metropolis | 영상 분석 | C/C++, Python Binding, GStreamer |

설치 전 Isaac Sim/Lab/ROS 2/JetPack·드라이버·GPU·로봇 인터페이스·라이선스의 호환 조합을 확인합니다.

## 제조 파일럿과 Sim-to-Real
격리된 가상 환경에서 이동 로봇 또는 로봇 팔을 대상으로 합니다. 승인된 URDF/USD, 센서 모델, 물리 파라미터, 충돌 형상, 제약을 정의합니다. 정책 학습 또는 경로 계획 후 미사용 환경에서 검증합니다. 조명·마찰·하중을 변화시키는 실험은 실제 안전을 보장하지 않습니다. 실제 기기 적용은 전문 인력 감독 하에 별도 안전 검증을 거쳐 비상정지·Interlock·충돌 방지·수동 해제는 독립적으로 유지합니다.

작업 성공률, Cycle Time, 충돌/근접상황, 구동 제한, 위치 오차, 통신 장애 복구를 측정합니다. 미검증 정책을 운영 설비에 직접 적용하지 않습니다. 엣지에서는 전력·발열·네트워크·메모리를 관리하며 모델과 센서 설정·펌웨어 호환 정보를 함께 배포합니다.

## 저장소와 빌드
robot_ws/src/{robot_description,perception,planning,bringup}/, simulation/scenes/, training/configs/, tests/, launch/, edge/deploy/, models/manifest.json. ROS 2 C++은 ament/CMake/package.xml, Python은 ament_python 또는 지원 패키징 방식을 사용합니다. ROS 배포판·Message·JetPack·CUDA·Isaac Sim/Lab·URDF/장면 revision을 고정하고 rosdep/colcon으로 빌드합니다. 센서 데이터 및 정책 가중치는 Git 외부에 관리합니다.

CI는 패키지 Build, Launch/Message 계약, 시뮬레이션 회귀 및 격리 GPU 테스트입니다. Hardware-in-loop는 물리적으로 안전한 승인 시험장에 한정합니다. CD는 서명된 엣지 릴리스를 기기 그룹별 Canary하고 오프라인 수동 대체 및 롤백을 유지합니다.

## 실습
설치된 Isaac Lab 버전의 공식 샘플 학습/평가 명령을 시뮬레이션에서만 사용합니다. 아래 Python 코드는 가상 테스트 결과의 인수 기준을 확인하며 실제 로봇을 제어하지 않습니다.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

~~~python
def evaluate_simulation(results):
    if not results:
        raise ValueError("No simulation records")
    successes = sum(r["success"] for r in results)
    collisions = sum(r["collision"] for r in results)
    return {"success_rate": successes / len(results),
            "collisions": collisions,
            "pilot_gate": successes / len(results) >= 0.95 and collisions == 0}

sample = [{"success":True,"collision":False} for _ in range(20)]
assert evaluate_simulation(sample)["pilot_gate"]
assert not evaluate_simulation(sample + [{"success":False,"collision":True}])["pilot_gate"]
~~~
~~~mermaid
flowchart TD
  URDF[Robot CAD and URDF] --> S[Isaac Sim environment]
  S --> L[Isaac Lab policy learning]
  L --> E[Held-out simulation evaluation]
  E --> H[Independent hardware and safety validation]
  H --> G{Approved}
  G -->|Yes| J[Staged edge runtime and independent safety controls]
  G -->|No| S
  J --> T[Telemetry and rollback]
~~~

## 공식 참고 자료

- [Isaac Sim docs](https://docs.isaacsim.omniverse.nvidia.com/)
- [Isaac Lab docs](https://isaac-sim.github.io/IsaacLab/)
- [Isaac Lab RL concepts](https://isaac-sim.github.io/IsaacLab/main/source/concepts/reinforcement_learning.html)
- [Isaac ROS](https://nvidia-isaac-ros.github.io/)
- [Metropolis developer](https://developer.nvidia.com/metropolis)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** sim-to-real 편차·센서 지연

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 센서 캘리브레이션·시간 동기화·안전 인터록 확인 |
| 개발/통합·운영 진단 | 시뮬레이션과 녹화된 실제 데이터에서 오차·지연 비교 |
| 장애 시 완화·복구 | 물리 작동 중단·격리 후 이전 검증된 정책; 시뮬레이션에서 재현 |
| 종료 및 검수 | 관리된 시험장에서 안전 담당자 승인·한계 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
