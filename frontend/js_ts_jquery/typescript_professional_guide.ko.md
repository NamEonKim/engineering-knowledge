# TypeScript Professional Guide

[English](typescript_professional_guide.md)

## 시작하기와 선수 지식

Node와 프로젝트 고정 TS 설치: `npm install -D typescript`; `npx tsc --strict --target es2022 orders.ts`, `node orders.js`. Node 타입 제거는 타입 검사 아님.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `let x:number; const name:string; unknown; never; any` | unknown 좁히기 필요, any 검사 해제; 타입 런타임 소거. |
| `type Order={readonly id:number}; interface Repo<T>` | 구조 타입, readonly 얕음, interface 선언 병합 가능. |
| `class X { private _id=0; get id():number; }` | TS private 컴파일 시, JS # 런타임; getter 본문 필요. |
| `function parse(x:unknown):number; x as T` | 타입 단언 검증 아님; 타입 가드/스키마 사용. |
| `T[]; ReadonlyArray<T>; [number,string]; Map<K,V>; Set<T>` | 배열, 읽기전용 배열, 튜플, 해시맵, set. |
| `Partial<T>; Pick<T,K>; Omit<T,K>; Record<K,V>` | 갱신/프로젝션 타입 모델링; mass assignment 주의. |
| `type Result = {ok:true;value:T} or {ok:false;error:string}` | 판별 유니온; value 접근 전 ok 좁히기. |
| `if, switch, for...of, while, do; typeof; in` | JS 제어문 및 컴파일 타임 좁히기. |
| `Promise<T>; async function f():Promise<T>` | 비동기 결과 타입, HTTP 응답 unknown 검증. |
| `strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes` | null/부재/안전하지 않은 인덱스 컴파일 검사. |

## 코딩 실습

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

## 고급 구현 및 장애 대응

OpenAPI 생성 타입을 프론트/백에 공유하되 신뢰 경계에서 각각 검증. JSON 직단언 금지, 스키마 가드·union 완전성·project references·strict CI. 번들·컴파일 크기 추적.

## 공식 참조

- https://www.typescriptlang.org/docs/handbook/intro.html
- https://www.typescriptlang.org/tsconfig/

## TypeScript Frontend Professional

[English](typescript_professional_guide.md)

[JavaScript](javascript_professional_guide.ko.md), [TypeScript 언어](typescript_professional_guide.ko.md) 순서로 학습한다. 브라우저 props/form/API DTO는 strict 타입, DOM 요소 null 체크, event.target EventTarget 좁히기, JSON 런타임 검증이 필요하다.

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

CI에서 프로젝트 고정 tsc --noEmit 및 브라우저 테스트. 타입 단언은 서버 응답 검증이 아니다. schema·null DOM·낡은 요청·API 계약 진단부터 진행. [AJAX](../01-ajax-http-client.ko.md), [React](../react/react_professional_guide.ko.md), [Vue](../vue/vue_professional_guide.ko.md), [Angular](../angular/angular_professional_guide.ko.md), [그리드/차트](../02-grid-chart-ui.ko.md) 연결.


## TypeScript Axios로 검색·페이징·상세·파일·XLSX 직접 구현

