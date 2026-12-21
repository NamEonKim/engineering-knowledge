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
// 내장 strict 검증, npm 의존 없음.
import assert from "node:assert/strict";
// 불변 값 객체 wrapper.
class Money {
  // 클래스 외부 접근 불가 private 필드.
  #minor;
  // 안전 정수 검증 후 private 상태 대입.
  constructor(n) {
    if (!Number.isSafeInteger(n) || n < 0) throw new TypeError("amount");
    this.#minor = n;
  }
  // getter 값 반환, setter 없음.
  get minor() {
    return this.#minor;
  }
  // 값 클래스 종료.
}
// repo 의존 구체 서비스.
class ServiceImpl {
  // 생성자 주입, repo rows 메서드 계약.
  constructor(repo) {
    this.repo = repo;
  }
  // 요청 DTO 구조분해·취소 signal, Promise 반환.
  async search(tenant, { page, size, q }, signal) {
    // 페이징 전 strict 인자 검증.
    if (
      !Number.isSafeInteger(page) ||
      page < 0 ||
      page > 1000 ||
      !Number.isSafeInteger(size) ||
      size < 1 ||
      size > 100 ||
      typeof q !== "string" ||
      q.length > 100
    )
      throw new TypeError("query");
    // 인증 tenant 범위 async repo await.
    const rows = await this.repo.rows(tenant, signal);
    // Map prototype-key 공격 회피, 다양한 키.
    const totals = new Map();
    // for...of 행 구조분해, 배열/iterable 가능.
    for (const { customer, amount } of rows) {
      // 선택 signal 취소 확인.
      signal?.throwIfAborted();
      // 리터럴 검색·대소문자 구분.
      if (!customer.includes(q)) continue;
      // nullish 기본값 0 유지, VO 검증.
      const next = (totals.get(customer) ?? 0) + new Money(amount).minor;
      // 안전정수 밖 합계 감지.
      if (!Number.isSafeInteger(next)) throw new RangeError("sum");
      // set(key,value) 삽입/갱신.
      totals.set(customer, next);
      // 반복 종료, 기대 O(n) 집계.
    }
    // Map entry→새 응답 DTO 배열.
    const ordered = Array.from(totals, ([customer, amountMinor]) => ({
      customer,
      amountMinor,
    }));
    // 비교 음/양/0, 결정 순서, 지역 배열 변경.
    ordered.sort((a, b) => (a.customer < b.customer ? -1 : a.customer > b.customer ? 1 : 0));
    // 검증 후 0기반 offset.
    const start = page * size;
    // slice 새 얕은 복사·전체 그룹 total.
    return { items: ordered.slice(start, start + size), total: ordered.length };
    // async use case 종료.
  }
  // 서비스 클래스 종료.
}
// 인증 principal·검증 요청 adapter, Promise 반환.
async function controller(service, principal, query, signal) {
  return service.search(principal.tenant, query, signal);
}
// tenant 필터 합성 async fixture.
const repo = {
  async rows(tenant) {
    return tenant === "a"
      ? [
          { customer: "Kim", amount: 100 },
          { customer: "Kim", amount: 200 },
        ]
      : [];
  },
};
// ESM top-level await, 계층 연결 후 호출.
const result = await controller(
  new ServiceImpl(repo),
  { tenant: "a" },
  { page: 0, size: 10, q: "Kim" },
);
// 정확 DTO·total 검증.
assert.deepEqual(result, { items: [{ customer: "Kim", amountMinor: 300 }], total: 1 });
// 성공 출력.
console.log("Node order layers OK");
```

Express/Nest adapter 인증 principal·엄격 query 변환; Number(" ")=0, 빈값/잘못된 형식 사전 거부. pg pool.query SQL tenant_id=$1 LIMIT $2 OFFSET $3, [tenant,size,offset] 순서 bind. 임의 sort SQL 금지·allowlist.


## TypeScript / Express route 및 타입 인자

폴더 src/modules/orders/{controller,service,repository,dto}, src/auth, infrastructure/db, config. Express 및 res.locals.tenant 설정 검증 인증 middleware 전제 부분 구현. TS 컴파일 검사와 런타임 검증 필요.

```typescript
// 런타임 Router 및 소거 type-only import.
import { Router, type Request, type Response, type NextFunction } from "express";
// DTO 컴파일 타입 형태.
type OrderQuery = { page: number; size: number; q: string };
// 응답 항목 타입.
type Item = { customer: string; amountMinor: number };
// 구조적 서비스 계약·async envelope.
interface OrderService {
  search(tenant: string, q: OrderQuery): Promise<{ items: Item[]; total: number }>;
}
// factory 서비스 주입, named export.
export function createOrdersRouter(service: OrderService) {
  // 독립 라우터 생성.
  const router = Router();
  // GET callback req/res/next 인자.
  router.get("/api/orders", async (req: Request, res: Response, next: NextFunction) => {
    // Promise 거부 처리 및 오류 middleware 위임.
    try {
      // 검증 middleware 출력 unknown에서 좁히기.
      const tenant: unknown = res.locals.tenant;
      // 인증 없음 401, client tenant 불신.
      if (typeof tenant !== "string" || !tenant) return res.sendStatus(401);
      // 엄격 단일 정수 query; 배열/객체/공백 거부, 누락만 기본값.
      const parse = (v: unknown, d: number) =>
        v === undefined ? d : typeof v === "string" && /^\d+$/.test(v) ? Number(v) : NaN;
      // query에서 인자 추출, q nullish 기본값.
      const page = parse(req.query.page, 0),
        size = parse(req.query.size, 25),
        q = req.query.q ?? "";
      // 런타임 DTO 검증 및 JSON 400.
      if (
        !Number.isSafeInteger(page) ||
        page < 0 ||
        page > 1000 ||
        !Number.isSafeInteger(size) ||
        size < 1 ||
        size > 100 ||
        typeof q !== "string" ||
        q.length > 100
      )
        return res.status(400).json({ error: "Invalid query" });
      // interface await 및 응답 직렬화.
      return res.json(await service.search(tenant, { page, size, q }));
      // 오류 middleware 상태·일반 메시지·trace ID 매핑.
    } catch (e) {
      next(e);
    }
    // route 등록 종료.
  });
  // app.use 인증 middleware와 함께 router 반환.
  return router;
  // factory 종료.
}
```

NestJS는 @Controller/@Get/@Query DTO, 인증 Guard·ValidationPipe·class-validator, @Injectable Service, repository token; 정책별 transform/whitelist/forbidNonWhitelisted. 위 adapter는 참고 프레임워크 부분 코드, 여기서 실행 검증 아님.


## Node.js/TypeScript: Express route·PostgreSQL·스토리지·XLSX

Express, pg, multer(승인 보안 패치 및 memory/request 제한), exceljs, node:fs/promises, node:crypto,path. 메서드 조각, 인증 middleware·런타임 schema·오류 middleware 연결. req.auth는 검증 middleware만 설정.

```typescript
// type union 허용 필드, 런타임 req.query 검증.
type SearchDTO = {
  q: string;
  page: number;
  size: number;
  sort: "id" | "customer" | "day" | "amountMinor";
  direction: "asc" | "desc";
};
// DTO 형태·safe integer, pg bigint 문자열 범위 확인 후 변환.
type OrderVO = { id: number; customer: string; day: string; amountMinor: number };
type PageVO = { items: OrderVO[]; total: number };
// Repository 비동기 Promise·순서 Array·nullable 상세.
interface Repo {
  search(tenant: string, q: SearchDTO): Promise<PageVO>;
  detail(tenant: string, id: number): Promise<OrderVO | null>;
  importRows(tenant: string, rows: OrderVO[]): Promise<number>;
}
// Map key 조회·임의 컬럼 주입 방지.
const cols = new Map([
  ["id", "id"],
  ["customer", "customer"],
  ["day", "day"],
  ["amountMinor", "amount_minor"],
]);
// 런타임 정렬/size 검사, q 길이·정수 타입 별도.
const col = cols.get(q.sort);
if (
  !col ||
  !["asc", "desc"].includes(q.direction) ||
  q.page < 1 ||
  q.page > 10000 ||
  q.size < 1 ||
  q.size > 100
)
  throw Error("filter");
