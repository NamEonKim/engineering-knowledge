// Arrow function accepts element ID and returns DOM node.
const $ = (id) => document.getElementById(id);
// Mutable UI state scoped to ES module; no window globals.
let filters = { q: "", page: 1, size: 25, sort: "id", direction: "asc" },
  total = 0,
  doc = "",
  request,
  timer;
// Accept path and optional RequestInit object.
async function call(path, init = {}) {
  // Fetch relative URL with same-origin cookie handling; abort signal comes from init.
  const r = await fetch("/api" + path, { ...init, credentials: "same-origin" });
  // Check HTTP status before consuming body.
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r;
  // End fetch wrapper.
}
// Encode all filter strings/numbers safely, never concatenate raw search text.
const query = () => new URLSearchParams(filters).toString();
// Compute boundaries from server count, not returned rows.
function pageButtons() {
  $("pages").textContent = filters.page + " / " + Math.max(1, Math.ceil(total / filters.size));
  $("prev").disabled = filters.page <= 1;
  $("next").disabled = filters.page * filters.size >= total;
}
// Nested for-of maps rows to cells; textContent avoids HTML injection, closure captures row ID.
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
// Debounce cancels previous timer and HTTP request; update status.
function load() {
  clearTimeout(timer);
  request?.abort();
  const c = new AbortController();
  request = c;
  $("status").textContent = "Loading";
  $("error").textContent = "";
  // Parse JSON, only latest request renders, handle errors and completion.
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
  // End search lifecycle.
}
// Fetch detail by ID; older result cannot overwrite new selection; native dialog.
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
// File size UX guard, multipart field name file, automatic boundary.
function multipart(file) {
  if (!file || file.size < 1 || file.size > 1048576) throw new Error("size");
  const form = new FormData();
  form.append("file", file, file.name);
  return form;
}
// Actual multipart POST, import triggers refresh; upload stores returned ID, reset file input.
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
// Binary response as Blob; temporary URL, safe name, release memory; export includes filtered full set.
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
// Input event string resets page before debounced load.
$("q").oninput = (e) => {
  filters.q = e.target.value;
  filters.page = 1;
  load();
};
// Convert select text to number; reset page.
$("size").onchange = (e) => {
  filters.size = Number(e.target.value);
  filters.page = 1;
  load();
};
// Page buttons apply explicit boundary guard.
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
// Toggle allowed sort and direction, reset page.
$("sort").onclick = () => {
  filters.direction =
    filters.sort === "customer" && filters.direction === "asc" ? "desc" : "asc";
  filters.sort = "customer";
  filters.page = 1;
  load();
};
// Update col width without DOM HTML string injection.
$("width").oninput = (e) => ($("customer-col").style.width = Number(e.target.value) + "px");
// Wire real file inputs to document/import distinct paths.
$("file").onchange = (e) => submit(e.target, false);
$("excel").onchange = (e) => submit(e.target, true);
// Wire both downloads and fetch initial page.
$("export").onclick = () => download(true);
$("download").onclick = () => download(false);
load();
