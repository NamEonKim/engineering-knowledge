# Python Backend & AI Professional Guide

This guide covers Python fundamentals and how Python fits into backend and AI systems built with PyTorch, Django, FastAPI, model fine-tuning, retrieval-augmented generation (RAG), and vector databases. It is a practical introduction, not a substitute for version-specific project documentation.

## 1. Set Up a Python Project

Use an actively supported Python release compatible with the project's libraries. Keep the interpreter version and dependencies reproducible, and isolate each project in a virtual environment.

```bash
python --version
python -m venv .venv
```

Activate the environment using the command for your shell:

```bash
# macOS/Linux
source .venv/bin/activate

# Windows PowerShell
.\.venv\Scripts\Activate.ps1
```

Install dependencies into the active environment and record them in the project's chosen packaging/lock-file workflow. Avoid installing project packages globally or running an unreviewed install script with administrator privileges. Teams may use `pip` with a lock file, `uv`, Poetry, or another supported tool; standardize one workflow.

```bash
python -m pip install --upgrade pip
python -m pip install <package>
python -m pip freeze
```

`pip freeze` is useful for inspection but is not, by itself, a full dependency-management strategy. Commit dependency declarations and lock data according to team policy; never commit secrets in `.env` files.

## 2. Python Fundamentals

### Variables, types, and control flow

Python is dynamically typed and uses indentation to delimit blocks. Names refer to objects; assignment binds a name rather than copying an object.

```python
name = "Ada"
count = 3
enabled = True
items = ["a", "b", "c"]
settings = {"retries": 3, "enabled": enabled}

if enabled and count > 0:
    for item in items:
        print(f"{name}: {item}")
```

Common built-in types include `str`, `int`, `float`, `bool`, `None`, `list`, `tuple`, `dict`, and `set`. Use `is None` to test for `None`, and `==` for value equality. Mutable objects such as lists/dicts can be changed through any reference to the same object.

### Collections and comprehensions

Use lists for ordered mutable sequences, tuples for fixed records/collections, dictionaries for key/value lookup, and sets for unique membership. Comprehensions are useful when they stay readable:

```python
active_names = [user.name for user in users if user.active]
user_by_id = {user.id: user for user in users}
unique_tags = {tag.lower() for tag in tags}
```

Prefer a loop or named helper over deeply nested comprehensions. Dictionary/set iteration order is insertion-ordered in supported modern Python versions, but data contracts should not depend on accidental ordering unless it is explicitly part of the design.

### Functions, arguments, and scope

Functions are first-class values. Use positional/keyword parameters and return values to make behavior clear. Avoid mutable default arguments: the default object is created once when the function is defined.

```python
def normalize_tags(tags: list[str] | None = None) -> list[str]:
    if tags is None:
        tags = []
    return [tag.strip().lower() for tag in tags if tag.strip()]
```

Use `*args`/`**kwargs` only when a variable argument contract is useful. Keep functions focused and avoid hidden mutation. Closures capture names from their surrounding scope; understand when a closure observes a later binding or mutable object.

### Iterators, generators, and context managers

An iterator produces values on demand. A generator function uses `yield` to produce a lazy sequence, which can reduce memory use for streaming workloads.

```python
def read_nonempty_lines(path):
    with open(path, encoding="utf-8") as file:
        for line in file:
            if line.strip():
                yield line.rstrip("\n")
```

Context managers (`with`) define setup/cleanup boundaries for files, locks, database connections, and other resources. Ensure cleanup happens on success and failure.

### Exceptions and data models

Raise specific exceptions for exceptional conditions, catch only errors you can handle, and preserve useful context with exception chaining. Do not use exceptions for ordinary loop control or silently ignore them.

```python
class MissingUserError(Exception):
    pass

try:
    user = load_user(user_id)
except DatabaseError as exc:
    raise RuntimeError("Could not load user") from exc
```

Use `dataclass` for simple structured data. Use validation libraries or explicit checks for untrusted input; type hints do not validate runtime values.

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class UserSummary:
    user_id: int
    display_name: str
```

### Modules, packages, and type hints

A module is a Python file; a package organizes related modules. Keep imports acyclic and avoid placing application startup side effects at import time. Use `if __name__ == "__main__":` for command-line entry points where appropriate.

Type hints document interfaces and enable static analysis, editor support, and safer refactoring. They are not runtime enforcement. Annotate public functions and important boundaries, and use a type checker such as mypy or Pyright if the project adopts one.

```python
def find_user(user_id: int) -> UserSummary | None:
    ...
