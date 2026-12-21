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
// DOC: 타입 주문/요청 VO 선언·필드 데이터 계약.
type Order = { readonly id: number; amount: number };
// DOC: 문자열 입력 숫자 ID 변환, 타입/범위 검사 후 사용.
function parseId(value: unknown): number {
  // DOC: 조건 guard 유효 상태에서만 다음 동작.
  if (typeof value !== "string" && typeof value !== "number")
    // DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
    throw new Error("bad type");
  // DOC: 문자열 입력 숫자 ID 변환, 타입/범위 검사 후 사용.
  const id = Number(value);
  // DOC: 변환 실패·정수 정확도·범위 검사 후 좁히기.
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("bad id");
  // DOC: 계산 결과 또는 응답 호출자 반환.
  return id;
// DOC: 현재 class/function/expression scope 종료.
}
// DOC: 문자열 입력 숫자 ID 변환, 타입/범위 검사 후 사용.
const rows: Order[] = [{id:parseId("42"),amount:1250}];
// DOC: 반복 선형검색 대신 key-value index 생성.
const index = new Map<number,Order>(rows.map(row => [row.id,row]));
// DOC: 콘솔 결과 출력, 실제 비밀 정보 로그 금지.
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
// DOC: 타입 주문/요청 VO 선언·필드 데이터 계약.
type Order = {id: number; amountMinor: number};
// DOC: 함수 시그니처 입력·반환 계약, 호출 시 본문 실행.
function isOrder(x: unknown): x is Order {
  // DOC: 조건 guard 유효 상태에서만 다음 동작.
  if (typeof x !== "object" || x === null) return false;
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  const y = x as Record<string, unknown>;
  // DOC: 변환 실패·정수 정확도·범위 검사 후 좁히기.
  return typeof y.id === "number" && Number.isSafeInteger(y.id)
    // DOC: 변환 실패·정수 정확도·범위 검사 후 좁히기.
    && typeof y.amountMinor === "number" && Number.isSafeInteger(y.amountMinor);
// DOC: 현재 class/function/expression scope 종료.
}
// DOC: 함수 시그니처 입력·반환 계약, 호출 시 본문 실행.
function onInput(e: Event) {
  // DOC: 조건 guard 유효 상태에서만 다음 동작.
  if (e.target instanceof HTMLInputElement) console.log(e.target.value);
// DOC: 현재 class/function/expression scope 종료.
}
// DOC: 함수 시그니처 입력·반환 계약, 호출 시 본문 실행.
async function load(): Promise<Order[]> {
  // DOC: endpoint·선택 취소/timeout 비동기 HTTP 요청.
  const r = await fetch("/api/orders");
  // DOC: 응답/비동기 오류 확인 후 결과 제공.
  if (!r.ok) throw new Error("HTTP "+r.status);
  // DOC: wire JSON 파싱·런타임 shape 확인.
  const body: unknown = await r.json();
  // DOC: 조건 guard 유효 상태에서만 다음 동작.
  if (typeof body !== "object" || body === null || !("items" in body)
      // DOC: 조건 guard 유효 상태에서만 다음 동작.
      || !Array.isArray(body.items) || !body.items.every(isOrder))
    // DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
    throw new Error("Invalid response schema");
  // DOC: 계산 결과 또는 응답 호출자 반환.
  return body.items;
// DOC: 현재 class/function/expression scope 종료.
}
```

CI에서 프로젝트 고정 tsc --noEmit 및 브라우저 테스트. 타입 단언은 서버 응답 검증이 아니다. schema·null DOM·낡은 요청·API 계약 진단부터 진행. [AJAX](../01-ajax-http-client.ko.md), [React](../react/react_professional_guide.ko.md), [Vue](../vue/vue_professional_guide.ko.md), [Angular](../angular/angular_professional_guide.ko.md), [그리드/차트](javascript_professional_guide.ko.md) 연결.


## TypeScript Axios로 검색·페이징·상세·파일·XLSX 직접 구현

승인 버전 axios 설치·lock. src/shared/api/screenApi.ts에 배치. 실습 API: GET /api/orders?page=1&size=25&q=...&sort=id&direction=asc, GET /api/orders/{id}, POST /api/documents multipart file, GET /api/documents/{id}/content, GET /api/orders/export(필터 전체, 제한), POST /api/orders/import multipart XLSX. 운영 서버 모든 인자 및 세션 검증, 쿠키 인증 쓰기 CSRF 헤더. 실습 비밀 전송 없음.

```typescript
// 프로젝트 의존 axios default import.
import axios from "axios";
// 공통 응답 DTO, 금액 최소단위 안전 정수.
export type Order = { id: number; customer: string; day: string; amountMinor: number };
// 허용 필드·1기반 페이지·정렬 enum, 런타임 서버 확인.
export type Filters = {
  page: number;
  size: number;
  q: string;
  sort: "id" | "customer" | "day" | "amountMinor";
  direction: "asc" | "desc";
};
// 페이지 전 total envelope.
export type PageResult = { items: Order[]; total: number };
// 기본 요청 값, 상태 업데이트 시 복사.
export const initialFilters: Filters = {
  page: 1,
  size: 25,
  q: "",
  sort: "id",
  direction: "asc",
};
// 상대 base·15초 ms timeout·JSON accept, 브라우저 비밀 없음.
const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: { Accept: "application/json" },
});
// 선택 AbortSignal 취소, Promise DTO 반환.
export async function getPage(filters: Filters, signal?: AbortSignal): Promise<PageResult> {
  // GET 두번째 config, params URL query 인코딩, signal 전달.
  const res = await api.get<PageResult>("/orders", { params: filters, signal });
  // 런타임 검증, TS generic만으로 HTTP 검증 아님.
  if (
    !Array.isArray(res.data.items) ||
    !Number.isSafeInteger(res.data.total) ||
    res.data.total < 0 ||
    !res.data.items.every(isOrder)
  )
    throw new Error("invalid response");
  // AxiosResponse 전체가 아닌 data 반환.
  return res.data;
  // 페이지 함수 종료.
}
// type predicate로 unknown 좁히기.
function isOrder(v: unknown): v is Order {
  // null/기본형 제외.
  if (typeof v !== "object" || v === null) return false;
  // 실제 DTO 단언 대신 unknown 필드 접근.
  const x = v as Record<string, unknown>;
  // 필수 응답 필드 모두 검증.
  return (
    typeof x.id === "number" &&
    Number.isSafeInteger(x.id) &&
    typeof x.customer === "string" &&
    typeof x.day === "string" &&
    typeof x.amountMinor === "number" &&
    Number.isSafeInteger(x.amountMinor)
  );
  // 검증 함수 종료.
}
// 정수 주문 ID 및 선택 취소 인자.
export async function getDetail(id: number, signal?: AbortSignal): Promise<Order> {
  // 잘못된 ID 지역 거부, 서버 객체 인가.
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("id");
  // 상세 GET 취소 및 unknown 응답.
  const { data } = await api.get<unknown>("/orders/" + id, { signal });
  // 검증 후 반환 타입 좁히기.
  if (!isOrder(data)) throw new Error("invalid detail");
  return data;
  // 상세 함수 종료.
}
// 브라우저 File 객체, multipart form helper.
function form(file: File) {
  // 실습 1 MiB 제한, 서버 독립 검증.
  if (file.size < 1 || file.size > 1024 * 1024) throw new Error("demo file limit");
  // 필드명·바이트·파일명 append, boundary 자동.
  const fd = new FormData();
  fd.append("file", file, file.name);
  return fd;
  // multipart helper 종료.
}
// 선택 진행률 callback 및 abort signal.
export async function uploadFile(
  file: File,
  signal?: AbortSignal,
  onProgress?: (percent: number) => void,
) {
  // POST FormData, config 진행률 loaded/total 알려진 경우.
  const res = await api.post<{ id: string; status: string }>("/documents", form(file), {
    signal,
    onUploadProgress: (e) => {
      if (e.total) onProgress?.(Math.round((e.loaded / e.total) * 100));
    },
  });
  // 응답 문서 ID 검증, 운영 격리 상태 폴링.
  if (typeof res.data.id !== "string") throw new Error("invalid document");
  return res.data;
  // 업로드 종료.
}
// 제한 다운로드 Blob 및 안전 고정 파일명.
function saveBlob(blob: Blob, filename: string) {
  // 임시 로컬 object URL, 원격 URL 아님.
  const url = URL.createObjectURL(blob);
  // 링크 생성·다운로드 시작·임시 DOM 제거.
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  // 브라우저 시작 뒤 object URL 해제.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  // 다운로드 helper 종료.
}
// 문서 ID는 metadata 키, 파일 경로 아님.
export async function downloadFile(id: string) {
  // ID path component 인코딩, blob 응답으로 JSON 파싱 금지.
  const r = await api.get("/documents/" + encodeURIComponent(id) + "/content", {
    responseType: "blob",
  });
  // 안전 고정 파일명, 운영 검증 Content-Disposition 처리 가능.
  saveBlob(r.data, "document");
  // 다운로드 종료.
}
// 필터 query 내보내기, 서버 제한 전체 결과 조회.
export async function exportXlsx(filters: Filters) {
  // GET export, XLSX 바이트, 서버 제한.
  const r = await api.get("/orders/export", { params: filters, responseType: "blob" });
  // CSV 확장자 변경 아닌 실제 XLSX.
  saveBlob(r.data, "orders.xlsx");
  // 내보내기 종료.
}
// 선택 workbook import, 확장자 확인 UX만.
export async function importXlsx(file: File) {
  // 조기 불일치 거부, backend 실제 내용·수식 검증.
  if (!file.name.toLowerCase().endsWith(".xlsx")) throw new Error("XLSX required");
  // workbook POST, 서버 행 검증·트랜잭션.
  const { data } = await api.post<{ imported: number }>("/orders/import", form(file));
  // 등록 건수 반환, 성공 후 새로고침.
  return data;
  // 가져오기 종료.
}
// pointer 이벤트, callback setter, 현재 px 폭.
export function beginResize(
  e: PointerEvent,
  onWidth: (width: number) => void,
  current: number,
  element?: HTMLElement,
) {
  // pointer capture로 handle 밖에서도 드래그.
  const target = element ?? (e.currentTarget as HTMLElement);
  const start = e.clientX;
  target.setPointerCapture(e.pointerId);
  // 80~600px 제한 후 다음 폭 전달.
  const move = (p: PointerEvent) =>
    onWidth(Math.max(80, Math.min(600, current + p.clientX - start)));
  // 끝/취소 handler 제거, 누수 방지.
  const end = () => {
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerup", end);
    target.removeEventListener("pointercancel", end);
  };
  // pointer 생명주기 등록, pointerup/cancel capture 해제.
  target.addEventListener("pointermove", move);
  target.addEventListener("pointerup", end);
  target.addEventListener("pointercancel", end);
  // 리사이즈 helper 종료.
}
```




## 화면 CSS 직접 작성 — 반응형 grid·가로세로 스크롤·modal·컬럼

src/shared/styles/grid.css. app shell/feature entry에서 한 번 import. .order-screen 범위로 selector 제한, CSS 변수/token, CSS module 또는 Angular encapsulation 사용; 전역 table/* reset 지양. Vue scoped CSS 로컬 selector, 공유 전역 CSS 명시 import. Flutter는 CSS 대신 ThemeData/BoxConstraints.

```css
/* CSS 변수·grid layout, min-width 0으로 부모 flex/grid 안 축소. */
.order-screen {
  --gap: 12px;
  --border: #cbd5e1;
  color: #1f2937;
  display: grid;
  gap: var(--gap);
  min-width: 0;
}
/* 좁은 화면 controls flex wrap. */
.order-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--gap);
}
/* font 상속 및 여백, 라벨 유지. */
.order-toolbar input,
.order-toolbar select,
.order-toolbar button {
  font: inherit;
  padding: 8px;
}
/* 하나의 scroll 컨테이너가 내용 초과 시 가로·세로 스크롤. */
.order-scroll {
  max-height: 440px;
  max-width: 100%;
  overflow: auto;
  border: 1px solid var(--border);
}
/* fixed layout colgroup 폭 적용, min-width 가로 스크롤 유발. */
.order-table {
  width: 100%;
  min-width: 680px;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
}
/* 셀 포맷·말줄임, 상세/타이틀 전체 값 노출. */
.order-table th,
.order-table td {
  padding: 10px;
  border-bottom: 1px solid var(--border);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: left;
}
/* 스크롤 내 헤더 고정, 불투명 배경. */
.order-table th {
  position: sticky;
  top: 0;
  background: #f1f5f9;
  z-index: 1;
}
/* sticky 요소 absolute 리사이즈 handle 기준. */
.order-table th {
  position: sticky;
}
/* 헤더 끝 handle, pointer 드래그, 해당 handle touch scroll 방지. */
.order-resize {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 10px;
  cursor: col-resize;
  touch-action: none;
}
/* 키보드 포커스 표시·outline 제거 금지. */
.order-table button:focus-visible,
.order-toolbar button:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}
/* 페이징 컨트롤 반응형 wrap. */
.order-pages {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
/* native dialog 화면 상대 최대폭. */
.order-detail {
  max-width: min(92vw, 560px);
  padding: 24px;
  border: 1px solid var(--border);
  border-radius: 8px;
}
/* 모달 backdrop, native showModal 배경 비활성. */
.order-detail::backdrop {
  background: rgb(0 0 0 / 45%);
}
/* 고대비 오류, 색상 단독 아닌 텍스트·alert role. */
.order-error {
  color: #991b1b;
}
/* 작은 화면 컨트롤·높이 변경, 컬럼 스크롤 유지. */
@media (max-width: 600px) {
  .order-toolbar {
    align-items: stretch;
  }
  .order-scroll {
    max-height: 360px;
  }
}
```

키보드 폭 조절 대안 range input을 각 예제에 제공, pointer handle은 보조. semantic table header·명시 label. 대량은 서버 페이징 및 grid 지원시 row virtualization.


## 프레임워크 없는 TypeScript 화면 상태 및 이벤트 바인딩

이 절 HTML ID 및 동일 문서 앞 Axios 함수 전체 사용. TypeScript generic과 nullable DOM 참조는 런타임 확인.

```html
<!-- scope CSS semantic root. -->
<section class="order-screen">
  <!-- 검색/페이지 크기 라벨, 입력값 문자열. -->
  <label>Search<input id="q" maxlength="100" /></label
  ><label
    >Page size<select id="size">
      <option>10</option>
      <option selected>25</option>
      <option>50</option>
    </select></label
  >
  <!-- 키보드 조절 폭 px. -->
  <label>Column width<input type="range" id="width" min="80" max="600" value="220" /></label>
  <!-- 내보내기 버튼·XLSX 선택, accept 안내만. -->
  <button id="export">Export XLSX</button
  ><label>Excel<input id="excel" type="file" accept=".xlsx" /></label>
  <!-- 파일 선택·ID 응답 전 다운로드 비활성. -->
  <label>File<input id="file" type="file" accept=".png,.txt" /></label
  ><button disabled id="download">Download document</button>
  <!-- 상태/오류 live region. -->
  <p id="status" role="status"></p>
  <p id="error" role="alert"></p>
  <!-- 가로세로 overflow, 고정 컬럼 및 tbody. -->
  <div class="order-scroll">
    <table class="order-table">
      <colgroup>
        <col />
        <col id="customer-col" style="width: 220px" />
        <col />
        <col />
        <col />
      </colgroup>
      <!-- 정렬 버튼과 헤더, 안전 텍스트 노드로 행 생성. -->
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
  <!-- 서버 페이징 제어 및 페이지 수. -->
  <button id="prev">Previous</button><span id="pages"></span><button id="next">Next</button>
  <!-- native 상세 dialog, form method dialog 닫기. -->
  <dialog id="detail" class="order-detail">
    <p id="detail-text"></p>
    <form method="dialog"><button>Close</button></form>
  </dialog>
  <!-- root 종료. -->
</section>
```




## TypeScript controller: 타입 API를 DOM에 연결

로컬 API 구현 아래 배치(또는 feature-local module import). 다른 프레임워크 문서 의존 없음.

```typescript
// 로컬 정의 API 6개와 type-only DTO 계약 import.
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
// 제약 generic DOM·생성자 런타임 검사·좁혀진 타입 반환.
function el<T extends HTMLElement>(id: string, ctor: { new (): T }): T {
  const x = document.getElementById(id);
  if (!(x instanceof ctor)) throw new Error(id);
  return x;
}
// 타입 DOM, null/잘못된 요소 즉시 거부.
const q = el("q", HTMLInputElement),
  size = el("size", HTMLSelectElement),
  rows = el("rows", HTMLTableSectionElement),
  status = el("status", HTMLParagraphElement),
  error = el("error", HTMLParagraphElement);
// strict 타입 컨트롤/native dialog.
const prev = el("prev", HTMLButtonElement),
  next = el("next", HTMLButtonElement),
  download = el("download", HTMLButtonElement),
  dialog = el("detail", HTMLDialogElement);
// 명시 union 선택 상태, any 없음.
let filters: Filters = { ...initialFilters },
  total = 0,
  doc = "",
  request: AbortController | undefined,
  detailRequest: AbortController | undefined,
  timer: ReturnType<typeof setTimeout> | undefined;
// 타입 배열·union 값 문자열·closure ID·페이지 경계.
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
// debounce·취소·타입 PageResult·이전 응답 보호.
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
// 타입 ID·런타임 검증·dialog·안전 text.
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
// 선택 File 좁히기·타입 결과·문서 ID/엑셀 조회.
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
// 필터 XLSX와 인가 문서 분기.
async function save(excel: boolean) {
  try {
    if (excel) await exportXlsx(filters);
    else await downloadFile(doc);
  } catch {
    error.textContent = "Download failed";
  }
}
// 타입 입력값·size 변환·filter 객체 교체.
q.oninput = () => {
  filters = { ...filters, q: q.value, page: 1 };
  load();
};
size.onchange = () => {
  filters = { ...filters, size: Number(size.value), page: 1 };
  load();
};
// 불변 업데이트·경계 검사.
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
// Filters 문맥 literal union 정렬/방향.
el("sort", HTMLButtonElement).onclick = () => {
  filters = {
    ...filters,
    sort: "customer",
    direction: filters.sort === "customer" && filters.direction === "asc" ? "desc" : "asc",
    page: 1,
  };
  load();
};
// 컬럼 폭 숫자 변환·typed col.
const width = el("width", HTMLInputElement);
width.oninput = () => {
  el("customer-col", HTMLTableColElement).style.width = Number(width.value) + "px";
};
// 타입 input 및 내부 예외 처리 promise.
const f = el("file", HTMLInputElement),
  x = el("excel", HTMLInputElement);
f.onchange = () => void handle(f, false);
x.onchange = () => void handle(x, true);
// 행동 연결·초기 검색.
el("export", HTMLButtonElement).onclick = () => void save(true);
download.onclick = () => void save(false);
load();
```




## 기업 그리드·차트·UI 컴포넌트 생태계



### 업무 그리드와 차트 구현
컬럼 스키마(field/title/type/format/editor), 고유 행 키, 빈값/로딩/오류, 페이지 크기 제한, 선택·정렬·필터. 제한된 데이터 client-side, 대량·권한 필터 server-side. 가상 스크롤은 DOM 비용만 줄이며 네트워크 크기는 별도. 그룹·피벗 상용 기능 가능. 전체 엑셀은 화면 DOM 대신 서버 비동기 작업. 키보드·포커스·스크린리더·반응형 폭·컬럼 라벨.

GET /api/orders?page=1&size=25&sort=created_at&direction=desc → items,total. 대량 변경 데이터는 created_at,id 고유 tie-breaker 포함 keyset 커서. count 비용 크므로 근사치는 정확값으로 표시 금지. 차트 GET /api/orders/summary?from=2026-01-01&to=2026-02-01 → 일별 bucket,count,amountMinor; from 포함/to 미포함. 서버 업무 타임존 집계, 없는 날짜 0 채움 계약, 모르는 값은 빈값. 추세 line, 비교 bar, 구성 stacked; 그룹 많으면 파이 지양. 차트 dispose/resize/downsampling.

### 장애 대응
합계 불일치: 필터·권한·공통 API 계약; 페이지 중복: 안정 정렬·커서; 느린 화면: DOM과 DB 분리 프로파일·인덱스/explain; 차트 날짜 이동: 타임존·bucket; 이전 요청: 취소·generation guard; 메모리: widget/observer/구독 해제. 접근성 및 동일 권한으로 export 테스트.




## 문서 업로드·다운로드·리포트·API/DB 연동



### 아키텍처와 선택
웹/모바일 파일 선택 → FormData 또는 서명 업로드 → API 권한 → 격리 오브젝트 저장소 → 체크섬/악성코드 검사 → 메타데이터 트랜잭션 → READY → 권한 스트리밍/단기 서명 다운로드. 대용량 multipart/resumable, part checksum·만료·정리. 바이너리는 객체 저장소(작고 제한된 트랜잭션 요구는 BLOB 가능), 메타데이터 DB. 파일명·확장자·MIME·클라이언트 tenant 불신. 매 객체 접근 인가, 파일명 정제, 미신뢰 콘텐츠 attachment. 경로 탈출·zip 폭탄·매크로·SVG 활성 콘텐츠·CSV 수식 삽입 방지. actor/action/object 감사, 본문 로그 금지.

### HTTP 계약
| 메서드/경로 | 입력 | 출력 |
|---|---|---|
| POST /api/documents | multipart file+title, Idempotency-Key | 202: id,status=QUARANTINED |
| GET /api/documents/{id} | 권한 주체 | 메타데이터, 상태 |
| GET /api/documents/{id}/content | 권한 주체, 선택 Range | 200/206 stream, Content-Type, Content-Disposition |
| DELETE /api/documents/{id} | 권한·version | 204 또는 409 보존/충돌 |
| POST /api/reports | 허용 필터, CSV/XLSX/PDF | 202 job id |
| GET /api/reports/{id} | 소유자 또는 역할 | QUEUED/RUNNING/READY/FAILED |
| GET /api/orders | page,size,sort,direction,q | items,total |
| GET /api/orders/summary | from,to,timezone | 집계 items |

격리→검사→ready/rejected; 보고서 queued→running→ready/failed, 취소/보존. 업로드 멱등키 tenant+key 및 요청 fingerprint, 같은 키 다른 입력 충돌. 객체저장소와 SQL 커밋 원자성 없음; outbox 재조정으로 고아 객체/행 복구. Range 구현 시 정확한 Content-Range. chunk 스트리밍 및 길이 알면 설정, 힙 전체 파일 로딩 금지. 보고서 quota/동시성/snapshot, 생성 시각 표시. PDF는 통제 템플릿·임의 외부 URL 금지, XLSX Apache POI/openpyxl/streaming writer·수식 이스케이프, CSV 라이브러리로 quoting.

### 백엔드와 DB 연동
Spring MultipartFile + service + MyBatis mapper/JPA repository, InputStream 격리 스트리밍, 무제한 getBytes 금지. JDBC/JPA native SQL DB별 집계·DTO projection; @Version 또는 UPDATE WHERE version. Node busboy+pg, Python FastAPI UploadFile+SQLAlchemy 바인딩, ASP.NET Core IFormFile 크기 제한+EF Core, Go multipart reader+database/sql. 게이트웨이/앱 본문 제한, 객체 권한, worker 기한. tenant 인증 주체로부터 도출. 브라우저 DB 직접 접근 금지.

DB 스키마:


### 구현 예제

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


### 공식 자료

- https://swagger.io/specification/
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Disposition
- https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html


### 장애 대응 및 검수

413: gateway/app 제한 비교; 415: 지원 파일/실제 시그니처; 429: quota; 스캔 대기: worker backlog·DLQ; 403/404: 객체별 tenant/role 검사; 다운로드 잘림: Content-Length/Range/proxy timeout; DB 행만 존재: outbox 재조정; 리포트 합계 불일치: snapshot/timezone/필터. 실제 파일 대신 합성 문서로 검증. 멀티테넌트 교차 접근, 중복 요청, 파일 삭제 보존 정책, 대용량 메모리, 네트워크 단절, 악성 입력, CSV 수식, 접근성 테스트. 복구 전 데이터/객체 체크섬 확인.

### OpenAPI 및 Swagger UI

`openapi.yaml` 계약을 사내 Swagger UI로 게시하고 고정 schema에서 TypeScript/Java client 생성, CI 호환성 검사. Try it out은 호출자의 테스트 인증 사용; 운영 변경 요청 비활성화 또는 RBAC 제한. multipart 최소 계약:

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

RFC 9457 API 오류를 필드별 화면 메시지로 연결, trace ID 유지, 202/409 별도 상태 테스트. API 버전과 프론트 배포 독립; 선택 필드 추가 후 필수화.


## 기업 업무 화면 이벤트: 페이지 인입·메뉴·검색·대시보드

route/filter 상태·데이터 수명·선택·UI 전용 상태·업무 action 분리. 페이지 인입 route ID/URL filter 파싱 → 인가 조회 → widget 1회 초기화, 이탈 시 요청/timer/listener/chart 해제. 메뉴 업무 → 주문 → 상세: 안정 ID, parentId, route, permission key; 가시 2~3단계, breadcrumb·키보드·접기·deep link. cycle/orphan 검사, 메뉴 숨김은 API 인가 아님.

로컬 API GET /api/search?q=Kim&customer=Kim&customer=Lee&start=2026-01-01&end=2026-01-31&page=1&size=25&sort=id&direction=asc&mode=sql. multi select customer 반복, 날짜 ISO 업무 날짜(실습 양끝 포함). 응답 items,total,series(day,count,amountMinor),mode. chart/count는 현재 page가 아닌 전체 인가·필터 결과. Elastic/vector/hybrid 미도입 상태 실습 501; 가짜 결과 금지.

- SQL 정확/접두어: tenant/필터 bind, tenant/customer/id 또는 tenant/day/id 복합 B-tree, prefix collation/index 호환. contains scan 가능, PostgreSQL trigram/FTS 검토·EXPLAIN·p95·count 비용 측정.
- Elasticsearch: 서버 bool.filter tenant/date + multi_match field, 한글 analyzer/mapping, refresh 지연, PIT+search_after deep paging. 브라우저 index credential 금지.
- Vector DB: backend query embedding 모델·차원·metric 동일, topK/tenant metadata filter, 순위·score·출처, SQL 전체 count와 다름.
- Hybrid: lexical/vector rank 결합(RRF)·제한 topK rerank, 양쪽 tenant filter·deadline/저하 모드.
- 자동완성: 최소 입력 길이·IME guard·250~400ms debounce·abort+epoch·tenant/filter/version cache·쓰기 무효화. SQL/Elastic cursor/vector topK 페이지 의미 다름.
- 대시보드: KPI 집계 API·bar 비교·line 추세·chart click filter·독립 오류/로딩·시간대/스냅샷 시간. 현재 DOM 페이지 합산 금지. ResizeObserver/프레임워크 크기 hook·scroll throttle·가상화·point 제한·키보드/라벨.
- 리포트: POST /api/reports → 202 job ID, GET /api/reports/{id} backoff polling·이탈 취소·READY 인가 binary URL. 공통 filter 모델 및 metadata/audit, private bucket, 브라우저 DB credential 금지.
공식: https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-multi-match-query · https://www.elastic.co/docs/reference/query-languages/querydsl



### HTML 컨트롤·헤더·그리드·대시보드

```html
<!-- 인가 메뉴·breadcrumb. -->
<nav id="menu" aria-label="Main menu"></nav>
<!-- form submit Enter·검색 버튼. -->
<form id="filters">
  <!-- IME 텍스트. -->
  <label>Keyword <input id="query" maxlength="100" /></label>
  <!-- 검색 엔진 enum. -->
  <label
    >Engine
    <select id="engine">
      <option value="sql">SQL</option>
      <option value="elastic">Elastic</option>
      <option value="vector">Vector</option>
      <option value="hybrid">Hybrid</option>
    </select></label
  >
  <!-- multi select selectedOptions. -->
  <label
    >Customers
    <select id="customers" multiple>
      <option>Kim</option>
      <option>Lee</option>
    </select></label
  >
  <!-- native 편집 combo. -->
  <label>Combo <input id="combo" list="customer-options" /></label>
  <!-- 후보·자유 입력·서버 검증. -->
  <datalist id="customer-options">
    <option value="Kim"></option>
    <option value="Lee"></option>
  </datalist>
  <!-- ISO 날짜. -->
  <label>From <input id="start" type="date" /></label>
  <!-- 종료 날짜 범위 검증. -->
  <label>To <input id="end" type="date" /></label>
  <!-- size 변경 page 초기화. -->
  <label
    >Rows
    <select id="size">
      <option>10</option>
      <option selected>25</option>
      <option>50</option>
    </select></label
  >
  <!-- 검색/reset 분리. -->
  <button type="submit">Search</button><button type="reset">Reset</button>
  <!-- form 종료. -->
</form>
<!-- 실시간 상태·오류. -->
<div id="status" role="status"></div>
<!-- 가로세로 스크롤. -->
<div id="viewport" style="overflow: auto; max-height: 360px; max-width: 100%">
  <!-- colgroup 고정 폭. -->
  <table style="min-width: 800px; table-layout: fixed">
    <colgroup>
      <col id="col-customer" style="width: 220px" />
      <col />
      <col />
    </colgroup>
    <!-- 헤더 정렬·키보드/pointer 폭. -->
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
    <!-- script 안전 text 행. -->
    <tbody id="results"></tbody>
    <!-- table 종료. -->
  </table>
  <!-- viewport 종료. -->
</div>
<!-- 서버 count 페이징. -->
<button id="previous">Previous</button><span id="page-label"></span
><button id="next">Next</button>
<!-- 차트 canvas·텍스트 대체. -->
<canvas id="chart" aria-label="Daily order count" role="img"></canvas>
<!-- 접근성 chart 값. -->
<ul id="chart-values" aria-label="Daily values"></ul>
<!-- native 상세 모달. -->
<dialog id="detail">
  <output id="detail-value"></output>
  <form method="dialog"><button>Close</button></form>
</dialog>
```


### 화면 이벤트 메서드·HTTP 검색·차트 drill-down

```typescript
// Axios timeout/params/signal.
import axios from "axios";
// Chart.js registry, 전역 library 없음.
import { Chart, registerables } from "chart.js";
// controller/scale/element/plugin 등록.
Chart.register(...registerables);
// generic DOM lookup, 진입 시 template ID 확인.
const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
// 엔진 literal union.
type Mode = "sql" | "elastic" | "vector" | "hybrid";
// grid DTO.
type Row = { id: number; customer: string; day: string; amountMinor: number };
// 차트 DTO·필터 전체.
type Point = { day: string; count: number; amountMinor: number };
// 타입 응답·런타임 검사 별도.
type Result = { items: Row[]; total: number; series: Point[]; mode: Mode };
// 1기반 page·정렬 방향.
let page = 1,
  total = 0,
  direction: "asc" | "desc" = "asc";
// 선택 요청·timer 참조.
let request: AbortController | undefined, timer: ReturnType<typeof setTimeout> | undefined;
// 타입 chart instance.
let chart: Chart<"bar", number[], string> | undefined;
// IME·허용 정렬 상태.
let composing = false,
  sort = "id";
// 컬럼 폭 px.
let width = 220;
// grid/chart 공통 query.
function params() {
  // scalar filter 및 page 문자열 인코딩.
  const p = new URLSearchParams({
    q: el<HTMLInputElement>("query").value,
    mode: el<HTMLSelectElement>("engine").value,
    page: String(page),
    size: el<HTMLSelectElement>("size").value,
    sort,
    direction,
  });
  // multi select 반복 key, comma 분리 금지.
  for (const option of el<HTMLSelectElement>("customers").selectedOptions)
    p.append("customer", option.value);
  // combo trim.
  const combo = el<HTMLInputElement>("combo").value.trim();
  // combo 선택 필터 포함.
  if (combo) p.append("customer", combo);
  // calendar 컨트롤 반복.
  for (const id of ["start", "end"]) {
    // ISO 날짜 또는 빈값.
    const value = el<HTMLInputElement>(id).value;
    // 입력 날짜만 전송.
    if (value) p.set(id, value);
    // 날짜 반복 종료.
  }
  // URLSearchParams 반환.
  return p;
  // query builder 종료.
}
// 검색 메서드 query snapshot·취소 인자.
async function search(params: URLSearchParams, signal: AbortSignal) {
  // 타입 Axios GET config·URLSearchParams·취소·timeout.
  const response = await axios.get<Result>("/api/search", { params, signal, timeout: 15000 });
  // Axios data만 반환.
  return response.data;
  // API 호출 종료.
}
// 제한 결과 렌더·이전 제거.
function renderRows(items: Row[]) {
  // innerHTML 없이 삭제.
  el("results").replaceChildren();
  // 결과 DTO 배열 반복.
  for (const row of items) {
    // 행 DOM 생성.
    const tr = document.createElement("tr");
    // 고정 출력 순서 컬럼.
    for (const value of [row.customer, row.day, row.amountMinor]) {
      // 안전 cell 생성.
      const td = document.createElement("td");
      // textContent 사용자 값 escape.
      td.textContent = String(value);
      // cell 추가.
      tr.append(td);
      // cell 반복 종료.
    }
    // 키보드 상세 행.
    tr.tabIndex = 0;
    // click closure ID.
    tr.addEventListener("click", () => void showDetail(row.id));
    // Enter 동일 상세.
    tr.addEventListener("keydown", (e) => {
      if (e.key === "Enter") void showDetail(row.id);
    });
    // 완성 행 추가.
    el("results").append(tr);
    // 행 반복 종료.
  }
  // 렌더 종료.
}
// 현재 page 아닌 필터 전체 집계.
function renderChart(series: Point[]) {
  // 이전 chart 해제.
  chart?.destroy();
  // chart config·labels/data·클릭 날짜 drill-down.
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
  // canvas 텍스트 대체.
  el("chart-values").replaceChildren(
    ...series.map((p) => {
      const li = document.createElement("li");
      li.textContent = p.day + ": " + p.count;
      return li;
    }),
  );
  // chart render 종료.
}
// 페이지 조회 최신 요청·상태 관리.
async function load() {
  // 이전 요청 취소.
  request?.abort();
  // 새 요청 token.
  const c = new AbortController();
  // 후속 취소 참조.
  request = c;
  // 로딩 표시.
  el("status").textContent = "Loading";
  // 네트워크/응답 오류 처리.
  try {
    // grid/dashboard 함께 조회.
    const r = await search(params(), c.signal);
    // 낡은 요청 무시.
    if (c.signal.aborted) return;
    // 서버 count 저장.
    total = r.total;
    // 현재 페이지 렌더.
    renderRows(r.items);
    // 필터 전체 bucket chart.
    renderChart(r.series);
    // 페이지 하한.
    el<HTMLButtonElement>("previous").disabled = page <= 1;
    // 서버 total 상한.
    el<HTMLButtonElement>("next").disabled =
      page * Number(el<HTMLSelectElement>("size").value) >= total;
    // 현재 page 표시.
    el("page-label").textContent = String(page);
    // 건수 표시.
    el("status").textContent = "Found " + total;
    // 네트워크/501, 운영 오류 구분.
  } catch (error) {
    // 현재 성공으로 오표시 금지.
    if (!c.signal.aborted) el("status").textContent = "Search failed or engine unavailable";
    // 오류 처리 종료.
  }
  // 조회 종료.
}
// 필터 변경 첫 페이지.
function reload() {
  page = 1;
  void load();
}
// 한글 조합 중 제외 debounce.
function debounce() {
  clearTimeout(timer);
  if (!composing) timer = setTimeout(reload, 300);
}
// 이전/다음 signed delta.
function movePage(delta: number) {
  // 후보 페이지.
  const target = page + delta;
  // 서버 count 경계·유효 요청.
  if (target >= 1 && (target - 1) * Number(el<HTMLSelectElement>("size").value) < total) {
    page = target;
    void load();
  }
  // 페이징 종료.
}
// 컬럼 폭 px 인자.
function resizeColumn(px: number) {
  // 사용자 폭 제한.
  width = Math.max(80, Math.min(600, px));
  // colgroup 폭 갱신.
  el<HTMLTableColElement>("col-customer").style.width = width + "px";
  // resize 종료.
}
// 행 ID 상세 endpoint.
async function showDetail(id: number) {
  // path 인코딩·서버 인가.
  const r = await fetch("/api/orders/" + encodeURIComponent(id));
  // 비성공 UI 오류.
  if (!r.ok) {
    el("status").textContent = "Detail failed";
    return;
  }
  // 상세 payload decode.
  const data = await r.json();
  // 안전 상세 출력.
  el("detail-value").textContent = data.customer + " / " + data.amountMinor;
  // 닫힌 modal만 open.
  if (!el<HTMLDialogElement>("detail").open) el<HTMLDialogElement>("detail").showModal();
  // 상세 종료.
}
// 검색 버튼/Enter 기본 이동 방지·조회.
el("filters").addEventListener("submit", (e) => {
  e.preventDefault();
  reload();
});
// native reset 완료 후 filter 읽기.
el("filters").addEventListener("reset", () => setTimeout(reload, 0));
// 한글 조합 시작 조회 억제.
el("query").addEventListener("compositionstart", () => {
  composing = true;
});
// 조합 완료 문자열 조회.
el("query").addEventListener("compositionend", () => {
  composing = false;
  debounce();
});
// input debounce.
el("query").addEventListener("input", debounce);
// select/multi/combo/date/size 변경 page 초기화.
for (const id of ["engine", "customers", "combo", "start", "end", "size"])
  el(id).addEventListener("change", reload);
// 이전 버튼.
el("previous").addEventListener("click", () => movePage(-1));
// 다음 버튼.
el("next").addEventListener("click", () => movePage(1));
// 헤더 허용 정렬 toggle.
el("sort").addEventListener("click", () => {
  direction = sort === "customer" && direction === "asc" ? "desc" : "asc";
  sort = "customer";
  reload();
});
// 키보드 폭 대안 10px.
el("resize").addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    resizeColumn(width + (e.key === "ArrowRight" ? 10 : -10));
  }
});
// pointer capture 기반 폭 조절.
el("resize").addEventListener("pointerdown", (e) => {
  // 현재 handle.
  const target = e.currentTarget as HTMLElement;
  // 초기 X/폭.
  const x = e.clientX,
    initial = width;
  // handle 밖 pointer capture.
  target.setPointerCapture(e.pointerId);
  // pointer 이동 폭 delta.
  const move = (p: PointerEvent) => resizeColumn(initial + p.clientX - x);
  // 임시 event handler 정리.
  const stop = () => {
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerup", stop);
    target.removeEventListener("pointercancel", stop);
  };
  // pointer 이동 추적.
  target.addEventListener("pointermove", move);
  // pointer release 종료.
  target.addEventListener("pointerup", stop);
  // 중단 시 취소.
  target.addEventListener("pointercancel", stop);
  // pointerdown 종료.
});
// scroll frame throttle.
let scheduled = false;
// 가로 scrollLeft·세로 scrollTop frame별 1회.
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
// 이탈 async/chart 자원 해제.
window.addEventListener("pagehide", () => {
  clearTimeout(timer);
  request?.abort();
  chart?.destroy();
});
// 페이지 인입 첫 조회.
void load();
```


DHTMLX Suite 승인 라이선스/build, CSS·JS/module package 로딩, 크기 있는 grid DOM 및 이탈 destructor. Chart.js는 별도, DataTables(jQuery legacy)·AG Grid Community/Enterprise 대안. 상용 기능 사전 확인.


### DHTMLX Grid·Chart adapter

```javascript
// 주입 DHTMLX namespace·DOM.
function createDhtmlx(dhx, gridNode, chartNode) {
  // 컬럼 schema·header·사용자 폭 조절, 라이선스 확인.
  const grid = new dhx.Grid(gridNode, {
    columns: [
      { id: "id", header: [{ text: "ID" }], width: 80 },
      { id: "customer", header: [{ text: "Customer" }], width: 220, resizable: true },
      { id: "amountMinor", header: [{ text: "Amount" }], width: 150 },
    ],
    data: [],
  });
  // bar chart 집계 컬럼.
  const chart = new dhx.Chart(chartNode, {
    type: "bar",
    scales: { bottom: { text: "day" }, left: {} },
    series: [{ id: "count", value: "count" }],
  });
  // 컬럼 resize column config·mouse event.
  grid.events.on("resize", (column, event) => {
    console.log(column.id, event.type);
  });
  // 세로 top·가로 left.
  grid.events.on("scroll", ({ top, left }) => {
    console.log(top, left);
  });
  // API 행/집계 분리·이탈 해제.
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
  // instance adapter 계약 종료.
}
```


### 이벤트 검증 체크리스트

인입/이탈·빠른 route 변경·click/double-click·pointerdown/move/up/cancel·Enter/Escape/Tab·focus/blur·compositionstart/end(한글 IME)·input/change/submit/reset·checkbox/multi select·dropdown/combo·날짜 범위 오류/빈값·첫/마지막 페이지·정렬 양방향·폭 min/max·가로세로 scroll/가상화·loading/error/empty/stale·chart drill-down/resize·upload progress/cancel·download·import/export·dashboard 전체 합계·tenant 일치. API 단위 테스트만으로 프레임워크/런타임 UI E2E 통과 가정 금지.


### 재귀 메뉴 depth·route navigation

```typescript
// 타입 재귀 메뉴 schema.
type MenuNode = {
  id: string;
  label: string;
  path?: string;
  permission?: string;
  children?: MenuNode[];
};
// 메뉴 root·child·안정 route/permission key.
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
// 재귀 메서드 권한 Set·cycle 탐지.
function renderMenu(
  nodes: MenuNode[],
  permissions: Set<string>,
  ancestors = new Set<string>(),
) {
  // 키보드 semantic list.
  const list = document.createElement("ul");
  // 현재 depth 반복.
  for (const node of nodes) {
    // 순환 메뉴 거부.
    if (ancestors.has(node.id)) throw new Error("cycle");
    // UI 권한 숨김·서버 인가 필수.
    if (node.permission && !permissions.has(node.permission)) continue;
    // list item 생성.
    const li = document.createElement("li");
    // 신뢰 내부 route·escape label.
    if (node.path) {
      const a = document.createElement("a");
      a.href = node.path;
      a.textContent = node.label;
      li.append(a);
    }
    // 접기 메뉴 group·다음 depth·cycle Set.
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
    // 가시 메뉴 추가.
    list.append(li);
    // 메뉴 반복 종료.
  }
  // nav mount DOM tree 반환.
  return list;
  // 재귀 함수 종료.
}
// 실습 권한, 운영 검증 session metadata.
const allowed = new Set(["orders.read", "reports.read"]);
// 페이지 인입 메뉴 mount.
document.getElementById("menu")!.replaceChildren(renderMenu(menuTree, allowed));
```


### DOM 상호작용 메서드 및 listener 정리

```typescript
// feature listener 수명 controller.
const lifecycle = new AbortController();
// 위임 이벤트 안정 container.
const root = document.getElementById("viewport")!;
// dblclick event 인자.
function selectRow(event: MouseEvent) {
  // closest 중첩 cell에서도 행 탐색.
  const row = (event.target as Element).closest("tr");
  // 로컬 시각 상태 toggle.
  row?.classList.toggle("selected");
  // 선택 종료.
}
// abort 가능 listener 등록.
root.addEventListener("dblclick", selectRow, { signal: lifecycle.signal });
// 동적 control focusin.
root.addEventListener(
  "focusin",
  (event) => (event.target as HTMLElement).classList.add("focused"),
  { signal: lifecycle.signal },
);
// focusout 스타일 제거.
root.addEventListener(
  "focusout",
  (event) => (event.target as HTMLElement).classList.remove("focused"),
  { signal: lifecycle.signal },
);
// Escape container focus.
root.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Escape") root.focus();
  },
  { signal: lifecycle.signal },
);
// 이탈 listener 전체 정리.
window.addEventListener("pagehide", () => lifecycle.abort(), { once: true });
```


## 리포트 생성 버튼, 비동기 상태 조회 및 XLSX 다운로드 실습

로컬 `hands-on-labs/professional-screen/server.py` 를 실행한다. POST /api/reports는 검증된 검색조건으로 최대 1,000개의 테넌트 범위 전체 행을 스냅샷하여 작업을 등록하고 202 및 id를 반환한다. GET /api/reports/{id}에서 QUEUED/RUNNING/READY/FAILED 상태를 확인하고, READY일 때 GET /api/reports/{id}/content에서 XLSX를 받는다. 동일한 Idempotency-Key와 동일한 필터는 같은 작업을 반환하며 다른 필터는 409를 반환한다. 화면 이탈 시 로컬 폴링만 중단한다(서버 작업 취소와 구분). 최대 16개 작업의 메모리 기반 실습이며 서버 재시작 시 소멸한다. CSV/PDF, 지속성 큐, 실제 인증·권한·보존 기간은 별도 운영 구현이 필요하다. Elastic/vector 모드 리포트는 연결되지 않은 SQL 리포트로 대체하지 않는다.

### 공통 API 클래스·DTO와 상태 폴링 메서드

다음 파일을 화면 컴포넌트와 같은 모듈 경로에 저장한다.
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
### 버튼 및 상태 HTML, 이벤트 바인딩

```html
<!-- Generate the full matching report, independent of grid pagination. -->
<button id="report-start" type="button">Generate report</button>
<!-- Stop local waiting only. -->
<button id="report-cancel" type="button" disabled>Stop waiting</button>
<output id="report-status" role="status" aria-live="polite"></output>
```
기존 화면의 params()와 el() 함수를 그대로 사용한다.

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

검증: 준비/실행/실패/재시도/화면 이탈과 테넌트 격리, 다운로드 응답 및 실제 저장 파일 검증. Flutter의 실제 SDK 빌드와 플랫폼별 파일 저장은 별도로 테스트한다.


### SQL / Elasticsearch / Vector DB 검색 어댑터 연결

화면 이벤트 코드는 기존 `mode` 파라미터를 사용한다. 인증된 API 서버가 mode 별 어댑터를 선택하고, SQL은 bind parameter와 인덱스, Elasticsearch는 text/keyword/date mapping 및 tenant/date filter, Vector DB는 서버 임베딩 모델과 tenant payload filter를 적용한다. Elasticsearch 운영 환경에서는 서버가 신뢰할 수 있는 endpoint와 서비스 계정으로 검색 요청을 전송하고 PIT + search_after를 서명된 cursor로 소유한다. Qdrant 예시는 실제 in-memory collection에서 동작하며 고정된 합성 벡터를 사용한다. Hybrid는 중복된 ID를 RRF로 결합한 후 원본 DB에서 권한을 재검증한다. 외부 Elasticsearch 클러스터 및 embedding API는 이 실습에 연결되어 있지 않으며 화면 API는 미설정 mode에 501을 반환한다. 검색 방식별 total/score/cursor의 의미를 동일하게 가정하지 않는다.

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
