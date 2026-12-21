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
# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
name = "Ada"
# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
count = 3
# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
enabled = True
# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
items = ["a", "b", "c"]
# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
settings = {"retries": 3, "enabled": enabled}

# DOC: Conditional guard ensures following action only for valid state.
if enabled and count > 0:
    # DOC: Iterate bounded collection/stream; each iteration binds current element.
    for item in items:
        # DOC: Emit result to console; never log confidential real work data.
        print(f"{name}: {item}")
```

Common built-in types include `str`, `int`, `float`, `bool`, `None`, `list`, `tuple`, `dict`, and `set`. Use `is None` to test for `None`, and `==` for value equality. Mutable objects such as lists/dicts can be changed through any reference to the same object.

### Collections and comprehensions

Use lists for ordered mutable sequences, tuples for fixed records/collections, dictionaries for key/value lookup, and sets for unique membership. Comprehensions are useful when they stay readable:

```python
# DOC: Iterate bounded collection/stream; each iteration binds current element.
active_names = [user.name for user in users if user.active]
# DOC: Iterate bounded collection/stream; each iteration binds current element.
user_by_id = {user.id: user for user in users}
# DOC: Iterate bounded collection/stream; each iteration binds current element.
unique_tags = {tag.lower() for tag in tags}
```

Prefer a loop or named helper over deeply nested comprehensions. Dictionary/set iteration order is insertion-ordered in supported modern Python versions, but data contracts should not depend on accidental ordering unless it is explicitly part of the design.

### Functions, arguments, and scope

Functions are first-class values. Use positional/keyword parameters and return values to make behavior clear. Avoid mutable default arguments: the default object is created once when the function is defined.

```python
# DOC: Function signature declares inputs and return type/behavior; invocation runs body.
def normalize_tags(tags: list[str] | None = None) -> list[str]:
    # DOC: Conditional guard ensures following action only for valid state.
    if tags is None:
        # DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
        tags = []
    # DOC: Iterate bounded collection/stream; each iteration binds current element.
    return [tag.strip().lower() for tag in tags if tag.strip()]
```

Use `*args`/`**kwargs` only when a variable argument contract is useful. Keep functions focused and avoid hidden mutation. Closures capture names from their surrounding scope; understand when a closure observes a later binding or mutable object.

### Iterators, generators, and context managers

An iterator produces values on demand. A generator function uses `yield` to produce a lazy sequence, which can reduce memory use for streaming workloads.

```python
# DOC: Function signature declares inputs and return type/behavior; invocation runs body.
def read_nonempty_lines(path):
    # DOC: Open UTF-8 text file using context manager; closes automatically.
    with open(path, encoding="utf-8") as file:
        # DOC: Iterate bounded collection/stream; each iteration binds current element.
        for line in file:
            # DOC: Conditional guard ensures following action only for valid state.
            if line.strip():
                # DOC: Yield one value lazily rather than materializing entire file.
                yield line.rstrip("\n")
```

Context managers (`with`) define setup/cleanup boundaries for files, locks, database connections, and other resources. Ensure cleanup happens on success and failure.

### Exceptions and data models

Raise specific exceptions for exceptional conditions, catch only errors you can handle, and preserve useful context with exception chaining. Do not use exceptions for ordinary loop control or silently ignore them.

```python
# DOC: Define a class/interface; methods and fields belong to this type.
class MissingUserError(Exception):
    # DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
    pass

# DOC: Establish exception handling or guaranteed cleanup boundary.
try:
    # DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
    user = load_user(user_id)
# DOC: Establish exception handling or guaranteed cleanup boundary.
except DatabaseError as exc:
    # DOC: Raise typed error, preserve cause when chaining.
    raise RuntimeError("Could not load user") from exc
```

Use `dataclass` for simple structured data. Use validation libraries or explicit checks for untrusted input; type hints do not validate runtime values.

```python
# DOC: Import or declare the named module, namespace or standard-library dependency.
from dataclasses import dataclass