승인 버전 axios 설치·lock. src/shared/api/screenApi.ts에 배치. 실습 API: GET /api/orders?page=1&size=25&q=...&sort=id&direction=asc, GET /api/orders/{id}, POST /api/documents multipart file, GET /api/documents/{id}/content, GET /api/orders/export(필터 전체, 제한), POST /api/orders/import multipart XLSX. 운영 서버 모든 인자 및 세션 검증, 쿠키 인증 쓰기 CSRF 헤더. 실습 비밀 전송 없음.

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

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | 프로젝트 의존 axios default import. |
| 2 | 공통 응답 DTO, 금액 최소단위 안전 정수. |
| 3 | 허용 필드·1기반 페이지·정렬 enum, 런타임 서버 확인. |
| 4 | 페이지 전 total envelope. |
| 5 | 기본 요청 값, 상태 업데이트 시 복사. |
| 6 | 상대 base·15초 ms timeout·JSON accept, 브라우저 비밀 없음. |
| 7 | 선택 AbortSignal 취소, Promise DTO 반환. |
| 8 | GET 두번째 config, params URL query 인코딩, signal 전달. |
| 9 | 런타임 검증, TS generic만으로 HTTP 검증 아님. |
| 10 | AxiosResponse 전체가 아닌 data 반환. |
| 11 | 페이지 함수 종료. |
| 12 | type predicate로 unknown 좁히기. |
| 13 | null/기본형 제외. |
| 14 | 실제 DTO 단언 대신 unknown 필드 접근. |
| 15 | 필수 응답 필드 모두 검증. |
| 16 | 검증 함수 종료. |
| 17 | 정수 주문 ID 및 선택 취소 인자. |
| 18 | 잘못된 ID 지역 거부, 서버 객체 인가. |
| 19 | 상세 GET 취소 및 unknown 응답. |
| 20 | 검증 후 반환 타입 좁히기. |
| 21 | 상세 함수 종료. |
| 22 | 브라우저 File 객체, multipart form helper. |
| 23 | 실습 1 MiB 제한, 서버 독립 검증. |
| 24 | 필드명·바이트·파일명 append, boundary 자동. |
| 25 | multipart helper 종료. |
| 26 | 선택 진행률 callback 및 abort signal. |
| 27 | POST FormData, config 진행률 loaded/total 알려진 경우. |
| 28 | 응답 문서 ID 검증, 운영 격리 상태 폴링. |
| 29 | 업로드 종료. |
| 30 | 제한 다운로드 Blob 및 안전 고정 파일명. |
| 31 | 임시 로컬 object URL, 원격 URL 아님. |
| 32 | 링크 생성·다운로드 시작·임시 DOM 제거. |
| 33 | 브라우저 시작 뒤 object URL 해제. |
| 34 | 다운로드 helper 종료. |
| 35 | 문서 ID는 metadata 키, 파일 경로 아님. |
| 36 | ID path component 인코딩, blob 응답으로 JSON 파싱 금지. |
| 37 | 안전 고정 파일명, 운영 검증 Content-Disposition 처리 가능. |
| 38 | 다운로드 종료. |
| 39 | 필터 query 내보내기, 서버 제한 전체 결과 조회. |
| 40 | GET export, XLSX 바이트, 서버 제한. |
| 41 | CSV 확장자 변경 아닌 실제 XLSX. |
| 42 | 내보내기 종료. |
| 43 | 선택 workbook import, 확장자 확인 UX만. |
| 44 | 조기 불일치 거부, backend 실제 내용·수식 검증. |
| 45 | workbook POST, 서버 행 검증·트랜잭션. |
| 46 | 등록 건수 반환, 성공 후 새로고침. |
| 47 | 가져오기 종료. |
| 48 | pointer 이벤트, callback setter, 현재 px 폭. |
| 49 | pointer capture로 handle 밖에서도 드래그. |
| 50 | 80~600px 제한 후 다음 폭 전달. |
| 51 | 끝/취소 handler 제거, 누수 방지. |
| 52 | pointer 생명주기 등록, pointerup/cancel capture 해제. |
| 53 | 리사이즈 helper 종료. |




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


## 프레임워크 없는 TypeScript 화면 상태 및 이벤트 바인딩

이 절 HTML ID 및 동일 문서 앞 Axios 함수 전체 사용. TypeScript generic과 nullable DOM 참조는 런타임 확인.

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




## TypeScript controller: 타입 API를 DOM에 연결

로컬 API 구현 아래 배치(또는 feature-local module import). 다른 프레임워크 문서 의존 없음.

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

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | 로컬 정의 API 6개와 type-only DTO 계약 import. |
| 2 | 제약 generic DOM·생성자 런타임 검사·좁혀진 타입 반환. |
| 3 | 타입 DOM, null/잘못된 요소 즉시 거부. |
| 4 | strict 타입 컨트롤/native dialog. |
| 5 | 명시 union 선택 상태, any 없음. |
| 6 | 타입 배열·union 값 문자열·closure ID·페이지 경계. |
| 7 | debounce·취소·타입 PageResult·이전 응답 보호. |
| 8 | 타입 ID·런타임 검증·dialog·안전 text. |
| 9 | 선택 File 좁히기·타입 결과·문서 ID/엑셀 조회. |
| 10 | 필터 XLSX와 인가 문서 분기. |
| 11 | 타입 입력값·size 변환·filter 객체 교체. |
| 12 | 불변 업데이트·경계 검사. |
| 13 | Filters 문맥 literal union 정렬/방향. |
| 14 | 컬럼 폭 숫자 변환·typed col. |
| 15 | 타입 input 및 내부 예외 처리 promise. |
| 16 | 행동 연결·초기 검색. |


