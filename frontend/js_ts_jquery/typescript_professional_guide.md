# TypeScript Professional Guide

[한국어](typescript_professional_guide.ko.md)

## Getting started and prerequisites

Install Node and project-pinned TypeScript: `npm install -D typescript`; `npx tsc --strict --target es2022 orders.ts`, then `node orders.js`. Node native type stripping is not type-checking.

## Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `let x:number; const name:string; unknown; never; any` | unknown requires narrowing; any disables checking; types erased at runtime. |
| `type Order={readonly id:number}; interface Repo<T>` | Structural typing; readonly shallow; interfaces can merge. |
| `class X { private _id=0; get id():number; }` | TS private compile-time; JS # fields runtime. Getter requires body. |
| `function parse(x:unknown):number; x as T` | Assertion does not validate; use type guards and validation. |
| `T[]; ReadonlyArray<T>; [number,string]; Map<K,V>; Set<T>` | Array, readonly array, fixed tuple shape, hash map and set. |
| `Partial<T>; Pick<T,K>; Omit<T,K>; Record<K,V>` | Model update and projection shapes; avoid mass assignment. |
| `type Result = {ok:true;value:T} or {ok:false;error:string}` | Discriminated union; narrow by ok before accessing value. |
| `if, switch, for...of, while, do; typeof; in` | JavaScript control flow with compile-time narrowing. |
| `Promise<T>; async function f():Promise<T>` | Type async result; validate HTTP response as unknown. |
| `strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes` | Compiler settings catch null, absent and unsafe index access. |

## Coding exercise

```typescript
// DOC: Declare typed order/request value object; fields define its data contract.
type Order = { readonly id: number; amount: number };
// DOC: Convert textual input to numeric ID; check invalid type/range before use.
function parseId(value: unknown): number {
  // DOC: Conditional guard ensures following action only for valid state.
  if (typeof value !== "string" && typeof value !== "number")
    // DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
    throw new Error("bad type");
  // DOC: Convert textual input to numeric ID; check invalid type/range before use.
  const id = Number(value);
  // DOC: Check conversion failure, integer precision and range before narrowing.
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("bad id");
  // DOC: Return computed result or response to caller.
  return id;
// DOC: Close the current class, function or expression scope.
}
// DOC: Convert textual input to numeric ID; check invalid type/range before use.
const rows: Order[] = [{id:parseId("42"),amount:1250}];
// DOC: Construct key-to-value index for direct lookup rather than repeated linear scans.
const index = new Map<number,Order>(rows.map(row => [row.id,row]));
// DOC: Emit result to console; never log confidential real work data.
console.log(index.get(42)?.amount);
```

## Advanced implementation and failure handling

Share generated OpenAPI types between frontend and backend but validate at both trust boundaries. Never cast JSON directly; use schema guards, exhaustive union checks, project references and strict CI. Track bundle and compilation size.

## Official references

- https://www.typescriptlang.org/docs/handbook/intro.html
- https://www.typescriptlang.org/tsconfig/

## TypeScript Frontend Professional

[한국어](typescript_professional_guide.ko.md)

Start with [JavaScript](javascript_professional_guide.md), then [TypeScript language](typescript_professional_guide.md). In the browser, use strict types for props, form data and API DTOs; DOM elements can be null, event.target is EventTarget and must be narrowed, and JSON must be validated at runtime.

