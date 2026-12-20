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


## 계층별 구현 규칙과 자료구조 선택

Node 런타임, Express/NestJS 프레임워크; controller middleware → service 함수/클래스 → repo. JS 런타임 검증 필수, TS interface 소거, schema 검증. I/O 강점, CPU 반복 이벤트 루프 차단.

| 구문 / 자료구조 | 적용 이유 및 주의점 |
|---|---|
| const / let / var / export / import | 블록 const/let, var 함수 스코프; ESM 명시 export/import. |
| Array / push / map / filter / reduce | 동적 이종 배열, push 변경, map/filter 새 배열, reduce 누적. |
| Map / Set / object | Map 모든 키 타입, Set 유일, 미신뢰 키 null-prototype 객체 또는 Map. |
| for...of / for...in / forEach | 값·열거 키·콜백, forEach async 대기 안 됨. |
| Number.isSafeInteger / BigInt | amount 안전정수 검증, BigInt 직접 JSON 불가. |
| async / await / try / finally | async driver await, finally client 반환, 무제한 Promise 생성 금지. |

공식 문서: https://nodejs.org/api/ · https://expressjs.com/ · https://docs.nestjs.com/


## 실행 가능한 JavaScript async 서비스·controller

node order-layers.mjs 실행. async repository fixture I/O 결과 모델, tenant·DTO 검증; 실제 인증/HTTP 아님. Node 24 또는 프로젝트 지원 런타임.

```javascript
import assert from "node:assert/strict";
class Money {
  #minor;
  constructor(n){if(!Number.isSafeInteger(n)||n<0)throw new TypeError("amount");this.#minor=n;}
  get minor(){return this.#minor;}
}
class ServiceImpl {
  constructor(repo){this.repo=repo;}
  async search(tenant,{page,size,q},signal){
    if(!Number.isSafeInteger(page)||page<0||page>1000||!Number.isSafeInteger(size)||size<1||size>100||typeof q!=="string"||q.length>100)throw new TypeError("query");
    const rows=await this.repo.rows(tenant,signal);
    const totals=new Map();
    for(const {customer,amount} of rows){
      signal?.throwIfAborted();
      if(!customer.includes(q))continue;
      const next=(totals.get(customer)??0)+new Money(amount).minor;
      if(!Number.isSafeInteger(next))throw new RangeError("sum");
      totals.set(customer,next);
    }
    const ordered=Array.from(totals,([customer,amountMinor])=>({customer,amountMinor}));
    ordered.sort((a,b)=>a.customer<b.customer?-1:a.customer>b.customer?1:0);
    const start=page*size;
    return {items:ordered.slice(start,start+size),total:ordered.length};
  }
}
async function controller(service,principal,query,signal){return service.search(principal.tenant,query,signal);}
const repo={async rows(tenant){return tenant==="a"?[{customer:"Kim",amount:100},{customer:"Kim",amount:200}]:[];}};
const result=await controller(new ServiceImpl(repo),{tenant:"a"},{page:0,size:10,q:"Kim"});
assert.deepEqual(result,{items:[{customer:"Kim",amountMinor:300}],total:1});
console.log("Node order layers OK");
```

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | 내장 strict 검증, npm 의존 없음. |
| 2 | 불변 값 객체 wrapper. |
| 3 | 클래스 외부 접근 불가 private 필드. |
| 4 | 안전 정수 검증 후 private 상태 대입. |
| 5 | getter 값 반환, setter 없음. |
| 6 | 값 클래스 종료. |
| 7 | repo 의존 구체 서비스. |
| 8 | 생성자 주입, repo rows 메서드 계약. |
| 9 | 요청 DTO 구조분해·취소 signal, Promise 반환. |
| 10 | 페이징 전 strict 인자 검증. |
| 11 | 인증 tenant 범위 async repo await. |
| 12 | Map prototype-key 공격 회피, 다양한 키. |
| 13 | for...of 행 구조분해, 배열/iterable 가능. |
| 14 | 선택 signal 취소 확인. |
| 15 | 리터럴 검색·대소문자 구분. |
| 16 | nullish 기본값 0 유지, VO 검증. |
| 17 | 안전정수 밖 합계 감지. |
| 18 | set(key,value) 삽입/갱신. |
| 19 | 반복 종료, 기대 O(n) 집계. |
| 20 | Map entry→새 응답 DTO 배열. |
| 21 | 비교 음/양/0, 결정 순서, 지역 배열 변경. |
| 22 | 검증 후 0기반 offset. |
| 23 | slice 새 얕은 복사·전체 그룹 total. |
| 24 | async use case 종료. |
| 25 | 서비스 클래스 종료. |
| 26 | 인증 principal·검증 요청 adapter, Promise 반환. |
| 27 | tenant 필터 합성 async fixture. |
| 28 | ESM top-level await, 계층 연결 후 호출. |
| 29 | 정확 DTO·total 검증. |
| 30 | 성공 출력. |

