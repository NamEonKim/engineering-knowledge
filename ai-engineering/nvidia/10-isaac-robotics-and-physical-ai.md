# Isaac Robotics, Physical AI and Edge Deployment

[한국어 버전](10-isaac-robotics-and-physical-ai.ko.md) · [Handbook index](README.md)

## Technology selection
| Technology | Role | Development language |
|---|---|---|
| Isaac Sim | Physically-based virtual environment, sensors, synthetic data | Python, USD, C++ extensions |
| Isaac Lab | Robot learning, reinforcement and imitation learning | Python/PyTorch |
| Isaac ROS | Accelerated ROS 2 packages | C++/Python, ROS messages |
| Jetson / JetPack | Embedded GPU computer and software | Linux, C++/Python |
| Cosmos | World foundation models for physical AI | Python/model APIs |
| DeepStream/Metropolis | Video analytics at edge/data center | C/C++, Python bindings, GStreamer |

Verify exact Isaac Sim/Isaac Lab/ROS 2/JetPack compatibility, driver, GPU requirements, supported robot interfaces and release licenses before installation.

## Factory pilot
Use a simulated mobile robot or arm in a bounded virtual environment. Import authorized URDF/USD, define sensor models, physics parameters, collision geometry and constraints. Train policy or motion planner on representative scenarios and validate in unseen environments. Randomize relevant lighting, friction and payload ranges without declaring that synthetic tests guarantee real-world safety. Validate on hardware under qualified robotics supervision; emergency stop, interlocks, collision avoidance, manual override and physical safety remain independent.

## Sim-to-real
Measure task success, cycle time, near misses, collision rate, actuator limits, localization deviation and recovery after communication failure. Use real sensor calibration and separately approved safety review; never directly apply an unverified simulated policy to production machinery. Edge deployment has thermal, power, network and memory limits. Release a model, sensor config and hardware firmware compatibility manifest together.

## Repo and development
robot_ws/src/{robot_description,perception,planning,bringup}/, simulation/scenes/, training/configs/, tests/, launch/, edge/deploy/, models/manifest.json. ROS 2 C++ packages use ament/CMake and package.xml; Python packages use ament_python/pyproject or supported ROS packaging. Pin ROS distribution and message versions, JetPack image, CUDA dependencies, Isaac Sim/Lab and URDF/scene revisions. Build using rosdep/colcon in a known environment. Store sensor datasets and policies outside Git. CI builds packages, validates launch and message contracts, runs simulation regression and restricted GPU tests; hardware-in-loop jobs only within a physically safe lab. CD deploys signed edge releases to staged device groups, preserves offline fallback and rollback.

## Lab
Use the installed Isaac Lab release's documented sample training/play workflow in simulation only. Command shape differs by release. The pure Python evaluation code below verifies synthetic acceptance results without robot control.

## Shared examples and diagrams

Examples are original educational templates. Validate exact versions, dependencies, entitlements, hardware and security before production.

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

## Official references

- [Isaac Sim docs](https://docs.isaacsim.omniverse.nvidia.com/)
- [Isaac Lab docs](https://isaac-sim.github.io/IsaacLab/)
- [Isaac Lab RL concepts](https://isaac-sim.github.io/IsaacLab/main/source/concepts/reinforcement_learning.html)
- [Isaac ROS](https://nvidia-isaac-ros.github.io/)
- [Metropolis developer](https://developer.nvidia.com/metropolis)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** sim-to-real gap and sensor delay

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify calibration, clock sync and interlocks |
| Development/integration and diagnosis | compare error and delay in simulation and recorded data |
| Mitigation and recovery | isolate physical actuation, restore validated policy, reproduce in simulation |
| Exit and acceptance | verify limits in controlled test with safety sign-off |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