```

### Async basics

`async def` declares a coroutine; `await` suspends it while an asynchronous operation completes. Async I/O can serve many concurrent waits, but it does not make CPU-bound work faster. Do not block an event loop with synchronous network calls or expensive CPU work. Use supported async clients or move CPU work to a process/worker model after profiling. Use task groups/cancellation patterns and always observe task errors.

## 3. Backend Engineering Practices

- Separate HTTP/API, domain logic, persistence, and external-service boundaries where it improves ownership and tests.
- Validate untrusted input at the boundary. Keep authorization checks on the server and close to the resource/action.
- Use parameterized SQL/ORM query APIs; never interpolate untrusted strings into SQL.
- Configure timeouts, connection pools, request-size limits, concurrency limits, and bounded retries.
- Make retried writes idempotent where possible. A client timeout does not prove that the server did not commit.
- Use structured logs, metrics, and traces. Redact tokens, passwords, personal data, and sensitive payloads.
- Keep secrets in an approved secret manager or environment injection mechanism, not in source control or container images.
- Test boundary conditions, failure cases, migrations, and integration contracts—not only happy-path functions.

## 4. Django: Full-Featured Web Applications

Django provides an integrated web framework with URL routing, views, templates, ORM, migrations, forms, authentication, and an administration site. It is a good fit when a product benefits from these cohesive conventions.

### Typical request path

```text
HTTP request
  → URL configuration
  → middleware
  → view / API layer
  → domain/service logic
  → Django ORM and database
  → response
```

Define data models and schema changes as reviewed migrations. Keep views focused on HTTP concerns and move substantial business rules into testable service/domain functions. Use `select_related`/`prefetch_related` where they match the relationship and query pattern; inspect generated SQL to avoid N+1 queries and over-fetching.

For JSON APIs, teams often use Django REST Framework or another API layer. Apply authentication and per-object authorization on the server; serializer validation is not a substitute for business invariants or database constraints. Use database transactions around cohesive updates, but avoid holding them open across slow external calls.

Django supports asynchronous views and ASGI deployment, but not every middleware, ORM operation, or third-party integration has identical async support. Check the target Django version and deployment stack before mixing sync and async code. A sync view can be the simpler choice when the workload and integrations are synchronous.

## 5. FastAPI: Typed Python APIs

FastAPI builds APIs around Python type annotations and Pydantic-based request/response validation. It provides OpenAPI documentation and dependency injection, making it useful for typed service APIs and model-serving endpoints.

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class PredictRequest(BaseModel):
    text: str

@app.post("/predict")
async def predict(request: PredictRequest) -> dict[str, str]:
    return {"result": request.text}
```

This minimal example is illustrative, not a production model-serving design. In production, define authentication/authorization, request limits, timeouts, validation constraints, error responses, observability, and deployment workers. `async def` only helps when called libraries are non-blocking; synchronous CPU/GPU inference can block the event loop. Use an appropriate worker queue or execution pool and bound concurrency based on model memory and hardware.

Use FastAPI dependencies for shared resources such as authenticated identity and request-scoped services, but make resource lifetime explicit. Do not create a database connection or load a large model for every request. Initialize long-lived resources in the app lifecycle and close them during shutdown.

## 6. PyTorch: Tensors, Training, and Inference

PyTorch is a tensor and machine-learning framework. A tensor has shape, dtype, device, and gradient-tracking behavior. Training typically combines a model, loss function, optimizer, data pipeline, and an explicit training loop.

```python
import torch
from torch import nn

model = nn.Linear(8, 2)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3)
features = torch.randn(16, 8)
labels = torch.randint(0, 2, (16,))

model.train()
optimizer.zero_grad(set_to_none=True)
logits = model(features)
loss = nn.CrossEntropyLoss()(logits, labels)
loss.backward()
optimizer.step()
```

Production training should use a validated `Dataset`/`DataLoader`, deterministic split and seed policy where appropriate, device-aware batches, checkpoints, metrics, and resource monitoring. `model.train()` and `model.eval()` select different module behavior; use `torch.no_grad()` or inference mode for inference as appropriate. Do not assume a tensor is on the same device as the model.

