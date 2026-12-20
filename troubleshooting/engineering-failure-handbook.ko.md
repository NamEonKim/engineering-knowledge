# 설치·개발·도입·운영 실패 분석 핸드북

[English](engineering-failure-handbook.md) · [기술 지도](../learning-paths/README.ko.md) · [문서 표준](../templates/README.ko.md)

## 1. 공통 장애 사고 모델

증상은 원인이 아니다. 예를 들어 502는 게이트웨이가 upstream 응답을 받지 못했다는 증거이지, DB 장애라는 결론이 아니다. 요청 ID, 배포 commit, 환경, 최초 실패 시간(UTC), 마지막 정상 시점, 영향받는 기능/테넌트와 사업 손실을 기록하고 변경 이력을 대조한다. 인증·데이터 무결성 장애는 즉시 범위를 격리한다. 비밀, 토큰, 개인정보를 로그나 사고 티켓에 복사하지 않는다.

| 단계 | 실패 문턱 | 수집할 증거 | 승인/완료 조건 |
|---|---|---|---|
| 도입 전 | 지원 매트릭스·라이선스·폐쇄망·조직 정책 불충족 | OS, CPU/GPU, 런타임, 데이터 분류, 보유 용량, 비용·계약 | PoC 범위와 책임자 확정, 부적합 시 도입 보류 |
| 설치 | 다운로드·ABI·CA·권한·포트 충돌 | 정확한 설치 로그, 버전, 패키지 checksum, 서비스 상태 | 격리 환경 재설치·재시작 smoke test |
| 개발 | 계약·동시성·의존성·설정 실패 | 최초 원인 stack, 최소 재현, test seed, dependency graph | 정상 경로와 실패 경로 회귀 테스트 |
| 통합 | DNS/TLS/인증·스키마·중복 이벤트 | correlation ID, 요청 상태, 양쪽 거래 ID, queue lag | 양 시스템 정합성 및 실패 후 재처리 검증 |
| 배포 | artifact drift·quota·probe·migration 실패 | CI digest, 대상 namespace, rollout 및 migration 기록 | canary SLO·업무 대사, 실패 시 승격 중단 |
| 운영 | saturation·데이터 손상·장애 전파 | SLI, p95/p99, queue age, 오류 종류, 실제 거래 대사 | 지속적인 회복 확인, RPO/RTO 측정 및 사후 분석 |

## 2. 읽기 우선 진단 절차

예시는 승인된 개발 환경의 Bash/Linux 기준 참조 명령이다. 대문자 HOST, POD, NAMESPACE, CONTAINER 등은 확인한 실제 값으로 바꾼다. 플랫폼별 명령·옵션은 해당 지원 버전에서 검증한다. 아래 서버 명령을 이번 PR에서 실제 실행하지 않았다.

```bash
uname -a
df -h
free -m
ss -lnt
getent hosts HOST
curl --connect-timeout 3 --max-time 10 -I https://HOST
openssl s_client -connect HOST:443 -servername HOST </dev/null
```

- DNS가 실패하면 resolver와 검색 도메인을 확인한다. TLS 오류라면 시간, SAN, 체인, CA를 확인하며 검증을 끄지 않는다.
- 연결은 성공하나 401/403이면 identity·audience·scope와 ACL을 확인한다. 429이면 quota 또는 rate limiter, 5xx이면 upstream trace·pool·queue를 비교한다.
- 메모리/디스크 사용률이 높아도 곧바로 삭제하지 않는다. 증가율과 소유 프로세스, retention, 복구 가능한 백업을 확인한다.

## 3. 실제 도입 시 기술별 실패 위험

