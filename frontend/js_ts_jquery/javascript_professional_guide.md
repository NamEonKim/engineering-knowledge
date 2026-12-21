# JavaScript Professional Guide

[한국어](javascript_professional_guide.ko.md)

## Getting started and prerequisites

Node.js 24: `node orders.mjs`; expect 1250. Browser JS uses DOM; Node.js uses server APIs.

## Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `let, const, var; number, bigint, string, boolean, null, undefined` | Block scope vs function scope; const binding not frozen object; number IEEE 754. |
| `globalThis; export const; let count=0` | Prefer module scope; global mutable data leaks between requests. |
| `get id() { ... }; set id(value) { ... }` | Accessor property; validate incoming value; private # fields. |
| `Number(value); Number.parseInt(str,radix); String(value)` | Check Number.isFinite/Number.isSafeInteger; parseInt accepts prefix. |
| `Array.isArray(x); arr.push(...items) -> number; arr.slice(start,end)` | Dynamic arrays; slice shallow copy, splice mutates. |
| `arr.map(fn); filter(fn); reduce(fn,initial); find(fn)` | Callback receives element/index/array; find undefined on miss. |
| `Map.set(key,value) -> Map; get(key); Set.add(value)` | Any key; object keys coerced to string/symbol; no native tuple type. |
| `if, switch, for, for...of, for...in, while, do` | for...of values, for...in enumerable property keys; avoid forEach with await. |
| `===; ??; ?. ; destructuring; ...spread` | Strict equality, nullish fallback keeps zero; spread shallow. |
| `async function f(); Promise.all(iterable); Promise.allSettled(...)` | Fail-fast all, settled outcomes; cap concurrency; Promise.race not cancellation. |
| `try/catch/finally; throw new Error(message,{cause})` | Propagate meaningful error; never log secrets. |

## Coding exercise

```javascript
// DOC: Convert textual input to numeric ID; check invalid type/range before use.
const id = Number("42");
// DOC: Check conversion failure, integer precision and range before narrowing.
if (!Number.isSafeInteger(id)) throw new Error("invalid id");
// DOC: Initialize ordered collection of order data with declared element shape.
const rows = [{id, amount:1250}];
// DOC: Construct key-to-value index for direct lookup rather than repeated linear scans.
const index = new Map(rows.map(row => [row.id,row]));
// DOC: Reduce rows into aggregate total using numeric type appropriate to amount.
const total = rows.reduce((sum,row) => sum+row.amount,0);
// DOC: Look up key existence before reading corresponding value.
if (index.has(id)) console.log(total);
```

## Advanced implementation and failure handling

Use integer minor currency units or decimal library, schema validation of JSON, parameterized SQL, streaming for huge files and AbortSignal for I/O. Event-loop delay, heap and active handles reveal blocking sync operations or resource leaks.

## Official references

- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
- https://nodejs.org/api/


## Responsive grid CSS: two-axis scrolling, modal, columns

