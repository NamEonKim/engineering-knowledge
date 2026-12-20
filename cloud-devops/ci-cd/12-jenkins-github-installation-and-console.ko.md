# Jenkins·GitHub 환경별 설치·메뉴·명령어

[English](12-jenkins-github-installation-and-console.md) · [Index / 목차](README.ko.md)

## Jenkins 설치
- Ubuntu: 공식 서명된 LTS 저장소 설정 후 지원 Java 및 서비스 설치. RHEL은 RPM 저장소 지침에 따른다. java -version 확인.
- Windows: 공식 MSI, 지원 JVM, 서비스 로그온 권한을 가진 전용 계정, 포트 설정. PowerShell Get-Service Jenkins 확인. 빌드에 관리자 계정 사용 금지.
- macOS: 공식 WAR와 지원 Java로 로컬 실습(java -jar jenkins.war --httpListenAddress=127.0.0.1 --httpPort=8080).
- 컨테이너: 영속 볼륨·루프백 포트·별도 워커, 호스트 Docker 소켓 금지. Kubernetes는 검토된 Jenkins Helm 차트·영속 스토리지·자원 제한·에이전트 계정·네트워크 정책. 폐쇄망은 LTS와 모든 플러그인 의존성을 미러링.

```bash
# New Ubuntu lab: obtain approved current signing key (2026 example).
sudo apt update
sudo apt install -y wget fontconfig openjdk-21-jre
sudo mkdir -p /etc/apt/keyrings
sudo wget -O /etc/apt/keyrings/jenkins-keyring.asc https://pkg.jenkins.io/debian-stable/jenkins.io-2026.key
printf '%s\n' 'deb [signed-by=/etc/apt/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/' | sudo tee /etc/apt/sources.list.d/jenkins.list
sudo apt update
sudo apt install jenkins
java -version
sudo systemctl enable --now jenkins
sudo systemctl status jenkins --no-pager
sudo journalctl -u jenkins -n 100 --no-pager
# Initial setup on a newly installed controller only; keep password private.
sudo cat /var/lib/jenkins/secrets/initialAdminPassword
```


```bash
# LOCAL lab only (pin a tested release digest in actual deployments)
docker volume create jenkins_home
docker run -d --name jenkins-lab -p 127.0.0.1:8080:8080 \
  -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts-jdk21
docker logs --tail 100 jenkins-lab
docker exec jenkins-lab cat /var/jenkins_home/secrets/initialAdminPassword
curl -I http://127.0.0.1:8080/login
```

초기 화면에서 생성 비밀번호로 잠금 해제, 검토 플러그인 선택, 관리자 생성, URL 설정, SSO/RBAC·백업 적용, 컨트롤러 실행자 0 설정. 실제 에이전트 레이블 및 JDK/Git/Buildx 구성. Windows/macOS는 공식 Git 설치 또는 OS 패키지 관리자 사용, git --version 확인. GitHub.com 자체는 호스팅 서비스이며 로컬 서버 설치가 필요 없다. GitHub Enterprise Server는 별도 어플라이언스 설치 지침 적용.

## Jenkins 메뉴
| 메뉴 | 기능 |
|---|---|
| New Item | Pipeline, Multibranch, 폴더 생성. 브랜치 검색은 Multibranch. |
| Dashboard / Build Queue / Executor Status | 작업·대기 레이블·워커 사용 현황. |
| Job / Configure | SCM 소스·인증 ID·Jenkinsfile 경로·트리거. |
| Build Now / Scan Multibranch Pipeline Now | 신뢰 작업 실행 / 브랜치 재검색. 서로 다름. |
| Build History / Console Output | 시각·단계·오류 확인. 비밀정보 출력 금지. |
| Stage View | 지원 플러그인 설치 시 단계별 시간·실패. |
| Manage Jenkins / System, Tools | URL·전역 연동·승인 JDK/Maven 도구. |
| Plugins / Nodes / Credentials | 호환 버전·에이전트·자격증명 ID, 관리자 제한. |
| Security / System Log | 인증/인가·컨트롤러 진단 로그. |

## GitHub 메뉴
Code: 파일/브랜치/태그. Pull requests: 검토 및 필수 검사. Actions: 실행·작업 로그·산출물. Settings > Rules/Branches: 보호 브랜치. Webhooks: 수신 URL·이벤트·전송 이력. Environments: 플랜별 배포 보호. Secrets and variables > Actions: 안전한 실행 설정. Security: 플랜별 경고. 02 가이드에 따라 웹훅 설정 후 응답 및 검사 이름 확인. CLI는 회사 정책에 따라 gh auth login, gh repo clone ORG/REPO, gh pr status, gh run list, gh run view RUN_ID --log-failed. 토큰을 콘솔에 출력하지 않는다.

## Official references / 공식 출처
- [Jenkins installation](https://www.jenkins.io/doc/book/installing/)
- [Linux](https://www.jenkins.io/doc/book/installing/linux/)
- [Windows](https://www.jenkins.io/doc/book/installing/windows/)
- [Docker](https://www.jenkins.io/doc/book/installing/docker/)
- [GitHub CLI manual](https://cli.github.com/manual/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 로그인·Git checkout·agent 연결 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | Jenkins LTS 지원 JDK·plugin·TLS·service auth 검토 |
| 개발/통합·운영 진단 | Manage Jenkins의 System Log/Nodes/Plugins, build console에서 첫 오류 확인 |
| 장애 시 완화·복구 | 검증된 설정 백업 복원, plugin 단계별 업데이트 |
| 종료 및 검수 | 테스트 repo checkout·agent build·재시작 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