```typescript
// DOC: Declare typed order/request value object; fields define its data contract.
type Order = {id: number; amountMinor: number};
// DOC: Function signature declares inputs and return type/behavior; invocation runs body.
function isOrder(x: unknown): x is Order {
  // DOC: Conditional guard ensures following action only for valid state.
  if (typeof x !== "object" || x === null) return false;
  // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
  const y = x as Record<string, unknown>;
  // DOC: Check conversion failure, integer precision and range before narrowing.
  return typeof y.id === "number" && Number.isSafeInteger(y.id)
    // DOC: Check conversion failure, integer precision and range before narrowing.
    && typeof y.amountMinor === "number" && Number.isSafeInteger(y.amountMinor);
// DOC: Close the current class, function or expression scope.
}
// DOC: Function signature declares inputs and return type/behavior; invocation runs body.
function onInput(e: Event) {
  // DOC: Conditional guard ensures following action only for valid state.
  if (e.target instanceof HTMLInputElement) console.log(e.target.value);
// DOC: Close the current class, function or expression scope.
}
// DOC: Function signature declares inputs and return type/behavior; invocation runs body.
async function load(): Promise<Order[]> {
  // DOC: Issue asynchronous HTTP request with endpoint and optional cancellation/timeout.
  const r = await fetch("/api/orders");
  // DOC: Check HTTP or async error before exposing result to user.
  if (!r.ok) throw new Error("HTTP "+r.status);
  // DOC: Parse wire JSON into application data; runtime validate shape.
  const body: unknown = await r.json();
  // DOC: Conditional guard ensures following action only for valid state.
  if (typeof body !== "object" || body === null || !("items" in body)
      // DOC: Conditional guard ensures following action only for valid state.
      || !Array.isArray(body.items) || !body.items.every(isOrder))
    // DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
    throw new Error("Invalid response schema");
  // DOC: Return computed result or response to caller.
  return body.items;
// DOC: Close the current class, function or expression scope.
}
```

Use project-pinned tsc --noEmit in CI plus browser tests. A type assertion does not validate the server response. Diagnose invalid schema, null DOM, stale requests and failed API contracts before modifying frontend types. See [AJAX](../01-ajax-http-client.md), [React](../react/react_professional_guide.md), [Vue](../vue/vue_professional_guide.md), [Angular](../angular/angular_professional_guide.md), and [grid/chart](javascript_professional_guide.md).


## Search, paging, detail, upload/download and XLSX with TypeScript Axios

Install axios using the approved locked version. Copy to src/shared/api/screenApi.ts. Demo API: GET /api/orders?page=1&size=25&q=...&sort=id&direction=asc, GET /api/orders/{id}; POST /api/documents multipart file; GET /api/documents/{id}/content; GET /api/orders/export (all filtered records, bounded); POST /api/orders/import multipart XLSX. In production server validates all parameters and session; use CSRF token header for cookie-authenticated writes. Demo never sends secrets.

