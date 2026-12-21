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
// DOC: 문자열 입력 숫자 ID 변환, 타입/범위 검사 후 사용.
const id = Number("42");
// DOC: 변환 실패·정수 정확도·범위 검사 후 좁히기.
if (!Number.isSafeInteger(id)) throw new Error("invalid id");
// DOC: 명시 요소 타입의 순서 있는 주문 컬렉션 초기화.
const rows = [{id, amount:1250}];
// DOC: 반복 선형검색 대신 key-value index 생성.
const index = new Map(rows.map(row => [row.id,row]));
// DOC: 행을 금액 타입에 맞춰 total 집계.
const total = rows.reduce((sum,row) => sum+row.amount,0);
// DOC: 해당 값 접근 전 key 존재 검사.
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


## 전체 주문 업무 화면 HTML

index.html에 아래 markup, grid.css 및 다음 script 모듈/번들러로 로드. Vite /api proxy 127.0.0.1:8765.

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




## 순수 JavaScript: Fetch·DOM·파일·엑셀 전체 구현

이 문서 HTML 사용, native Fetch. Axios와 달리 HTTP 400도 fetch resolve, response.ok 검사. 모든 API를 JavaScript로 직접 구현(TypeScript 의존 없음). script type=module.

```javascript
// 화살표 함수 ID 입력, DOM 반환.
const $ = (id) => document.getElementById(id);
// ES module 범위 변경 상태, window 전역 없음.
let filters = { q: "", page: 1, size: 25, sort: "id", direction: "asc" },
  total = 0,
  doc = "",
  request,
  timer;
// path 및 선택 RequestInit 객체.
async function call(path, init = {}) {
  // 상대 URL·동일 origin 쿠키, init signal 전달.
  const r = await fetch("/api" + path, { ...init, credentials: "same-origin" });
  // 본문 처리 전 HTTP 상태.
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r;
  // fetch wrapper 종료.
}
// 필터 값 URL 인코딩, 검색 원문 연결 금지.
const query = () => new URLSearchParams(filters).toString();
// 서버 total로 경계 계산, 반환 행 수 아님.
function pageButtons() {
  $("pages").textContent = filters.page + " / " + Math.max(1, Math.ceil(total / filters.size));
  $("prev").disabled = filters.page <= 1;
  $("next").disabled = filters.page * filters.size >= total;
}
// 중첩 for-of 행→셀; textContent HTML 주입 방지, closure row ID.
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
// debounce 타이머/HTTP 취소, 상태 갱신.
function load() {
  clearTimeout(timer);
  request?.abort();
  const c = new AbortController();
  request = c;
  $("status").textContent = "Loading";
  $("error").textContent = "";
  // JSON 파싱, 최신 요청만 렌더, 오류·완료 처리.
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
  // 검색 수명 종료.
}
// ID 상세, 이전 응답 덮어쓰기 방지, native dialog.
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
// 크기 UX 검사·multipart file 필드·자동 boundary.
function multipart(file) {
  if (!file || file.size < 1 || file.size > 1048576) throw new Error("size");
  const form = new FormData();
  form.append("file", file, file.name);
  return form;
}
// multipart POST, import 새로고침·파일 ID 저장·input reset.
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
// 바이너리 Blob·임시 URL·고정 이름·메모리 해제, 필터 전체 export.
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
// input 문자열 변경, page 1, debounce 조회.
$("q").oninput = (e) => {
  filters.q = e.target.value;
  filters.page = 1;
  load();
};
// select 문자열 숫자 변환, 페이지 초기화.
$("size").onchange = (e) => {
  filters.size = Number(e.target.value);
  filters.page = 1;
  load();
};
// 페이지 경계 직접 확인.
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
// 허용 정렬/방향 반전·페이지 초기화.
$("sort").onclick = () => {
  filters.direction =
    filters.sort === "customer" && filters.direction === "asc" ? "desc" : "asc";
  filters.sort = "customer";
  filters.page = 1;
  load();
};
// col 폭 변경, HTML 문자열 주입 없음.
$("width").oninput = (e) => ($("customer-col").style.width = Number(e.target.value) + "px");
// 파일 input을 문서/import 경로에 연결.
$("file").onchange = (e) => submit(e.target, false);
$("excel").onchange = (e) => submit(e.target, true);
// 양쪽 다운로드 연결·초기 조회.
$("export").onclick = () => download(true);
$("download").onclick = () => download(false);
load();
```




## 기업 그리드·차트·UI 컴포넌트 생태계

[English](javascript_professional_guide.md)