Express/Nest adapter 인증 principal·엄격 query 변환; Number(" ")=0, 빈값/잘못된 형식 사전 거부. pg pool.query SQL tenant_id=$1 LIMIT $2 OFFSET $3, [tenant,size,offset] 순서 bind. 임의 sort SQL 금지·allowlist.


## TypeScript / Express route 및 타입 인자

폴더 src/modules/orders/{controller,service,repository,dto}, src/auth, infrastructure/db, config. Express 및 res.locals.tenant 설정 검증 인증 middleware 전제 부분 구현. TS 컴파일 검사와 런타임 검증 필요.

```typescript
import {Router,type Request,type Response,type NextFunction} from "express";
type OrderQuery={page:number;size:number;q:string};
type Item={customer:string;amountMinor:number};
interface OrderService{search(tenant:string,q:OrderQuery):Promise<{items:Item[];total:number}>;}
export function createOrdersRouter(service:OrderService){
 const router=Router();
 router.get("/api/orders",async(req:Request,res:Response,next:NextFunction)=>{
  try{
   const tenant:unknown=res.locals.tenant;
   if(typeof tenant!=="string"||!tenant)return res.sendStatus(401);
   const parse=(v:unknown,d:number)=>v===undefined?d:typeof v==="string"&&/^\d+$/.test(v)?Number(v):NaN;
   const page=parse(req.query.page,0),size=parse(req.query.size,25),q=req.query.q??"";
   if(!Number.isSafeInteger(page)||page<0||page>1000||!Number.isSafeInteger(size)||size<1||size>100||typeof q!=="string"||q.length>100)return res.status(400).json({error:"Invalid query"});
   return res.json(await service.search(tenant,{page,size,q}));
  }catch(e){next(e);}
 });
 return router;
}
```

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | 런타임 Router 및 소거 type-only import. |
| 2 | DTO 컴파일 타입 형태. |
| 3 | 응답 항목 타입. |
| 4 | 구조적 서비스 계약·async envelope. |
| 5 | factory 서비스 주입, named export. |
| 6 | 독립 라우터 생성. |
| 7 | GET callback req/res/next 인자. |
| 8 | Promise 거부 처리 및 오류 middleware 위임. |
| 9 | 검증 middleware 출력 unknown에서 좁히기. |
| 10 | 인증 없음 401, client tenant 불신. |
| 11 | 엄격 단일 정수 query; 배열/객체/공백 거부, 누락만 기본값. |
| 12 | query에서 인자 추출, q nullish 기본값. |
| 13 | 런타임 DTO 검증 및 JSON 400. |
| 14 | interface await 및 응답 직렬화. |
| 15 | 오류 middleware 상태·일반 메시지·trace ID 매핑. |
| 16 | route 등록 종료. |
| 17 | app.use 인증 middleware와 함께 router 반환. |
| 18 | factory 종료. |

NestJS는 @Controller/@Get/@Query DTO, 인증 Guard·ValidationPipe·class-validator, @Injectable Service, repository token; 정책별 transform/whitelist/forbidNonWhitelisted. 위 adapter는 참고 프레임워크 부분 코드, 여기서 실행 검증 아님.
