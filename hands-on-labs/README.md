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

## Professional screen labs by language

- From the root, run `python -m pip install -r requirements-screen-lab.txt` and `python hands-on-labs/professional-screen/server.py`. Loopback 127.0.0.1:8765 only; synthetic tenant, temporary files removed at exit. Never enter actual customer data.
- Validate using `python -m unittest discover -s hands-on-labs -p "test_professional_screen.py" -v`: actual HTTP search/paging, detail, multipart document upload/download, XLSX export/import, tenant/sort constraints, transaction and checksum.
- JS: create a Vite project, use orders.html as index.html body, link grid.css and load orders.mjs as module; copy vite.config.mjs. For jQuery install jquery and use orders-jquery.mjs; TS uses screenApi.ts + orders-ts.ts and axios. React/Vue/Angular use the paths and framework entry described in their respective documents. Angular proxy /api to 127.0.0.1:8765, bind host 127.0.0.1:4200.
- Flutter uses lib/main.dart and the file_picker version specified in its guide on a supported desktop environment. Actual browser/Flutter SDK builds and UI E2E require additional verification. CI checks JS syntax and executes the Python API integration tests.
- Local storage example verifies UUID files, metadata and checksums only; it is not real IAM/S3, malware scanning or SSO. Each language's independent implementation excerpts require verification against its chosen SDK/DB.

### Advanced event and dashboard lab
GET /api/search validates repeated customer, start/end, q, sort/direction, size/page and mode and returns current page items plus full matching aggregate series. Elastic/vector/hybrid explicitly return 501 when not connected. Choose event-controls.html + events-js.mjs, events-jq.mjs or events-ts.ts in Vite (install Chart.js and axios/jquery as required). advanced-react.ts, advanced-vue.ts, advanced-angular.ts + advanced-orders.html and advanced-flutter.dart use their respective framework environments in the guides. typecheck/verify.sh verifies TypeScript/React/Vue SFC/Angular class types in a separate temporary directory using the lockfile. Actual Angular template build, Flutter SDK/UI E2E, external engines/commercial grid licenses require independent validation.


### Async XLSX report lab

`POST /api/reports` (JSON format=XLSX, q/customers/start/end, Idempotency-Key); status/content GET. ReportClient, ReportButton.tsx/vue, report-button.component.ts, report_button.dart. Generate report on event screen captures all matching rows, polls and downloads. SQL only; 16-job in-memory queue. Angular strictTemplates checks; optional JS/jQuery/TS Chromium browser tests: RUN_BROWSER_TESTS=1 bash typecheck/verify.sh (install Playwright Chromium or set CHROMIUM_BIN). Flutter SDK/device verification remains separate.