Put in src/shared/styles/grid.css. Import once in app shell or feature entry. Scope selectors to .order-screen, use CSS custom properties/tokens and CSS modules or Angular encapsulation rather than global table/* resets. Vue scoped CSS covers local selectors; shared global stylesheet intentionally imported. Flutter uses ThemeData/BoxConstraints rather than CSS.

```css
/* CSS custom properties, grid layout, min-width allows shrinking inside flex/grid parents. */
.order-screen {
  --gap: 12px;
  --border: #cbd5e1;
  color: #1f2937;
  display: grid;
  gap: var(--gap);
  min-width: 0;
}
/* Flex toolbar wraps controls for narrow screens. */
.order-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--gap);
}
/* Inherit font and control padding; labels remain visible. */
.order-toolbar input,
.order-toolbar select,
.order-toolbar button {
  font: inherit;
  padding: 8px;
}
/* One scroll container provides both horizontal/vertical bars when content overflows. */
.order-scroll {
  max-height: 440px;
  max-width: 100%;
  overflow: auto;
  border: 1px solid var(--border);
}
/* Fixed layout honors colgroup widths, min-width triggers horizontal scrolling. */
.order-table {
  width: 100%;
  min-width: 680px;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
}
/* Cell formatting and ellipsis; expose full content in detail view/title. */
.order-table th,
.order-table td {
  padding: 10px;
  border-bottom: 1px solid var(--border);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: left;
}
/* Sticky header within scroll container; opaque background. */
.order-table th {
  position: sticky;
  top: 0;
  background: #f1f5f9;
  z-index: 1;
}
/* Sticky element also anchors absolute resize handle position. */
.order-table th {
  position: sticky;
}
/* Handle on header edge, pointer drag, no touch scroll capture on handle. */
.order-resize {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 10px;
  cursor: col-resize;
  touch-action: none;
}
/* Keyboard-visible focus, avoid outline removal. */
.order-table button:focus-visible,
.order-toolbar button:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}
/* Pagination controls responsive wrapping. */
.order-pages {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
/* Native dialog max size responsive to viewport. */
.order-detail {
  max-width: min(92vw, 560px);
  padding: 24px;
  border: 1px solid var(--border);
  border-radius: 8px;
}
/* Modal backdrop dimming; native showModal handles inert background. */
.order-detail::backdrop {
  background: rgb(0 0 0 / 45%);
}
/* High contrast error; text and role alert, not color alone. */
.order-error {
  color: #991b1b;
}
/* Small viewport adjust controls and table height; preserve column scroll. */
@media (max-width: 600px) {
  .order-toolbar {
    align-items: stretch;
  }
  .order-scroll {
    max-height: 360px;
  }
}
```

Keyboard resize alternative: provide range input for column width in every example; pointer handle is enhancement. Use semantic table header and explicit labels. Large datasets: server pagination and row virtualization if framework grid supports it.


## HTML for the full orders screen

Place this markup in index.html and load grid.css and the script below after it using a module/bundler. Vite proxy /api to 127.0.0.1:8765.

```html
<!-- Semantic root for scoped styling. -->
<section class="order-screen">
  <!-- Search and page-size inputs are labeled; input values are strings. -->
  <label>Search<input id="q" maxlength="100" /></label
  ><label
    >Page size<select id="size">
      <option>10</option>
      <option selected>25</option>
      <option>50</option>
    </select></label
  >
  <!-- Keyboard-accessible pixel width. -->
  <label>Column width<input type="range" id="width" min="80" max="600" value="220" /></label>
  <!-- Export button and XLSX chooser; accept is advisory. -->
  <button id="export">Export XLSX</button
  ><label>Excel<input id="excel" type="file" accept=".xlsx" /></label>
  <!-- Document chooser; download stays disabled until ID returned. -->
  <label>File<input id="file" type="file" accept=".png,.txt" /></label
  ><button disabled id="download">Download document</button>
  <!-- Status/error live regions. -->
  <p id="status" role="status"></p>
  <p id="error" role="alert"></p>
  <!-- Two-axis overflow with fixed column widths and tbody target. -->
  <div class="order-scroll">
    <table class="order-table">
      <colgroup>
        <col />
        <col id="customer-col" style="width: 220px" />
        <col />
        <col />
        <col />
      </colgroup>
      <!-- Sort button and table headers; rows populated using safe text nodes. -->
      <thead>
        <tr>
          <th>ID</th>
          <th><button id="sort">Customer</button></th>
          <th>Day</th>
          <th>Amount</th>
          <th>Detail</th>
        </tr>
      </thead>
      <tbody id="rows"></tbody>
    </table>
  </div>
  <!-- Server paging controls and page count indicator. -->
  <button id="prev">Previous</button><span id="pages"></span><button id="next">Next</button>
  <!-- Native dialog detail; form method dialog closes it. -->
  <dialog id="detail" class="order-detail">
    <p id="detail-text"></p>
    <form method="dialog"><button>Close</button></form>
  </dialog>
  <!-- End root. -->
</section>
```




## Vanilla JavaScript: Fetch, DOM, file and Excel end to end

Use the HTML in this guide; native Fetch is enough. Unlike Axios, HTTP 400 does not reject fetch; explicitly check response.ok. Every API operation is implemented here in JavaScript (no TypeScript dependency). Use script type=module.

```javascript
// Arrow function accepts element ID and returns DOM node.
const $ = (id) => document.getElementById(id);
// Mutable UI state scoped to ES module; no window globals.
let filters = { q: "", page: 1, size: 25, sort: "id", direction: "asc" },
  total = 0,
  doc = "",
  request,
  timer;
// Accept path and optional RequestInit object.
async function call(path, init = {}) {
  // Fetch relative URL with same-origin cookie handling; abort signal comes from init.
  const r = await fetch("/api" + path, { ...init, credentials: "same-origin" });
  // Check HTTP status before consuming body.
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r;
  // End fetch wrapper.
}
// Encode all filter strings/numbers safely, never concatenate raw search text.
const query = () => new URLSearchParams(filters).toString();
// Compute boundaries from server count, not returned rows.
function pageButtons() {
  $("pages").textContent = filters.page + " / " + Math.max(1, Math.ceil(total / filters.size));
  $("prev").disabled = filters.page <= 1;
  $("next").disabled = filters.page * filters.size >= total;
}
// Nested for-of maps rows to cells; textContent avoids HTML injection, closure captures row ID.
function render(items) {
  $("rows").replaceChildren();
  for (const row of items) {
    const tr = document.createElement("tr");
    for (const v of [row.id, row.customer, row.day, row.amountMinor]) {
      const td = document.createElement("td");
      td.textContent = String(v);
      tr.append(td);
    }
    const cell = document.createElement("td"),
      button = document.createElement("button");
    button.textContent = "Open";
    button.onclick = () => show(row.id);
    cell.append(button);
    tr.append(cell);
    $("rows").append(tr);
  }
}
// Debounce cancels previous timer and HTTP request; update status.
function load() {
  clearTimeout(timer);
  request?.abort();
  const c = new AbortController();
  request = c;
  $("status").textContent = "Loading";
  $("error").textContent = "";
  // Parse JSON, only latest request renders, handle errors and completion.
  timer = setTimeout(async () => {
    try {
      const r = await call("/orders?" + query(), { signal: c.signal });
      const p = await r.json();
      if (!c.signal.aborted) {
        total = p.total;
        render(p.items);
        pageButtons();
      }
    } catch {
      if (!c.signal.aborted) {
        total = 0;
        render([]);
        pageButtons();
        $("error").textContent = "Load failed";
      }
    } finally {
      if (!c.signal.aborted) $("status").textContent = "";
    }
  }, 250);
  // End search lifecycle.
}
// Fetch detail by ID; older result cannot overwrite new selection; native dialog.
let detailRequest;
async function show(id) {
  detailRequest?.abort();
  const c = new AbortController();
  detailRequest = c;
  try {
    const row = await (
      await call("/orders/" + encodeURIComponent(id), { signal: c.signal })
    ).json();
    if (c.signal.aborted) return;
    $("detail-text").textContent = row.customer + " / " + row.amountMinor;
    if (!$("detail").open) $("detail").showModal();
  } catch {
    if (!c.signal.aborted) $("error").textContent = "Detail failed";
  }
}
// File size UX guard, multipart field name file, automatic boundary.
function multipart(file) {
  if (!file || file.size < 1 || file.size > 1048576) throw new Error("size");
  const form = new FormData();
  form.append("file", file, file.name);
  return form;
}
// Actual multipart POST, import triggers refresh; upload stores returned ID, reset file input.
async function submit(input, excel) {
  const file = input.files[0];
  input.value = "";
  if (!file) return;
  try {
    const r = await call(excel ? "/orders/import" : "/documents", {
      method: "POST",
      body: multipart(file),
    });
    const data = await r.json();
    if (excel) {
      $("status").textContent = "Imported " + data.imported;
      load();
    } else {
      doc = data.id;
      $("download").disabled = false;
      $("status").textContent = data.status;
    }
  } catch {
    $("error").textContent = "Upload/import failed";
  }
}
// Binary response as Blob; temporary URL, safe name, release memory; export includes filtered full set.
async function download(excel) {
  try {
    const r = await call(
      excel
        ? "/orders/export?" + query()
        : "/documents/" + encodeURIComponent(doc) + "/content",
    );
    const blob = await r.blob(),
      url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = excel ? "orders.xlsx" : "document";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    $("error").textContent = "Download failed";
  }
}
// Input event string resets page before debounced load.
$("q").oninput = (e) => {
  filters.q = e.target.value;
  filters.page = 1;
  load();
};
// Convert select text to number; reset page.
$("size").onchange = (e) => {
  filters.size = Number(e.target.value);
  filters.page = 1;
  load();
};
// Page buttons apply explicit boundary guard.
$("prev").onclick = () => {
  if (filters.page > 1) {
    filters.page--;
    load();
  }
};
$("next").onclick = () => {
  if (filters.page * filters.size < total) {
    filters.page++;
    load();
  }
};
// Toggle allowed sort and direction, reset page.
$("sort").onclick = () => {
  filters.direction =
    filters.sort === "customer" && filters.direction === "asc" ? "desc" : "asc";
  filters.sort = "customer";
  filters.page = 1;
  load();
};
// Update col width without DOM HTML string injection.
$("width").oninput = (e) => ($("customer-col").style.width = Number(e.target.value) + "px");
// Wire real file inputs to document/import distinct paths.
$("file").onchange = (e) => submit(e.target, false);
$("excel").onchange = (e) => submit(e.target, true);
// Wire both downloads and fetch initial page.
$("export").onclick = () => download(true);
$("download").onclick = () => download(false);
load();
```




## Enterprise grid, chart and UI component ecosystems

[한국어](javascript_professional_guide.ko.md)

### Selection by framework
| Platform | Built-in/maintainer UI | Additional UI and data grid | Charts |
|---|---|---|---|
| HTML/jQuery/JSP | HTML forms/table | jQuery UI, DataTables, DHTMLX Suite | DHTMLX Chart, Chart.js, ECharts |
| React | React DOM; no full official component kit | MUI, Ant Design, AG Grid, TanStack Table, DHTMLX wrapper | Recharts, ECharts, Chart.js |
| Vue | Vue core; no full official kit | Vuetify, Element Plus, PrimeVue, AG Grid, DHTMLX | ECharts, Chart.js, DHTMLX |
| Angular | Angular Material/CDK | MatTable, AG Grid, PrimeNG, DHTMLX | ECharts, Chart.js |
| Flutter | Material and Cupertino widgets, DataTable, PaginatedDataTable | two_dimensional_scrollables TableView, PlutoGrid, Syncfusion | fl_chart, Syncfusion Charts |

Check license by feature and version: AG Grid Community vs Enterprise; DHTMLX Suite and Syncfusion commercial terms; verify Vuetify/other package licenses and security maintenance. Never assume an enterprise feature is free. Pin versions in lockfiles. React/Vue UI libraries are ecosystem projects, not core official kits; Flutter includes Material/Cupertino.

### Implementing a table and chart
Define column schema (field/title/type/format/editor), stable row key, empty/loading/error, page size cap, row selection, sort and filter. Client-side mode for bounded dataset; server-side grid for large/permission-filtered datasets. Use virtual scrolling only for DOM cost, not network size. Grouping and pivot may require commercial features. Export all matching rows by async server job, not visible DOM. Accessible grid keyboard/focus/screen-reader, responsive width and column labels.

Example server pagination contract: GET /api/orders?page=1&size=25&sort=created_at&direction=desc returns items, total. For large changing data adopt keyset cursor including unique tie-breaker (created_at,id). Total counts may be expensive; do not claim exact if approximate. Chart endpoint GET /api/orders/summary?from=2026-01-01&to=2026-02-01 returns daily bucket, count and amountMinor; from inclusive/to exclusive. Server aggregates in requested business timezone, zero-fill missing dates explicitly, chart blanks mean unknown not zero. Line trend, bar comparison, stacked composition; avoid pie with many groups. Chart disposal/resize and downsampling.

### Library recipes
- DHTMLX Suite: install licensed package for framework/version, new dhx.Grid(container,{columns,data}), grid.data.parse(rows); chart new dhx.Chart(container,{type:"bar",scales,series}), chart.data.parse(series); destroy on teardown. Remote paging requires API adapter, not just loading all rows.
- Vuetify 3: npm install vuetify; createVuetify plugin, VDataTableServer headers/items/items-length/loading/options; translate options sortBy to allowlisted API fields. VDateInput availability differs by version; use supported field components. Vuetify is UI, not charting library.
- Flutter: Material DataTable(columns: List<DataColumn>, rows: List<DataRow>); PaginatedDataTable DataTableSource for page rows, TableView for virtualization. Cupertino widgets for iOS look, not a separate chart package. Use HTTP client/repository, FutureBuilder or state management, cancellation and mounted checks.
- AG Grid: install framework adapter; columnDefs, rowData, getRowId; server-side row model is Enterprise; infinite row model is an alternative for selected cases. MUI X DataGrid has Community and commercial editions.
- Angular MatTable: columns with matColumnDef, MatSort and MatPaginator; use remote query stream, not MatTableDataSource client filtering for remote pages.

### Failure handling
Wrong totals: inspect filters/auth conditions and shared API contract; duplicated pages: stable sort and cursor; slow grid: profile DOM and DB separately, query indexes and explain; chart shifts: timezone/bucket; stale request: cancel and generation guard; memory leak: destroy widget, observer and subscriptions. Validate accessibility and exports with same permission filters.


### Implementation example

```javascript
// DHTMLX Suite (global dhx from licensed build)
const grid = new dhx.Grid("grid", {
  columns:[{id:"id",header:[{text:"ID"}]},{id:"amountMinor",header:[{text:"Amount"}]}],
  data:[]
});
const chart = new dhx.Chart("chart", {
  type:"bar", scales:{bottom:{text:"bucket"},left:{}},
  series:[{id:"amountMinor",value:"amountMinor"}]
});
async function refresh() {
  const [rows, summary] = await Promise.all([
    fetch("/api/orders?page=1&size=25"),
    fetch("/api/orders/summary?from=2026-01-01&to=2026-02-01")
  ]);
  if (!rows.ok || !summary.ok) throw new Error("API failed");
  grid.data.removeAll();
  grid.data.parse((await rows.json()).items);
  chart.data.removeAll();
  chart.data.parse((await summary.json()).items);
}
function dispose() { grid.destructor(); chart.destructor(); }
```


### Official resources

- https://docs.dhtmlx.com/suite/
- https://vuetifyjs.com/en/api/v-data-table-server/
- https://api.flutter.dev/flutter/material/DataTable-class.html
- https://www.ag-grid.com/
- https://material.angular.io/components/table/overview
- https://mui.com/x/react-data-grid/
- https://echarts.apache.org/en/index.html


## Document upload, download, report generation and API/DB integration

[한국어](javascript_professional_guide.ko.md)

### Architecture and choices
Web/mobile file picker → FormData or signed upload → API authorization → quarantine object store → checksum/antivirus → metadata transaction → READY → authorized stream or short-lived signed download. Large files use multipart/resumable uploads with part checksums, expiry and cleanup. Store bytes in object storage (small bounded BLOBs may suit transactional requirements); metadata in DB. Never trust filenames, extensions, MIME or client tenant ID. Authorize every object access, sanitize file name and serve untrusted content as attachment. Prevent path traversal, zip bombs, macro malware, SVG active content, CSV formula injection. Audit actor/action/object; no sensitive bytes in logs.

### HTTP contract
| Method/path | Input | Output |
|---|---|---|
| POST /api/documents | multipart file + title, Idempotency-Key | 202: id,status=QUARANTINED |
| GET /api/documents/{id} | authorized principal | metadata, status |
| GET /api/documents/{id}/content | authorized principal, optional Range | 200/206 stream, Content-Type, Content-Disposition |
| DELETE /api/documents/{id} | permission, version | 204 or 409 retention/conflict |
| POST /api/reports | allowed filters, format CSV/XLSX/PDF | 202 job id |
| GET /api/reports/{id} | job owner or permitted role | QUEUED/RUNNING/READY/FAILED |
| GET /api/orders | page,size,sort,direction,q | items,total |
| GET /api/orders/summary | from,to,timezone | grouped items |

State machine: quarantine→scan→ready or rejected; report queued→running→ready/failed, cancellation and retention. Upload idempotency is tenant+key with request fingerprint; same key/different payload conflict. Object store commit and SQL commit not atomic; outbox reconciliation repairs dangling objects/rows. Download Range support only if implemented with correct Content-Range. Stream chunks and set length when known; avoid reading whole file into heap. Protect report jobs with quota, concurrency and export snapshot. Stale reports visibly timestamped. PDF via controlled templates, no arbitrary remote URLs; XLSX via Apache POI/openpyxl or streaming writer, escape formula-capable input; CSV quote using library.

### Backend and DB options
Spring MultipartFile + service + MyBatis mapper/JPA repository; stream InputStream to quarantine, not getBytes for unbounded data. JDBC/JPA native SQL for database-specific aggregation, DTO projections for reads; use @Version or UPDATE WHERE version. Node multipart streaming e.g. busboy + pg; Python FastAPI UploadFile and SQLAlchemy bound params; ASP.NET Core IFormFile with size limits + EF Core; Go multipart reader + database/sql. Set gateway and application body limits, object permissions, async worker timeouts. Use tenant from authenticated identity. No browser direct database access.

Database schema:


### Implementation example

```sql
CREATE TABLE document (
  id varchar(64) PRIMARY KEY, tenant_id varchar(64) NOT NULL,
  object_key varchar(256) NOT NULL UNIQUE, original_name varchar(255) NOT NULL,
  sha256 char(64) NOT NULL, size_bytes bigint NOT NULL CHECK(size_bytes >= 0),
  status varchar(20) NOT NULL CHECK(status IN ('QUARANTINED','READY','REJECTED')),
  version bigint NOT NULL, created_at timestamp NOT NULL
);
CREATE INDEX doc_tenant_status ON document(tenant_id,status,created_at);
-- Bind parameters; tenant comes from authenticated principal.
SELECT object_key, original_name FROM document
WHERE id = :id AND tenant_id = :tenant AND status = 'READY';
-- For grid: allowlist sort field/direction before constructing SQL.
SELECT id, created_at, amount_minor FROM orders
WHERE tenant_id = :tenant
ORDER BY created_at DESC, id DESC
LIMIT :size OFFSET :offset;
-- PostgreSQL example; adapt timestamp and dialect to business timezone contract.
SELECT CAST(created_at AT TIME ZONE 'Asia/Seoul' AS date) AS bucket,
       COUNT(*) AS count, SUM(amount_minor) AS amount_minor
FROM orders
WHERE tenant_id=:tenant AND created_at >= :from AND created_at < :to
GROUP BY 1 ORDER BY 1;
```


### Official resources

- https://swagger.io/specification/
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Disposition
- https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html


### Browser implementation: Axios

```javascript
async function upload(file, key, signal, onProgress) {
  const data = new FormData(); data.append("file",file);
  return (await axios.post("/api/documents",data,{
    headers:{"Idempotency-Key":key},signal,
    onUploadProgress:e=>{ if(e.total) onProgress(e.loaded/e.total); }
  })).data;
}
async function download(id) {
  // For modest files only; large files use direct authorized URL/stream.
  const {data} = await axios.get("/api/documents/"+encodeURIComponent(id)+"/content",
    {responseType:"blob"});
  const url = URL.createObjectURL(data);
  const a = Object.assign(document.createElement("a"),{href:url,download:"document"});
  a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
```

### Failure handling and acceptance

413 compare gateway/app limits; 415 examine supported formats and actual signature; 429 quota; long scan wait worker backlog/DLQ; 403/404 per-object tenant/role; partial download Content-Length/Range/proxy timeout; orphan metadata outbox reconciliation; report totals snapshot/timezone/filters. Use synthetic files; test cross-tenant access, duplicate request, retention, huge memory use, network interruption, malicious input and CSV formulas, accessibility. Verify checksums before closure.

### OpenAPI and Swagger UI

Store contract in `openapi.yaml`, publish Swagger UI internally, generate TypeScript/Java client from the pinned schema and run compatibility checks in CI. Swagger UI Try it out uses the caller's test credentials; disable against production mutations or restrict by RBAC. A minimal multipart contract:

```yaml
openapi: 3.0.3
info: {title: Document API, version: 1.0.0}
paths:
  /api/documents:
    post:
      operationId: uploadDocument
      security: [{bearerAuth: []}]
      parameters:
        - in: header
          name: Idempotency-Key
          required: true
          schema: {type: string}
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              required: [file]
              properties:
                file: {type: string, format: binary}
                title: {type: string, maxLength: 255}
      responses:
        '202':
          description: Accepted for scanning
          content:
            application/json:
              schema:
                type: object
                required: [id, status]
                properties:
                  id: {type: string}
                  status: {type: string, enum: [QUARANTINED]}
        '403': {description: Forbidden}
        '409': {description: Idempotency conflict}
        '413': {description: File size exceeds limit}
components:
  securitySchemes:
    bearerAuth: {type: http, scheme: bearer}
```

Map API problem responses (RFC 9457) to field-level UI messages, keep trace ID, test 202 and 409 as distinct states. API versioning is independent of frontend release; add optional fields before requiring them.


## Enterprise screen events: page entry, menu, search and dashboard

Separate route/filter state, data lifecycle, selection, UI-only state and business actions. On page entry parse route ID and URL filter, fetch authorized data, initialize widgets once; on exit cancel requests/timers/listeners/chart. Menu Operations → Orders → Detail: stable IDs, parentId, route and permission key; 2–3 visible levels, breadcrumb, keyboard navigation, collapse and deep-link. Reject menu cycles/orphans; menu visibility is not API authorization.

Local API: GET /api/search?q=Kim&customer=Kim&customer=Lee&start=2026-01-01&end=2026-01-31&page=1&size=25&sort=id&direction=asc&mode=sql. Repeated customer params represent multi-select; dates ISO inclusive business dates in lab. Response items,total,series (day,count,amountMinor),mode. Chart and count use ALL authorized matching rows, not current page. Elastic/vector/hybrid return 501 in lab until provisioned; never fake results.

- SQL exact/prefix: bound tenant and filters, composite B-tree tenant/customer/id or tenant/day/id; prefix collation/index compatibility; contains can scan, consider PostgreSQL trigram/FTS and measure EXPLAIN, p95, count cost.
- Elasticsearch: server bool.filter tenant/date + multi_match fields, analyzer/mapping for Korean, refresh lag, PIT + search_after deep paging; no index credentials in browser.
- Vector DB: backend embed query with same model/dimension and metric; topK and tenant metadata filtering; return ranked hits, score and source; not SQL total.
- Hybrid: combine lexical and vector ranks (RRF), bounded topK plus reranking, tenant filter on both paths; explicit deadline/degraded mode.
- Autocomplete: minimum length, IME guard, debounce 250–400ms, abort+epoch, cache by tenant/filter/version, invalidate on writes. Indexed SQL, Elastic cursor and vector topK have different paging semantics.
- Dashboard: KPI cards from aggregate API, bar comparisons, line trends, chart click updates filter, independent errors/loading, timezone and snapshot timestamp; never sum current DOM page. ResizeObserver or framework size hooks, scroll throttle, virtualization, chart point caps, accessible keyboard and labels.
- Report: POST /api/reports → 202 job id, GET /api/reports/{id} poll with backoff until READY, cancel on exit, authorized binary URL. Preserve common filter model, metadata and audit; private bucket and no browser DB credentials.
Official: https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-multi-match-query · https://www.elastic.co/docs/reference/query-languages/querydsl



### HTML controls, header, grid and dashboard

```html
<!-- Authorized menu and breadcrumb container. -->
<nav id="menu" aria-label="Main menu"></nav>
<!-- Form submit handles Enter and search button. -->
<form id="filters">
  <!-- IME-aware text input. -->
  <label>Keyword <input id="query" maxlength="100" /></label>
  <!-- Search engine enum. -->
  <label
    >Engine
    <select id="engine">
      <option value="sql">SQL</option>
      <option value="elastic">Elastic</option>
      <option value="vector">Vector</option>
      <option value="hybrid">Hybrid</option>
    </select></label
  >
  <!-- Multi-select exposes selectedOptions. -->
  <label
    >Customers
    <select id="customers" multiple>
      <option>Kim</option>
      <option>Lee</option>
    </select></label
  >
  <!-- Native editable combobox. -->
  <label>Combo <input id="combo" list="customer-options" /></label>
  <!-- Suggestions; free text permitted and server validates. -->
  <datalist id="customer-options">
    <option value="Kim"></option>
    <option value="Lee"></option>
  </datalist>
  <!-- ISO date input. -->
  <label>From <input id="start" type="date" /></label>
  <!-- End date; validate range. -->
  <label>To <input id="end" type="date" /></label>
  <!-- Changing size resets page. -->
  <label
    >Rows
    <select id="size">
      <option>10</option>
      <option selected>25</option>
      <option>50</option>
    </select></label
  >
  <!-- Distinguish search/reset. -->
  <button type="submit">Search</button><button type="reset">Reset</button>
  <!-- Close form. -->
</form>
<!-- Live status and errors. -->
<div id="status" role="status"></div>
<!-- Vertical and horizontal scrolling. -->
<div id="viewport" style="overflow: auto; max-height: 360px; max-width: 100%">
  <!-- Fixed column width in colgroup. -->
  <table style="min-width: 800px; table-layout: fixed">
    <colgroup>
      <col id="col-customer" style="width: 220px" />
      <col />
      <col />
    </colgroup>
    <!-- Header sort and keyboard/pointer resize. -->
    <thead style="position: sticky; top: 0; background: white">
      <tr>
        <th>
          <button id="sort">Customer</button
          ><span
            id="resize"
            role="separator"
            aria-orientation="vertical"
            tabindex="0"
            style="cursor: col-resize; touch-action: none"
            >↔</span
          >
        </th>
        <th>Day</th>
        <th>Amount</th>
      </tr>
    </thead>
    <!-- Safe text rows rendered by script. -->
    <tbody id="results"></tbody>
    <!-- Close table. -->
  </table>
  <!-- Close viewport. -->
</div>
<!-- Server count paging. -->
<button id="previous">Previous</button><span id="page-label"></span
><button id="next">Next</button>
<!-- Chart canvas; text fallback below. -->
<canvas id="chart" aria-label="Daily order count" role="img"></canvas>
<!-- Accessible chart values. -->
<ul id="chart-values" aria-label="Daily values"></ul>
<!-- Native detail modal. -->
<dialog id="detail">
  <output id="detail-value"></output>
  <form method="dialog"><button>Close</button></form>
</dialog>
```


### Screen event methods, HTTP search and chart drill-down

```javascript
// Chart.js registry, no implicit global library.
import { Chart, registerables } from "chart.js";
// Register controllers, scales, elements and plugins before construction.
Chart.register(...registerables);
// DOM lookup by stable ID; page template must contain each element.
const el = (id) => document.getElementById(id);
// One-based page and count/direction state.
let page = 1,
  total = 0,
  direction = "asc";
// Latest request/timer/chart retained for cleanup.
let request, timer, chart;
// IME and allowlisted sort state.
let composing = false,
  sort = "id";
// Column width in pixels.
let width = 220;
// Build one query object shared by grid and chart.
function params() {
  // Encode scalar filters and convert page to string.
  const p = new URLSearchParams({
    q: el("query").value,
    mode: el("engine").value,
    page: String(page),
    size: el("size").value,
    sort,
    direction,
  });
  // Repeat key for multi-select values, not comma-split strings.
  for (const option of el("customers").selectedOptions) p.append("customer", option.value);
  // Combobox text normalization.
  const combo = el("combo").value.trim();
  // Include explicit combo selection in filter.
  if (combo) p.append("customer", combo);
  // Iterate calendar controls.
  for (const id of ["start", "end"]) {
    // ISO date string or empty.
    const value = el(id).value;
    // Only send populated date filters.
    if (value) p.set(id, value);
    // Close date loop.
  }
  // Return URLSearchParams instance.
  return p;
  // End query builder.
}
// Request method receives immutable query snapshot and cancellation signal.
async function search(params, signal) {
  // Fetch with encoded query and same-origin cookies.
  const response = await fetch("/api/search?" + params, { signal, credentials: "same-origin" });
  // Fetch HTTP errors must be checked explicitly.
  if (!response.ok) throw new Error("HTTP " + response.status);
  // Parse JSON asynchronously.
  return response.json();
  // End API call.
}
// Render bounded results, clear previous nodes.
function renderRows(items) {
  // DOM clear without innerHTML.
  el("results").replaceChildren();
  // Loop through result DTO array.
  for (const row of items) {
    // Create a row DOM node.
    const tr = document.createElement("tr");
    // Map column values in fixed display order.
    for (const value of [row.customer, row.day, row.amountMinor]) {
      // Create safe cell.
      const td = document.createElement("td");
      // Escape untrusted values by textContent.
      td.textContent = String(value);
      // Attach cell to row.
      tr.append(td);
      // End cell loop.
    }
    // Keyboard-focusable detail row.
    tr.tabIndex = 0;
    // Click handler captures stable ID.
    tr.addEventListener("click", () => void showDetail(row.id));
    // Enter opens same detail action.
    tr.addEventListener("keydown", (e) => {
      if (e.key === "Enter") void showDetail(row.id);
    });
    // Append finished row.
    el("results").append(tr);
    // End rows.
  }
  // End render method.
}
// Render full filtered aggregate, not page rows.
function renderChart(series) {
  // Destroy old Chart instance before replacing canvas.
  chart?.destroy();
  // Chart config, labels and data; chart click drills into selected day.
  chart = new Chart(el("chart"), {
    type: "bar",
    data: {
      labels: series.map((p) => p.day),
      datasets: [{ label: "Orders", data: series.map((p) => p.count) }],
    },
    options: {
      responsive: true,
      onClick: (_, elements) => {
        const i = elements[0]?.index;
        if (i !== undefined) {
          el("start").value = series[i].day;
          el("end").value = series[i].day;
          reload();
        }
      },
    },
  });
  // Provide text alternative to canvas.
  el("chart-values").replaceChildren(
    ...series.map((p) => {
      const li = document.createElement("li");
      li.textContent = p.day + ": " + p.count;
      return li;
    }),
  );
  // End chart render.
}
// Page load method owns latest request and status.
async function load() {
  // Cancel older request before new one.
  request?.abort();
  // New request generation token.
  const c = new AbortController();
  // Retain for future cancellation.
  request = c;
  // Expose loading status.
  el("status").textContent = "Loading";
  // Contain network and response errors.
  try {
    // Fetch grid and dashboard together.
    const r = await search(params(), c.signal);
    // Ignore stale request result.
    if (c.signal.aborted) return;
    // Set server count before rendering.
    total = r.total;
    // Render current page.
    renderRows(r.items);
    // Render all filtered buckets.
    renderChart(r.series);
    // Page lower bound.
    el("previous").disabled = page <= 1;
    // Page upper bound from server total.
    el("next").disabled = page * Number(el("size").value) >= total;
    // Current page label.
    el("page-label").textContent = String(page);
    // Show result count.
    el("status").textContent = "Found " + total;
    // Network error or engine 501; distinguish in production error mapping.
  } catch (error) {
    // Do not display previous successful result as current.
    if (!c.signal.aborted) el("status").textContent = "Search failed or engine unavailable";
    // Close error handler.
  }
  // End load.
}
// Filter changes start at first page.
function reload() {
  page = 1;
  void load();
}
// Debounce while not composing Korean text.
function debounce() {
  clearTimeout(timer);
  if (!composing) timer = setTimeout(reload, 300);
}
// Previous/next accept signed delta.
function movePage(delta) {
  // Compute candidate page.
  const target = page + delta;
  // Server count bound; request only valid page.
  if (target >= 1 && (target - 1) * Number(el("size").value) < total) {
    page = target;
    void load();
  }
  // End paging.
}
// Column size method accepts pixels.
function resizeColumn(px) {
  // Clamp user width.
  width = Math.max(80, Math.min(600, px));
  // Update colgroup width.
  el("col-customer").style.width = width + "px";
  // End resize.
}
// Detail endpoint by typed row id.
async function showDetail(id) {
  // Encode path segment; authorization handled by server.
  const r = await fetch("/api/orders/" + encodeURIComponent(id));
  // Map non-success to UI error.
  if (!r.ok) {
    el("status").textContent = "Detail failed";
    return;
  }
  // Decode detail payload.
  const data = await r.json();
  // Safe detail output.
  el("detail-value").textContent = data.customer + " / " + data.amountMinor;
  // Native modal open iff closed.
  if (!el("detail").open) el("detail").showModal();
  // End detail.
}
// Form button or Enter prevents browser navigation and searches.
el("filters").addEventListener("submit", (e) => {
  e.preventDefault();
  reload();
});
// Wait for native resets before reading filter values.
el("filters").addEventListener("reset", () => setTimeout(reload, 0));
// Start IME composition, suppress requests.
el("query").addEventListener("compositionstart", () => {
  composing = true;
});
// Query after complete composed string.
el("query").addEventListener("compositionend", () => {
  composing = false;
  debounce();
});
// Input changes use debounced handler.
el("query").addEventListener("input", debounce);
// Select/multi/combo/date/page-size change resets page.
for (const id of ["engine", "customers", "combo", "start", "end", "size"])
  el(id).addEventListener("change", reload);
// Previous button event.
el("previous").addEventListener("click", () => movePage(-1));
// Next button event.
el("next").addEventListener("click", () => movePage(1));
// Header sort toggle with allowed column.
el("sort").addEventListener("click", () => {
  direction = sort === "customer" && direction === "asc" ? "desc" : "asc";
  sort = "customer";
  reload();
});
// Keyboard resize alternative, pixels step 10.
el("resize").addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    resizeColumn(width + (e.key === "ArrowRight" ? 10 : -10));
  }
});
// Begin pointer resizing with capture.
el("resize").addEventListener("pointerdown", (e) => {
  // Current handle, not arbitrary event target.
  const target = e.currentTarget;
  // Initial X and width.
  const x = e.clientX,
    initial = width;
  // Capture pointer outside handle.
  target.setPointerCapture(e.pointerId);
  // Delta width from pointer movement.
  const move = (p) => resizeColumn(initial + p.clientX - x);
  // Dispose all temporary event handlers.
  const stop = () => {
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerup", stop);
    target.removeEventListener("pointercancel", stop);
  };
  // Track pointer movement.
  target.addEventListener("pointermove", move);
  // End drag on release.
  target.addEventListener("pointerup", stop);
  // Cancel safely on interruption.
  target.addEventListener("pointercancel", stop);
  // End pointerdown handler.
});
// Throttle scroll callbacks to frame.
let scheduled = false;
// Read horizontal scrollLeft and vertical scrollTop once per frame.
el("viewport").addEventListener(
  "scroll",
  () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      const v = el("viewport");
      v.dataset.scroll = String(v.scrollLeft) + "," + String(v.scrollTop);
    });
  },
  { passive: true },
);
// Exit lifecycle releases async and chart resources.
window.addEventListener("pagehide", () => {
  clearTimeout(timer);
  request?.abort();
  chart?.destroy();
});
// Page entry triggers initial data load.
void load();
```


DHTMLX Suite: use vendor-approved license/build; load its CSS and JS/module package, allocate a sized grid container and destroy widgets on navigation. Chart.js is a separate library; DataTables (jQuery legacy) or AG Grid Community/Enterprise can be alternatives. Confirm commercial features before deployment.


### DHTMLX Grid and Chart adapter

```javascript
// Injected DHTMLX namespace and existing containers.
function createDhtmlx(dhx, gridNode, chartNode) {
  // Column schema, headers and user resizable width; licensed version feature check.
  const grid = new dhx.Grid(gridNode, {
    columns: [
      { id: "id", header: [{ text: "ID" }], width: 80 },
      { id: "customer", header: [{ text: "Customer" }], width: 220, resizable: true },
      { id: "amountMinor", header: [{ text: "Amount" }], width: 150 },
    ],
    data: [],
  });
  // Bar chart aggregate column binding.
  const chart = new dhx.Chart(chartNode, {
    type: "bar",
    scales: { bottom: { text: "day" }, left: {} },
    series: [{ id: "count", value: "count" }],
  });
  // Column resize callback column configuration and mouse event.
  grid.events.on("resize", (column, event) => {
    console.log(column.id, event.type);
  });
  // Vertical top and horizontal left coordinates.
  grid.events.on("scroll", ({ top, left }) => {
    console.log(top, left);
  });
  // Populate API rows and aggregate separately; release on page exit.
  return {
    update(result) {
      grid.data.removeAll();
      grid.data.parse(result.items);
      chart.data.removeAll();
      chart.data.parse(result.series);
    },
    dispose() {
      grid.destructor();
      chart.destructor();
    },
  };
  // Return instance adapter contract.
}
```


### Event verification checklist

Page entry and exit; rapid route switching; click/double-click; pointerdown/move/up/cancel; Enter/Escape/Tab and focus/blur; compositionstart/end (Korean IME); input/change/submit/reset; checkbox and multi-select; dropdown and combo; date range invalid/empty; pagination first/last; sort ascending/descending; resize min/max; horizontal/vertical scroll and virtualization; loading/error/empty/stale; chart drill-down and resize; upload progress/cancel; download; import/export; dashboard totals and consistent tenant. UI E2E framework/runtime not assumed by API unit tests.


### Recursive menu depth and route navigation

```javascript
// Menu root and nested children, stable route and permission keys.
const menuTree = [
  {
    id: "ops",
    label: "Operations",
    children: [
      { id: "orders", label: "Orders", path: "/orders", permission: "orders.read" },
      { id: "reports", label: "Reports", path: "/reports", permission: "reports.read" },
    ],
  },
];
// Recursive method receives allowed permission set and ancestry for cycle detection.
function renderMenu(nodes, permissions, ancestors = new Set()) {
  // Semantic list for keyboard navigation.
  const list = document.createElement("ul");
  // Iterate each node in current depth.
  for (const node of nodes) {
    // Reject cyclic menu ID paths.
    if (ancestors.has(node.id)) throw new Error("cycle");
    // Hidden unauthorized menu in UI; server still authorizes requests.
    if (node.permission && !permissions.has(node.permission)) continue;
    // Create list item.
    const li = document.createElement("li");
    // Link navigation using trusted internal route and escaped label.
    if (node.path) {
      const a = document.createElement("a");
      a.href = node.path;
      a.textContent = node.label;
      li.append(a);
    }
    // Expandable menu group renders next depth with independent cycle set.
    else {
      const detail = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = node.label;
      detail.append(
        summary,
        renderMenu(node.children ?? [], permissions, new Set([...ancestors, node.id])),
      );
      li.append(detail);
    }
    // Attach visible menu item.
    list.append(li);
    // End menu loop.
  }
  // Return DOM tree for mount into nav.
  return list;
  // End recursion.
}
// Illustrative permissions from verified session metadata; never trust local hard-coded roles in production.
const allowed = new Set(["orders.read", "reports.read"]);
// Mount menu on page entry.
document.getElementById("menu").replaceChildren(renderMenu(menuTree, allowed));
```


### DOM interaction methods and listener cleanup

```javascript
// One controller owns feature event listener lifetime.
const lifecycle = new AbortController();
// Stable container for delegated events.
const root = document.getElementById("viewport");
// Double-click event argument.
function selectRow(event) {
  // closest locates row even from nested cell.
  const row = event.target.closest("tr");
  // Toggle local visual state only.
  row?.classList.toggle("selected");
  // End selection handler.
}
// Register automatically abortable listener.
root.addEventListener("dblclick", selectRow, { signal: lifecycle.signal });
// Focus in bubbles from dynamic controls.
root.addEventListener("focusin", (event) => event.target.classList.add("focused"), {
  signal: lifecycle.signal,
});
// Remove focus style on exit.
root.addEventListener("focusout", (event) => event.target.classList.remove("focused"), {
  signal: lifecycle.signal,
});
// Keyboard Escape returns focus to container when appropriate.
root.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Escape") root.focus();
  },
  { signal: lifecycle.signal },
);
// Dispose all listeners on page exit.
window.addEventListener("pagehide", () => lifecycle.abort(), { once: true });
```


## Report button, asynchronous job status and XLSX download lab

Start `hands-on-labs/professional-screen/server.py`. POST /api/reports captures all authorized matching rows (up to 1,000), returns 202 and an ID; GET /api/reports/{id} returns QUEUED/RUNNING/READY/FAILED. Only READY permits a binary GET /api/reports/{id}/content. Reuse the same Idempotency-Key for the same filter snapshot after an ambiguous failure; a changed request with that key returns 409. Stop local HTTP/polling on navigation without claiming to cancel the server job. This local XLSX-only lab retains at most 16 jobs in process memory and loses them on restart. CSV/PDF, durable workers, real identity/authorization and retention require production integration. Never silently replace external search results with a SQL export.

### Report API class, DTOs and polling method

Place the following file beside the consuming component.
`report-client.mjs`

```javascript
// Report request DTO accepts explicit filters only; tenant is server-derived.