```typescript
// Import default axios client from project dependency.
import axios from "axios";
// Shared response DTO, safe integer amount in minor currency units.
export type Order = { id: number; customer: string; day: string; amountMinor: number };
// Allowed fields, one-based page, typed sort enum; runtime validation remains server's job.
export type Filters = {
  page: number;
  size: number;
  q: string;
  sort: "id" | "customer" | "day" | "amountMinor";
  direction: "asc" | "desc";
};
// Envelope total before pagination.
export type PageResult = { items: Order[]; total: number };
// Default request values; clone when updating state.
export const initialFilters: Filters = {
  page: 1,
  size: 25,
  q: "",
  sort: "id",
  direction: "asc",
};
// Axios instance relative base, 15-second timeout ms and accept JSON; no browser secrets.
const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: { Accept: "application/json" },
});
// Optional AbortSignal enables cancellation; promise resolves DTO.
export async function getPage(filters: Filters, signal?: AbortSignal): Promise<PageResult> {
  // GET second argument config; params encoded as URL query, signal forwarded.
  const res = await api.get<PageResult>("/orders", { params: filters, signal });
  // Do runtime validation, TS generic alone does not validate HTTP payload.
  if (
    !Array.isArray(res.data.items) ||
    !Number.isSafeInteger(res.data.total) ||
    res.data.total < 0 ||
    !res.data.items.every(isOrder)
  )
    throw new Error("invalid response");
  // Return data, not entire AxiosResponse.
  return res.data;
  // End page function.
}
// Type predicate narrows unknown after shape checks.
function isOrder(v: unknown): v is Order {
  // Exclude null and primitives.
  if (typeof v !== "object" || v === null) return false;
  // Access unknown values without any assertion to actual DTO.
  const x = v as Record<string, unknown>;
  // Validate all required wire fields before use.
  return (
    typeof x.id === "number" &&
    Number.isSafeInteger(x.id) &&
    typeof x.customer === "string" &&
    typeof x.day === "string" &&
    typeof x.amountMinor === "number" &&
    Number.isSafeInteger(x.amountMinor)
  );
  // End validator.
}
// Accept numeric order id and optional cancellation.
export async function getDetail(id: number, signal?: AbortSignal): Promise<Order> {
  // Reject invalid id locally; server authorizes object.
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("id");
  // GET detail with cancellation; unknown response.
  const { data } = await api.get<unknown>("/orders/" + id, { signal });
  // Validate then narrow returned type.
  if (!isOrder(data)) throw new Error("invalid detail");
  return data;
  // End detail.
}
// Browser File object, helper constructs multipart form.
function form(file: File) {
  // Demo maximum 1 MiB; server independently enforces.
  if (file.size < 1 || file.size > 1024 * 1024) throw new Error("demo file limit");
  // append field name, bytes and filename; browser boundary automatic.
  const fd = new FormData();
  fd.append("file", file, file.name);
  return fd;
  // End multipart helper.
}
// Optional progress callback and abort signal arguments.
export async function uploadFile(
  file: File,
  signal?: AbortSignal,
  onProgress?: (percent: number) => void,
) {
  // POST data FormData, config progress uses loaded/total bytes if known.
  const res = await api.post<{ id: string; status: string }>("/documents", form(file), {
    signal,
    onUploadProgress: (e) => {
      if (e.total) onProgress?.(Math.round((e.loaded / e.total) * 100));
    },
  });
  // Check returned document identifier; production poll quarantine state.
  if (typeof res.data.id !== "string") throw new Error("invalid document");
  return res.data;
  // End upload.
}
// Bounded download as browser Blob plus safe fixed name.
function saveBlob(blob: Blob, filename: string) {
  // Temporary local object URL, not remote URL.
  const url = URL.createObjectURL(blob);
  // Create, start attachment download and remove temporary DOM element.
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  // Revoke after browser initiates download to free blob reference.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  // End download helper.
}
// Document id is metadata key, not filesystem path.
export async function downloadFile(id: string) {
  // Encode ID path component; blob responseType avoids JSON parsing.
  const r = await api.get("/documents/" + encodeURIComponent(id) + "/content", {
    responseType: "blob",
  });
  // Safe fixed default filename, production may parse validated Content-Disposition.
  saveBlob(r.data, "document");
  // End download.
}
// Export filtered query, server selects all bounded matching records.
export async function exportXlsx(filters: Filters) {
  // GET export; response bytes XLSX; server defines export limit.
  const r = await api.get("/orders/export", { params: filters, responseType: "blob" });
  // Download actual XLSX not renamed CSV.
  saveBlob(r.data, "orders.xlsx");
  // End export.
}
// Import selected workbook; frontend extension check is UX only.
export async function importXlsx(file: File) {
  // Reject obvious mismatch early, backend validates contents and formulas.
  if (!file.name.toLowerCase().endsWith(".xlsx")) throw new Error("XLSX required");
  // POST workbook file; server validates rows transactionally.
  const { data } = await api.post<{ imported: number }>("/orders/import", form(file));
  // Return imported count to UI; refresh only on success.
  return data;
  // End import.
}
// Pointer event, callback setter and current width in pixels.
export function beginResize(
  e: PointerEvent,
  onWidth: (width: number) => void,
  current: number,
  element?: HTMLElement,
) {
  // Capture pointer so horizontal drag continues outside handle.
  const target = element ?? (e.currentTarget as HTMLElement);
  const start = e.clientX;
  target.setPointerCapture(e.pointerId);
  // Clamp width 80–600 pixels and pass next width.
  const move = (p: PointerEvent) =>
    onWidth(Math.max(80, Math.min(600, current + p.clientX - start)));
  // Remove handlers at end/cancel; no leaked listeners.
  const end = () => {
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerup", end);
    target.removeEventListener("pointercancel", end);
  };
  // Register pointer lifecycle, release capture happens on pointerup/cancel.
  target.addEventListener("pointermove", move);
  target.addEventListener("pointerup", end);
  target.addEventListener("pointercancel", end);
  // End resize helper.
}
```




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