# DOC: Framework/decorator metadata binds class, lifecycle, route or immutable data contract.
@dataclass(frozen=True)
# DOC: Define a class/interface; methods and fields belong to this type.
class UserSummary:
    # DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
    user_id: int
    # DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
    display_name: str
```

### Modules, packages, and type hints

A module is a Python file; a package organizes related modules. Keep imports acyclic and avoid placing application startup side effects at import time. Use `if __name__ == "__main__":` for command-line entry points where appropriate.

Type hints document interfaces and enable static analysis, editor support, and safer refactoring. They are not runtime enforcement. Annotate public functions and important boundaries, and use a type checker such as mypy or Pyright if the project adopts one.

```python
# DOC: Function signature declares inputs and return type/behavior; invocation runs body.
def find_user(user_id: int) -> UserSummary | None:
    # DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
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
# DOC: Import or declare the named module, namespace or standard-library dependency.
from fastapi import FastAPI
# DOC: Import or declare the named module, namespace or standard-library dependency.
from pydantic import BaseModel

# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
app = FastAPI()

# DOC: Define a class/interface; methods and fields belong to this type.
class PredictRequest(BaseModel):
    # DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
    text: str

# DOC: Framework/decorator metadata binds class, lifecycle, route or immutable data contract.
@app.post("/predict")
# DOC: Function signature declares inputs and return type/behavior; invocation runs body.
async def predict(request: PredictRequest) -> dict[str, str]:
    # DOC: Return computed result or response to caller.
    return {"result": request.text}
```

This minimal example is illustrative, not a production model-serving design. In production, define authentication/authorization, request limits, timeouts, validation constraints, error responses, observability, and deployment workers. `async def` only helps when called libraries are non-blocking; synchronous CPU/GPU inference can block the event loop. Use an appropriate worker queue or execution pool and bound concurrency based on model memory and hardware.

Use FastAPI dependencies for shared resources such as authenticated identity and request-scoped services, but make resource lifetime explicit. Do not create a database connection or load a large model for every request. Initialize long-lived resources in the app lifecycle and close them during shutdown.

## 6. PyTorch: Tensors, Training, and Inference

PyTorch is a tensor and machine-learning framework. A tensor has shape, dtype, device, and gradient-tracking behavior. Training typically combines a model, loss function, optimizer, data pipeline, and an explicit training loop.

```python
# DOC: Import or declare the named module, namespace or standard-library dependency.
import torch
# DOC: Import or declare the named module, namespace or standard-library dependency.
from torch import nn

# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
model = nn.Linear(8, 2)
# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3)
# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
features = torch.randn(16, 8)
# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
labels = torch.randint(0, 2, (16,))

# DOC: Set PyTorch training behavior for modules such as dropout/batch norm.
model.train()
# DOC: Clear existing gradients before accumulation.
optimizer.zero_grad(set_to_none=True)
# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
logits = model(features)
# DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
loss = nn.CrossEntropyLoss()(logits, labels)
# DOC: Backpropagate loss to populate parameter gradients.
loss.backward()
# DOC: Update model parameters according to optimizer gradients.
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
# DOC: Import or declare the named module, namespace or standard-library dependency.
from dataclasses import dataclass
# DOC: Import or declare the named module, namespace or standard-library dependency.
from decimal import Decimal
# DOC: Framework/decorator metadata binds class, lifecycle, route or immutable data contract.
@dataclass(frozen=True)
# DOC: Declare typed order/request value object; fields define its data contract.
class Order:
    # DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
    id: int
    # DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
    amount: Decimal