// Poll response DTO; READY is the only downloadable state.

// Runtime validation at the HTTP boundary, not merely a TypeScript cast.
function parseJob(value) {
  if (!value || typeof value !== "object")
    throw new Error("Invalid job response");
  const job = value;
  // Reject unexpected IDs and statuses before constructing an API path.
  if (
    typeof job.id !== "string" ||
    !/^[0-9a-f-]{36}$/.test(job.id) ||
    !["QUEUED", "RUNNING", "READY", "FAILED"].includes(String(job.status))
  ) {
    throw new Error("Invalid job response");
  }
  return { id: job.id, status: job.status };
}

// Request helper propagates HTTP errors; credentials remain same-origin.
async function json(path, init) {
  const response = await fetch(path, { credentials: "same-origin", ...init });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}

// Abort-aware delay: remove listener whether the timer fires or is cancelled.
function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason);
      return;
    }
    const stop = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      resolve();
    }, ms);
    signal.addEventListener("abort", stop, { once: true });
  });
}

// Class isolates API mechanics from component state and prevents duplicate POST retries.
export class ReportClient {
  async createAndWait(filters, idempotencyKey, signal, onStatus) {
    // Bound the overall wait, including network calls, to 60 seconds.
    const deadline = AbortSignal.any([signal, AbortSignal.timeout(60_000)]);
    // POST once; if user retries an ambiguous response, reuse the same key.
    let job = parseJob(
      await json("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(filters),
        signal: deadline,
      }),
    );
    const path = "/api/reports/" + encodeURIComponent(job.id);
    // Only poll the accepted ID; bound delay and total waiting time.
    let delay = 250;
    while (true) {
      onStatus(job.status);
      if (job.status === "READY") return path + "/content";
      if (job.status === "FAILED") throw new Error("Report failed");
      await wait(delay, deadline);
      delay = Math.min(2000, delay * 2);
      const update = parseJob(await json(path, { signal: deadline }));
      if (update.id !== job.id) throw new Error("Mismatched report ID");
      job = update;
    }
  }
}