## TypeScript screen state and event binding without a framework

Use the HTML IDs in this section and the complete Axios functions defined earlier in this same document. TypeScript generics and nullable DOM references must be checked at runtime.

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




## TypeScript controller: wire typed APIs to the DOM

Place beneath the local API implementation (or import from your feature-local module). It is not dependent on another framework document.

```typescript
// Import six locally defined APIs and type-only DTO contracts.
import {
  getPage,
  getDetail,
  uploadFile,
  downloadFile,
  exportXlsx,
  importXlsx,
  initialFilters,
  type Filters,
  type Order,
} from "./screenApi";
// Generic constrained element, constructor runtime guard, return narrowed type.
function el<T extends HTMLElement>(id: string, ctor: { new (): T }): T {
  const x = document.getElementById(id);
  if (!(x instanceof ctor)) throw new Error(id);
  return x;
}
// Typed DOM handles; null or wrong element type rejected immediately.
const q = el("q", HTMLInputElement),
  size = el("size", HTMLSelectElement),
  rows = el("rows", HTMLTableSectionElement),
  status = el("status", HTMLParagraphElement),
  error = el("error", HTMLParagraphElement);
// Strictly typed controls including native dialog.
const prev = el("prev", HTMLButtonElement),
  next = el("next", HTMLButtonElement),
  download = el("download", HTMLButtonElement),
  dialog = el("detail", HTMLDialogElement);
// Explicit union optional states, no untyped any.
let filters: Filters = { ...initialFilters },
  total = 0,
  doc = "",
  request: AbortController | undefined,
  detailRequest: AbortController | undefined,
  timer: ReturnType<typeof setTimeout> | undefined;
// Typed array iteration, union values converted to text, stable closure IDs and paging boundaries.
function render(items: Order[]) {
  rows.replaceChildren();
  for (const row of items) {
    const tr = document.createElement("tr");
    for (const value of [row.id, row.customer, row.day, row.amountMinor]) {
      const td = document.createElement("td");
      td.textContent = String(value);
      tr.append(td);
    }
    const td = document.createElement("td"),
      b = document.createElement("button");
    b.textContent = "Open";
    b.onclick = () => void detail(row.id);
    td.append(b);
    tr.append(td);
    rows.append(tr);
  }
  prev.disabled = filters.page <= 1;
  next.disabled = filters.page * filters.size >= total;
  el("pages", HTMLSpanElement).textContent =
    filters.page + " / " + Math.max(1, Math.ceil(total / filters.size));
}
// Debounce and cancellation, typed PageResult, stale response guard.
function load() {
  clearTimeout(timer);
  request?.abort();
  const c = new AbortController();
  request = c;
  status.textContent = "Loading";
  timer = setTimeout(async () => {
    try {
      const p = await getPage(filters, c.signal);
      if (!c.signal.aborted) {
        total = p.total;
        render(p.items);
        error.textContent = "";
      }
    } catch {
      if (!c.signal.aborted) {
        total = 0;
        render([]);
        error.textContent = "Load failed";
      }
    } finally {
      if (!c.signal.aborted) status.textContent = "";
    }
  }, 250);
}
// Typed ID; runtime API guard, native dialog and safe text.
async function detail(id: number) {
  detailRequest?.abort();
  const c = new AbortController();
  detailRequest = c;
  try {
    const row = await getDetail(id, c.signal);
    if (!c.signal.aborted) {
      el("detail-text", HTMLParagraphElement).textContent =
        row.customer + " / " + row.amountMinor;
      if (!dialog.open) dialog.showModal();
    }
  } catch {
    if (!c.signal.aborted) error.textContent = "Detail failed";
  }
}
// Optional File narrowing, typed result, document ID or workbook import refresh.
async function handle(fileInput: HTMLInputElement, excel: boolean) {
  const file = fileInput.files?.[0];
  fileInput.value = "";
  if (!file) return;
  try {
    if (excel) {
      const r = await importXlsx(file);
      status.textContent = "Imported " + r.imported;
      load();
    } else {
      const r = await uploadFile(file);
      doc = r.id;
      download.disabled = false;
      status.textContent = r.status;
    }
  } catch {
    error.textContent = "Upload failed";
  }
}
// Explicit branch for filtered XLSX versus authenticated document.
async function save(excel: boolean) {
  try {
    if (excel) await exportXlsx(filters);
    else await downloadFile(doc);
  } catch {
    error.textContent = "Download failed";
  }
}
// Use typed input value, convert size and replace filter object.
q.oninput = () => {
  filters = { ...filters, q: q.value, page: 1 };
  load();
};
size.onchange = () => {
  filters = { ...filters, size: Number(size.value), page: 1 };
  load();
};
// Boundary guards with immutable updates.
prev.onclick = () => {
  if (filters.page > 1) {
    filters = { ...filters, page: filters.page - 1 };
    load();
  }
};
next.onclick = () => {
  if (filters.page * filters.size < total) {
    filters = { ...filters, page: filters.page + 1 };
    load();
  }
};
// Literal union sort/direction preserved by Filters context.
el("sort", HTMLButtonElement).onclick = () => {
  filters = {
    ...filters,
    sort: "customer",
    direction: filters.sort === "customer" && filters.direction === "asc" ? "desc" : "asc",
    page: 1,
  };
  load();
};
// Column width numeric conversion and typed col element.
const width = el("width", HTMLInputElement);
width.oninput = () => {
  el("customer-col", HTMLTableColElement).style.width = Number(width.value) + "px";
};
// Typed input references and fire-and-forget handled promises.
const f = el("file", HTMLInputElement),
  x = el("excel", HTMLInputElement);
f.onchange = () => void handle(f, false);
x.onchange = () => void handle(x, true);
// Bind actions and initialize search.
el("export", HTMLButtonElement).onclick = () => void save(true);
download.onclick = () => void save(false);
load();
```




