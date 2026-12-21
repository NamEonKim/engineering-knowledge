// React functional component lifecycle/ref/state.
import React, { useEffect, useRef, useState } from "react";
// Axios request/config client.
import axios from "axios";
// Chart library and registrables.
import { Chart, registerables } from "chart.js";
// MUI typed grid column and event models.
import {
  DataGrid,
  type GridColDef,
  type GridPaginationModel,
  type GridSortModel,
} from "@mui/x-data-grid";
// Register once in module scope.
Chart.register(...registerables);
// Order response DTO.
type Row = { id: number; customer: string; day: string; amountMinor: number };
// Dashboard DTO.
type Point = { day: string; count: number; amountMinor: number };
// Element factory; same React event props as JSX.
const h = React.createElement;
// Component return value is React element tree.
export function AdvancedOrders() {
  // Controlled search and engine select fields.
  const [q, setQ] = useState(""),
    [mode, setMode] = useState("sql");
  // Multi select list and combo typed text.
  const [customers, setCustomers] = useState<string[]>([]),
    [combo, setCombo] = useState("");
  // Calendar ISO strings.
  const [start, setStart] = useState(""),
    [end, setEnd] = useState("");
  // MUI page is zero-based; API uses one-based.
  const [model, setModel] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  // MUI sort array; enforce one allowed field.
  const [sort, setSort] = useState<GridSortModel>([]);
  // Response items and full count.
  const [rows, setRows] = useState<Row[]>([]),
    [total, setTotal] = useState(0);
  // Dashboard data, error and loading independent.
  const [points, setPoints] = useState<Point[]>([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  // Resizable header width and detail state.
  const [width, setWidth] = useState(220),
    [detail, setDetail] = useState<Row | null>(null);
  // DOM refs for Chart.js and native dialog.
  const chartCanvas = useRef<HTMLCanvasElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  // Detail cancellation independent from grid query.
  const detailRequest = useRef<AbortController | null>(null);
  // Use functional setter to avoid stale closure.
  const resetPage = () => setModel((m) => ({ ...m, page: 0 }));
  // Entry/update effect owns debounced request.
  useEffect(() => {
    // Separate controller per effect run.
    const c = new AbortController();
    // Start visible loading.
    setBusy(true);
    setError("");
    // Delay search 300 ms.
    const t = setTimeout(async () => {
      // Convert 0-based pagination and sorted query to wire params.
      const params = new URLSearchParams({
        q,
        mode,
        start,
        end,
        page: String(model.page + 1),
        size: String(model.pageSize),
        sort: sort[0]?.field ?? "id",
        direction: sort[0]?.sort ?? "asc",
      });
      // Repeated customer keys.
      for (const value of customers) params.append("customer", value);
      // Combo filter value.
      if (combo) params.append("customer", combo);
      // Map API failures to error state.
      try {
        // Axios config params/signal/timeout.
        const { data } = await axios.get("/api/search", {
          params,
          signal: c.signal,
          timeout: 15000,
        });
        // Do not apply stale page/chart.
        if (!c.signal.aborted) {
          setRows(data.items);
          setTotal(data.total);
          setPoints(data.series);
        }
        // Network/501 state, not empty result.
      } catch {
        if (!c.signal.aborted) setError("Search unavailable");
      } finally {
        // End only current loading.
        if (!c.signal.aborted) setBusy(false);
      }
      // Debounce delay ms.
    }, 300);
    // Cleanup on route change or component unmount.
    return () => {
      clearTimeout(t);
      c.abort();
    };
    // Re-fetch when any query state changes.
  }, [q, mode, start, end, customers, combo, model, sort]);
  // Create chart from full aggregate on data change.
  useEffect(() => {
    // Canvas ref may be null before mount.
    if (!chartCanvas.current) return;
    // Chart click updates dates; next effect reloads both grid/chart.
    const chart = new Chart(chartCanvas.current, {
      type: "bar",
      data: {
        labels: points.map((p) => p.day),
        datasets: [{ label: "Orders", data: points.map((p) => p.count) }],
      },
      options: {
        onClick: (_, elements) => {
          const day = points[elements[0]?.index]?.day;
          if (day) {
            setStart(day);
            setEnd(day);
            resetPage();
          }
        },
      },
    });
    // Destroy old chart on re-render/unmount.
    return () => chart.destroy();
    // Only chart data changes cause chart recreation.
  }, [points]);
  // Abort detail when leaving page.
  useEffect(() => () => detailRequest.current?.abort(), []);
  // Controlled input event target value.
  const onText = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQ(e.currentTarget.value);
    resetPage();
  };
  // Multi-select array via selectedOptions.
  const onMulti = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCustomers(Array.from(e.currentTarget.selectedOptions, (o) => o.value));
    resetPage();
  };
  // Single select value and reset page.
  const onMode = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMode(e.currentTarget.value);
    resetPage();
  };
  // Typed calendar field and ISO value.
  const onDate = (which: "start" | "end", value: string) => {
    if (which === "start") setStart(value);
    else setEnd(value);
    resetPage();
  };
  // MUI pagination event page/pageSize.
  const onPage = (m: GridPaginationModel) => setModel(m);
  // MUI sort model change triggers remote query.
  const onSort = (m: GridSortModel) => {
    setSort(m);
    resetPage();
  };
  // Detail click scoped ID, AbortController, native popup.
  const open = async (id: number) => {
    detailRequest.current?.abort();
    const c = new AbortController();
    detailRequest.current = c;
    try {
      const { data } = await axios.get("/api/orders/" + id, { signal: c.signal });
      if (!c.signal.aborted) {
        setDetail(data);
        if (!dialog.current?.open) dialog.current?.showModal();
      }
    } catch {
      if (!c.signal.aborted) setError("Detail failed");
    }
  };
  // Column config, user width and typed row schema.
  const columns: GridColDef<Row>[] = [
    { field: "customer", headerName: "Customer", width, minWidth: 80, maxWidth: 600 },
    { field: "day", headerName: "Day", width: 150 },
    { field: "amountMinor", headerName: "Amount", width: 150 },
  ];
  // Render section with controlled props.
  return h(
    "section",
    null,
    // Breadcrumb route depth; actual permission guard server-side.
    h("nav", { "aria-label": "Breadcrumb" }, "Operations / Orders"),
    // Text input onChange.
    h("input", { value: q, onChange: onText, placeholder: "Search", "aria-label": "Keyword" }),
    // Engine single select.
    h(
      "select",
      { value: mode, onChange: onMode },
      ...["sql", "elastic", "vector", "hybrid"].map((v) =>
        h("option", { key: v, value: v }, v),
      ),
    ),
    // Multi select controlled array.
    h(
      "select",
      { multiple: true, value: customers, onChange: onMulti },
      ...["Kim", "Lee"].map((v) => h("option", { key: v, value: v }, v)),
    ),
    // Combo/datalist binding.
    h("input", {
      value: combo,
      list: "react-customers",
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        setCombo(e.currentTarget.value);
        resetPage();
      },
    }),
    // Native suggestion list.
    h(
      "datalist",
      { id: "react-customers" },
      ...["Kim", "Lee"].map((v) => h("option", { key: v, value: v })),
    ),
    // Start calendar event.
    h("input", {
      type: "date",
      value: start,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        onDate("start", e.currentTarget.value),
    }),
    // End calendar event.
    h("input", {
      type: "date",
      value: end,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        onDate("end", e.currentTarget.value),
    }),
    // Reset all filters in click event.
    h(
      "button",
      {
        onClick: () => {
          setQ("");
          setCustomers([]);
          setCombo("");
          setStart("");
          setEnd("");
          resetPage();
        },
      },
      "Reset",
    ),
    // Accessible error region.
    h("p", { role: "alert" }, error),
    // Bounded viewport handles both scroll axes; MUI callback params width and row id.
    h(
      "div",
      { style: { height: 430, width: "100%", minWidth: 0 } },
      h(DataGrid<Row>, {
        rows,
        columns,
        rowCount: total,
        loading: busy,
        paginationMode: "server",
        sortingMode: "server",
        paginationModel: model,
        onPaginationModelChange: onPage,
        sortModel: sort,
        onSortModelChange: onSort,
        onColumnWidthChange: (p) => {
          if (p.colDef.field === "customer") setWidth(p.width);
        },
        onRowClick: (p) => void open(Number(p.id)),
        pageSizeOptions: [10, 25, 50],
      }),
    ),
    // Chart canvas and lifecycle ref.
    h("canvas", { ref: chartCanvas, "aria-label": "Daily orders" }),
    // Accessible chart value list.
    h("ul", null, ...points.map((p) => h("li", { key: p.day }, p.day + ": " + p.count))),
    // Modal content escaped by React, native close.
    h(
      "dialog",
      { ref: dialog },
      h("p", null, detail?.customer),
      h("form", { method: "dialog" }, h("button", null, "Close")),
    ),
    // Finish returned component tree.
  );
  // End component.
}
