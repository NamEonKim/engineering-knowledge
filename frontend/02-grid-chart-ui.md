# Enterprise grid, chart and UI component ecosystems

[한국어](02-grid-chart-ui.ko.md)

## Selection by framework
| Platform | Built-in/maintainer UI | Additional UI and data grid | Charts |
|---|---|---|---|
| HTML/jQuery/JSP | HTML forms/table | jQuery UI, DataTables, DHTMLX Suite | DHTMLX Chart, Chart.js, ECharts |
| React | React DOM; no full official component kit | MUI, Ant Design, AG Grid, TanStack Table, DHTMLX wrapper | Recharts, ECharts, Chart.js |
| Vue | Vue core; no full official kit | Vuetify, Element Plus, PrimeVue, AG Grid, DHTMLX | ECharts, Chart.js, DHTMLX |
| Angular | Angular Material/CDK | MatTable, AG Grid, PrimeNG, DHTMLX | ECharts, Chart.js |
| Flutter | Material and Cupertino widgets, DataTable, PaginatedDataTable | two_dimensional_scrollables TableView, PlutoGrid, Syncfusion | fl_chart, Syncfusion Charts |

Check license by feature and version: AG Grid Community vs Enterprise; DHTMLX Suite and Syncfusion commercial terms; verify Vuetify/other package licenses and security maintenance. Never assume an enterprise feature is free. Pin versions in lockfiles. React/Vue UI libraries are ecosystem projects, not core official kits; Flutter includes Material/Cupertino.

## Implementing a table and chart
Define column schema (field/title/type/format/editor), stable row key, empty/loading/error, page size cap, row selection, sort and filter. Client-side mode for bounded dataset; server-side grid for large/permission-filtered datasets. Use virtual scrolling only for DOM cost, not network size. Grouping and pivot may require commercial features. Export all matching rows by async server job, not visible DOM. Accessible grid keyboard/focus/screen-reader, responsive width and column labels.

Example server pagination contract: GET /api/orders?page=1&size=25&sort=created_at&direction=desc returns items, total. For large changing data adopt keyset cursor including unique tie-breaker (created_at,id). Total counts may be expensive; do not claim exact if approximate. Chart endpoint GET /api/orders/summary?from=2026-01-01&to=2026-02-01 returns daily bucket, count and amountMinor; from inclusive/to exclusive. Server aggregates in requested business timezone, zero-fill missing dates explicitly, chart blanks mean unknown not zero. Line trend, bar comparison, stacked composition; avoid pie with many groups. Chart disposal/resize and downsampling.

## Library recipes
- DHTMLX Suite: install licensed package for framework/version, new dhx.Grid(container,{columns,data}), grid.data.parse(rows); chart new dhx.Chart(container,{type:"bar",scales,series}), chart.data.parse(series); destroy on teardown. Remote paging requires API adapter, not just loading all rows.
- Vuetify 3: npm install vuetify; createVuetify plugin, VDataTableServer headers/items/items-length/loading/options; translate options sortBy to allowlisted API fields. VDateInput availability differs by version; use supported field components. Vuetify is UI, not charting library.
- Flutter: Material DataTable(columns: List<DataColumn>, rows: List<DataRow>); PaginatedDataTable DataTableSource for page rows, TableView for virtualization. Cupertino widgets for iOS look, not a separate chart package. Use HTTP client/repository, FutureBuilder or state management, cancellation and mounted checks.
- AG Grid: install framework adapter; columnDefs, rowData, getRowId; server-side row model is Enterprise; infinite row model is an alternative for selected cases. MUI X DataGrid has Community and commercial editions.
- Angular MatTable: columns with matColumnDef, MatSort and MatPaginator; use remote query stream, not MatTableDataSource client filtering for remote pages.

## Failure handling
Wrong totals: inspect filters/auth conditions and shared API contract; duplicated pages: stable sort and cursor; slow grid: profile DOM and DB separately, query indexes and explain; chart shifts: timezone/bucket; stale request: cancel and generation guard; memory leak: destroy widget, observer and subscriptions. Validate accessibility and exports with same permission filters.


## Implementation example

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


## Official resources

- https://docs.dhtmlx.com/suite/
- https://vuetifyjs.com/en/api/v-data-table-server/
- https://api.flutter.dev/flutter/material/DataTable-class.html
- https://www.ag-grid.com/
- https://material.angular.io/components/table/overview
- https://mui.com/x/react-data-grid/
- https://echarts.apache.org/en/index.html
