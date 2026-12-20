# JavaScript Professional Guide

[English](javascript_professional_guide.md)

## 시작하기와 선수 지식

Node.js 24: `node orders.mjs`; 결과 1250. 브라우저 DOM과 Node 서버 API 구별.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `let, const, var; number, bigint, string, boolean, null, undefined` | 블록/함수 스코프 구별, const 객체 불변 아님; number IEEE 754. |
| `globalThis; export const; let count=0` | 모듈 스코프 우선; 전역 가변 데이터 요청 사이 누수. |
| `get id() { ... }; set id(value) { ... }` | 접근자 프로퍼티, 입력 검증, # private 필드. |
| `Number(value); Number.parseInt(str,radix); String(value)` | 유한값/안전정수 확인; parseInt는 접두부만 파싱 가능. |
| `Array.isArray(x); arr.push(...items) -> number; arr.slice(start,end)` | 동적 배열; slice 얕은 복사, splice 변경. |
| `arr.map(fn); filter(fn); reduce(fn,initial); find(fn)` | 콜백 요소/인덱스/배열; find 누락시 undefined. |
| `Map.set(key,value) -> Map; get(key); Set.add(value)` | 임의 키, object 키 문자열/symbol 강제; native tuple 없음. |
| `if, switch, for, for...of, for...in, while, do` | of 값, in 열거 키; forEach 내부 await 대기 안 됨. |
| `===; ??; ?. ; destructuring; ...spread` | 엄격 동등성, nullish 기본값 0 유지, spread 얕은 복사. |
| `async function f(); Promise.all(iterable); Promise.allSettled(...)` | all 실패 우선, settled 결과 전체; 동시성 제한, race 취소 아님. |
| `try/catch/finally; throw new Error(message,{cause})` | 맥락 포함 오류 전달; 비밀 로그 금지. |

## 코딩 실습

```javascript
const id = Number("42");
if (!Number.isSafeInteger(id)) throw new Error("invalid id");
const rows = [{id, amount:1250}];
const index = new Map(rows.map(row => [row.id,row]));
const total = rows.reduce((sum,row) => sum+row.amount,0);
if (index.has(id)) console.log(total);
```

## 고급 구현 및 장애 대응

정수 최소 화폐 단위 또는 decimal 라이브러리, JSON 스키마 검증·SQL 바인딩·대용량 파일 스트리밍·AbortSignal. 이벤트루프 지연/힙/핸들로 동기 차단·누수 진단.

## 공식 참조

- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
- https://nodejs.org/api/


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




## 순수 JavaScript: Fetch·DOM·파일·엑셀 전체 구현

이 문서 HTML 사용, native Fetch. Axios와 달리 HTTP 400도 fetch resolve, response.ok 검사. 모든 API를 JavaScript로 직접 구현(TypeScript 의존 없음). script type=module.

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

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | 화살표 함수 ID 입력, DOM 반환. |
| 2 | ES module 범위 변경 상태, window 전역 없음. |
| 3 | path 및 선택 RequestInit 객체. |
| 4 | 상대 URL·동일 origin 쿠키, init signal 전달. |
| 5 | 본문 처리 전 HTTP 상태. |
| 6 | fetch wrapper 종료. |
| 7 | 필터 값 URL 인코딩, 검색 원문 연결 금지. |
| 8 | 서버 total로 경계 계산, 반환 행 수 아님. |
| 9 | 중첩 for-of 행→셀; textContent HTML 주입 방지, closure row ID. |
| 10 | debounce 타이머/HTTP 취소, 상태 갱신. |
| 11 | JSON 파싱, 최신 요청만 렌더, 오류·완료 처리. |
| 12 | 검색 수명 종료. |
| 13 | ID 상세, 이전 응답 덮어쓰기 방지, native dialog. |
| 14 | 크기 UX 검사·multipart file 필드·자동 boundary. |
| 15 | multipart POST, import 새로고침·파일 ID 저장·input reset. |
| 16 | 바이너리 Blob·임시 URL·고정 이름·메모리 해제, 필터 전체 export. |
| 17 | input 문자열 변경, page 1, debounce 조회. |
| 18 | select 문자열 숫자 변환, 페이지 초기화. |
| 19 | 페이지 경계 직접 확인. |
| 20 | 허용 정렬/방향 반전·페이지 초기화. |
| 21 | col 폭 변경, HTML 문자열 주입 없음. |
| 22 | 파일 input을 문서/import 경로에 연결. |
| 23 | 양쪽 다운로드 연결·초기 조회. |


