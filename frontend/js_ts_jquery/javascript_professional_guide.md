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
const id = Number("42");
if (!Number.isSafeInteger(id)) throw new Error("invalid id");
const rows = [{id, amount:1250}];
const index = new Map(rows.map(row => [row.id,row]));
const total = rows.reduce((sum,row) => sum+row.amount,0);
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


## HTML for the full orders screen

Place this markup in index.html and load grid.css and the script below after it using a module/bundler. Vite proxy /api to 127.0.0.1:8765.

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




## Vanilla JavaScript: Fetch, DOM, file and Excel end to end

Use the HTML in this guide; native Fetch is enough. Unlike Axios, HTTP 400 does not reject fetch; explicitly check response.ok. Every API operation is implemented here in JavaScript (no TypeScript dependency). Use script type=module.

```javascript
const $=id=>document.getElementById(id);
let filters={q:"",page:1,size:25,sort:"id",direction:"asc"},total=0,doc="",request,timer;
async function call(path,init={}){
 const r=await fetch("/api"+path,{...init,credentials:"same-origin"});
 if(!r.ok)throw new Error("HTTP "+r.status);return r;
}
const query=()=>new URLSearchParams(filters).toString();
function pageButtons(){ $("pages").textContent=filters.page+" / "+Math.max(1,Math.ceil(total/filters.size));$("prev").disabled=filters.page<=1;$("next").disabled=filters.page*filters.size>=total;}
function render(items){$("rows").replaceChildren();for(const row of items){const tr=document.createElement("tr");for(const v of [row.id,row.customer,row.day,row.amountMinor]){const td=document.createElement("td");td.textContent=String(v);tr.append(td);}const cell=document.createElement("td"),button=document.createElement("button");button.textContent="Open";button.onclick=()=>show(row.id);cell.append(button);tr.append(cell);$("rows").append(tr);}}
function load(){clearTimeout(timer);request?.abort();const c=new AbortController();request=c;$("status").textContent="Loading";$("error").textContent="";
 timer=setTimeout(async()=>{try{const r=await call("/orders?"+query(),{signal:c.signal});const p=await r.json();if(!c.signal.aborted){total=p.total;render(p.items);pageButtons();}}catch{if(!c.signal.aborted){total=0;render([]);pageButtons();$("error").textContent="Load failed";}}finally{if(!c.signal.aborted)$("status").textContent="";}},250);
}
let detailRequest;async function show(id){detailRequest?.abort();const c=new AbortController();detailRequest=c;try{const row=await (await call("/orders/"+encodeURIComponent(id),{signal:c.signal})).json();if(c.signal.aborted)return;$("detail-text").textContent=row.customer+" / "+row.amountMinor;if(!$("detail").open)$("detail").showModal();}catch{if(!c.signal.aborted)$("error").textContent="Detail failed";}}
function multipart(file){if(!file||file.size<1||file.size>1048576)throw new Error("size");const form=new FormData();form.append("file",file,file.name);return form;}
async function submit(input,excel){const file=input.files[0];input.value="";if(!file)return;try{const r=await call(excel?"/orders/import":"/documents",{method:"POST",body:multipart(file)});const data=await r.json();if(excel){$("status").textContent="Imported "+data.imported;load();}else{doc=data.id;$("download").disabled=false;$("status").textContent=data.status;}}catch{$("error").textContent="Upload/import failed";}}
async function download(excel){try{const r=await call(excel?"/orders/export?"+query():"/documents/"+encodeURIComponent(doc)+"/content");const blob=await r.blob(),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=excel?"orders.xlsx":"document";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{$("error").textContent="Download failed";}}
$("q").oninput=e=>{filters.q=e.target.value;filters.page=1;load();};
$("size").onchange=e=>{filters.size=Number(e.target.value);filters.page=1;load();};
$("prev").onclick=()=>{if(filters.page>1){filters.page--;load();}};$("next").onclick=()=>{if(filters.page*filters.size<total){filters.page++;load();}};
$("sort").onclick=()=>{filters.direction=filters.sort==="customer"&&filters.direction==="asc"?"desc":"asc";filters.sort="customer";filters.page=1;load();};
$("width").oninput=e=>$("customer-col").style.width=Number(e.target.value)+"px";
$("file").onchange=e=>submit(e.target,false);$("excel").onchange=e=>submit(e.target,true);
$("export").onclick=()=>download(true);$("download").onclick=()=>download(false);load();
```

| Line | Explanation of the code |
|---|---|
| 1 | Arrow function accepts element ID and returns DOM node. |
| 2 | Mutable UI state scoped to ES module; no window globals. |
| 3 | Accept path and optional RequestInit object. |
| 4 | Fetch relative URL with same-origin cookie handling; abort signal comes from init. |
| 5 | Check HTTP status before consuming body. |
| 6 | End fetch wrapper. |
| 7 | Encode all filter strings/numbers safely, never concatenate raw search text. |
| 8 | Compute boundaries from server count, not returned rows. |
| 9 | Nested for-of maps rows to cells; textContent avoids HTML injection, closure captures row ID. |
| 10 | Debounce cancels previous timer and HTTP request; update status. |
| 11 | Parse JSON, only latest request renders, handle errors and completion. |
| 12 | End search lifecycle. |
| 13 | Fetch detail by ID; older result cannot overwrite new selection; native dialog. |
| 14 | File size UX guard, multipart field name file, automatic boundary. |
| 15 | Actual multipart POST, import triggers refresh; upload stores returned ID, reset file input. |
| 16 | Binary response as Blob; temporary URL, safe name, release memory; export includes filtered full set. |
| 17 | Input event string resets page before debounced load. |
| 18 | Convert select text to number; reset page. |
| 19 | Page buttons apply explicit boundary guard. |
| 20 | Toggle allowed sort and direction, reset page. |
| 21 | Update col width without DOM HTML string injection. |
| 22 | Wire real file inputs to document/import distinct paths. |
| 23 | Wire both downloads and fetch initial page. |


