# Docker installation by environment, Desktop menus and CLI

[한국어](11-docker-installation-and-cli.ko.md) · [Index / 목차](README.md)

## Installation matrix
| Environment | Steps and limitations |
|---|---|
| Windows 11 workstation | Enable virtualization, check WSL 2 requirements, run wsl --update, install official Docker Desktop, select WSL 2 backend and enable integration for selected distro. Windows Server is not a Docker Desktop target; use supported server runtime. |
| macOS Intel / Apple Silicon | Download matching official Desktop installer, drag to Applications, start and complete permission prompts. Verify target image architecture; emulation is slower. |
| Ubuntu server | Configure signed official repository, install Engine/Buildx/Compose plugin and start systemd service; commands below. |
| RHEL family | Follow Docker's supported distro-specific RPM repository guide, or choose enterprise-supported Podman when appropriate. Avoid mixing incompatible packages. |
| Production/private cloud | Dedicated approved VM, rootless or isolated build workers, private registry and TLS. Review Desktop licensing for business users. |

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

If docker version cannot access the daemon, check context and user permissions; Docker group grants root-equivalent access, not a harmless workaround. Do not remove old runtime packages on an active server without migration planning.

## Desktop navigation (version-dependent)
| Menu / view | Function and practical action |
|---|---|
| Containers | View running/stopped instances, port mapping, logs, inspect and exec; stop only your own lab container. |
| Images | Review tags, sizes and digests, pull/build and remove unused images after checking consumers. |
| Volumes | Inspect persistent data ownership; deleting a volume may erase application data. |
| Builds | Inspect Buildx results and cache/debug details, if available. |
| Settings / Resources | CPU, RAM, disk and WSL integration; validate quota and restart impact. |
| Settings / Docker Engine | Daemon configuration; validate JSON and change control before applying. |
| Settings / Kubernetes (if available) | Local cluster only; don't treat as production HA. |
| Troubleshoot | Diagnostics and restart; reset/delete operations require backup. |

## CLI lab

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

Interpret: ps shows lifecycle and published ports; logs follows stdout/stderr, inspect reports config/network/health, stats measures live resource usage, exec runs a command in an existing container. Use docker context ls and docker context show before commands. Build with docker build -t demo:dev .; publish via guide 03. Avoid docker system prune on shared hosts; inspect docker system df first.

## Official references / 공식 출처
- [Ubuntu installation](https://docs.docker.com/engine/install/ubuntu/)
- [Windows Desktop](https://docs.docker.com/desktop/setup/install/windows-install/)
- [macOS Desktop](https://docs.docker.com/desktop/setup/install/mac-install/)
- [Compose installation](https://docs.docker.com/compose/install/)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** daemon unavailable or disk full

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check OS support, context and docker info |
| Development/integration and diagnosis | inspect disk usage and Linux service logs |
| Mitigation and recovery | restore daemon config; backup and approve volume deletion |
| Exit and acceptance | run smoke image and verify data volumes |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