// Same-origin download path only; server authorizes again and sets attachment.
export function downloadReport(path) {
  if (!/^\/api\/reports\/[0-9a-f-]{36}\/content$/.test(path)) {
    throw new Error("Invalid report path");
  }
  const anchor = document.createElement("a");
  anchor.href = path;
  anchor.download = "report.xlsx";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}
```
### Button, status HTML and event binding

```html
<!-- Generate the full matching report, independent of grid pagination. -->
<button id="report-start" type="button">Generate report</button>
<!-- Stop local waiting only. -->
<button id="report-cancel" type="button" disabled>Stop waiting</button>
<output id="report-status" role="status" aria-live="polite"></output>
```
Reuse the existing screen params() and el() methods.

```javascript
// Report client shares the exact API contract with the dashboard.
import { ReportClient, downloadReport } from "./report-client.mjs";

// Report controls own a separate request from the grid.
const reports = new ReportClient();
let reportRequest;
let retryKey = "";
let retryFingerprint = "";
// Clicking generates a filtered full-data report, not just the current page.
el("report-start").addEventListener("click", async () => {
  if (reportRequest) return;
  const query = params();
  // Unsupported external search modes have no SQL report equivalence.
  if (query.get("mode") !== "sql") {
    el("report-status").textContent = "Reports require SQL mode";
    return;
  }
  const filters = {
    format: "XLSX",
    q: query.get("q") || "",
    customers: query.getAll("customer"),
    start: query.get("start") || "",
    end: query.get("end") || "",
    sort: query.get("sort"),
    direction: query.get("direction") === "desc" ? "desc" : "asc",
  };
  // Retry the same logical request idempotently; a changed filter gets a new key.
  const fingerprint = JSON.stringify(filters);
  if (fingerprint !== retryFingerprint || !retryKey) {
    retryFingerprint = fingerprint;
    retryKey = crypto.randomUUID();
  }
  const controller = new AbortController();
  reportRequest = controller;
  el("report-start").disabled = true;
  el("report-cancel").disabled = false;
  try {
    const path = await reports.createAndWait(
      filters,
      retryKey,
      controller.signal,
      (state) => {
        el("report-status").textContent = state;
      },
    );
    if (!controller.signal.aborted) {
      downloadReport(path);
      el("report-status").textContent = "Report downloaded";
      retryKey = "";
    }
  } catch (error) {
    el("report-status").textContent = controller.signal.aborted
      ? "Stopped waiting; report may still run"
      : "Report unavailable; retry safely";
  } finally {
    reportRequest = undefined;
    el("report-start").disabled = false;
    el("report-cancel").disabled = true;
  }
});
// Stop only client-side HTTP/polling; the server job is independent.
el("report-cancel").addEventListener("click", () => reportRequest?.abort());
window.addEventListener("pagehide", () => reportRequest?.abort());
```

Acceptance: test queued/running/success/failure, retry identity, unmount, tenant isolation and downloaded workbook contents. Flutter SDK build and platform file-saving require separate verification.


### SQL / Elasticsearch / Vector DB search adapter integration

The screen sends the existing mode parameter; the authenticated API server chooses the adapter. SQL binds values and uses indexes; Elasticsearch uses text/keyword/date mapping plus tenant/date filters; the vector service embeds server-side and filters tenant payload before ranking. In production send the assembled Elasticsearch JSON from a trusted backend endpoint/service identity, and encode PIT + search_after in a signed server-owned cursor. The Qdrant example runs against a real in-memory collection with fixed synthetic vectors. Hybrid uses reciprocal-rank fusion, then hydrates and reauthorizes IDs in the source database. No external Elasticsearch cluster or embedding API is configured in this lab; the screen API returns 501 for those unconfigured modes. Do not equate vector top-k or approximate totals with exact SQL counts.

`hands-on-labs/professional-screen/search_adapters.py`

```python
"""Search adapter contracts; SQL screen API stays separate from unconfigured services."""
from datetime import date


