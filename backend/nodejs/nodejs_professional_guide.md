# Node.js Backend Professional Guide

[Korean](nodejs_professional_guide.ko.md) · [Backend path](../../learning-paths/backend.md) · [Business SQL](../../database/03-advanced-sql-business.md)

## Introduction and prerequisites

Node.js is a V8 JavaScript runtime, not a web framework. Learn JS/TypeScript, promises/async-await, HTTP, TCP, SQL and Git first. It fits I/O-heavy API gateways, BFFs and real-time services; CPU-intensive tasks block the event loop and should use worker_threads or separate job services. This differs from JVM thread pools, Go goroutines and Python async.

| Technology | When to choose |
|---|---|
| Node HTTP | Minimal dependencies, learn runtime |
| Express | Middleware-based lightweight REST, assemble policy/validation |
| Fastify | Schema validation/serialization, plugins; test real workload |
| NestJS | Modules/controllers/services, DI, guards/interceptors; large team structure |
| Java/Spring Boot | JVM ecosystem, complex transactions/enterprise integration |
| Go | Single binary, concurrency and concise services |
| Python | AI/data ecosystem; consider CPU and async cost |

## Setup, repository and commands

Select a supported LTS via official distribution or approved version manager. On Windows PowerShell and Linux/macOS check `node --version`, `npm --version`. `npm init -y`, `npm install express` or `npm install fastify`; use approved Nest CLI version to scaffold; pin TypeScript and dependencies in the lock. The dependency-free lab below runs on Node 24. Framework installation was not executed in this change.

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

`npm ci` reproduces committed lock; `npm run build`, `npm test`, `npm audit` (review findings; no blind force fix). Do not commit node_modules or secrets. Do not mix lock managers. Document config/secret injection, ESM/CJS, TS target and Node ABI/OS/arch.

## Execution and data models

Promises do not guarantee parallel CPU execution. Long sync I/O/JSON work, unbounded Promise.all and unhandled rejections damage latency/memory. Use deadlines/AbortSignal, bounded concurrency, streams/backpressure, workers/queues. Budget aggregate DB connections across processes and release clients in finally. Compare PostgreSQL/MySQL drivers, Prisma, TypeORM and Knex on native SQL, migrations, transactions, bulk DML and generated SQL. Bind values, use same client within a transaction, define version/idempotency keys and retries.

## Runnable lab

```bash
node --test hands-on-labs/node/server.test.mjs
node hands-on-labs/node/server.mjs
curl http://127.0.0.1:3000/health
```

[Server](../../hands-on-labs/node/server.mjs) and [tests](../../hands-on-labs/node/server.test.mjs) check health, JSON validation, 400/404/413/415/422 and request IDs. Loopback-only teaching service: no real database, authentication, transport security, rate limiting or distributed tracing.

## Deployment and failure response

| Symptom | Evidence | Mitigation/acceptance |
|---|---|---|
| EADDRINUSE | Port/PID and environment | Confirm owner, change approved port/config, health |
| MODULE_NOT_FOUND/ERR_REQUIRE_ESM | Node/npm, lock, package type/import | Verified clean npm ci, build and tests |
| Event-loop lag | perf_hooks event-loop delay, CPU profile | Remove sync work, workers/queues, recover p95/p99 |
| Heap OOM | Heap/RSS, snapshot (sensitive) and request size | Fix leak and limits, recover post-load |
| DB timeout | Pool active/wait, SQL plan and locks | Bounded retry/pool budget; business reconciliation |
| Unhandled rejection / SIGTERM | Structured error logs and drain deadline | Fail/restart under supervisor, readiness off, drain and DB close |

Use non-root container and approved base digest, npm ci/build/runtime dependencies; lock+tests+SBOM, canary and rollout acceptance. Distinguish health/readiness; SIGTERM stop accepting and drain within deadline, define queue/transaction replay. Input validation, auth, CORS/CSRF, TLS, redaction and rate limits are required. Measure event-loop lag, pool wait, GC/heap, throughput, errors and p95/p99 on equivalent workload.

