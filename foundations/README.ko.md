# 컴퓨터 공학 기반: 프로세스·네트워크·스토리지

[English](README.md) · [시작하기](../start-here/README.ko.md)

## 선수 지식과 첫 실행
테스트용 PC의 Linux/macOS 터미널 또는 Windows WSL을 사용한다. 프로세스는 가상 주소 공간을 가지고 스레드는 이를 공유한다. 소켓은 프로세스를 네트워크에 연결하며 파일 디스크립터는 파일/소켓을 나타낼 수 있다. 컨테이너는 OS 수준 격리, VM은 가상 머신을 제공한다.

```bash
uname -a
ps -ef
df -h
# Linux 전용
free -h
ss -lnt
ip route
```

RSS와 가상 메모리, 디스크 용량과 inode, 포트 리스닝과 앱 준비 상태를 구분한다. [로컬 실습](../hands-on-labs/README.ko.md) 실행 후 `curl -v http://127.0.0.1:8080/health`로 요청을 관측한다. Windows는 작업 관리자, Get-Process, Get-NetTCPConnection, Get-Volume을 활용한다.

## 네트워크 요청 순서
DNS 이름 해석 → 라우팅 → TCP 연결 → TLS 서버 인증/암호화 → HTTP 요청. 프록시는 TLS를 종료한 뒤 새 연결을 만들 수 있다. 타임아웃은 DNS, 연결, TLS, 서버 큐, 응답 읽기 등 위치가 다르다. 승인된 대상에서 `dig example.com`, `curl -v https://example.com`을 활용하고 인증서 검증을 끄지 않는다. `ss -s`는 소켓 통계이지 앱 지연이 아니다.

## Staff / Principal 심화
호스트 CPU가 남아도 cgroup quota throttling으로 지연이 상승할 수 있다. JVM 힙 증가와 회수 가능한 페이지 캐시를 구분한다. DB WAL 내구성과 fsync 지연은 연결된다. 순차 대역폭만 보지 않고 실제 커밋 부하에서 측정한다. VM·노드·랙·리전 장애 영역을 비교하고 병목 자원을 확인한다. OS/커널 지원, 인증서 갱신, 패치 일정과 복구 절차를 기록한다.

다음: [네트워크 운영](../cloud-devops/networking/enterprise-network-operations.ko.md), [아키텍처](../architecture/README.ko.md), [관측](../operations/README.ko.md).


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 네트워크·OS·동시성 오해로 오진

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | process/thread·memory·TCP/DNS·HTTP 기초 실습 |
| 개발/통합·운영 진단 | 하나의 요청을 socket부터 애플리케이션까지 trace |
| 장애 시 완화·복구 | 계층별 원인을 분리, 한 변경씩 검증 |
| 종료 및 검수 | 재현 조건·증거·반증을 설명할 수 있는지 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
