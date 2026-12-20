# jQuery Professional Guide

[English](jquery_professional_guide.md)

조직 지원 버전 설치(npm install jquery 또는 무결성 검증 사내 배포본), 브라우저/플러그인 호환 이후 업그레이드. jQuery는 DOM 직접 조작, SPA는 자신이 DOM 관리하므로 별도 mount 격리. HTML/CSS·form·JS·HTTP·JSP/Spring MVC 선수 학습.

| 작업 | 시그니처 및 동작 |
|---|---|
| 선택 | $(selector, context) jQuery 컬렉션, .length 개수 |
| 읽기/쓰기 | .val() / .val(value); .text(str); .attr(name,value); .prop(name,bool) |
| 클래스 | .addClass(name), .toggleClass(name), .removeClass(name) |
| DOM | .append(element), .empty(), .remove(); .html(신뢰 불가)는 XSS 위험 |
| 이벤트 | .on(event,selector,handler), .off(namespace); 안정적 부모에 위임 |
| 폼 | .serialize() 성공 필드 URL 인코딩, 파일/미체크 제외 |
| AJAX | $.ajax({url,method,data,contentType,dataType,timeout}) jqXHR 반환 |
| 콜백 | .done(fn), .fail(fn), .always(fn), .abort() |
| 반복 | $.each(collection,(i,v)=>...), .each(function(){...}) |

## JSP 화면 연결
서버 렌더링 데이터는 스크립트 안전 처리 또는 JSON API. CSRF 서버 meta 헤더, 요청 중 저장 비활성화, 이벤트 namespace. Controller DTO 검증, Service 트랜잭션, MyBatis/JPA 바인딩. API 데이터를 HTML 연결 금지. 업로드 FormData와 processData:false/contentType:false; 대용량 다운로드 인증 링크/서명 URL, JSON base64 금지. DHTMLX·DataTables·Select2·jQuery UI는 DOM 교체 전 destroy.

## 운영·전환 장애 대응
DevTools 중복 핸들러·플러그인 초기화·버전 불일치 검사, slim 빌드는 AJAX 없음. 자신의 .off(".orders")만 제거. timeout/parsererror/abort 구별. API 클라이언트 분리 → 개별 root 컴포넌트 → SPA 라우터 전환; 두 프레임워크가 동일 노드 조작 금지. 반복 이동 후 포커스·키보드·스크린리더·메모리 테스트.


## 구현 예제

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


## 공식 자료

- https://api.jquery.com/
- https://api.jquery.com/JQuery.ajax/
- https://api.jquery.com/on/


## 화면 CSS 직접 작성 — 반응형 grid·가로세로 스크롤·modal·컬럼

src/shared/styles/grid.css. app shell/feature entry에서 한 번 import. .order-screen 범위로 selector 제한, CSS 변수/token, CSS module 또는 Angular encapsulation 사용; 전역 table/* reset 지양. Vue scoped CSS 로컬 selector, 공유 전역 CSS 명시 import. Flutter는 CSS 대신 ThemeData/BoxConstraints.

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

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | CSS 변수·grid layout, min-width 0으로 부모 flex/grid 안 축소. |
| 2 | 좁은 화면 controls flex wrap. |
| 3 | font 상속 및 여백, 라벨 유지. |
| 4 | 하나의 scroll 컨테이너가 내용 초과 시 가로·세로 스크롤. |
| 5 | fixed layout colgroup 폭 적용, min-width 가로 스크롤 유발. |
| 6 | 셀 포맷·말줄임, 상세/타이틀 전체 값 노출. |
| 7 | 스크롤 내 헤더 고정, 불투명 배경. |
| 8 | sticky 요소 absolute 리사이즈 handle 기준. |
| 9 | 헤더 끝 handle, pointer 드래그, 해당 handle touch scroll 방지. |
| 10 | 키보드 포커스 표시·outline 제거 금지. |
| 11 | 페이징 컨트롤 반응형 wrap. |
| 12 | native dialog 화면 상대 최대폭. |
| 13 | 모달 backdrop, native showModal 배경 비활성. |
| 14 | 고대비 오류, 색상 단독 아닌 텍스트·alert role. |
| 15 | 작은 화면 컨트롤·높이 변경, 컬럼 스크롤 유지. |

키보드 폭 조절 대안 range input을 각 예제에 제공, pointer handle은 보조. semantic table header·명시 label. 대량은 서버 페이징 및 grid 지원시 row virtualization.


## 전체 주문 업무 화면 HTML

index.html에 아래 markup, grid.css 및 다음 script 모듈/번들러로 로드. Vite /api proxy 127.0.0.1:8765.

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

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | scope CSS semantic root. |
| 2 | 검색/페이지 크기 라벨, 입력값 문자열. |
| 3 | 키보드 조절 폭 px. |
| 4 | 내보내기 버튼·XLSX 선택, accept 안내만. |
| 5 | 파일 선택·ID 응답 전 다운로드 비활성. |
| 6 | 상태/오류 live region. |
| 7 | 가로세로 overflow, 고정 컬럼 및 tbody. |
| 8 | 정렬 버튼과 헤더, 안전 텍스트 노드로 행 생성. |
| 9 | 서버 페이징 제어 및 페이지 수. |
| 10 | native 상세 dialog, form method dialog 닫기. |
| 11 | root 종료. |




## jQuery AJAX: 검색·페이징·문서·XLSX 전체 화면

위 HTML, 승인 jQuery 3.x 번들 dependency(npm install jquery). $.ajax settings 객체, success data·error jqXHR/status/exception. multipart processData:false/contentType:false, binary xhrFields.responseType blob(dataType 아님). 순수 JS·공통 Axios 코드 의존 없음.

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

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | npm 패키지 jQuery default import. |
| 2 | 모듈 private 상태·요청 핸들, epoch 이전 callback 방지. |
| 3 | settings 기본값 spread, timeout ms, jqXHR abort/done/fail/always. |
| 4 | each index/value, 고정 markup 생성, .text 데이터 escape. |
| 5 | 서버 count 페이지 제어, prop boolean DOM 속성. |
| 6 | abort 전 epoch 증가, debounce 및 오류 초기화. |
| 7 | GET data 객체 query 인코딩, done/fail/always epoch 보호. |
| 8 | load 종료. |
| 9 | 인코딩 ID 상세, collection[0] native dialog. |
| 10 | FileList 첫 파일, 크기 검사, FormData field/file/name. |
| 11 | FormData URL 인코딩 방지·브라우저 boundary 유지, 문서 ID/import count. |
| 12 | multipart handler 종료. |
| 13 | XHR Blob 바이너리, export만 query, attachment 링크 및 해제. |
| 14 | event target 문자열, 숫자 변환 및 초기화. |
| 15 | 이전/다음 count 경계. |
| 16 | 허용 정렬 값만, page 초기화. |
| 17 | col 숫자 CSS 폭, 부모 스크롤 overflow. |
| 18 | 문서/import 핸들러 구분. |
| 19 | 다운로드 분리·처음 조회. |