Official: [Node.js](https://nodejs.org/en/learn), [Express](https://expressjs.com/), [Fastify](https://fastify.dev/docs/latest/), [NestJS](https://docs.nestjs.com/).


## Layer responsibilities and collection choices

Node is a runtime, Express/NestJS frameworks; controller middleware → service function/class → repository adapter. JS runtime validation necessary; TypeScript interface erased at runtime, add schema validation. I/O-heavy workloads suit async; CPU loops block event loop.

| Syntax / collection | When and why |
|---|---|
| const / let / var / export / import | Block scope const/let, var function scope; ESM explicit exports/imports. |
| Array / push / map / filter / reduce | Dynamic heterogeneous array, mutating push, transforms new arrays, reduce accumulator. |
| Map / Set / object | Map arbitrary key types, Set unique, null-prototype object or Map for untrusted keys. |
| for...of / for...in / forEach | Values, enumerable keys, callback; forEach does not await async callbacks. |
| Number.isSafeInteger / BigInt | Check safe integer for amounts, BigInt not directly JSON serializable. |
| async / await / try / finally | Await async driver; release client finally; do not create unlimited promises. |

Official references: https://nodejs.org/api/ · https://expressjs.com/ · https://docs.nestjs.com/


## Executable JavaScript async service and controller

Run node order-layers.mjs. Async repository fixture models I/O result, validates tenant and DTO, not real auth/HTTP. Use Node 24 or supported project runtime.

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

| Line | Explanation of the code |
|---|---|
| 1 | Built-in strict test assertions, no npm dependency. |
| 2 | Immutable value object wrapper. |
| 3 | Private field inaccessible outside class. |
| 4 | Validate safe integer and assign private state. |
| 5 | Getter returns value, no setter. |
| 6 | End value class. |
| 7 | Concrete service with repo dependency. |
| 8 | Constructor injection, repository implements rows method. |
| 9 | Destructure request DTO, optional cancellation signal, returns Promise. |
| 10 | Strict param validation before paging. |
| 11 | Await async repository scoped to authenticated tenant. |
| 12 | Map avoids unsafe prototype-key mutation and supports arbitrary keys. |
| 13 | for...of row destructuring; works with arrays and iterables. |
| 14 | Optional signal checks cancellation. |
| 15 | Literal search, case-sensitive contract. |
| 16 | Nullish fallback preserves zero, validated amount VO. |
| 17 | Detect unsafe numeric sum. |
| 18 | set(key,value) insert or overwrite. |
| 19 | End loop; hash aggregation expected O(n). |
| 20 | Map entries mapped to new response DTO array. |
| 21 | Comparator negative/positive/zero, deterministic code-unit order; sort mutates local array. |
| 22 | Zero-based offset after validation. |
| 23 | slice creates page shallow copy, total all groups. |
| 24 | End async use case. |
| 25 | End service class. |
| 26 | Trusted principal and validated request adapter; Promise result. |
| 27 | Synthetic tenant-filtered async fixture. |
| 28 | Top-level await in ESM; wire and invoke. |
| 29 | Assert exact DTO and total. |
| 30 | Success evidence. |

Express/Nest adapter handles authenticated principal and strict query coercion; Number(" ") returns 0, reject blank or malformed before conversion. PostgreSQL node-postgres pool.query("... WHERE tenant_id=$1 LIMIT $2 OFFSET $3",[tenant,size,offset]); parameter array in order. Never accept arbitrary SQL sort fields; allowlist.


## TypeScript / Express route and typed inputs

Folder src/modules/orders/{controller,service,repository,dto}, src/auth, infrastructure/db, config. Fragment assumes Express and app middleware auth that sets res.locals.tenant. TypeScript compile check plus runtime validation needed.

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

| Line | Explanation of the code |
|---|---|
| 1 | Runtime Router and erased type-only imports. |
| 2 | DTO compile-time shape. |
| 3 | Response item shape. |
| 4 | Structural service contract and async envelope. |
| 5 | Factory injects service, export named function. |
| 6 | Creates isolated router instance. |
| 7 | GET callback receives request,response,error continuation. |
| 8 | Catch rejected promises and delegate error middleware. |
| 9 | Verified middleware output still narrowed from unknown. |
| 10 | Reject absent identity, don't trust client tenant. |
| 11 | Strict scalar decimal query; arrays/objects/empty rejected; defaults only absent. |
| 12 | Bind params from query; nullish fallback for q. |
| 13 | Runtime DTO validation and JSON error 400. |
| 14 | Await interface and serialize output. |
| 15 | Error middleware maps failures/generic message and trace ID. |
| 16 | End route registration. |
| 17 | Return router to app.use with auth middleware. |
| 18 | End factory. |

NestJS equivalent @Controller/@Get/@Query DTO with ValidationPipe and class-validator on authenticated Guard, @Injectable Service, repository token; ensure transform/whitelist/forbidNonWhitelisted as policy. The above adapter is an illustrative framework fragment, not executed here.


## Node.js/TypeScript: Express routes, PostgreSQL, storage and XLSX

Use Express, pg, multer (patched approved version with memory and request limits), exceljs, node:fs/promises, node:crypto and path. These are method excerpts; attach authentication middleware, runtime schema validation and error middleware. req.auth must be set by verified middleware.

```typescript
type SearchDTO={q:string;page:number;size:number;sort:"id"|"customer"|"day"|"amountMinor";direction:"asc"|"desc"};
type OrderVO={id:number;customer:string;day:string;amountMinor:number};type PageVO={items:OrderVO[];total:number};
interface Repo{search(tenant:string,q:SearchDTO):Promise<PageVO>;detail(tenant:string,id:number):Promise<OrderVO|null>;importRows(tenant:string,rows:OrderVO[]):Promise<number>}
const cols=new Map([["id","id"],["customer","customer"],["day","day"],["amountMinor","amount_minor"]]);
const col=cols.get(q.sort);if(!col||!["asc","desc"].includes(q.direction)||q.page<1||q.page>10000||q.size<1||q.size>100)throw Error("filter");
const where="tenant=$1 AND POSITION(LOWER($2) IN LOWER(customer))>0";
const result=await pool.query("SELECT id,customer,day,amount_minor FROM orders WHERE "+where+" ORDER BY "+col+" "+q.direction+",id ASC LIMIT $3 OFFSET $4",[tenant,q.q,q.size,(q.page-1)*q.size]);
const count=await pool.query("SELECT COUNT(*) AS total FROM orders WHERE "+where,[tenant,q.q]);
app.get("/api/orders",async(req,res)=>res.json(await service.search(req.auth.tenant,parseSearch(req.query))));
app.get("/api/orders/:id",async(req,res)=>{const row=await service.detail(req.auth.tenant,parseId(req.params.id));if(!row)return res.sendStatus(404);res.json(row);});
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:1048576,files:1,parts:2}});
app.post("/api/documents",upload.single("file"),async(req,res)=>{const f=req.file;if(!f||f.size===0)return res.sendStatus(400);res.status(202).json(await service.upload(req.auth.tenant,f));});
const id=randomUUID();const key=path.join(privateRoot,id);await fs.writeFile(key,file.buffer,{flag:"wx",mode:0o600});
app.get("/api/documents/:id/content",async(req,res)=>{const meta=await repo.findReady(req.auth.tenant,req.params.id);if(!meta)return res.sendStatus(404);res.download(path.join(privateRoot,meta.objectKey),"document");});
const wb=new ExcelJS.Workbook();const sheet=wb.addWorksheet("Orders");sheet.addRow(["customer","day","amountMinor"]);
for(const r of exportRows)sheet.addRow([r.customer,r.day,r.amountMinor]);
app.get("/api/orders/export",async(req,res)=>{const bytes=await service.export(req.auth.tenant,parseSearch(req.query));res.attachment("orders.xlsx").type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet").send(Buffer.from(bytes));});
app.post("/api/orders/import",upload.single("file"),async(req,res)=>{if(!req.file)return res.sendStatus(400);res.json({imported:await service.importXlsx(req.auth.tenant,req.file.buffer)});});
const incoming=new ExcelJS.Workbook();await incoming.xlsx.load(buffer);const input=incoming.getWorksheet(1);if(!input||input.rowCount>1001||input.columnCount!==3)throw Error("sheet limit");
input.eachRow((row,n)=>{row.eachCell(c=>{if(c.type===ExcelJS.ValueType.Formula)throw Error("formula");});/* validate header n=1 and all row fields; collect validated DTO array. */});
const conn=await pool.connect();try{await conn.query("BEGIN");for(const r of validatedRows)await conn.query("INSERT INTO orders(tenant,customer,day,amount_minor) VALUES($1,$2,$3,$4)",[tenant,r.customer,r.day,r.amountMinor]);await conn.query("COMMIT");}catch(e){await conn.query("ROLLBACK");throw e;}finally{conn.release();}
```

| Line | Explanation of the code |
|---|---|
| 1 | Type union restricts known fields; runtime validate unknown req.query. |
| 2 | DTO shape, bounded safe integer; pg bigint strings explicitly convert after safe-range validation. |
| 3 | Repository contract async Promise, ordered Array and nullable detail. |
| 4 | Map key lookup avoids arbitrary column injection. |
| 5 | Runtime sort/size guard, additionally validate q length and integer types. |
| 6 | Fixed PostgreSQL predicate shared by data and count. |
| 7 | pg parameter array ordered like placeholders; allowlisted identifiers only interpolation. |
| 8 | Count before pagination, pg COUNT often returns string; safe conversion required. |
| 9 | Express query parsed to typed DTO; authenticated tenant, not caller query. |
| 10 | Path id parser; missing row 404; serializes DTO not entity. |
| 11 | Limit buffered single multipart file; gateway total size/concurrency also required. |
| 12 | Multipart field file, reject empty, service returns PENDING ID after durable metadata. |
| 13 | Generated UUID path and exclusive private file creation; validate MIME/signature/size and register checksum before publishing. |
| 14 | Authorize tenant/READY then generated storage key; fixed download name, callback/error handling in production. |
| 15 | ExcelJS workbook with explicit columns and header. |
| 16 | Bounded ordered list; plain strings not formula object, integer minor units. |
| 17 | Filtered export returns workbook.xlsx.writeBuffer bytes; attachment and XLSX MIME. |
| 18 | Multipart workbook and committed row count; server validates package before parsing. |
| 19 | Load prevalidated bounded OOXML package, check sheet shape. |
| 20 | Inspect cell type before reading; validate all rows, not execute formulas. |
| 21 | One pooled connection transaction, bound values, rollback and finally release. |

Use Express 5 async error propagation or explicit next(error) on Express 4. Methods/service/repository not all pasted as one program. File state machine PENDING → SCANNING → READY/REJECTED; object storage uses server-generated key and tenant-scoped metadata, never public bucket.
