// Import six locally defined APIs and type-only DTO contracts.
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
// Generic constrained element, constructor runtime guard, return narrowed type.
function el<T extends HTMLElement>(id: string, ctor: { new (): T }): T {
  const x = document.getElementById(id);
  if (!(x instanceof ctor)) throw new Error(id);
  return x;
}
// Typed DOM handles; null or wrong element type rejected immediately.
const q = el("q", HTMLInputElement),
  size = el("size", HTMLSelectElement),
  rows = el("rows", HTMLTableSectionElement),
  status = el("status", HTMLParagraphElement),
  error = el("error", HTMLParagraphElement);
// Strictly typed controls including native dialog.
const prev = el("prev", HTMLButtonElement),
  next = el("next", HTMLButtonElement),
  download = el("download", HTMLButtonElement),
  dialog = el("detail", HTMLDialogElement);
// Explicit union optional states, no untyped any.
let filters: Filters = { ...initialFilters },
  total = 0,
  doc = "",
  request: AbortController | undefined,
  detailRequest: AbortController | undefined,
  timer: ReturnType<typeof setTimeout> | undefined;
// Typed array iteration, union values converted to text, stable closure IDs and paging boundaries.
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
// Debounce and cancellation, typed PageResult, stale response guard.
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
// Typed ID; runtime API guard, native dialog and safe text.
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
// Optional File narrowing, typed result, document ID or workbook import refresh.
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
// Explicit branch for filtered XLSX versus authenticated document.
async function save(excel: boolean) {
  try {
    if (excel) await exportXlsx(filters);
    else await downloadFile(doc);
  } catch {
    error.textContent = "Download failed";
  }
}
// Use typed input value, convert size and replace filter object.
q.oninput = () => {
  filters = { ...filters, q: q.value, page: 1 };
  load();
};
size.onchange = () => {
  filters = { ...filters, size: Number(size.value), page: 1 };
  load();
};
// Boundary guards with immutable updates.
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
// Literal union sort/direction preserved by Filters context.
el("sort", HTMLButtonElement).onclick = () => {
  filters = {
    ...filters,
    sort: "customer",
    direction: filters.sort === "customer" && filters.direction === "asc" ? "desc" : "asc",
    page: 1,
  };
  load();
};
// Column width numeric conversion and typed col element.
const width = el("width", HTMLInputElement);
width.oninput = () => {
  el("customer-col", HTMLTableColElement).style.width = Number(width.value) + "px";
};
// Typed input references and fire-and-forget handled promises.
const f = el("file", HTMLInputElement),
  x = el("excel", HTMLInputElement);
f.onchange = () => void handle(f, false);
x.onchange = () => void handle(x, true);
// Bind actions and initialize search.
el("export", HTMLButtonElement).onclick = () => void save(true);
download.onclick = () => void save(false);
load();
