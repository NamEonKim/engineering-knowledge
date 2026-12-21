// Report client shares the exact API contract with the dashboard.
import {
  ReportClient,
  downloadReport,
  type ReportFilters,
} from "./report-client";
// Axios HTTP client; timeout/params/signal set per request.
import axios from "axios";
// Chart.js registry, no implicit global library.
import { Chart, registerables } from "chart.js";
// Register controllers, scales, elements and plugins before construction.
Chart.register(...registerables);
// Generic DOM lookup; assert template IDs are present on page entry.
const el = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
// Literal union for engine modes.
type Mode = "sql" | "elastic" | "vector" | "hybrid";
// Grid DTO contract.
type Row = { id: number; customer: string; day: string; amountMinor: number };
// Chart DTO contract; whole filtered set.
type Point = { day: string; count: number; amountMinor: number };
// Typed wire envelope; runtime shape validation still required.
type Result = { items: Row[]; total: number; series: Point[]; mode: Mode };
// One-based page and allowed direction.
let page = 1,
  total = 0,
  direction: "asc" | "desc" = "asc";
// Optional request and timer references.
let request: AbortController | undefined,
  timer: ReturnType<typeof setTimeout> | undefined;
// Typed Chart.js instance lifecycle.
let chart: Chart<"bar", number[], string> | undefined;
// IME and allowlisted sort state.
let composing = false,
  sort = "id";
// Column width in pixels.
let width = 220;
// Build one query object shared by grid and chart.
function params() {
  // Encode scalar filters and convert page to string.
  const p = new URLSearchParams({
    q: el<HTMLInputElement>("query").value,
    mode: el<HTMLSelectElement>("engine").value,
    page: String(page),
    size: el<HTMLSelectElement>("size").value,
    sort,
    direction,
  });
  // Repeat key for multi-select values, not comma-split strings.
  for (const option of el<HTMLSelectElement>("customers").selectedOptions)
    p.append("customer", option.value);
  // Combobox text normalization.
  const combo = el<HTMLInputElement>("combo").value.trim();
  // Include explicit combo selection in filter.
  if (combo) p.append("customer", combo);
  // Iterate calendar controls.
  for (const id of ["start", "end"]) {
    // ISO date string or empty.
    const value = el<HTMLInputElement>(id).value;
    // Only send populated date filters.
    if (value) p.set(id, value);
    // Close date loop.
  }
  // Return URLSearchParams instance.
  return p;
  // End query builder.
}
// Request method receives immutable query snapshot and cancellation signal.
async function search(params: URLSearchParams, signal: AbortSignal) {
  // Typed Axios GET config with URLSearchParams, AbortSignal and ms timeout.
  const response = await axios.get<Result>("/api/search", {
    params,
    signal,
    timeout: 15000,
  });
  // Axios data only (not headers/status envelope).
  return response.data;
  // End API call.
}
// Render bounded results, clear previous nodes.
function renderRows(items: Row[]) {
  // DOM clear without innerHTML.
  el("results").replaceChildren();
  // Loop through result DTO array.
  for (const row of items) {
    // Create a row DOM node.
    const tr = document.createElement("tr");
    // Map column values in fixed display order.
    for (const value of [row.customer, row.day, row.amountMinor]) {
      // Create safe cell.
      const td = document.createElement("td");
      // Escape untrusted values by textContent.
      td.textContent = String(value);
      // Attach cell to row.
      tr.append(td);
      // End cell loop.
    }
    // Keyboard-focusable detail row.
    tr.tabIndex = 0;
    // Click handler captures stable ID.
    tr.addEventListener("click", () => void showDetail(row.id));
    // Enter opens same detail action.
    tr.addEventListener("keydown", (e) => {
      if (e.key === "Enter") void showDetail(row.id);
    });
    // Append finished row.
    el("results").append(tr);
    // End rows.
  }
  // End render method.
}
// Render full filtered aggregate, not page rows.
function renderChart(series: Point[]) {
  // Destroy old Chart instance before replacing canvas.
  chart?.destroy();
  // Chart config, labels and data; chart click drills into selected day.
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
  // Provide text alternative to canvas.
  el("chart-values").replaceChildren(
    ...series.map((p) => {
      const li = document.createElement("li");
      li.textContent = p.day + ": " + p.count;
      return li;
    }),
  );
  // End chart render.
}
// Page load method owns latest request and status.
async function load() {
  // Cancel older request before new one.
  request?.abort();
  // New request generation token.
  const c = new AbortController();
  // Retain for future cancellation.
  request = c;
  // Expose loading status.
  el("status").textContent = "Loading";
  // Contain network and response errors.
  try {
    // Fetch grid and dashboard together.
    const r = await search(params(), c.signal);
    // Ignore stale request result.
    if (c.signal.aborted) return;
    // Set server count before rendering.
    total = r.total;
    // Render current page.
    renderRows(r.items);
    // Render all filtered buckets.
    renderChart(r.series);
    // Page lower bound.
    el<HTMLButtonElement>("previous").disabled = page <= 1;
    // Page upper bound from server total.
    el<HTMLButtonElement>("next").disabled =
      page * Number(el<HTMLSelectElement>("size").value) >= total;
    // Current page label.
    el("page-label").textContent = String(page);
    // Show result count.
    el("status").textContent = "Found " + total;
    // Network error or engine 501; distinguish in production error mapping.
  } catch (error) {
    // Do not display previous successful result as current.
    if (!c.signal.aborted) {
      total = 0;
      renderRows([]);
      renderChart([]);
      el("status").textContent = "Search failed or engine unavailable";
      el<HTMLButtonElement>("next").disabled = true;
      el<HTMLButtonElement>("previous").disabled = true;
    }
    // Close error handler.
  }
  // End load.
}
// Filter changes start at first page.
function reload() {
  page = 1;
  void load();
}
// Debounce while not composing Korean text.
function debounce() {
  clearTimeout(timer);
  if (!composing) timer = setTimeout(reload, 300);
}
// Previous/next accept signed delta.
function movePage(delta: number) {
  // Compute candidate page.
  const target = page + delta;
  // Server count bound; request only valid page.
  if (
    target >= 1 &&
    (target - 1) * Number(el<HTMLSelectElement>("size").value) < total
  ) {
    page = target;
    void load();
  }
  // End paging.
}
// Column size method accepts pixels.
function resizeColumn(px: number) {
  // Clamp user width.
  width = Math.max(80, Math.min(600, px));
  // Update colgroup width.
  el<HTMLTableColElement>("col-customer").style.width = width + "px";
  // End resize.
}
// Detail endpoint by typed row id.
async function showDetail(id: number) {
  // Encode path segment; authorization handled by server.
  const r = await fetch("/api/orders/" + encodeURIComponent(id));
  // Map non-success to UI error.
  if (!r.ok) {
    el("status").textContent = "Detail failed";
    return;
  }
  // Decode detail payload.
  const data = await r.json();
  // Safe detail output.
  el("detail-value").textContent = data.customer + " / " + data.amountMinor;
  // Native modal open iff closed.
  if (!el<HTMLDialogElement>("detail").open)
    el<HTMLDialogElement>("detail").showModal();
  // End detail.
}
// Form button or Enter prevents browser navigation and searches.
el("filters").addEventListener("submit", (e) => {
  e.preventDefault();
  reload();
});
// Wait for native resets before reading filter values.
el("filters").addEventListener("reset", () => setTimeout(reload, 0));
// Start IME composition, suppress requests.
el("query").addEventListener("compositionstart", () => {
  composing = true;
});
// Query after complete composed string.
el("query").addEventListener("compositionend", () => {
  composing = false;
  debounce();
});
// Input changes use debounced handler.
el("query").addEventListener("input", debounce);
// Select/multi/combo/date/page-size change resets page.
for (const id of ["engine", "customers", "combo", "start", "end", "size"])
  el(id).addEventListener("change", reload);
