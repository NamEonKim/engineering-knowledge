# jQuery Professional Guide

[한국어](jquery_professional_guide.ko.md)

Install a version supported by the organization (npm install jquery, or approved local artifact with integrity checks); check browser/plugin compatibility before upgrading. jQuery manipulates DOM directly; modern SPA frameworks own their DOM, so isolate plugin mounts. Start with HTML/CSS, forms, JS, HTTP and JSP/Spring MVC.

| Operation | Signature and behavior |
|---|---|
| Select | $(selector, context) returns jQuery collection; .length counts |
| Read/write | .val() / .val(value); .text(str); .attr(name,value); .prop(name,bool) |
| Class | .addClass(name), .toggleClass(name), .removeClass(name) |
| DOM | .append(element), .empty(), .remove(); .html(untrusted) is XSS risk |
| Events | .on(event,selector,handler), .off(namespace); delegate to stable parent |
| Forms | .serialize() URL-encodes successful fields, not files or unchecked checkboxes |
| AJAX | $.ajax({url,method,data,contentType,dataType,timeout}) returns jqXHR |
| Callbacks | .done(fn), .fail(fn), .always(fn), .abort() |
| Iteration | $.each(collection,(i,v)=>...), .each(function(){...}) |

## Integrating a JSP screen
Use server-rendered script-safe data or JSON API, CSRF header from server meta tag, disabled submit during pending request, stable event namespaces. Controllers map DTOs and validate, services transaction, MyBatis/JPA bind parameters. Do not concatenate HTML from API. For upload use FormData and processData:false/contentType:false; for large download use authenticated link or signed URL, not base64 in JSON. DHTMLX, DataTables, Select2, jQuery UI widgets must destroy instances before replacing DOM.

## Production and migration
DevTools check duplicate handlers, plugin initialization timing, version mismatch, jQuery slim builds omit AJAX. Use .off(".orders") for own handlers only. Handle timeout, parsererror, abort independently. Migrate by extracting API client, then components on separate roots, then SPA router; no two frameworks mutate same node. Test focus, keyboard, screen reader and memory after repeated navigation.


## Implementation example

```javascript
let pending;
const $table = $("#orders");
$("#search").off(".orders").on("click.orders", function () {
  pending?.abort();
  pending = $.ajax({url:"/api/orders",method:"GET",data:{q:$("#q").val()},
    dataType:"json",timeout:10000})
    .done(data => {
      const $body = $table.find("tbody").empty();
      data.items.forEach(row => {
        $("<tr>").append($("<td>").text(row.id))
          .append($("<td>").text(row.name)).appendTo($body);
      });
    }).fail((xhr,status) => {
      if(status !== "abort") $("#error").text("Request failed: "+xhr.status);
    });
});
$table.on("click.orders","button.delete",function(){
  const id = $(this).data("id");
  // Execute authorized DELETE API after confirmation; refresh on success.
});
function destroy() { pending?.abort(); $("#search").off(".orders"); $table.off(".orders"); }
```


## Official resources

- https://api.jquery.com/
- https://api.jquery.com/JQuery.ajax/
- https://api.jquery.com/on/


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




## jQuery AJAX: full search, paging, document and XLSX screen

Use the HTML above, approved jQuery 3.x as a bundled dependency (npm install jquery). $.ajax accepts a settings object; success resolves data and error receives jqXHR, status, exception. For multipart set processData:false and contentType:false; for binary set xhrFields.responseType to blob (not dataType). This code does not import the vanilla JavaScript or shared Axios implementation.