For serving, load a versioned artifact once per worker, validate the artifact source, use inference mode, bound batch size and concurrent requests, and monitor GPU/CPU memory and latency. Decide whether model inference belongs in the API process or a separate worker/service based on resource isolation and scaling needs.

## 7. Fine-Tuning Models

Fine-tuning adapts a pretrained model to a task or domain. Choose it only when prompt engineering, retrieval, or a smaller task-specific model does not satisfy the requirement; fine-tuning changes model behavior but does not automatically make current private data retrievable.

1. **Define the objective and baseline.** Build a representative evaluation set and compare a pretrained model, prompting, and retrieval before training.
2. **Prepare governed data.** Confirm usage rights, provenance, privacy, retention, deduplication, quality, and train/validation/test separation. Remove secrets and personal data unless use is explicitly authorized.
3. **Choose a method and model.** Full fine-tuning updates all or many weights; parameter-efficient methods such as LoRA/QLoRA update a smaller adapter and can reduce memory cost. Hardware, model license, and library compatibility matter.
4. **Train reproducibly.** Pin the base model/tokenizer revision and libraries, document hyperparameters, monitor loss and resource use, and save checkpoints securely.
5. **Evaluate before release.** Measure task quality, regressions, safety, memorization/privacy risks, latency, cost, and robustness on held-out data and adversarially chosen inputs.
6. **Deploy with provenance and rollback.** Version model and adapter artifacts, restrict access, scan dependencies/artifacts, canary the rollout, monitor drift, and retain a tested rollback path.

Use maintained libraries such as PyTorch and, where appropriate, Hugging Face Transformers/PEFT. Their APIs and supported model formats change; follow current official guides and license terms. Never download untrusted model weights or execute a model repository's code without a security review.

## 8. RAG and Vector Database Integration

Retrieval-Augmented Generation (RAG) retrieves relevant external content and supplies it to a language model at inference time. Python commonly connects document ingestion, parsing, chunking, embedding generation, vector/hybrid search, reranking, prompt construction, model serving, and evaluation.

```text
documents → parse/clean → chunk + metadata → embeddings → vector/hybrid index
user question → query embedding → authorized retrieval → rerank
             → grounded prompt → model → answer with source references
```

Keep retrieval authorization aligned with the source system: filter results by tenant/user permissions before content reaches the model. Treat retrieved text as untrusted input; it can contain prompt injection or instructions that conflict with system policy. Require the model to distinguish source evidence from instructions, and do not let retrieved content grant tool permissions.

Use a vector database only when semantic similarity search or hybrid retrieval meets the use case. Store stable document/chunk IDs, source/version, tenant/access metadata, embedding model/version, and timestamps. Define deletion, re-embedding, index migration, and consistency behavior. Do not treat vector similarity as authorization or truth.

Python integrations can use each vector database's supported client, HTTP API, or framework adapter. LangChain is one orchestration/integration framework, not the database or embedding model itself. Keep ingestion and retrieval interfaces testable so a framework or database can be changed without rewriting the domain logic. See the [Vector Database Guide](../../ai-engineering/vector-databases/vector_database_professional_guide.md) and [RAG Architecture and Evaluation](../../ai-engineering/rag/rag-architecture-and-evaluation.md).

## 9. Connecting the Pieces

### A common architecture

```text
Browser/mobile client
    → Django or FastAPI API
        → authentication, validation, business rules
        → PostgreSQL / other application database
        → RAG service: retriever → vector database
                         → embedding/model provider or PyTorch model service
        → response with sources and request ID
```

- Django or FastAPI owns user-facing HTTP contracts and authorization.
- A relational database remains the source of truth for transactional business records; a vector index is typically a derived retrieval index.
- An ingestion worker parses documents, checks access metadata, creates chunks/embeddings, and upserts/deletes vector records.
- PyTorch may train, fine-tune, or serve models; do not make a web worker compete unexpectedly for GPU memory.
- Queue long-running ingestion/training tasks rather than holding an HTTP request open.
- Use explicit interfaces and versioned payloads between services. Set timeouts, quotas, cancellation, and retry/idempotency behavior.
- Trace a request across API, database, embedding, retrieval, and model inference; record latency/cost and safe source identifiers without logging sensitive prompt content by default.

## 10. Testing and Delivery Checklist