## Enterprise grid, chart and UI component ecosystems



### Implementing a table and chart
Define column schema (field/title/type/format/editor), stable row key, empty/loading/error, page size cap, row selection, sort and filter. Client-side mode for bounded dataset; server-side grid for large/permission-filtered datasets. Use virtual scrolling only for DOM cost, not network size. Grouping and pivot may require commercial features. Export all matching rows by async server job, not visible DOM. Accessible grid keyboard/focus/screen-reader, responsive width and column labels.

Example server pagination contract: GET /api/orders?page=1&size=25&sort=created_at&direction=desc returns items, total. For large changing data adopt keyset cursor including unique tie-breaker (created_at,id). Total counts may be expensive; do not claim exact if approximate. Chart endpoint GET /api/orders/summary?from=2026-01-01&to=2026-02-01 returns daily bucket, count and amountMinor; from inclusive/to exclusive. Server aggregates in requested business timezone, zero-fill missing dates explicitly, chart blanks mean unknown not zero. Line trend, bar comparison, stacked composition; avoid pie with many groups. Chart disposal/resize and downsampling.

### Failure handling
Wrong totals: inspect filters/auth conditions and shared API contract; duplicated pages: stable sort and cursor; slow grid: profile DOM and DB separately, query indexes and explain; chart shifts: timezone/bucket; stale request: cancel and generation guard; memory leak: destroy widget, observer and subscriptions. Validate accessibility and exports with same permission filters.




## Document upload, download, report generation and API/DB integration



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