# DOC: Executable entry point; initialize and invoke business example here.
def main():
    # DOC: Initialize ordered collection of order data with declared element shape.
    rows = [Order(int("42"), Decimal("12.50"))]
    # DOC: Construct key-to-value index for direct lookup rather than repeated linear scans.
    index = {row.id: row for row in rows}
    # DOC: Reduce rows into aggregate total using numeric type appropriate to amount.
    total = sum((row.amount for row in rows), Decimal("0"))
    # DOC: Look up key existence before reading corresponding value.
    if 42 in index:
        # DOC: Emit result to console; never log confidential real work data.
        print(total)
# DOC: Conditional guard ensures following action only for valid state.
if __name__ == "__main__":
    # DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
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
# Decorator creates constructor and equality.
from dataclasses import dataclass

# Structural interface contract.
from typing import Protocol

# Standard SQL driver.
import sqlite3


# Prevent field rebinding after init.
@dataclass(frozen=True)
# Request DTO.
class Query:
    # Zero-based page type hint, not runtime check.
    page: int
    # Size validated in service.
    size: int
    # Literal search.
    q: str


# Immutable value object.
@dataclass(frozen=True)
# Represents minor units, not entity identity.
class Money:
    # Integer minor units.
    minor: int

    # Hook after dataclass init.
    def __post_init__(self):
        # Reject bool/non-int and negative.
        if type(self.minor) is not int or self.minor < 0:
            raise ValueError("amount")


# Dependencies can implement structurally.
class Repository(Protocol):
    # Return row tuples scoped to tenant.
    def rows(self, tenant: str) -> list[tuple[str, int]]: ...


# Concrete SQL implementation.
class SqlRepository:
    # Inject connection via instance field.
    def __init__(self, conn: sqlite3.Connection):
        self.conn = conn

    # Typed parameter and return hints.
    def rows(self, tenant: str) -> list[tuple[str, int]]:
        # One-element tuple binds value; fetchall only tiny lab.
        return self.conn.execute(
            "SELECT customer,amount_minor FROM orders WHERE tenant=?", (tenant,)
        ).fetchall()


# Response DTO with immutable fields.
@dataclass(frozen=True)
# Output not persistent entity.
class Item:
    # Group key.
    customer: str
    # Sum amount.
    amount_minor: int


# Business implementation.
class ServiceImpl:
    # Inject dependency by Protocol.
    def __init__(self, repo: Repository):
        self.repo = repo

    # Request scoped aggregate, returns envelope.
    def search(self, tenant: str, query: Query) -> dict:
        # Validate type and range incl bool rejection.
        if (
            type(query.page) is not int
            or type(query.size) is not int
            or not 0 <= query.page <= 1000
            or not 1 <= query.size <= 100
        ):
            raise ValueError("page")
        # Validate search input.
        if not isinstance(query.q, str) or len(query.q) > 100:
            raise ValueError("search")
        # Hash map per request.
        totals: dict[str, int] = {}
        # Tuple unpacking per row.
        for customer, amount in self.repo.rows(tenant):
            # Case-insensitive literal search; skip unmatched.
            if query.q.strip().casefold() not in customer.casefold():
                continue
            # dict.get(key,default) handles first amount; VO validates.
            totals[customer] = totals.get(customer, 0) + Money(amount).minor
        # sorted entry tuples; comprehension creates list.
        ordered = [Item(k, v) for k, v in sorted(totals.items())]
        # Zero-based offset.
        start = query.page * query.size
        # Slice clamps end and maps DTO explicitly.
        return {
            "items": [
                {"customer": x.customer, "amountMinor": x.amount_minor}
                for x in ordered[start : start + query.size]
            ],
            "total": len(ordered),
        }


# Adapter signature; tenant trusted principal, other inputs untrusted.
def controller(service: ServiceImpl, principal_tenant: str, page: int, size: int, q: str):
    # Build DTO and delegate.
    return service.search(principal_tenant, Query(page, size, q))