// Previous button event.
el("previous").addEventListener("click", () => movePage(-1));
// Next button event.
el("next").addEventListener("click", () => movePage(1));
// Header sort toggle with allowed column.
el("sort").addEventListener("click", () => {
  direction = sort === "customer" && direction === "asc" ? "desc" : "asc";
  sort = "customer";
  reload();
});
// Keyboard resize alternative, pixels step 10.
el("resize").addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    resizeColumn(width + (e.key === "ArrowRight" ? 10 : -10));
  }
});
// Begin pointer resizing with capture.
el("resize").addEventListener("pointerdown", (e) => {
  // Current handle, not arbitrary event target.
  const target = e.currentTarget as HTMLElement;
  // Initial X and width.
  const x = e.clientX,
    initial = width;
  // Capture pointer outside handle.
  target.setPointerCapture(e.pointerId);
  // Delta width from pointer movement.
  const move = (p: PointerEvent) => resizeColumn(initial + p.clientX - x);
  // Dispose all temporary event handlers.
  const stop = () => {
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerup", stop);
    target.removeEventListener("pointercancel", stop);
  };
  // Track pointer movement.
  target.addEventListener("pointermove", move);
  // End drag on release.
  target.addEventListener("pointerup", stop);
  // Cancel safely on interruption.
  target.addEventListener("pointercancel", stop);
  // End pointerdown handler.
});
// Throttle scroll callbacks to frame.
let scheduled = false;
// Read horizontal scrollLeft and vertical scrollTop once per frame.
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
// Exit lifecycle releases async and chart resources.
window.addEventListener("pagehide", () => {
  clearTimeout(timer);
  request?.abort();
  chart?.destroy();
});
// Page entry triggers initial data load.
void load();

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