| 기술/환경 | 증상 → 원인 가설 | 확인 | 가역 조치 및 검수 |
|---|---|---|---|
| Java/Maven/Gradle | UnsupportedClassVersionError → JDK 불일치 | `java -version`, `./mvnw -version`, `./gradlew --version` (해당 wrapper가 있는 저장소) | 지원 toolchain으로 복귀, clean build 및 통합 테스트 |
| Node/React/Vue/Angular | 빌드 성공 후 blank screen → base URL, chunk/cache, 설정 불일치 | `node -v`, `npm ci` (lock 보유 개발 환경), browser network/console | 이전 asset/manifest 재배포, 실제 route와 오래된 client 테스트 |
| Python | ImportError → wheel ABI·venv 불일치 | `python -VV`, `python -m pip check`, 실행 interpreter 경로 | 새 venv에 검증 lock 설치, 재현 테스트 |
| Go | timeout → context 누락·goroutine 누수 | `go version`, `go test -race ./...`, 승인된 pprof | bounded concurrency와 deadline, 부하 종료 뒤 회복 검증 |
| Flutter | signing/SDK 오류 | `flutter doctor -v`, `flutter analyze`, platform build log | 지원 SDK/lock 복원, 실제 기기 release test |
| PostgreSQL | pool timeout → 긴 transaction·잠금 | `pg_stat_activity`, `pg_locks`, `EXPLAIN` | transaction 축소, 승인된 query 수정, 대사와 latency 확인 |
| Kafka/event bus | consumer lag → 처리율 부족/poison record | group lag, oldest record age, DLQ, rebalance | consumer 제한적 scale, poison 격리, 멱등 replay |
| Docker | pull 실패/exec format error → 권한·CPU arch | `docker info`, manifest 및 digest, daemon log | 검증 digest·arch 선택, 정상 이미지 pull/health |
| Jenkins/GitHub | queue 멈춤 → agent/label/credentials | queue, console, webhook delivery, runner log | 승인된 agent 교체·credential 회전, clean build |
| Kubernetes/Helm | Pending/CrashLoop/503 → quota·image·probe·selector | `kubectl config current-context`, `kubectl describe pod POD -n NAMESPACE`, `kubectl logs POD -n NAMESPACE -c CONTAINER --previous`, `helm status RELEASE -n NAMESPACE` | 이전 선언 상태를 승인 후 복원; DB/CRD 별도 검토, endpoint·업무 요청 검증 |
| Argo CD | OutOfSync → 손수 수정 또는 Git/chart mismatch | application diff와 조건, Git revision 및 live state | 자동 승격 중단, 승인 Git revert 및 일치 확인 |
| Prometheus/Grafana | 라벨 폭증 → 메모리/저장소 증가 | scrape 상태, series 수, ingest rate, alert delivery | unbounded label 제거, 경보 시험·수집 SLO 확인 |
| GPU/NVIDIA | GPU 미인식/OOM | `nvidia-smi`, `nvcc --version`(toolkit 설치 시), 컨테이너 GPU 인식 | 지원 조합으로 복귀, batch 제한, CPU 기준 수치 검증 |
| ERP/SAP/Odoo | 전표 불일치·마이그레이션 실패 | 원천 control totals, transport/module 로그, 감사 기록 | cutover 보류, 승인된 보정 또는 복구 후 원장 대사 |

## 4. Principal / Enterprise Architect 판단

- FMEA: 실패 모드별 영향(사업 손실/안전/규제), 발생 가능성, 감지 방법, blast radius, 완화·검증 owner를 기록한다. 점수보다 실제 근거와 잔여 위험 승인에 집중한다.
- SLO: 예시 30일 가용성 99.9%는 43.2분의 불가용 예산이다. 시간 기준 SLI인 경우에만 적용하며 요청 기반 SLI는 실패 요청 비율을 사용한다. 실제 NFR은 서비스별 승인한다.
- 장애 복구와 롤백의 경계: stateless artifact는 이전 digest로 복귀할 수 있지만 DB schema, ERP 전표, 외부 결제, 모델 인덱스는 변경이 비가역적일 수 있다. Expand/contract, 호환 조회, 보정 transaction, snapshot restore와 replay를 별도 설계한다.
- 용량: arrival rate가 service rate보다 커지면 backlog가 계속 늘어난다. queue depth뿐 아니라 oldest age와 유입·처리율을 관찰하고 retry budget·backpressure를 둔다.
- 폐쇄망 도입: 승인된 registry/package mirror, 검증된 CA, artifact hash/signature, SBOM, 업데이트/취약점 대응, offline 복구 절차를 함께 준비한다. TLS나 보안 gate 우회로 장애를 숨기지 않는다.
- 종료 조건: 오류율 정상화만으로 복구를 선언하지 않는다. 데이터 정합성·업무 synthetic·보안 경계·재발 여부·backlog 해소를 검증하고 변경 결과와 책임자를 기록한다.

## 5. 장애 검증·증거 제출

```text
환경, OS, 버전, commit/digest, 시간 UTC:
실패 시나리오 / 기대 동작 / 실제 동작:
read-only 진단 근거 / 감지까지 걸린 시간:
완화 승인자 / 변경 ID / 중단 조건 / 롤백 계획:
회복 확인 SLI / 사업 대사 / 실제 RTO/RPO:
미검증 환경 및 잔여 위험 / owner / 검토 기한:
```

[실행 가능한 장애 실습](../hands-on-labs/README.ko.md) · [Vector DB 장애와 검수](../ai-engineering/vector-databases/vector_database_professional_guide.ko.md).

공식 참고: [Kubernetes Pod 진단](https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/), [Docker daemon](https://docs.docker.com/engine/daemon/troubleshoot/), [PostgreSQL locks](https://www.postgresql.org/docs/current/monitoring-locks.html), [Prometheus 관제 원칙](https://prometheus.io/docs/practices/alerting/). 버전별 API 및 설치 방법은 해당 제품 문서와 지원 계약을 확인한다.