# Main creates isolated connection.
def main():
    # Ephemeral SQLite.
    conn = sqlite3.connect(":memory:")
    # Ensure close even if assertion fails.
    try:
        # Create synthetic schema.
        conn.execute("CREATE TABLE orders(tenant TEXT,customer TEXT,amount_minor INTEGER)")
        # Bind each tuple, cross-tenant fixture.
        conn.executemany(
            "INSERT INTO orders VALUES(?,?,?)",
            [("a", "Kim", 100), ("a", "Kim", 200), ("b", "Kim", 999)],
        )
        # Inject layers and invoke query.
        result = controller(ServiceImpl(SqlRepository(conn)), "a", 0, 10, "kim")
        # Check aggregation and tenant isolation.
        assert result == {
            "items": [{"customer": "Kim", "amountMinor": 300}],
            "total": 1,
        }, result
        # Success evidence.
        print("Python order layers OK")
    # Close acquired resource always.
    finally:
        conn.close()


# Direct execution only, no side effects on import.
if __name__ == "__main__":
    main()
```




## FastAPI query binding, response DTO and controller dependency

Project: api/orders.py, services/orders.py, domain/money.py, schemas/orders.py, repositories/sql.py, core/auth.py, tests/. Router fragment relies on application-specific verified auth and connection dependencies. Blocking sqlite3 requires sync def endpoint.

```python
# Type plus metadata.
from typing import Annotated

# Router, dependencies, query constraints, errors; Param alias.
from fastapi import APIRouter, Depends, Query as Param, HTTPException

# Runtime schema validation.
from pydantic import BaseModel

# Import application service and DTO.
from .services import ServiceImpl, Query

# App-defined verified tenant and request-scoped services.
from .dependencies import require_tenant, get_service

# Prefix and OpenAPI tags.
router = APIRouter(prefix="/api/orders", tags=["orders"])


# Response schema prevents internal field leak.
class ItemResponse(BaseModel):
    # Customer group.
    customer: str
    # Wire format camelCase.
    amountMinor: int


# Envelope schema.
class PageResponse(BaseModel):
    # Typed nested list.
    items: list[ItemResponse]
    # Group count.
    total: int


# Route GET and response validation.
@router.get("", response_model=PageResponse)
# Dependency authenticates principal and authorizes access.
def list_orders(
    tenant: Annotated[str, Depends(require_tenant)],
    # Factory injects repo and manages DB lifetime.
    service: Annotated[ServiceImpl, Depends(get_service)],
    # Bounds and default before call.
    page: Annotated[int, Param(ge=0, le=1000)] = 0,
    # Bounded page size.
    size: Annotated[int, Param(ge=1, le=100)] = 25,
    # Validate search text length.
    q: Annotated[str, Param(max_length=100)] = "",
):
    # Delegate to use case and serialize response.
    try:
        return service.search(tenant, Query(page, size, q))
    # Map invalid input; do not expose exception detail.
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid query") from exc
```

Mount router in app; require_tenant derives identity from verified session/token, get_service yields and closes connection. Return 401/403 for auth, 422 validation, 400 business query.


## Python SQLite repository: search, paging and detail

Actual local adapter from hands-on-labs/professional-screen/server.py. Imports sqlite3, Path, io, hashlib, uuid and openpyxl in the executable lab. Store holds a connection scoped to the serial demo server. A production FastAPI dependency provides authenticated tenant and per-request connection/transaction. The DTO wire shape is items / total, each row id/customer/day/amountMinor.

```python
# Method receives trusted tenant, default filters, one-based page, optional export mode.
def search(self, tenant, q="", sort="id", direction="asc", page=1, size=25, all_rows=False):
    # Dict maps allowed API field names to constant SQL identifiers.
    fields = {"id": "id", "customer": "customer", "day": "day", "amountMinor": "amount_minor"}
    # Set membership and chained comparisons enforce sort and resource limits.
    if (
        sort not in fields
        or direction not in {"asc", "desc"}
        or not 1 <= page <= 10000
        or not 1 <= size <= 100
        or len(q) > 100
    ):
        # Controller maps validation error to 400.
        raise ValueError("invalid query")
    # Fixed WHERE branch, literal substring avoiding LIKE wildcard semantics; SQLite lower limited for Unicode.
    where = "tenant=? AND instr(lower(customer),lower(?))>0" if q else "tenant=?"
    # Tuple of bound values, trailing comma single-element tuple.
    args = (tenant, q) if q else (tenant,)
    # Count with identical tenant/filter predicate; tuple first field.
    total = self.db.execute(f"SELECT count(*) FROM orders WHERE {where}", args).fetchone()[0]
    # Prevent unbounded workbook memory, async export for larger work.
    if all_rows and total > 1000:
        raise ValueError("export limit")
    # Only allowlisted identifier/direction interpolation; id stable tie-breaker.
    sql = f"SELECT id,customer,day,amount_minor FROM orders WHERE {where} ORDER BY {fields[sort]} {direction},id ASC LIMIT ? OFFSET ?"
    # Tuple unpacking adds bound limit and offset, same filter for export.
    rows = self.db.execute(
        sql, (*args, 1000 if all_rows else size, 0 if all_rows else (page - 1) * size)
    ).fetchall()
    # List comprehension maps row tuple to DTO dict, total unaffected by page.
    return {"items": [dict(zip(("id", *HEADERS), r)) for r in rows], "total": total}
