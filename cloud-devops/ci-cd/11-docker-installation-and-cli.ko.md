# 환경별 Docker 설치·Desktop 메뉴·명령어

[English](11-docker-installation-and-cli.md) · [Index / 목차](README.ko.md)

## 설치 환경
| 환경 | 설치 절차 |
|---|---|
| Windows 11 | 가상화 활성, WSL 2 요구사항 확인, wsl --update 실행, 공식 Docker Desktop 설치, WSL 2 backend 및 대상 배포판 연동 선택. Windows Server에는 Desktop 대신 지원 서버 런타임 사용. |
| macOS Intel/Apple Silicon | CPU에 맞는 공식 설치파일을 Applications로 이동, 실행, 권한 설정. 이미지 아키텍처 확인, 에뮬레이션은 성능 저하 가능. |
| Ubuntu 서버 | 공식 서명 저장소 설정 후 Engine/Buildx/Compose 플러그인 설치. 아래 명령 참고. |
| RHEL 계열 | 지원되는 RPM 저장소 가이드 또는 기업 지원 Podman 사용. 충돌 패키지 혼용 금지. |
| 운영/프라이빗 클라우드 | 전용 VM, rootless/격리 워커, 내부 레지스트리와 TLS. 기업 Desktop 라이선스 확인. |

```bash
# New supported Ubuntu lab: verify official key and repository first.
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo mkdir -p /etc/apt/keyrings
sudo curl -fSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod 0644 /etc/apt/keyrings/docker.asc
. /etc/os-release
printf 'deb [arch=%s signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu %s stable\n' "$(dpkg --print-architecture)" "${UBUNTU_CODENAME:-$VERSION_CODENAME}" | sudo tee /etc/apt/sources.list.d/docker.list
sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo systemctl status docker --no-pager
sudo docker run --rm hello-world
docker version
docker compose version
```

Docker 접근 오류는 daemon·context·계정 권한을 확인한다. docker 그룹은 root에 준하는 권한이다. 운영 서버 기존 런타임 제거는 영향 분석 후 진행한다.

## Desktop 메뉴(버전별 차이)
| 메뉴 | 기능 |
|---|---|
| Containers | 실행/중지 컨테이너, 포트, 로그, inspect, exec 확인. 실습 대상만 중지. |
| Images | 태그·크기·다이제스트·pull/build·사용되지 않는 이미지 확인. |
| Volumes | 영속 데이터 확인. 삭제 시 데이터 유실 위험. |
| Builds | 지원되는 경우 Buildx 결과·캐시·실패 정보 분석. |
| Settings / Resources | CPU/RAM/디스크/WSL 연동 설정. 재시작 영향 확인. |
| Settings / Docker Engine | 데몬 JSON 설정. 검증 및 변경 승인 필요. |
| Settings / Kubernetes | 지원 시 로컬 클러스터. 운영 HA 대체 불가. |
| Troubleshoot | 진단·재시작, 초기화 전 백업 필요. |

## CLI 실습

```bash
# Local demo; image tags are illustrative, pin approved digests in production.
docker pull nginx:alpine
docker run -d --name demo-web -p 127.0.0.1:8080:80 nginx:alpine
docker ps -a
docker logs --tail 100 demo-web
docker inspect demo-web
docker stats --no-stream demo-web
docker exec demo-web nginx -t
curl -fsS http://127.0.0.1:8080/
docker stop demo-web
docker rm demo-web
# In a directory with a reviewed compose.yaml:
docker compose config
docker compose up -d
docker compose ps
docker compose logs --tail 100
docker compose down  # stops project containers/networks, not named volumes by default
```

ps는 상태/포트, logs는 표준출력/오류, inspect는 설정/망/상태, stats는 자원, exec는 실행 중 컨테이너 내부 명령이다. docker context ls/show로 대상 확인. docker build -t demo:dev . 으로 빌드하고 03 가이드에 따라 게시한다. 공용 호스트에서 docker system prune을 무조건 실행하지 말고 docker system df로 확인한다.

## Official references / 공식 출처
- [Ubuntu installation](https://docs.docker.com/engine/install/ubuntu/)
- [Windows Desktop](https://docs.docker.com/desktop/setup/install/windows-install/)
- [macOS Desktop](https://docs.docker.com/desktop/setup/install/mac-install/)
- [Compose installation](https://docs.docker.com/compose/install/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** daemon 접근 실패·디스크 고갈

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | OS 지원, docker context 및 docker info 확인 |
| 개발/통합·운영 진단 | docker system df; Linux systemctl status docker 및 journalctl -u docker 확인 |
| 장애 시 완화·복구 | 원인별 daemon 설정 복원; volume 삭제 전 백업·승인 |
| 종료 및 검수 | 테스트 이미지 실행과 데이터 볼륨 보존 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