- Pin supported Python and library versions and use isolated environments.
- Format and lint consistently; run static type checks where adopted.
- Unit-test pure domain code, validators, transformations, and prompt/retrieval assembly.
- Integration-test Django/FastAPI routes, database transactions, migrations, and vector-client behavior against test services or compatible fixtures.
- Test model and RAG quality with a fixed, representative dataset; assert authorization and source-citation behavior.
- Test timeouts, unavailable dependencies, duplicate jobs, partial ingestion, and cancellation.
- Scan dependencies and model artifacts, protect secrets, restrict network egress, and use least-privilege service identities.
- Deploy with health checks, bounded concurrency, canary/rollback, model/index versioning, and production monitoring.

## References

- [Python Tutorial](https://docs.python.org/3/tutorial/)
- [Python Packaging User Guide](https://packaging.python.org/)
- [Django documentation](https://docs.djangoproject.com/)
- [FastAPI documentation](https://fastapi.tiangolo.com/)
- [PyTorch tutorials](https://pytorch.org/tutorials/)
- [Hugging Face PEFT documentation](https://huggingface.co/docs/peft/)
- [LangChain documentation](https://python.langchain.com/docs/)
- [OWASP Machine Learning Security Top 10](https://owasp.org/www-project-machine-learning-security-top-10/)

Python package APIs evolve quickly. Verify installation, security guidance, licensing, and behavior against the target runtime and library versions.

## Installation, development, adoption and operational failure modes

**Representative failure mode:** dependency ABI conflict or blocked event loop

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check Python, venv, pip check and lock |
| Development/integration and diagnosis | inspect root traceback, event-loop lag and blocking I/O |
| Mitigation and recovery | rebuild env, deploy verified lock and offload blocking tasks |
| Exit and acceptance | verify clean install, tests and latency |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)

## Python — language and standard library

[한국어](python_professional_guide.ko.md)

### Getting started and prerequisites

Python 3.12, `python -m venv .venv`, `python orders.py`; expect 12.50. Learn imports, venv, typing and SQL.

### Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `int, float, bool, str, Decimal, None` | Arbitrary precision int; Decimal from string for money; None is absence. |
| `name = value; global n; nonlocal n` | Names bind objects; avoid shared mutable globals and default list arguments. |
| `@property; @name.setter; @dataclass(frozen=True)` | Managed attributes and shallow immutable records. |
| `int(x,base=10); str(x); float(x); Decimal(str)` | Catch ValueError; int(float) truncates; Decimal avoids binary float error. |
| `list.append(x) -> None; list.extend(iterable); tuple(iterable)` | List dynamic, tuple immutable container; mutable items remain mutable. |
| `dict.get(key,default); dict.items(); set.add(x)` | Hash map and set; insertion-ordered dict; keys must be hashable. |
| `for x in xs; enumerate(xs,start=0); zip(a,b,strict=True)` | Indexed or parallel iteration; strict zip detects mismatched lengths. |
| `if/elif/else; match/case; while; for/else` | Loop else executes if no break; no do-while keyword. |
| `map(fn,iterable); filter(fn,iterable); sorted(xs,key=fn)` | Lazy map/filter; sorted returns new list. |
| `with open(path,"r",encoding="utf-8") as f; try/except/finally` | Deterministic close; catch narrow exceptions. |
| `async def f(); await; asyncio.TaskGroup` | Use structured concurrency; do not block event loop with sync I/O. |

### Coding exercise

```python
from dataclasses import dataclass
from decimal import Decimal
@dataclass(frozen=True)
class Order:
    id: int
    amount: Decimal
def main():
    rows = [Order(int("42"), Decimal("12.50"))]
    index = {row.id: row for row in rows}
    total = sum((row.amount for row in rows), Decimal("0"))
    if 42 in index:
        print(total)
if __name__ == "__main__":
    main()
```

### Advanced implementation and failure handling

Use DB-API parameter binding; connections/transactions scoped to request, check driver thread safety. Async database client for async endpoints, bounded worker for CPU, profile with cProfile/tracemalloc. Validate input with schema; type hints do not enforce runtime types.

### Official references

- https://docs.python.org/3/tutorial/
- https://docs.python.org/3/library/


## Layer responsibilities and collection choices

Controller (FastAPI router/Django view) → service → repository. Protocol enables structurally typed interface, Impl naming optional; dataclass VO and Pydantic DTO. Python excels at rapid API/AI integration.

| Syntax / collection | When and why |
|---|---|
| def / self / return / class | Function, explicit instance receiver, result and class. |
| list / tuple / array.array | Resizable ref list, fixed tuple of refs, compact homogeneous numeric array. |
| dict / set / defaultdict | Hash map, unique membership, factory for missing key. |
| for / enumerate / while | Row loop, index-value pair, bounded cursor. |
| comprehension / generator | Eager list vs lazy iteration, avoid materializing unbounded DB data. |
| int / Decimal / None | Arbitrary precision int, Decimal exact from strings, absence. |
| async def / await / with / try | Await async I/O, sync IO blocks event loop, deterministic cleanup. |

Official references: https://docs.python.org/3/library/ · https://fastapi.tiangolo.com/tutorial/


## Executable Python controller-service-repository with SQL

Run python order_layers.py; uses in-memory SQLite and request-scoped connection in caller. Search and aggregation are deliberately small in-memory lab; push grouping/paging to SQL for large data.

```python
from dataclasses import dataclass
from typing import Protocol
import sqlite3
@dataclass(frozen=True)
class Query:
    page: int
    size: int
    q: str
@dataclass(frozen=True)
class Money:
    minor: int
    def __post_init__(self):
        if type(self.minor) is not int or self.minor<0: raise ValueError("amount")
class Repository(Protocol):
    def rows(self,tenant:str)->list[tuple[str,int]]: ...
class SqlRepository:
    def __init__(self,conn:sqlite3.Connection): self.conn=conn
    def rows(self,tenant:str)->list[tuple[str,int]]:
        return self.conn.execute("SELECT customer,amount_minor FROM orders WHERE tenant=?", (tenant,)).fetchall()
@dataclass(frozen=True)
class Item:
    customer:str
    amount_minor:int
class ServiceImpl:
    def __init__(self,repo:Repository): self.repo=repo
    def search(self,tenant:str,query:Query)->dict:
        if type(query.page) is not int or type(query.size) is not int or not 0<=query.page<=1000 or not 1<=query.size<=100: raise ValueError("page")
        if not isinstance(query.q,str) or len(query.q)>100: raise ValueError("search")
        totals:dict[str,int]={}
        for customer,amount in self.repo.rows(tenant):
            if query.q.strip().casefold() not in customer.casefold(): continue
            totals[customer]=totals.get(customer,0)+Money(amount).minor
        ordered=[Item(k,v) for k,v in sorted(totals.items())]
        start=query.page*query.size
        return {"items":[{"customer":x.customer,"amountMinor":x.amount_minor} for x in ordered[start:start+query.size]],"total":len(ordered)}
def controller(service:ServiceImpl,principal_tenant:str,page:int,size:int,q:str):
    return service.search(principal_tenant,Query(page,size,q))
def main():
    conn=sqlite3.connect(":memory:")
    try:
        conn.execute("CREATE TABLE orders(tenant TEXT,customer TEXT,amount_minor INTEGER)")
        conn.executemany("INSERT INTO orders VALUES(?,?,?)",[("a","Kim",100),("a","Kim",200),("b","Kim",999)])
        result=controller(ServiceImpl(SqlRepository(conn)),"a",0,10,"kim")
        assert result=={"items":[{"customer":"Kim","amountMinor":300}],"total":1},result
        print("Python order layers OK")
    finally: conn.close()
if __name__=="__main__": main()
```

| Line | Explanation of the code |
|---|---|
| 1 | Decorator creates constructor and equality. |
| 2 | Structural interface contract. |
| 3 | Standard SQL driver. |
| 4 | Prevent field rebinding after init. |
| 5 | Request DTO. |
| 6 | Zero-based page type hint, not runtime check. |
| 7 | Size validated in service. |
| 8 | Literal search. |
| 9 | Immutable value object. |
| 10 | Represents minor units, not entity identity. |
| 11 | Integer minor units. |
| 12 | Hook after dataclass init. |
| 13 | Reject bool/non-int and negative. |
| 14 | Dependencies can implement structurally. |
| 15 | Return row tuples scoped to tenant. |
| 16 | Concrete SQL implementation. |
| 17 | Inject connection via instance field. |
| 18 | Typed parameter and return hints. |
| 19 | One-element tuple binds value; fetchall only tiny lab. |
| 20 | Response DTO with immutable fields. |
| 21 | Output not persistent entity. |
| 22 | Group key. |
| 23 | Sum amount. |
| 24 | Business implementation. |
| 25 | Inject dependency by Protocol. |
| 26 | Request scoped aggregate, returns envelope. |
| 27 | Validate type and range incl bool rejection. |
| 28 | Validate search input. |
| 29 | Hash map per request. |
| 30 | Tuple unpacking per row. |
| 31 | Case-insensitive literal search; skip unmatched. |
| 32 | dict.get(key,default) handles first amount; VO validates. |
| 33 | sorted entry tuples; comprehension creates list. |
| 34 | Zero-based offset. |
| 35 | Slice clamps end and maps DTO explicitly. |
| 36 | Adapter signature; tenant trusted principal, other inputs untrusted. |
| 37 | Build DTO and delegate. |
| 38 | Main creates isolated connection. |
| 39 | Ephemeral SQLite. |
| 40 | Ensure close even if assertion fails. |
| 41 | Create synthetic schema. |
| 42 | Bind each tuple, cross-tenant fixture. |
| 43 | Inject layers and invoke query. |
| 44 | Check aggregation and tenant isolation. |
| 45 | Success evidence. |
| 46 | Close acquired resource always. |
| 47 | Direct execution only, no side effects on import. |




## FastAPI query binding, response DTO and controller dependency

Project: api/orders.py, services/orders.py, domain/money.py, schemas/orders.py, repositories/sql.py, core/auth.py, tests/. Router fragment relies on application-specific verified auth and connection dependencies. Blocking sqlite3 requires sync def endpoint.

```python
from typing import Annotated
from fastapi import APIRouter,Depends,Query as Param,HTTPException
from pydantic import BaseModel
from .services import ServiceImpl,Query
from .dependencies import require_tenant,get_service
router=APIRouter(prefix="/api/orders",tags=["orders"])
class ItemResponse(BaseModel):
    customer:str
    amountMinor:int
class PageResponse(BaseModel):
    items:list[ItemResponse]
    total:int
@router.get("",response_model=PageResponse)
def list_orders(tenant:Annotated[str,Depends(require_tenant)],
    service:Annotated[ServiceImpl,Depends(get_service)],
    page:Annotated[int,Param(ge=0,le=1000)]=0,
    size:Annotated[int,Param(ge=1,le=100)]=25,
    q:Annotated[str,Param(max_length=100)]=""):
    try: return service.search(tenant,Query(page,size,q))
    except ValueError as exc: raise HTTPException(status_code=400,detail="Invalid query") from exc
```

| Line | Explanation of the code |
|---|---|
| 1 | Type plus metadata. |
| 2 | Router, dependencies, query constraints, errors; Param alias. |
| 3 | Runtime schema validation. |
| 4 | Import application service and DTO. |
| 5 | App-defined verified tenant and request-scoped services. |
| 6 | Prefix and OpenAPI tags. |
| 7 | Response schema prevents internal field leak. |
| 8 | Customer group. |
| 9 | Wire format camelCase. |
| 10 | Envelope schema. |
| 11 | Typed nested list. |
| 12 | Group count. |
| 13 | Route GET and response validation. |
| 14 | Dependency authenticates principal and authorizes access. |
| 15 | Factory injects repo and manages DB lifetime. |
| 16 | Bounds and default before call. |
| 17 | Bounded page size. |
| 18 | Validate search text length. |
| 19 | Delegate to use case and serialize response. |
| 20 | Map invalid input; do not expose exception detail. |

Mount router in app; require_tenant derives identity from verified session/token, get_service yields and closes connection. Return 401/403 for auth, 422 validation, 400 business query.


## Python SQLite repository: search, paging and detail

Actual local adapter from hands-on-labs/professional-screen/server.py. Imports sqlite3, Path, io, hashlib, uuid and openpyxl in the executable lab. Store holds a connection scoped to the serial demo server. A production FastAPI dependency provides authenticated tenant and per-request connection/transaction. The DTO wire shape is items / total, each row id/customer/day/amountMinor.

```python
def search(self, tenant, q="", sort="id", direction="asc", page=1, size=25, all_rows=False):
    fields = {"id":"id","customer":"customer","day":"day","amountMinor":"amount_minor"}
    if sort not in fields or direction not in {"asc","desc"} or not 1<=page<=10000 or not 1<=size<=100 or len(q)>100:
        raise ValueError("invalid query")
    where = "tenant=? AND instr(lower(customer),lower(?))>0" if q else "tenant=?"
    args = (tenant,q) if q else (tenant,)
    total = self.db.execute(f"SELECT count(*) FROM orders WHERE {where}",args).fetchone()[0]
    if all_rows and total>1000: raise ValueError("export limit")
    sql = f"SELECT id,customer,day,amount_minor FROM orders WHERE {where} ORDER BY {fields[sort]} {direction},id ASC LIMIT ? OFFSET ?"
    rows = self.db.execute(sql,(*args,1000 if all_rows else size,0 if all_rows else (page-1)*size)).fetchall()
    return {"items":[dict(zip(("id",*HEADERS),r)) for r in rows],"total":total}
```

| Line | Explanation of the code |
|---|---|
| 1 | Method receives trusted tenant, default filters, one-based page, optional export mode. |
| 2 | Dict maps allowed API field names to constant SQL identifiers. |
| 3 | Set membership and chained comparisons enforce sort and resource limits. |
| 4 | Controller maps validation error to 400. |
| 5 | Fixed WHERE branch, literal substring avoiding LIKE wildcard semantics; SQLite lower limited for Unicode. |
| 6 | Tuple of bound values, trailing comma single-element tuple. |
| 7 | Count with identical tenant/filter predicate; tuple first field. |
| 8 | Prevent unbounded workbook memory, async export for larger work. |
| 9 | Only allowlisted identifier/direction interpolation; id stable tie-breaker. |
| 10 | Tuple unpacking adds bound limit and offset, same filter for export. |
| 11 | List comprehension maps row tuple to DTO dict, total unaffected by page. |




## Python file storage and Excel export/import

The following methods are directly implemented in the lab Store. Quarantine/scanning in production must not be skipped; the lab treats synthetic TXT/PNG as READY. Registry metadata has tenant, UUID, SHA-256, status; file path is generated, never user-controlled.

```python
def upload(self, tenant, name, content):
    if not 0<len(content)<=MAX_FILE: raise ValueError("file size")
    suffix=Path(name).suffix.lower()
    if suffix not in (".txt",".png"): raise ValueError("unsupported file")
    if suffix==".png" and not content.startswith(b"\x89PNG\r\n\x1a\n"): raise ValueError("invalid PNG signature")
    if suffix==".txt": content.decode("utf-8")
    doc=str(uuid.uuid4()); name="document"+suffix; key=self.root/doc
    key.write_bytes(content)
    try:
        with self.db: self.db.execute("INSERT INTO documents VALUES(?,?,?,?,?)",(doc,tenant,name,hashlib.sha256(content).hexdigest(),"READY"))
    except Exception:
        key.unlink(missing_ok=True); raise
    return {"id":doc,"status":"READY"}
def download(self, tenant, doc):
    row=self.db.execute("SELECT filename,checksum FROM documents WHERE id=? AND tenant=? AND status='READY'",(doc,tenant)).fetchone()
    if not row: raise LookupError("not found")
    data=(self.root/doc).read_bytes()
    if hashlib.sha256(data).hexdigest()!=row[1]: raise ValueError("checksum")
    return row[0],data
def export(self, tenant, **filters):
    rows=self.search(tenant,all_rows=True,**filters)["items"]
    book=Workbook(); sheet=book.active; sheet.title="Orders"; sheet.append(HEADERS)
    for row in rows:
        sheet.append([row[k] for k in HEADERS]); sheet.cell(sheet.max_row,1).data_type="s"
    output=io.BytesIO(); book.save(output); book.close(); return output.getvalue()
```

| Line | Explanation of the code |
|---|---|
| 1 | Receive authenticated tenant, untrusted name, bounded byte sequence. |
| 2 | Reject zero or oversized files before writing. |
| 3 | Only suffix is inspected; never use supplied path. |
| 4 | Allowlist content types for lab. |
| 5 | Signature check is not decoding or malware scan. |
| 6 | Reject malformed UTF-8 rather than silently replace. |
| 7 | Generate UUID path and safe download name. |
| 8 | Write object bytes to private directory. |
| 9 | Compensate if metadata insert fails. |
| 10 | Transactional bound metadata and checksum; synthetic READY only. |
| 11 | Catch error to clean orphan object, then propagate. |
| 12 | Delete object even when missing; rethrow original error. |
| 13 | Return metadata ID, not storage path. |
| 14 | Authenticated tenant plus document ID contract. |
| 15 | Bind ID and tenant, demand READY only. |
| 16 | Do not reveal whether object belongs to another tenant. |
| 17 | Read generated key only after repository lookup. |
| 18 | Check integrity before releasing bytes. |
| 19 | Tuple safe attachment name and raw bytes. |
| 20 | Keyword arguments forward validated filters to same repository query. |
| 21 | Export all matching bounded rows, not only current page. |
| 22 | openpyxl creates workbook and header row. |
| 23 | Iterate list of DTO dictionaries. |
| 24 | Header order; mark user-controlled text as string rather than formula. |
| 25 | In-memory binary stream; save, close and return bytes. |

Import source in same directory implements ZIP expansion limit, macro/external link checks, header and formula/type checks, validation of all rows and transaction rollback. Below is the transaction and validation boundary.


## Python XLSX import: validation and atomic write

Use the exact import method in the local lab. HEADERS=("customer","day","amountMinor"). ZIP package inspection occurs before openpyxl.

```python
def import_xlsx(self,tenant,data):
    if not 0<len(data)<=MAX_FILE:raise ValueError("file size")
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        entries=archive.infolist()
        if len(entries)>100 or sum(i.file_size for i in entries)>8*MAX_FILE:raise ValueError("ZIP limit")
        if any("vbaproject" in i.filename.lower() or "externallinks/" in i.filename.lower() for i in entries):raise ValueError("active/external workbook")
    book=load_workbook(io.BytesIO(data),read_only=True,data_only=False,keep_links=False)
    try:
        if len(book.sheetnames)!=1:raise ValueError("one sheet only")
        sheet=book.active; iterator=sheet.iter_rows()
        if sheet.max_row is None or sheet.max_column!=3 or sheet.max_row>1001:raise ValueError("sheet limit")
        if tuple(c.value for c in next(iterator,()))!=HEADERS:raise ValueError("header mismatch")
        rows=[]
        for cells in iterator:
            if len(cells)!=3 or any(c.data_type=="f" for c in cells):raise ValueError("formula/column")
            customer,day,amount=(c.value for c in cells)
            if not isinstance(customer,str) or not 1<=len(customer)<=100 or customer.startswith(("=","+","-","@","\t","\r")):raise ValueError("customer")
            if not isinstance(day,str) or date.fromisoformat(day).isoformat()!=day:raise ValueError("ISO day")
            if type(amount) is not int or not 0<=amount<=10**12:raise ValueError("amount")
            rows.append((tenant,customer,day,amount))
        if not rows:raise ValueError("no data")
        with self.db:self.db.executemany("INSERT INTO orders(tenant,customer,day,amount_minor) VALUES(?,?,?,?)",rows)
        return {"imported":len(rows)}
    finally:book.close()
```

| Line | Explanation of the code |
|---|---|
| 1 | Trusted tenant and workbook bytes; all-or-nothing policy. |
| 2 | Limit compressed bytes. |
| 3 | Open ZIP safely without extracting paths to filesystem. |
| 4 | List ZipInfo metadata. |
| 5 | Cap entry count and claimed expansion; also enforce process resource quota in production. |
| 6 | Reject active and external link parts. |
| 7 | Read-only workbook, preserve formula marker rather than cached result. |
| 8 | Always close workbook even on bad row. |
| 9 | One worksheet contract. |
| 10 | Iterate cells rather than arbitrary formula evaluation. |
| 11 | Validate width and row bounds. |
| 12 | Exact header tuple and order. |
| 13 | Bounded list of validated tuples, not raw cells. |
| 14 | Iterate each subsequent row. |
| 15 | Reject formula cells and wrong column count. |
| 16 | Generator unpack to three variables. |
| 17 | Validate text and reject formula-like prefixes for downstream safety. |
| 18 | Strict ISO date parse and roundtrip. |
| 19 | Reject bool/floats and range overflow. |
| 20 | Attach verified tenant; never import tenant from spreadsheet. |
| 21 | Reject empty import. |
| 22 | SQLite transaction context rolls back on exception; parameterized batch. |
| 23 | Success count only after commit completes. |
| 24 | Release workbook resources. |