```




## Python file storage and Excel export/import

The following methods are directly implemented in the lab Store. Quarantine/scanning in production must not be skipped; the lab treats synthetic TXT/PNG as READY. Registry metadata has tenant, UUID, SHA-256, status; file path is generated, never user-controlled.

```python
# Receive authenticated tenant, untrusted name, bounded byte sequence.
def upload(self, tenant, name, content):
    # Reject zero or oversized files before writing.
    if not 0 < len(content) <= MAX_FILE:
        raise ValueError("file size")
    # Only suffix is inspected; never use supplied path.
    suffix = Path(name).suffix.lower()
    # Allowlist content types for lab.
    if suffix not in (".txt", ".png"):
        raise ValueError("unsupported file")
    # Signature check is not decoding or malware scan.
    if suffix == ".png" and not content.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("invalid PNG signature")
    # Reject malformed UTF-8 rather than silently replace.
    if suffix == ".txt":
        content.decode("utf-8")
    # Generate UUID path and safe download name.
    doc = str(uuid.uuid4())
    name = "document" + suffix
    key = self.root / doc
    # Write object bytes to private directory.
    key.write_bytes(content)
    # Compensate if metadata insert fails.
    try:
        # Transactional bound metadata and checksum; synthetic READY only.
        with self.db:
            self.db.execute(
                "INSERT INTO documents VALUES(?,?,?,?,?)",
                (doc, tenant, name, hashlib.sha256(content).hexdigest(), "READY"),
            )
    # Catch error to clean orphan object, then propagate.
    except Exception:
        # Delete object even when missing; rethrow original error.
        key.unlink(missing_ok=True)
        raise
    # Return metadata ID, not storage path.
    return {"id": doc, "status": "READY"}


# Authenticated tenant plus document ID contract.
def download(self, tenant, doc):
    # Bind ID and tenant, demand READY only.
    row = self.db.execute(
        "SELECT filename,checksum FROM documents WHERE id=? AND tenant=? AND status='READY'",
        (doc, tenant),
    ).fetchone()
    # Do not reveal whether object belongs to another tenant.
    if not row:
        raise LookupError("not found")
    # Read generated key only after repository lookup.
    data = (self.root / doc).read_bytes()
    # Check integrity before releasing bytes.
    if hashlib.sha256(data).hexdigest() != row[1]:
        raise ValueError("checksum")
    # Tuple safe attachment name and raw bytes.
    return row[0], data