def elastic_body(tenant, query, start, end, customers, after=None, size=25):
    # Tenant is derived from authenticated server identity, not a browser parameter.
    if not tenant or len(query) > 100 or not 1 <= size <= 100 or len(customers) > 20:
        raise ValueError("invalid search")
    first = date.fromisoformat(start)
    last = date.fromisoformat(end)
    if first > last or (last-first).days > 365:
        raise ValueError("invalid date range")
    # Mapping contract: tenant_id/customer.keyword are keyword, day is date,
    # order_id is a unique sortable numeric field, customer/body are text.
    filters = [
        {"term": {"tenant_id": tenant}},
        {"range": {"day": {"gte": start, "lte": end}}},
    ]
    if customers:
        filters.append({"terms": {"customer.keyword": list(customers)}})
    must = [{"multi_match": {"query": query, "fields": ["customer", "body"]}}] if query else [
        {"match_all": {}}
    ]
    body = {
        "query": {"bool": {"filter": filters, "must": must}},
        "size": size,
        # Stable tie-breaker for server-owned PIT + search_after cursor.
        "sort": [{"_score": "desc"}, {"order_id": "asc"}],
        "track_total_hits": True,
        "aggs": {"daily": {
            "date_histogram": {"field": "day", "calendar_interval": "day"},
            "aggs": {"amountMinor": {"sum": {"field": "amount_minor"}}},
        }},
    }
    # Decode/validate signed server cursor with PIT, tenant and filter fingerprint first.
    if after is not None:
        if not isinstance(after, list) or len(after) != 2:
            raise ValueError("invalid cursor")
        body["search_after"] = after
    return body