```javascript
import $ from "jquery";
let filters={q:"",page:1,size:25,sort:"id",direction:"asc"},total=0,doc="",pending,timer,detailPending,epoch=0;
const api=(url,settings={})=>$.ajax({url:"/api"+url,method:"GET",timeout:15000,...settings});
function render(items){const body=$("#rows").empty();$.each(items,(_,row)=>{const tr=$("<tr>");$.each([row.id,row.customer,row.day,row.amountMinor],(_,v)=>tr.append($("<td>").text(v)));tr.append($("<td>").append($("<button>").text("Open").on("click",()=>show(row.id))));body.append(tr);});}
function pages(){$("#pages").text(filters.page+" / "+Math.max(1,Math.ceil(total/filters.size)));$("#prev").prop("disabled",filters.page<=1);$("#next").prop("disabled",filters.page*filters.size>=total);}
function load(){const n=++epoch;clearTimeout(timer);pending?.abort();$("#status").text("Loading");$("#error").text("");
 timer=setTimeout(()=>{pending=api("/orders",{data:filters,dataType:"json"}).done(p=>{if(n===epoch){total=p.total;render(p.items);pages();}}).fail((xhr,status)=>{if(n===epoch&&status!=="abort"){total=0;render([]);pages();$("#error").text("Load failed "+xhr.status);}}).always(()=>{if(n===epoch)$("#status").text("");});},250);
}
function show(id){detailPending?.abort();detailPending=api("/orders/"+encodeURIComponent(id),{dataType:"json"}).done(row=>{$("#detail-text").text(row.customer+" / "+row.amountMinor);const d=$("#detail")[0];if(!d.open)d.showModal();}).fail((_,s)=>{if(s!=="abort")$("#error").text("Detail failed");});}
function send(input,excel){const file=input.files[0];input.value="";if(!file)return;if(file.size<1||file.size>1048576){$("#error").text("File size");return;}const data=new FormData();data.append("file",file,file.name);
 api(excel?"/orders/import":"/documents",{method:"POST",data,processData:false,contentType:false,dataType:"json"}).done(r=>{if(excel){$("#status").text("Imported "+r.imported);load();}else{doc=r.id;$("#download").prop("disabled",false);$("#status").text(r.status);}}).fail(()=>$("#error").text("Upload failed"));
}
function download(excel){api(excel?"/orders/export":"/documents/"+encodeURIComponent(doc)+"/content",{data:excel?filters:undefined,xhrFields:{responseType:"blob"}}).done(blob=>{const url=URL.createObjectURL(blob),a=$("<a>").attr({href:url,download:excel?"orders.xlsx":"document"}).appendTo("body");a[0].click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}).fail(()=>$("#error").text("Download failed"));}
$("#q").on("input",e=>{filters.q=e.target.value;filters.page=1;load();});$("#size").on("change",e=>{filters.size=Number(e.target.value);filters.page=1;load();});
$("#prev").on("click",()=>{if(filters.page>1){filters.page--;load();}});$("#next").on("click",()=>{if(filters.page*filters.size<total){filters.page++;load();}});
$("#sort").on("click",()=>{filters.direction=filters.sort==="customer"&&filters.direction==="asc"?"desc":"asc";filters.sort="customer";filters.page=1;load();});
$("#width").on("input",e=>$("#customer-col").css("width",Number(e.target.value)+"px"));
$("#file").on("change",e=>send(e.target,false));$("#excel").on("change",e=>send(e.target,true));
$("#export").on("click",()=>download(true));$("#download").on("click",()=>download(false));load();
```

| Line | Explanation of the code |
|---|---|
| 1 | ES module default jQuery import from npm package. |
| 2 | Module-private UI state and request handles; epoch protects stale callbacks. |
| 3 | Settings spread defaults, timeout ms, jqXHR supports abort/done/fail/always. |
| 4 | jQuery each index/value; constructors constant markup; text safely escapes data. |
| 5 | Server count governs pagination; prop changes boolean DOM property. |
| 6 | Increment epoch before abort; debounce and clear old error. |
| 7 | GET data object encoded as query; done/fail/always guarded by epoch. |
| 8 | End load function. |
| 9 | Detail request by encoded ID, DOM native dialog from jQuery collection index 0. |
| 10 | FileList first file, size guard, FormData append field/file/name. |
| 11 | Prevent URL-encoding FormData and preserve browser multipart boundary; use returned document ID/import count. |
| 12 | End multipart handler. |
| 13 | XHR binary Blob; query only for export; attachment link plus revocation. |
| 14 | Event target string, numeric conversion and reset. |
| 15 | Previous/next enforce count bounds. |
| 16 | Only allowed sort values, reset page. |
| 17 | Numeric CSS width set on col, scroll parent handles overflow. |
| 18 | Bind distinct document/import handlers. |
| 19 | Wire separate downloads and initial request. |


