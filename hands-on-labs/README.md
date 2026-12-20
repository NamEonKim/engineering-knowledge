# Runnable order service lab

[한국어](README.ko.md) · [Architecture](../architecture/README.md)

Python 3.11+ standard library only. Exercise HTTP → order use case → atomic stock decrement, order and outbox in SQLite. Initial stock: 5 units of P001. Production pools, auth, TLS and an event publisher are outside scope. Binds to loopback only; never use as a production server.

## Run
```bash
python -m unittest discover -s hands-on-labs -p 'test_*.py' -v
python hands-on-labs/orders.py --db orders-lab.sqlite --port 8080
# separate terminal (PowerShell: curl.exe)
curl http://127.0.0.1:8080/health
curl -i -X POST http://127.0.0.1:8080/orders -H 'Content-Type: application/json' -H 'Idempotency-Key: demo-1' -d '{"sku":"P001","qty":2}'
```

On a fresh DB expect 201 and an order ID, repeat for 200 and the same ID, or change quantity with the same key for 409. Ctrl+C stops the server. Existing lab DB data persists. Tests use temporary databases only.

## Deepening
BEGIN IMMEDIATE serializes SQLite writers. Conditional UPDATE plus a unique key protect stock and idempotency. The outbox row commits atomically but broker delivery, replay and consumer deduplication remain exercises. Revalidate isolation, locks, pools and query plans when moving to PostgreSQL; test security and recovery in the target platform.

Source files: `hands-on-labs/orders.py`, `hands-on-labs/test_orders.py`.

## Vector database query lab

[Product queries and runnable lab](../ai-engineering/vector-databases/vector_database_professional_guide.md)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** lab depends on machine state

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | use isolated environment, pinned dependencies and temp files |
| Development/integration and diagnosis | inspect verbose unittest output and root traceback |
| Mitigation and recovery | recreate temp environment, never use production resources |
| Exit and acceptance | run twice and verify deterministic results and cleanup |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)


## Additional practical deep dives

- [Advanced business SQL and MERGE](../database/03-advanced-sql-business.md)
- [JOIN types, execution plans and tuning](../database/database_professional_guide.md)
- [Dialect dates, weekdays, arithmetic and aggregates](../database/05-sql-dialect-functions.md)
- [Complex SQL in MyBatis/JPA](../database/06-mybatis-jpa-complex-sql.md)
- [Linux/Unix/PowerShell/CMD commands](../os-engineering/01-command-reference.md)
- [Shell, PowerShell and CMD batch programs](../os-engineering/02-shell-batch.md)
- [Vim editor and shortcuts](../os-engineering/03-vim.md)
- [Node.js backend engineering](../backend/nodejs/nodejs_professional_guide.md)

## Runnable SQL, Bash and Node.js exercises

```bash
python -m pip install -r requirements-sql-lab.txt
python -m unittest discover -s hands-on-labs -p 'test_*.py' -v
python hands-on-labs/sql_merge_lab.py
python hands-on-labs/sql_benchmark.py
node --test hands-on-labs/node/server.test.mjs
```


## Enterprise collaboration and document management

- [Jira, Confluence, Microsoft 365, ServiceNow, governance and adoption](../enterprise-systems/collaboration/README.md)


Lab: `python -m unittest discover -s hands-on-labs -p "test_itsm_workflow.py" -v` from root (synthetic data; not live ServiceNow).


## Language and enterprise screen database labs

Run from repository root. Synthetic SQLite and small BLOB only; no real scanning, SaaS or HTTP deployment. C#/Dart require SDK. Node TS execution is not type checking.

```sh
python -m unittest discover -s hands-on-labs -p 'test_screen_store.py' -v
cd hands-on-labs/languages
cc -std=c17 -Wall -Wextra -Werror c.c -o /tmp/lang-c && /tmp/lang-c
c++ -std=c++20 -Wall -Wextra -Werror cpp.cpp -o /tmp/lang-cpp && /tmp/lang-cpp
java Orders.java
python orders.py
node orders.mjs
node orders.ts
go run main.go
```


## Professional backend layer labs

Run from hands-on-labs/professional-backend. C/C++/Java/Python/Go/C#/Node.js model the same customer aggregation and tenant isolation; synthetic principal, not production authentication.

```bash
cc -std=c17 -Wall -Wextra -Werror order_layers.c -o /tmp/c_order && /tmp/c_order
c++ -std=c++20 -Wall -Wextra -Werror order_layers.cpp -o /tmp/cpp_order && /tmp/cpp_order
java OrderLayers.java
python order_layers.py
node order-layers.mjs
go run order_layers.go
dotnet new console -o /tmp/professional-dotnet
cp LayerProgram.cs /tmp/professional-dotnet/Program.cs
dotnet run --project /tmp/professional-dotnet
```