def vector_hits(client, tenant, embedding, customers, top_k=25):
    # The server embeds search text with exactly the indexed model/dimension.
    from qdrant_client import models
    if not tenant or not 1 <= top_k <= 100 or len(customers) > 20:
        raise ValueError("invalid vector search")
    # Apply tenant constraint before nearest-neighbour ranking.
    must = [models.FieldCondition(key="tenant_id", match=models.MatchValue(value=tenant))]
    if customers:
        must.append(models.FieldCondition(key="customer", match=models.MatchAny(any=list(customers))))
    response = client.query_points(
        collection_name="orders",
        query=embedding,
        query_filter=models.Filter(must=must),
        limit=top_k,
        with_payload=True,
    )
    # A vector top-k result is not an exact total of all SQL rows.
    return [point.id for point in response.points]


def reciprocal_rank_fusion(lexical, semantic, top_k=25, k=60):
    # Merge already tenant-filtered lists of IDs; each input is a bounded ranking.
    scores = {}
    for ranking in (lexical, semantic):
        for rank, item in enumerate(dict.fromkeys(ranking), 1):
            scores[item] = scores.get(item, 0.0) + 1.0 / (k + rank)
    # Deterministic tie breaker; re-authorize and hydrate IDs through source database.
    return sorted(scores, key=lambda item: (-scores[item], str(item)))[:top_k]
```
