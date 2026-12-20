# Node.js Backend Professional Guide

[English](nodejs_professional_guide.md) · [백엔드 학습 경로](../../learning-paths/backend.ko.md) · [SQL 실무](../../database/03-advanced-sql-business.ko.md)

## 소개·선수 지식

Node.js는 V8 JavaScript 런타임이며 서버 프레임워크가 아니다. JavaScript/TypeScript, Promise/async-await, HTTP, TCP, SQL, Git이 선수 지식이다. I/O 중심 서비스, API gateway, BFF, 실시간 서비스에 적합하며 CPU-intensive 작업은 event loop를 막으므로 worker_threads/별도 job service로 분리한다. Java/Spring의 thread pool, Go의 goroutine, Python async와 실행 모델이 다르다.

| 기술 | 선택 기준 |
|---|---|
| Node HTTP | 최소 의존성·런타임 이해 |
| Express | 미들웨어 기반 경량 REST, 정책·검증 직접 구성 |
| Fastify | schema 기반 validation/serialization, plugin 구조; 실제 부하 검증 |
| NestJS | module/controller/service, DI, guard/interceptor; 규모 큰 팀 구조 |
| Java/Spring Boot | JVM 생태계·복잡한 거래/기업 연동 |
| Go | 단일 바이너리·동시성, 간결한 서비스 |
| Python | AI/데이터 중심, async 비용·CPU workload 주의 |

## 설치·저장소·명령

지원 LTS를 공식 Node 배포판 또는 조직 version manager에서 선택한다. Windows PowerShell, Linux/macOS shell에서 `node --version`, `npm --version` 확인. `npm init -y`, `npm install express` 또는 `npm install fastify`, Nest는 승인된 CLI 버전으로 scaffold; TypeScript는 프로젝트 lock에 버전 고정. 아래 단일 서비스 실습은 추가 패키지 없이 Node 24에서 검증했다. 프레임워크 설치는 이번 작업에서 실행하지 않았다.

```text
src/
  modules/orders/{controller,service,repository,schemas}
  infrastructure/{db,queue,telemetry}
  config/
test/
migrations/
package.json
package-lock.json
tsconfig.json
Dockerfile
.github/workflows/
```

`npm ci`: commit된 lock 재현 설치; `npm run build`, `npm test`, `npm audit`(취약점 review 필요, 자동 force fix 금지). node_modules와 secret 미커밋. package manager lock 혼합 금지. 환경별 config와 secret injection, ESM/CJS 및 TypeScript target, Node ABI/OS/arch를 기록한다.

## 실행 모델·데이터

Promise는 병렬 CPU 실행을 보장하지 않는다. 긴 동기 I/O/JSON 처리, 무제한 Promise.all, 미처리 rejection은 latency와 메모리를 악화시킨다. timeout/AbortSignal, bounded concurrency, streams/backpressure, worker thread/queue를 필요에 맞게 사용한다. DB pool은 worker별 합산 용량을 계산하고 연결 release를 finally에서 수행한다. PostgreSQL/MySQL driver 또는 Prisma/TypeORM/Knex 선택은 native SQL, migration, transaction, bulk DML, generated SQL 검수 기준으로 비교한다. 값을 문자열 연결하지 말고 parameterize. 한 transaction은 같은 client를 사용하고 version/idempotency key/API retry를 설계한다.

## 실제 실습

```bash
node --test hands-on-labs/node/server.test.mjs
node hands-on-labs/node/server.mjs
curl http://127.0.0.1:3000/health
```

[서버](../../hands-on-labs/node/server.mjs)와 [테스트](../../hands-on-labs/node/server.test.mjs)는 health, JSON 검증, 400/404/413/415/422, 요청 ID를 확인한다. loopback 교육용 서비스이며 실제 DB, 인증, 전송 보안, rate limiting, 분산 tracing은 구현하지 않았다.

## 배포·운영 장애

| 증상 | 확인 | 대응·검수 |
|---|---|---|
| EADDRINUSE | 대상 포트/PID, 환경 | 담당자 확인 후 포트/설정 변경, health |
| MODULE_NOT_FOUND/ERR_REQUIRE_ESM | node/npm 버전, lock, package type, import | 검증 버전으로 clean npm ci, build/test |
| event loop lag | perf_hooks event-loop delay, CPU profile | 동기 작업 제거, worker/queue, p95/p99 회복 |
| Heap OOM | heap/RSS, snapshot(민감정보), 요청 크기 | leak 원인 및 limit 수정, 부하 후 회복 |
| DB timeout | pool active/wait, SQL plan/lock | bounded retry 및 pool 예산, 업무 정합성 |
| unhandled rejection / SIGTERM | structured error log, drain deadline | 실패 종료/관리자 restart, readiness off·요청 drain·DB close 검증 |

컨테이너는 non-root와 승인된 base digest, npm ci, build artifact, runtime dependency 제한; 배포 전에 lock+test+SBOM, canary 및 rollout 검수. health와 readiness 구분, SIGTERM 시 신규 요청 중단 및 정해진 시간 안에 drain, 실패 시 큐/트랜잭션 재처리 계약. 보안은 입력 검증·인증/인가·CORS/CSRF 요구·TLS·secret redaction·rate limit. 성능은 event-loop lag, pool wait, GC/heap, 처리량, 오류율 및 p95/p99를 같은 workload로 측정.

공식 참고: [Node.js](https://nodejs.org/en/learn), [Express](https://expressjs.com/), [Fastify](https://fastify.dev/docs/latest/), [NestJS](https://docs.nestjs.com/).