```typescript
// Axios HTTP client; timeout/params/signal set per request.
import axios from "axios";
// Chart.js registry, no implicit global library.
import { Chart, registerables } from "chart.js";
// Register controllers, scales, elements and plugins before construction.
Chart.register(...registerables);
// Generic DOM lookup; assert template IDs are present on page entry.
const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
// Literal union for engine modes.
type Mode = "sql" | "elastic" | "vector" | "hybrid";
// Grid DTO contract.
type Row = { id: number; customer: string; day: string; amountMinor: number };
// Chart DTO contract; whole filtered set.
type Point = { day: string; count: number; amountMinor: number };
// Typed wire envelope; runtime shape validation still required.
type Result = { items: Row[]; total: number; series: Point[]; mode: Mode };
// One-based page and allowed direction.
let page = 1,
  total = 0,
  direction: "asc" | "desc" = "asc";
// Optional request and timer references.
let request: AbortController | undefined, timer: ReturnType<typeof setTimeout> | undefined;
// Typed Chart.js instance lifecycle.
let chart: Chart<"bar", number[], string> | undefined;
// IME and allowlisted sort state.
let composing = false,
  sort = "id";
// Column width in pixels.
let width = 220;
// Build one query object shared by grid and chart.
function params() {
  // Encode scalar filters and convert page to string.
  const p = new URLSearchParams({
    q: el<HTMLInputElement>("query").value,
    mode: el<HTMLSelectElement>("engine").value,
    page: String(page),
    size: el<HTMLSelectElement>("size").value,
    sort,
    direction,
  });
  // Repeat key for multi-select values, not comma-split strings.
  for (const option of el<HTMLSelectElement>("customers").selectedOptions)
    p.append("customer", option.value);
  // Combobox text normalization.
  const combo = el<HTMLInputElement>("combo").value.trim();
  // Include explicit combo selection in filter.
  if (combo) p.append("customer", combo);
  // Iterate calendar controls.
  for (const id of ["start", "end"]) {
    // ISO date string or empty.
    const value = el<HTMLInputElement>(id).value;
    // Only send populated date filters.
    if (value) p.set(id, value);
    // Close date loop.
  }
  // Return URLSearchParams instance.
  return p;
  // End query builder.
}
// Request method receives immutable query snapshot and cancellation signal.
async function search(params: URLSearchParams, signal: AbortSignal) {
  // Typed Axios GET config with URLSearchParams, AbortSignal and ms timeout.
  const response = await axios.get<Result>("/api/search", { params, signal, timeout: 15000 });
  // Axios data only (not headers/status envelope).
  return response.data;
  // End API call.
}
// Render bounded results, clear previous nodes.
function renderRows(items: Row[]) {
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
function renderChart(series: Point[]) {
  // Destroy old Chart instance before replacing canvas.
  chart?.destroy();
  // Chart config, labels and data; chart click drills into selected day.
  chart = new Chart(el<HTMLCanvasElement>("chart"), {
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
          el<HTMLInputElement>("start").value = series[i].day;
          el<HTMLInputElement>("end").value = series[i].day;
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
    el<HTMLButtonElement>("previous").disabled = page <= 1;
    // Page upper bound from server total.
    el<HTMLButtonElement>("next").disabled =
      page * Number(el<HTMLSelectElement>("size").value) >= total;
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
function movePage(delta: number) {
  // Compute candidate page.
  const target = page + delta;
  // Server count bound; request only valid page.
  if (target >= 1 && (target - 1) * Number(el<HTMLSelectElement>("size").value) < total) {
    page = target;
    void load();
  }
  // End paging.
}
// Column size method accepts pixels.
function resizeColumn(px: number) {
  // Clamp user width.
  width = Math.max(80, Math.min(600, px));
  // Update colgroup width.
  el<HTMLTableColElement>("col-customer").style.width = width + "px";
  // End resize.
}
// Detail endpoint by typed row id.
async function showDetail(id: number) {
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
  if (!el<HTMLDialogElement>("detail").open) el<HTMLDialogElement>("detail").showModal();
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
  const target = e.currentTarget as HTMLElement;
  // Initial X and width.
  const x = e.clientX,
    initial = width;
  // Capture pointer outside handle.
  target.setPointerCapture(e.pointerId);
  // Delta width from pointer movement.
  const move = (p: PointerEvent) => resizeColumn(initial + p.clientX - x);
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

```typescript
// Typed recursive menu schema.
type MenuNode = {
  id: string;
  label: string;
  path?: string;
  permission?: string;
  children?: MenuNode[];
};
// Menu root and nested children, stable route and permission keys.
const menuTree: MenuNode[] = [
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
function renderMenu(
  nodes: MenuNode[],
  permissions: Set<string>,
  ancestors = new Set<string>(),
) {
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
document.getElementById("menu")!.replaceChildren(renderMenu(menuTree, allowed));
```


### DOM interaction methods and listener cleanup

```typescript
// One controller owns feature event listener lifetime.
const lifecycle = new AbortController();
// Stable container for delegated events.
const root = document.getElementById("viewport")!;
// Double-click event argument.
function selectRow(event: MouseEvent) {
  // closest locates row even from nested cell.
  const row = (event.target as Element).closest("tr");
  // Toggle local visual state only.
  row?.classList.toggle("selected");
  // End selection handler.
}
// Register automatically abortable listener.
root.addEventListener("dblclick", selectRow, { signal: lifecycle.signal });
// Focus in bubbles from dynamic controls.
root.addEventListener(
  "focusin",
  (event) => (event.target as HTMLElement).classList.add("focused"),
  { signal: lifecycle.signal },
);
// Remove focus style on exit.
root.addEventListener(
  "focusout",
  (event) => (event.target as HTMLElement).classList.remove("focused"),
  { signal: lifecycle.signal },
);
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
`report-client.ts`

```typescript
// Report request DTO accepts explicit filters only; tenant is server-derived.
export type ReportFilters = {
  format: "XLSX";
  q: string;
  customers?: string[];
  start?: string;
  end?: string;
  sort?: "id" | "customer" | "day" | "amountMinor";
  direction?: "asc" | "desc";
};
// Poll response DTO; READY is the only downloadable state.
export type ReportStatus = "QUEUED" | "RUNNING" | "READY" | "FAILED";
type Job = { id: string; status: ReportStatus };

// Runtime validation at the HTTP boundary, not merely a TypeScript cast.
function parseJob(value: unknown): Job {
  if (!value || typeof value !== "object")
    throw new Error("Invalid job response");
  const job = value as Record<string, unknown>;
  // Reject unexpected IDs and statuses before constructing an API path.
  if (
    typeof job.id !== "string" ||
    !/^[0-9a-f-]{36}$/.test(job.id) ||
    !["QUEUED", "RUNNING", "READY", "FAILED"].includes(String(job.status))
  ) {
    throw new Error("Invalid job response");
  }
  return { id: job.id, status: job.status as ReportStatus };
}

// Request helper propagates HTTP errors; credentials remain same-origin.
async function json(path: string, init: RequestInit): Promise<unknown> {
  const response = await fetch(path, { credentials: "same-origin", ...init });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}

// Abort-aware delay: remove listener whether the timer fires or is cancelled.
function wait(ms: number, signal: AbortSignal): Promise<void> {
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
  async createAndWait(
    filters: ReportFilters,
    idempotencyKey: string,
    signal: AbortSignal,
    onStatus: (status: ReportStatus) => void,
  ): Promise<string> {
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
export function downloadReport(path: string): void {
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

```typescript
// Report client shares the exact API contract with the dashboard.
import {
  ReportClient,
  downloadReport,
  type ReportFilters,
} from "./report-client";

// Report controls own a separate request from the grid.
const reports = new ReportClient();
let reportRequest: AbortController | undefined;
let retryKey = "";
let retryFingerprint = "";
// Clicking generates a filtered full-data report, not just the current page.
el<HTMLButtonElement>("report-start").addEventListener("click", async () => {
  if (reportRequest) return;
  const query = params();
  // Unsupported external search modes have no SQL report equivalence.
  if (query.get("mode") !== "sql") {
    el("report-status").textContent = "Reports require SQL mode";
    return;
  }
  const filters: ReportFilters = {
    format: "XLSX",
    q: query.get("q") || "",
    customers: query.getAll("customer"),
    start: query.get("start") || "",
    end: query.get("end") || "",
    sort: query.get("sort") as ReportFilters["sort"],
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
  el<HTMLButtonElement>("report-start").disabled = true;
  el<HTMLButtonElement>("report-cancel").disabled = false;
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
    el<HTMLButtonElement>("report-start").disabled = false;
    el<HTMLButtonElement>("report-cancel").disabled = true;
  }
});
// Stop only client-side HTTP/polling; the server job is independent.
el<HTMLButtonElement>("report-cancel").addEventListener("click", () =>
  reportRequest?.abort(),
);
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