# Keyword arguments forward validated filters to same repository query.
def export(self, tenant, **filters):
    # Export all matching bounded rows, not only current page.
    rows = self.search(tenant, all_rows=True, **filters)["items"]
    # openpyxl creates workbook and header row.
    book = Workbook()
    sheet = book.active
    sheet.title = "Orders"
    sheet.append(HEADERS)
    # Iterate list of DTO dictionaries.
    for row in rows:
        # Header order; mark user-controlled text as string rather than formula.
        sheet.append([row[k] for k in HEADERS])
        sheet.cell(sheet.max_row, 1).data_type = "s"
    # In-memory binary stream; save, close and return bytes.
    output = io.BytesIO()
    book.save(output)
    book.close()
    return output.getvalue()
```

Import source in same directory implements ZIP expansion limit, macro/external link checks, header and formula/type checks, validation of all rows and transaction rollback. Below is the transaction and validation boundary.


## Python XLSX import: validation and atomic write

Use the exact import method in the local lab. HEADERS=("customer","day","amountMinor"). ZIP package inspection occurs before openpyxl.

```python
# Trusted tenant and workbook bytes; all-or-nothing policy.
def import_xlsx(self, tenant, data):
    # Limit compressed bytes.
    if not 0 < len(data) <= MAX_FILE:
        raise ValueError("file size")
    # Open ZIP safely without extracting paths to filesystem.
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        # List ZipInfo metadata.
        entries = archive.infolist()
        # Cap entry count and claimed expansion; also enforce process resource quota in production.
        if len(entries) > 100 or sum(i.file_size for i in entries) > 8 * MAX_FILE:
            raise ValueError("ZIP limit")
        # Reject active and external link parts.
        if any(
            "vbaproject" in i.filename.lower() or "externallinks/" in i.filename.lower()
            for i in entries
        ):
            raise ValueError("active/external workbook")
    # Read-only workbook, preserve formula marker rather than cached result.
    book = load_workbook(io.BytesIO(data), read_only=True, data_only=False, keep_links=False)
    # Always close workbook even on bad row.
    try:
        # One worksheet contract.
        if len(book.sheetnames) != 1:
            raise ValueError("one sheet only")
        # Iterate cells rather than arbitrary formula evaluation.
        sheet = book.active
        iterator = sheet.iter_rows()
        # Validate width and row bounds.
        if sheet.max_row is None or sheet.max_column != 3 or sheet.max_row > 1001:
            raise ValueError("sheet limit")
        # Exact header tuple and order.
        if tuple(c.value for c in next(iterator, ())) != HEADERS:
            raise ValueError("header mismatch")
        # Bounded list of validated tuples, not raw cells.
        rows = []
        # Iterate each subsequent row.
        for cells in iterator:
            # Reject formula cells and wrong column count.
            if len(cells) != 3 or any(c.data_type == "f" for c in cells):
                raise ValueError("formula/column")
            # Generator unpack to three variables.
            customer, day, amount = (c.value for c in cells)
            # Validate text and reject formula-like prefixes for downstream safety.
            if (
                not isinstance(customer, str)
                or not 1 <= len(customer) <= 100
                or customer.startswith(("=", "+", "-", "@", "\t", "\r"))
            ):
                raise ValueError("customer")
            # Strict ISO date parse and roundtrip.
            if not isinstance(day, str) or date.fromisoformat(day).isoformat() != day:
                raise ValueError("ISO day")
            # Reject bool/floats and range overflow.
            if type(amount) is not int or not 0 <= amount <= 10**12:
                raise ValueError("amount")
            # Attach verified tenant; never import tenant from spreadsheet.
            rows.append((tenant, customer, day, amount))
        # Reject empty import.
        if not rows:
            raise ValueError("no data")
        # SQLite transaction context rolls back on exception; parameterized batch.
        with self.db:
            self.db.executemany(
                "INSERT INTO orders(tenant,customer,day,amount_minor) VALUES(?,?,?,?)", rows
            )
        # Success count only after commit completes.
        return {"imported": len(rows)}
    # Release workbook resources.
    finally:
        book.close()
```


