# 기업 그리드·차트·UI 컴포넌트 생태계

[English](02-grid-chart-ui.md)

## 프레임워크별 선택
| 플랫폼 | 내장/프레임워크 관리 UI | 추가 UI·그리드 | 차트 |
|---|---|---|---|
| HTML/jQuery/JSP | HTML 폼/table | jQuery UI, DataTables, DHTMLX Suite | DHTMLX Chart, Chart.js, ECharts |
| React | React DOM; 공식 완성형 UI kit 없음 | MUI, Ant Design, AG Grid, TanStack Table, DHTMLX wrapper | Recharts, ECharts, Chart.js |
| Vue | Vue core; 공식 완성형 kit 없음 | Vuetify, Element Plus, PrimeVue, AG Grid, DHTMLX | ECharts, Chart.js, DHTMLX |
| Angular | Angular Material/CDK | MatTable, AG Grid, PrimeNG, DHTMLX | ECharts, Chart.js |
| Flutter | Material/Cupertino, DataTable, PaginatedDataTable | two_dimensional_scrollables TableView, PlutoGrid, Syncfusion | fl_chart, Syncfusion Charts |

기능·버전별 라이선스 확인: AG Grid Community/Enterprise, DHTMLX Suite 및 Syncfusion 상용조건, Vuetify 등 패키지 라이선스·보안 유지보수. Enterprise 기능 무료 가정 금지, lockfile 버전 고정. React/Vue UI 라이브러리는 생태계 프로젝트, Flutter Material/Cupertino는 SDK 내장.

## 업무 그리드와 차트 구현
컬럼 스키마(field/title/type/format/editor), 고유 행 키, 빈값/로딩/오류, 페이지 크기 제한, 선택·정렬·필터. 제한된 데이터 client-side, 대량·권한 필터 server-side. 가상 스크롤은 DOM 비용만 줄이며 네트워크 크기는 별도. 그룹·피벗 상용 기능 가능. 전체 엑셀은 화면 DOM 대신 서버 비동기 작업. 키보드·포커스·스크린리더·반응형 폭·컬럼 라벨.

GET /api/orders?page=1&size=25&sort=created_at&direction=desc → items,total. 대량 변경 데이터는 created_at,id 고유 tie-breaker 포함 keyset 커서. count 비용 크므로 근사치는 정확값으로 표시 금지. 차트 GET /api/orders/summary?from=2026-01-01&to=2026-02-01 → 일별 bucket,count,amountMinor; from 포함/to 미포함. 서버 업무 타임존 집계, 없는 날짜 0 채움 계약, 모르는 값은 빈값. 추세 line, 비교 bar, 구성 stacked; 그룹 많으면 파이 지양. 차트 dispose/resize/downsampling.

## 제품별 구현
- DHTMLX Suite: 프레임워크/버전별 라이선스 패키지 설치, new dhx.Grid(container,{columns,data}), grid.data.parse(rows); 차트 new dhx.Chart(container,{type:"bar",scales,series}), chart.data.parse(series); 종료 시 destroy. 원격 페이징 API 어댑터 필요.
- Vuetify 3: npm install vuetify, createVuetify plugin, VDataTableServer headers/items/items-length/loading/options, sortBy 허용 목록으로 서버 변환. VDateInput 버전별 지원 확인. Vuetify는 UI이지 차트 라이브러리 아님.
- Flutter: Material DataTable(columns: List<DataColumn>, rows: List<DataRow>), PaginatedDataTable의 DataTableSource, 가상화 TableView. Cupertino iOS UI, 별도 차트 패키지. HTTP repository/FutureBuilder 또는 상태 관리, 취소·mounted 확인.
- AG Grid: 프레임워크 어댑터 설치; columnDefs, rowData, getRowId; server-side row model Enterprise, 일부 용도 infinite row model. MUI X DataGrid Community/상용 구분.
- Angular MatTable: matColumnDef·MatSort·MatPaginator, 원격 쿼리 스트림 사용; 원격 페이지에 MatTableDataSource 클라이언트 필터 적용 금지.

## 장애 대응
합계 불일치: 필터·권한·공통 API 계약; 페이지 중복: 안정 정렬·커서; 느린 화면: DOM과 DB 분리 프로파일·인덱스/explain; 차트 날짜 이동: 타임존·bucket; 이전 요청: 취소·generation guard; 메모리: widget/observer/구독 해제. 접근성 및 동일 권한으로 export 테스트.


## 구현 예제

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


## 공식 자료

- https://docs.dhtmlx.com/suite/
- https://vuetifyjs.com/en/api/v-data-table-server/
- https://api.flutter.dev/flutter/material/DataTable-class.html
- https://www.ag-grid.com/
- https://material.angular.io/components/table/overview
- https://mui.com/x/react-data-grid/
- https://echarts.apache.org/en/index.html