### 프레임워크별 선택
| 플랫폼 | 내장/프레임워크 관리 UI | 추가 UI·그리드 | 차트 |
|---|---|---|---|
| HTML/jQuery/JSP | HTML 폼/table | jQuery UI, DataTables, DHTMLX Suite | DHTMLX Chart, Chart.js, ECharts |
| React | React DOM; 공식 완성형 UI kit 없음 | MUI, Ant Design, AG Grid, TanStack Table, DHTMLX wrapper | Recharts, ECharts, Chart.js |
| Vue | Vue core; 공식 완성형 kit 없음 | Vuetify, Element Plus, PrimeVue, AG Grid, DHTMLX | ECharts, Chart.js, DHTMLX |
| Angular | Angular Material/CDK | MatTable, AG Grid, PrimeNG, DHTMLX | ECharts, Chart.js |
| Flutter | Material/Cupertino, DataTable, PaginatedDataTable | two_dimensional_scrollables TableView, PlutoGrid, Syncfusion | fl_chart, Syncfusion Charts |

기능·버전별 라이선스 확인: AG Grid Community/Enterprise, DHTMLX Suite 및 Syncfusion 상용조건, Vuetify 등 패키지 라이선스·보안 유지보수. Enterprise 기능 무료 가정 금지, lockfile 버전 고정. React/Vue UI 라이브러리는 생태계 프로젝트, Flutter Material/Cupertino는 SDK 내장.

### 업무 그리드와 차트 구현
컬럼 스키마(field/title/type/format/editor), 고유 행 키, 빈값/로딩/오류, 페이지 크기 제한, 선택·정렬·필터. 제한된 데이터 client-side, 대량·권한 필터 server-side. 가상 스크롤은 DOM 비용만 줄이며 네트워크 크기는 별도. 그룹·피벗 상용 기능 가능. 전체 엑셀은 화면 DOM 대신 서버 비동기 작업. 키보드·포커스·스크린리더·반응형 폭·컬럼 라벨.

GET /api/orders?page=1&size=25&sort=created_at&direction=desc → items,total. 대량 변경 데이터는 created_at,id 고유 tie-breaker 포함 keyset 커서. count 비용 크므로 근사치는 정확값으로 표시 금지. 차트 GET /api/orders/summary?from=2026-01-01&to=2026-02-01 → 일별 bucket,count,amountMinor; from 포함/to 미포함. 서버 업무 타임존 집계, 없는 날짜 0 채움 계약, 모르는 값은 빈값. 추세 line, 비교 bar, 구성 stacked; 그룹 많으면 파이 지양. 차트 dispose/resize/downsampling.

### 제품별 구현
- DHTMLX Suite: 프레임워크/버전별 라이선스 패키지 설치, new dhx.Grid(container,{columns,data}), grid.data.parse(rows); 차트 new dhx.Chart(container,{type:"bar",scales,series}), chart.data.parse(series); 종료 시 destroy. 원격 페이징 API 어댑터 필요.
- Vuetify 3: npm install vuetify, createVuetify plugin, VDataTableServer headers/items/items-length/loading/options, sortBy 허용 목록으로 서버 변환. VDateInput 버전별 지원 확인. Vuetify는 UI이지 차트 라이브러리 아님.
- Flutter: Material DataTable(columns: List<DataColumn>, rows: List<DataRow>), PaginatedDataTable의 DataTableSource, 가상화 TableView. Cupertino iOS UI, 별도 차트 패키지. HTTP repository/FutureBuilder 또는 상태 관리, 취소·mounted 확인.
- AG Grid: 프레임워크 어댑터 설치; columnDefs, rowData, getRowId; server-side row model Enterprise, 일부 용도 infinite row model. MUI X DataGrid Community/상용 구분.
- Angular MatTable: matColumnDef·MatSort·MatPaginator, 원격 쿼리 스트림 사용; 원격 페이지에 MatTableDataSource 클라이언트 필터 적용 금지.

### 장애 대응
합계 불일치: 필터·권한·공통 API 계약; 페이지 중복: 안정 정렬·커서; 느린 화면: DOM과 DB 분리 프로파일·인덱스/explain; 차트 날짜 이동: 타임존·bucket; 이전 요청: 취소·generation guard; 메모리: widget/observer/구독 해제. 접근성 및 동일 권한으로 export 테스트.


### 구현 예제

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


### 공식 자료

- https://docs.dhtmlx.com/suite/
- https://vuetifyjs.com/en/api/v-data-table-server/
- https://api.flutter.dev/flutter/material/DataTable-class.html
- https://www.ag-grid.com/
- https://material.angular.io/components/table/overview
- https://mui.com/x/react-data-grid/
- https://echarts.apache.org/en/index.html


## 문서 업로드·다운로드·리포트·API/DB 연동

[English](javascript_professional_guide.md)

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


### 브라우저 구현: Axios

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

