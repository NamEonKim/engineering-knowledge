// Report client shares the exact API contract with the dashboard.
import { ReportClient, downloadReport } from "./report-client.mjs";
// Import jQuery for delegated DOM events and AJAX.
import $ from "jquery";
// Chart.js registry, no implicit global library.
import { Chart, registerables } from "chart.js";
// Register controllers, scales, elements and plugins before construction.
Chart.register(...registerables);
// DOM lookup by stable ID; page template must contain each element.
const el = (id) => document.getElementById(id);
// One-based page and count/direction state.
let page = 1,
  total = 0,
  direction = "asc";
// Latest request/timer/chart retained for cleanup.
let request, timer, chart;
// IME and allowlisted sort state.
let composing = false,
  sort = "id";
// Column width in pixels.
let width = 220;
// Build one query object shared by grid and chart.
function params() {
  // Encode scalar filters and convert page to string.
  const p = new URLSearchParams({
    q: el("query").value,
    mode: el("engine").value,
    page: String(page),
    size: el("size").value,
    sort,
    direction,
  });
  // Repeat key for multi-select values, not comma-split strings.
  for (const option of el("customers").selectedOptions)
    p.append("customer", option.value);
  // Combobox text normalization.
  const combo = el("combo").value.trim();
  // Include explicit combo selection in filter.
  if (combo) p.append("customer", combo);
  // Iterate calendar controls.
  for (const id of ["start", "end"]) {
    // ISO date string or empty.
    const value = el(id).value;
    // Only send populated date filters.
    if (value) p.set(id, value);
    // Close date loop.
  }
  // Return URLSearchParams instance.
  return p;
  // End query builder.
}
// Request method receives immutable query snapshot and cancellation signal.
async function search(params, signal) {
  // Adapt jqXHR to Promise while retaining cancellation.
  const result = await new Promise((resolve, reject) => {
    // GET query string; JSON response, timeout ms.
    const xhr = $.ajax({
      url: "/api/search?" + params,
      dataType: "json",
      timeout: 15000,
    });
    // Abort jqXHR when controller cancelled.
    signal.addEventListener("abort", () => xhr.abort(), { once: true });
    // Resolve success or reject failure; guard stale requests below.
    xhr.done(resolve).fail(reject);
    // Complete jQuery asynchronous adapter.
  });
  // Return decoded JSON envelope.
  return result;
  // End API call.
}
// Render bounded results, clear previous nodes.
function renderRows(items) {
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
function renderChart(series) {
  // Destroy old Chart instance before replacing canvas.
  chart?.destroy();
  // Chart config, labels and data; chart click drills into selected day.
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
    el("previous").disabled = page <= 1;
    // Page upper bound from server total.
    el("next").disabled = page * Number(el("size").value) >= total;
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
      el("next").disabled = true;
      el("previous").disabled = true;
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
function movePage(delta) {
  // Compute candidate page.
  const target = page + delta;
  // Server count bound; request only valid page.
  if (target >= 1 && (target - 1) * Number(el("size").value) < total) {
    page = target;
    void load();
  }
  // End paging.
}
// Column size method accepts pixels.
function resizeColumn(px) {
  // Clamp user width.
  width = Math.max(80, Math.min(600, px));
  // Update colgroup width.
  el("col-customer").style.width = width + "px";
  // End resize.
}
// Detail endpoint by typed row id.
async function showDetail(id) {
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
  if (!el("detail").open) el("detail").showModal();
  // End detail.
}
// Form button or Enter prevents browser navigation and searches.
$("#filters").on("submit", (e) => {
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
$("#query").on("input", debounce);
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
  const target = e.currentTarget;
  // Initial X and width.
  const x = e.clientX,
    initial = width;
  // Capture pointer outside handle.
  target.setPointerCapture(e.pointerId);
  // Delta width from pointer movement.
  const move = (p) => resizeColumn(initial + p.clientX - x);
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
