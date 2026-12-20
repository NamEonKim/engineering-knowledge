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
type Order = { readonly id: number; amount: number };
function parseId(value: unknown): number {
  if (typeof value !== "string" && typeof value !== "number")
    throw new Error("bad type");
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("bad id");
  return id;
}
const rows: Order[] = [{id:parseId("42"),amount:1250}];
const index = new Map<number,Order>(rows.map(row => [row.id,row]));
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
type Order = {id: number; amountMinor: number};
function isOrder(x: unknown): x is Order {
  if (typeof x !== "object" || x === null) return false;
  const y = x as Record<string, unknown>;
  return typeof y.id === "number" && Number.isSafeInteger(y.id)
    && typeof y.amountMinor === "number" && Number.isSafeInteger(y.amountMinor);
}
function onInput(e: Event) {
  if (e.target instanceof HTMLInputElement) console.log(e.target.value);
}
async function load(): Promise<Order[]> {
  const r = await fetch("/api/orders");
  if (!r.ok) throw new Error("HTTP "+r.status);
  const body: unknown = await r.json();
  if (typeof body !== "object" || body === null || !("items" in body)
      || !Array.isArray(body.items) || !body.items.every(isOrder))
    throw new Error("Invalid response schema");
  return body.items;
}
```

Use project-pinned tsc --noEmit in CI plus browser tests. A type assertion does not validate the server response. Diagnose invalid schema, null DOM, stale requests and failed API contracts before modifying frontend types. See [AJAX](../01-ajax-http-client.md), [React](../react/react_professional_guide.md), [Vue](../vue/vue_professional_guide.md), [Angular](../angular/angular_professional_guide.md), and [grid/chart](../02-grid-chart-ui.md).


## Search, paging, detail, upload/download and XLSX with TypeScript Axios

Install axios using the approved locked version. Copy to src/shared/api/screenApi.ts. Demo API: GET /api/orders?page=1&size=25&q=...&sort=id&direction=asc, GET /api/orders/{id}; POST /api/documents multipart file; GET /api/documents/{id}/content; GET /api/orders/export (all filtered records, bounded); POST /api/orders/import multipart XLSX. In production server validates all parameters and session; use CSRF token header for cookie-authenticated writes. Demo never sends secrets.

```typescript
import axios from "axios";
export type Order={id:number;customer:string;day:string;amountMinor:number};
export type Filters={page:number;size:number;q:string;sort:"id"|"customer"|"day"|"amountMinor";direction:"asc"|"desc"};
export type PageResult={items:Order[];total:number};
export const initialFilters:Filters={page:1,size:25,q:"",sort:"id",direction:"asc"};
const api=axios.create({baseURL:"/api",timeout:15000,headers:{Accept:"application/json"}});
export async function getPage(filters:Filters,signal?:AbortSignal):Promise<PageResult>{
 const res=await api.get<PageResult>("/orders",{params:filters,signal});
 if(!Array.isArray(res.data.items)||!Number.isSafeInteger(res.data.total)||res.data.total<0||!res.data.items.every(isOrder))throw new Error("invalid response");
 return res.data;
}
function isOrder(v:unknown):v is Order {
 if(typeof v!=="object"||v===null)return false;
 const x=v as Record<string,unknown>;
 return typeof x.id==="number"&&Number.isSafeInteger(x.id)&&typeof x.customer==="string"&&typeof x.day==="string"&&typeof x.amountMinor==="number"&&Number.isSafeInteger(x.amountMinor);
}
export async function getDetail(id:number,signal?:AbortSignal):Promise<Order>{
 if(!Number.isSafeInteger(id)||id<1)throw new Error("id");
 const {data}=await api.get<unknown>("/orders/"+id,{signal});
 if(!isOrder(data))throw new Error("invalid detail");return data;
}
function form(file:File){
 if(file.size<1||file.size>1024*1024)throw new Error("demo file limit");
 const fd=new FormData();fd.append("file",file,file.name);return fd;
}
export async function uploadFile(file:File,signal?:AbortSignal,onProgress?:(percent:number)=>void){
 const res=await api.post<{id:string;status:string}>("/documents",form(file),{signal,onUploadProgress:e=>{if(e.total)onProgress?.(Math.round(e.loaded/e.total*100));}});
 if(typeof res.data.id!=="string")throw new Error("invalid document");return res.data;
}
function saveBlob(blob:Blob,filename:string){
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export async function downloadFile(id:string){
 const r=await api.get("/documents/"+encodeURIComponent(id)+"/content",{responseType:"blob"});
 saveBlob(r.data,"document");
}
export async function exportXlsx(filters:Filters){
 const r=await api.get("/orders/export",{params:filters,responseType:"blob"});
 saveBlob(r.data,"orders.xlsx");
}
export async function importXlsx(file:File){
 if(!file.name.toLowerCase().endsWith(".xlsx"))throw new Error("XLSX required");
 const {data}=await api.post<{imported:number}>("/orders/import",form(file));
 return data;
}
export function beginResize(e:PointerEvent,onWidth:(width:number)=>void,current:number,element?:HTMLElement){
 const target=element??(e.currentTarget as HTMLElement);const start=e.clientX;target.setPointerCapture(e.pointerId);
 const move=(p:PointerEvent)=>onWidth(Math.max(80,Math.min(600,current+p.clientX-start)));
 const end=()=>{target.removeEventListener("pointermove",move);target.removeEventListener("pointerup",end);target.removeEventListener("pointercancel",end);};
 target.addEventListener("pointermove",move);target.addEventListener("pointerup",end);target.addEventListener("pointercancel",end);
}
```

| Line | Explanation of the code |
|---|---|
| 1 | Import default axios client from project dependency. |
| 2 | Shared response DTO, safe integer amount in minor currency units. |
| 3 | Allowed fields, one-based page, typed sort enum; runtime validation remains server's job. |
| 4 | Envelope total before pagination. |
| 5 | Default request values; clone when updating state. |
| 6 | Axios instance relative base, 15-second timeout ms and accept JSON; no browser secrets. |
| 7 | Optional AbortSignal enables cancellation; promise resolves DTO. |
| 8 | GET second argument config; params encoded as URL query, signal forwarded. |
| 9 | Do runtime validation, TS generic alone does not validate HTTP payload. |
| 10 | Return data, not entire AxiosResponse. |
| 11 | End page function. |
| 12 | Type predicate narrows unknown after shape checks. |
| 13 | Exclude null and primitives. |
| 14 | Access unknown values without any assertion to actual DTO. |
| 15 | Validate all required wire fields before use. |
| 16 | End validator. |
| 17 | Accept numeric order id and optional cancellation. |
| 18 | Reject invalid id locally; server authorizes object. |
| 19 | GET detail with cancellation; unknown response. |
| 20 | Validate then narrow returned type. |
| 21 | End detail. |
| 22 | Browser File object, helper constructs multipart form. |
| 23 | Demo maximum 1 MiB; server independently enforces. |
| 24 | append field name, bytes and filename; browser boundary automatic. |
| 25 | End multipart helper. |
| 26 | Optional progress callback and abort signal arguments. |
| 27 | POST data FormData, config progress uses loaded/total bytes if known. |
| 28 | Check returned document identifier; production poll quarantine state. |
| 29 | End upload. |
| 30 | Bounded download as browser Blob plus safe fixed name. |
| 31 | Temporary local object URL, not remote URL. |
| 32 | Create, start attachment download and remove temporary DOM element. |
| 33 | Revoke after browser initiates download to free blob reference. |
| 34 | End download helper. |
| 35 | Document id is metadata key, not filesystem path. |
| 36 | Encode ID path component; blob responseType avoids JSON parsing. |
| 37 | Safe fixed default filename, production may parse validated Content-Disposition. |
| 38 | End download. |
| 39 | Export filtered query, server selects all bounded matching records. |
| 40 | GET export; response bytes XLSX; server defines export limit. |
| 41 | Download actual XLSX not renamed CSV. |
| 42 | End export. |
| 43 | Import selected workbook; frontend extension check is UX only. |
| 44 | Reject obvious mismatch early, backend validates contents and formulas. |
| 45 | POST workbook file; server validates rows transactionally. |
| 46 | Return imported count to UI; refresh only on success. |
| 47 | End import. |
| 48 | Pointer event, callback setter and current width in pixels. |
| 49 | Capture pointer so horizontal drag continues outside handle. |
| 50 | Clamp width 80–600 pixels and pass next width. |
| 51 | Remove handlers at end/cancel; no leaked listeners. |
| 52 | Register pointer lifecycle, release capture happens on pointerup/cancel. |
| 53 | End resize helper. |




## Responsive grid CSS: two-axis scrolling, modal, columns

Put in src/shared/styles/grid.css. Import once in app shell or feature entry. Scope selectors to .order-screen, use CSS custom properties/tokens and CSS modules or Angular encapsulation rather than global table/* resets. Vue scoped CSS covers local selectors; shared global stylesheet intentionally imported. Flutter uses ThemeData/BoxConstraints rather than CSS.

```css
.order-screen { --gap: 12px; --border: #cbd5e1; color: #1f2937; display: grid; gap: var(--gap); min-width: 0; }
.order-toolbar { display:flex; flex-wrap:wrap; align-items:center; gap:var(--gap); }
.order-toolbar input, .order-toolbar select, .order-toolbar button { font:inherit; padding:8px; }
.order-scroll { max-height: 440px; max-width:100%; overflow:auto; border:1px solid var(--border); }
.order-table { width:100%; min-width:680px; table-layout:fixed; border-collapse:separate; border-spacing:0; }
.order-table th, .order-table td { padding:10px; border-bottom:1px solid var(--border); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-align:left; }
.order-table th { position:sticky; top:0; background:#f1f5f9; z-index:1; }
.order-table th { position:sticky; }
.order-resize { position:absolute; right:0; top:0; bottom:0; width:10px; cursor:col-resize; touch-action:none; }
.order-table button:focus-visible, .order-toolbar button:focus-visible { outline:2px solid #2563eb; outline-offset:2px; }
.order-pages { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.order-detail { max-width:min(92vw,560px); padding:24px; border:1px solid var(--border); border-radius:8px; }
.order-detail::backdrop { background:rgb(0 0 0 / 45%); }
.order-error { color:#991b1b; }
@media (max-width:600px) {.order-toolbar {align-items:stretch;} .order-scroll {max-height:360px;} }
```

| Line | Explanation of the code |
|---|---|
| 1 | CSS custom properties, grid layout, min-width allows shrinking inside flex/grid parents. |
| 2 | Flex toolbar wraps controls for narrow screens. |
| 3 | Inherit font and control padding; labels remain visible. |
| 4 | One scroll container provides both horizontal/vertical bars when content overflows. |
| 5 | Fixed layout honors colgroup widths, min-width triggers horizontal scrolling. |
| 6 | Cell formatting and ellipsis; expose full content in detail view/title. |
| 7 | Sticky header within scroll container; opaque background. |
| 8 | Sticky element also anchors absolute resize handle position. |
| 9 | Handle on header edge, pointer drag, no touch scroll capture on handle. |
| 10 | Keyboard-visible focus, avoid outline removal. |
| 11 | Pagination controls responsive wrapping. |
| 12 | Native dialog max size responsive to viewport. |
| 13 | Modal backdrop dimming; native showModal handles inert background. |
| 14 | High contrast error; text and role alert, not color alone. |
| 15 | Small viewport adjust controls and table height; preserve column scroll. |

Keyboard resize alternative: provide range input for column width in every example; pointer handle is enhancement. Use semantic table header and explicit labels. Large datasets: server pagination and row virtualization if framework grid supports it.


## TypeScript screen state and event binding without a framework

Use the HTML IDs in this section and the complete Axios functions defined earlier in this same document. TypeScript generics and nullable DOM references must be checked at runtime.

```html
<section class="order-screen">
  <label>Search<input id="q" maxlength="100"></label><label>Page size<select id="size"><option>10</option><option selected>25</option><option>50</option></select></label>
  <label>Column width<input type="range" id="width" min="80" max="600" value="220"></label>
  <button id="export">Export XLSX</button><label>Excel<input id="excel" type="file" accept=".xlsx"></label>
  <label>File<input id="file" type="file" accept=".png,.txt"></label><button disabled id="download">Download document</button>
  <p id="status" role="status"></p><p id="error" role="alert"></p>
  <div class="order-scroll"><table class="order-table"><colgroup><col><col id="customer-col" style="width:220px"><col><col><col></colgroup>
  <thead><tr><th>ID</th><th><button id="sort">Customer</button></th><th>Day</th><th>Amount</th><th>Detail</th></tr></thead><tbody id="rows"></tbody></table></div>
  <button id="prev">Previous</button><span id="pages"></span><button id="next">Next</button>
  <dialog id="detail" class="order-detail"><p id="detail-text"></p><form method="dialog"><button>Close</button></form></dialog>
</section>
```

| Line | Explanation of the code |
|---|---|
| 1 | Semantic root for scoped styling. |
| 2 | Search and page-size inputs are labeled; input values are strings. |
| 3 | Keyboard-accessible pixel width. |
| 4 | Export button and XLSX chooser; accept is advisory. |
| 5 | Document chooser; download stays disabled until ID returned. |
| 6 | Status/error live regions. |
| 7 | Two-axis overflow with fixed column widths and tbody target. |
| 8 | Sort button and table headers; rows populated using safe text nodes. |
| 9 | Server paging controls and page count indicator. |
| 10 | Native dialog detail; form method dialog closes it. |
| 11 | End root. |




## TypeScript controller: wire typed APIs to the DOM

Place beneath the local API implementation (or import from your feature-local module). It is not dependent on another framework document.

```typescript
import {getPage,getDetail,uploadFile,downloadFile,exportXlsx,importXlsx,initialFilters,type Filters,type Order} from "./screenApi";
function el<T extends HTMLElement>(id:string,ctor:{new():T}):T{const x=document.getElementById(id);if(!(x instanceof ctor))throw new Error(id);return x;}
const q=el("q",HTMLInputElement),size=el("size",HTMLSelectElement),rows=el("rows",HTMLTableSectionElement),status=el("status",HTMLParagraphElement),error=el("error",HTMLParagraphElement);
const prev=el("prev",HTMLButtonElement),next=el("next",HTMLButtonElement),download=el("download",HTMLButtonElement),dialog=el("detail",HTMLDialogElement);
let filters:Filters={...initialFilters},total=0,doc="",request:AbortController|undefined,detailRequest:AbortController|undefined,timer:ReturnType<typeof setTimeout>|undefined;
function render(items:Order[]){rows.replaceChildren();for(const row of items){const tr=document.createElement("tr");for(const value of [row.id,row.customer,row.day,row.amountMinor]){const td=document.createElement("td");td.textContent=String(value);tr.append(td);}const td=document.createElement("td"),b=document.createElement("button");b.textContent="Open";b.onclick=()=>void detail(row.id);td.append(b);tr.append(td);rows.append(tr);}prev.disabled=filters.page<=1;next.disabled=filters.page*filters.size>=total;el("pages",HTMLSpanElement).textContent=filters.page+" / "+Math.max(1,Math.ceil(total/filters.size));}
function load(){clearTimeout(timer);request?.abort();const c=new AbortController();request=c;status.textContent="Loading";timer=setTimeout(async()=>{try{const p=await getPage(filters,c.signal);if(!c.signal.aborted){total=p.total;render(p.items);error.textContent="";}}catch{if(!c.signal.aborted){total=0;render([]);error.textContent="Load failed";}}finally{if(!c.signal.aborted)status.textContent="";}},250);}
async function detail(id:number){detailRequest?.abort();const c=new AbortController();detailRequest=c;try{const row=await getDetail(id,c.signal);if(!c.signal.aborted){el("detail-text",HTMLParagraphElement).textContent=row.customer+" / "+row.amountMinor;if(!dialog.open)dialog.showModal();}}catch{if(!c.signal.aborted)error.textContent="Detail failed";}}
async function handle(fileInput:HTMLInputElement,excel:boolean){const file=fileInput.files?.[0];fileInput.value="";if(!file)return;try{if(excel){const r=await importXlsx(file);status.textContent="Imported "+r.imported;load();}else{const r=await uploadFile(file);doc=r.id;download.disabled=false;status.textContent=r.status;}}catch{error.textContent="Upload failed";}}
async function save(excel:boolean){try{if(excel)await exportXlsx(filters);else await downloadFile(doc);}catch{error.textContent="Download failed";}}
q.oninput=()=>{filters={...filters,q:q.value,page:1};load();};size.onchange=()=>{filters={...filters,size:Number(size.value),page:1};load();};
prev.onclick=()=>{if(filters.page>1){filters={...filters,page:filters.page-1};load();}};next.onclick=()=>{if(filters.page*filters.size<total){filters={...filters,page:filters.page+1};load();}};
el("sort",HTMLButtonElement).onclick=()=>{filters={...filters,sort:"customer",direction:filters.sort==="customer"&&filters.direction==="asc"?"desc":"asc",page:1};load();};
const width=el("width",HTMLInputElement);width.oninput=()=>{el("customer-col",HTMLTableColElement).style.width=Number(width.value)+"px";};
const f=el("file",HTMLInputElement),x=el("excel",HTMLInputElement);f.onchange=()=>void handle(f,false);x.onchange=()=>void handle(x,true);
el("export",HTMLButtonElement).onclick=()=>void save(true);download.onclick=()=>void save(false);load();
```

| Line | Explanation of the code |
|---|---|
| 1 | Import six locally defined APIs and type-only DTO contracts. |
| 2 | Generic constrained element, constructor runtime guard, return narrowed type. |
| 3 | Typed DOM handles; null or wrong element type rejected immediately. |
| 4 | Strictly typed controls including native dialog. |
| 5 | Explicit union optional states, no untyped any. |
| 6 | Typed array iteration, union values converted to text, stable closure IDs and paging boundaries. |
| 7 | Debounce and cancellation, typed PageResult, stale response guard. |
| 8 | Typed ID; runtime API guard, native dialog and safe text. |
| 9 | Optional File narrowing, typed result, document ID or workbook import refresh. |
| 10 | Explicit branch for filtered XLSX versus authenticated document. |
| 11 | Use typed input value, convert size and replace filter object. |
| 12 | Boundary guards with immutable updates. |
| 13 | Literal union sort/direction preserved by Filters context. |
| 14 | Column width numeric conversion and typed col element. |
| 15 | Typed input references and fire-and-forget handled promises. |
| 16 | Bind actions and initialize search. |