```javascript
// Chart.js registry, 전역 library 없음.
import { Chart, registerables } from "chart.js";
// controller/scale/element/plugin 등록.
Chart.register(...registerables);
// 안정 ID DOM 조회, template 요소 필요.
const el = (id) => document.getElementById(id);
// 1기반 page·count·방향.
let page = 1,
  total = 0,
  direction = "asc";
// 요청/timer/chart 정리 참조.
let request, timer, chart;
// IME·허용 정렬 상태.
let composing = false,
  sort = "id";
// 컬럼 폭 px.
let width = 220;
// grid/chart 공통 query.
function params() {
  // scalar filter 및 page 문자열 인코딩.
  const p = new URLSearchParams({
    q: el("query").value,
    mode: el("engine").value,
    page: String(page),
    size: el("size").value,
    sort,
    direction,
  });
  // multi select 반복 key, comma 분리 금지.
  for (const option of el("customers").selectedOptions) p.append("customer", option.value);
  // combo trim.
  const combo = el("combo").value.trim();
  // combo 선택 필터 포함.
  if (combo) p.append("customer", combo);
  // calendar 컨트롤 반복.
  for (const id of ["start", "end"]) {
    // ISO 날짜 또는 빈값.
    const value = el(id).value;
    // 입력 날짜만 전송.
    if (value) p.set(id, value);
    // 날짜 반복 종료.
  }
  // URLSearchParams 반환.
  return p;
  // query builder 종료.
}
// 검색 메서드 query snapshot·취소 인자.
async function search(params, signal) {
  // 인코딩 query·동일 origin cookie.
  const response = await fetch("/api/search?" + params, { signal, credentials: "same-origin" });
  // Fetch HTTP 오류 명시 검사.
  if (!response.ok) throw new Error("HTTP " + response.status);
  // 비동기 JSON 파싱.
  return response.json();
  // API 호출 종료.
}
// 제한 결과 렌더·이전 제거.
function renderRows(items) {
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
function renderChart(series) {
  // 이전 chart 해제.
  chart?.destroy();
  // chart config·labels/data·클릭 날짜 drill-down.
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
    el("previous").disabled = page <= 1;
    // 서버 total 상한.
    el("next").disabled = page * Number(el("size").value) >= total;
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
function movePage(delta) {
  // 후보 페이지.
  const target = page + delta;
  // 서버 count 경계·유효 요청.
  if (target >= 1 && (target - 1) * Number(el("size").value) < total) {
    page = target;
    void load();
  }
  // 페이징 종료.
}
// 컬럼 폭 px 인자.
function resizeColumn(px) {
  // 사용자 폭 제한.
  width = Math.max(80, Math.min(600, px));
  // colgroup 폭 갱신.
  el("col-customer").style.width = width + "px";
  // resize 종료.
}
// 행 ID 상세 endpoint.
async function showDetail(id) {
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
  if (!el("detail").open) el("detail").showModal();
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
  const target = e.currentTarget;
  // 초기 X/폭.
  const x = e.clientX,
    initial = width;
  // handle 밖 pointer capture.
  target.setPointerCapture(e.pointerId);
  // pointer 이동 폭 delta.
  const move = (p) => resizeColumn(initial + p.clientX - x);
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

```javascript
// 메뉴 root·child·안정 route/permission key.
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
// 재귀 메서드 권한 Set·cycle 탐지.
function renderMenu(nodes, permissions, ancestors = new Set()) {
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
document.getElementById("menu").replaceChildren(renderMenu(menuTree, allowed));
```


### DOM 상호작용 메서드 및 listener 정리

```javascript
// feature listener 수명 controller.
const lifecycle = new AbortController();
// 위임 이벤트 안정 container.
const root = document.getElementById("viewport");
// dblclick event 인자.
function selectRow(event) {
  // closest 중첩 cell에서도 행 탐색.
  const row = event.target.closest("tr");
  // 로컬 시각 상태 toggle.
  row?.classList.toggle("selected");
  // 선택 종료.
}
// abort 가능 listener 등록.
root.addEventListener("dblclick", selectRow, { signal: lifecycle.signal });
// 동적 control focusin.
root.addEventListener("focusin", (event) => event.target.classList.add("focused"), {
  signal: lifecycle.signal,
});
// focusout 스타일 제거.
root.addEventListener("focusout", (event) => event.target.classList.remove("focused"), {
  signal: lifecycle.signal,
});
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
### 버튼 및 상태 HTML, 이벤트 바인딩

```html
<!-- Generate the full matching report, independent of grid pagination. -->
<button id="report-start" type="button">Generate report</button>
<!-- Stop local waiting only. -->
<button id="report-cancel" type="button" disabled>Stop waiting</button>
<output id="report-status" role="status" aria-live="polite"></output>
```
기존 화면의 params()와 el() 함수를 그대로 사용한다.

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