// 고정 PostgreSQL 조건 조회/count 동일.
const where = "tenant=$1 AND POSITION(LOWER($2) IN LOWER(customer))>0";
// pg 매개변수 배열 placeholder 순서·allowlist만 보간.
const result = await pool.query(
  "SELECT id,customer,day,amount_minor FROM orders WHERE " +
    where +
    " ORDER BY " +
    col +
    " " +
    q.direction +
    ",id ASC LIMIT $3 OFFSET $4",
  [tenant, q.q, q.size, (q.page - 1) * q.size],
);
// 페이지 전 count, pg COUNT 문자열 가능 안전 변환.
const count = await pool.query("SELECT COUNT(*) AS total FROM orders WHERE " + where, [
  tenant,
  q.q,
]);
// Express query DTO 파싱, 인증 tenant 사용.
app.get("/api/orders", async (req, res) =>
  res.json(await service.search(req.auth.tenant, parseSearch(req.query))),
);
// path ID 파서·404·DTO 직렬화.
app.get("/api/orders/:id", async (req, res) => {
  const row = await service.detail(req.auth.tenant, parseId(req.params.id));
  if (!row) return res.sendStatus(404);
  res.json(row);
});
// 단일 multipart buffer 제한, gateway 총크기·동시성 별도.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1048576, files: 1, parts: 2 },
});
// multipart file·빈값 거부·영속 metadata 후 PENDING ID.
app.post("/api/documents", upload.single("file"), async (req, res) => {
  const f = req.file;
  if (!f || f.size === 0) return res.sendStatus(400);
  res.status(202).json(await service.upload(req.auth.tenant, f));
});
// UUID 경로·exclusive private 파일, MIME/signature/size·checksum 등록 뒤 공개.
const id = randomUUID();
const key = path.join(privateRoot, id);
await fs.writeFile(key, file.buffer, { flag: "wx", mode: 0o600 });
// tenant/READY 인가 후 생성 key·고정 다운로드명, 운영 callback/error 처리.
app.get("/api/documents/:id/content", async (req, res) => {
  const meta = await repo.findReady(req.auth.tenant, req.params.id);
  if (!meta) return res.sendStatus(404);
  res.download(path.join(privateRoot, meta.objectKey), "document");
});
// ExcelJS workbook·명시 컬럼 header.
const wb = new ExcelJS.Workbook();
const sheet = wb.addWorksheet("Orders");
sheet.addRow(["customer", "day", "amountMinor"]);
// 제한 순서 list, 문자열 formula 객체 아님·정수 최소단위.
for (const r of exportRows) sheet.addRow([r.customer, r.day, r.amountMinor]);
// 필터 export workbook.xlsx.writeBuffer byte·attachment·MIME.
app.get("/api/orders/export", async (req, res) => {
  const bytes = await service.export(req.auth.tenant, parseSearch(req.query));
  res
    .attachment("orders.xlsx")
    .type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    .send(Buffer.from(bytes));
});
// multipart workbook·commit 행 수, package 사전검증.
app.post("/api/orders/import", upload.single("file"), async (req, res) => {
  if (!req.file) return res.sendStatus(400);
  res.json({ imported: await service.importXlsx(req.auth.tenant, req.file.buffer) });
});
// 사전 검증 제한 OOXML, 시트 형태 확인.
const incoming = new ExcelJS.Workbook();
await incoming.xlsx.load(buffer);
const input = incoming.getWorksheet(1);
if (!input || input.rowCount > 1001 || input.columnCount !== 3) throw Error("sheet limit");
// 값 전 cell type 확인, 전체 행 검증·수식 실행 금지.
input.eachRow((row, n) => {
  row.eachCell((c) => {
    if (c.type === ExcelJS.ValueType.Formula) throw Error("formula");
  }); /* validate header n=1 and all row fields; collect validated DTO array. */
});
// 한 pool 연결 트랜잭션, bind·rollback·finally release.
const conn = await pool.connect();
try {
  await conn.query("BEGIN");
  for (const r of validatedRows)
    await conn.query(
      "INSERT INTO orders(tenant,customer,day,amount_minor) VALUES($1,$2,$3,$4)",
      [tenant, r.customer, r.day, r.amountMinor],
    );
  await conn.query("COMMIT");
} catch (e) {
  await conn.query("ROLLBACK");
  throw e;
} finally {
  conn.release();
}
```

Express 5 async 오류 전파 또는 Express 4 명시 next(error). 메서드/service/repository 조각이며 한 프로그램 복붙 아님. PENDING→SCANNING→READY/REJECTED; 객체 저장소 서버 생성 key·tenant metadata, public bucket 금지.
