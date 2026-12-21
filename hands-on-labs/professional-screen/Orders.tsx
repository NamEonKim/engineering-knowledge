// Import lifecycle, DOM reference, state functions.
import { useEffect, useRef, useState } from "react";
// Shared runtime helpers plus erased TS types; relative path from feature folder.
import {
  getPage,
  getDetail,
  uploadFile,
  downloadFile,
  exportXlsx,
  importXlsx,
  beginResize,
  initialFilters,
  type Filters,
  type Order,
} from "../../shared/api/screenApi";
// Load shared scoped stylesheet via bundler.
import "../../shared/styles/grid.css";
// Component returns React JSX tree.
export default function Orders() {
  // State object cloned from shared template; never mutate existing state.
  const [filters, setFilters] = useState<Filters>({ ...initialFilters });
  // Typed row array and total, setters trigger rendering.
  const [rows, setRows] = useState<Order[]>([]),
    [total, setTotal] = useState(0);
  // Separate busy, error and success status.
  const [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  // Column pixels, selected detail DTO, uploaded document ID.
  const [width, setWidth] = useState(220),
    [detail, setDetail] = useState<Order | null>(null),
    [doc, setDoc] = useState("");
  // DOM dialog ref and latest detail abort controller.
  const dialog = useRef<HTMLDialogElement>(null);
  const detailRequest = useRef<AbortController | null>(null);
  // Refresh sequence changed after successful import.
  const [reload, setReload] = useState(0);
  // Effect owns fetch lifecycle; dependencies are immutable filter object/reload counter.
  useEffect(() => {
    // New request controller and status.
    const c = new AbortController();
    setLoading(true);
    setError("");
    // Debounce 250 ms, suppress obsolete response and update statuses after settled.
    const timer = setTimeout(
      () =>
        getPage(filters, c.signal)
          .then((p) => {
            if (!c.signal.aborted) {
              setRows(p.items);
              setTotal(p.total);
            }
          })
          .catch(() => {
            if (!c.signal.aborted) {
              setError("Unable to load");
              setRows([]);
              setTotal(0);
            }
          })
          .finally(() => {
            if (!c.signal.aborted) setLoading(false);
          }),
      250,
    );
    // Cleanup timer/request on filter change/unmount; StrictMode safe.
    return () => {
      clearTimeout(timer);
      c.abort();
    };
    // Effect reruns only when filters or refresh sequence changes.
  }, [filters, reload]);
  // Abort any detail request on unmount.
  useEffect(() => () => detailRequest.current?.abort(), []);
  // Cancel prior detail; store authorized DTO then native modal, errors separate.
  async function show(id: number) {
    detailRequest.current?.abort();
    const c = new AbortController();
    detailRequest.current = c;
    try {
      const x = await getDetail(id, c.signal);
      if (!c.signal.aborted) {
        setDetail(x);
        if (!dialog.current?.open) dialog.current?.showModal();
      }
    } catch {
      if (!c.signal.aborted) setError("Detail failed");
    }
  }
  // File input may be absent; Excel import refresh only on success, upload progress and stored id.
  async function fileAction(file: File | undefined, excel: boolean) {
    if (!file) return;
    setError("");
    try {
      if (excel) {
        const x = await importXlsx(file);
        setNotice("Imported " + x.imported);
        setReload((n) => n + 1);
      } else {
        const x = await uploadFile(file, undefined, (n) => setNotice("Upload " + n + "%"));
        setDoc(x.id);
        setNotice(x.status);
      }
    } catch {
      setError("Upload/import failed");
    }
  }
  // Separate authorized document and filtered XLSX download.
  async function download(excel: boolean) {
    try {
      if (excel) await exportXlsx(filters);
      else await downloadFile(doc);
    } catch {
      setError("Download failed");
    }
  }
  // Root semantic section and shared CSS scope.
  return (
    <section className="order-screen">
      <h2>Orders</h2>
      {/* Controlled input, event target.value string; reset page when filter changes. */}
      <div className="order-toolbar">
        <label>
          Search
          <input
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value, page: 1 }))}
          />
        </label>
        {/* Convert select string to number, stable option keys, reset page. */}
        <label>
          Size
          <select
            value={filters.size}
            onChange={(e) =>
              setFilters((f) => ({ ...f, size: Number(e.target.value), page: 1 }))
            }
          >
            {[10, 25, 50].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        {/* Keyboard-accessible width adjustment in pixels. */}
        <label>
          Customer width
          <input
            type="range"
            min="80"
            max="600"
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
          />
        </label>
        {/* Export all filtered rows via server, not current visible DOM. */}
        <button
          onClick={() => {
            void download(true);
          }}
        >
          Export XLSX
        </button>
        {/* FileList first item, reset input allows same file again. */}
        <label>
          Import XLSX
          <input
            type="file"
            accept=".xlsx"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              void fileAction(f, true);
            }}
          />
        </label>
        {/* Image/file upload (accept is advisory, backend validates). */}
        <label>
          Document
          <input
            type="file"
            accept=".png,.txt"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              void fileAction(f, false);
            }}
          />
        </label>
        {/* Button enabled only with returned object ID. */}
        <button
          disabled={!doc}
          onClick={() => {
            void download(false);
          }}
        >
          Download document
        </button>
      </div>
      {/* Live status/error visible to assistive technology. */}
      <p role="status">{loading ? "Loading" : notice}</p>
      <p role="alert" className="order-error">
        {error}
      </p>
      {/* Two-axis scroll, fixed column widths via colgroup and state. */}
      <div className="order-scroll">
        <table className="order-table">
          <colgroup>
            <col style={{ width: 90 }} />
            <col style={{ width }} />
            <col style={{ width: 150 }} />
            <col style={{ width: 150 }} />
            <col style={{ width: 100 }} />
          </colgroup>
          {/* Server sort toggle, pointer resize helper; range input keyboard alternative. */}
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">
                <button
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      sort: "customer",
                      direction:
                        f.sort === "customer" && f.direction === "asc" ? "desc" : "asc",
                      page: 1,
                    }))
                  }
                >
                  Customer
                </button>
                <span
                  className="order-resize"
                  aria-hidden="true"
                  onPointerDown={(e) =>
                    beginResize(e.nativeEvent, setWidth, width, e.currentTarget)
                  }
                />
              </th>
              <th scope="col">Day</th>
              <th scope="col">Amount</th>
              <th scope="col">Detail</th>
            </tr>
          </thead>
          {/* Stable id row keys, React escapes text, detail button uses id. */}
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td>
                <td title={row.customer}>{row.customer}</td>
                <td>{row.day}</td>
                <td>{row.amountMinor}</td>
                <td>
                  <button
                    onClick={() => {
                      void show(row.id);
                    }}
                  >
                    Open
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Server paging boundaries computed from total and size; disable while busy. */}
      <div className="order-pages">
        <button
          disabled={filters.page <= 1 || loading}
          onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
        >
          Previous
        </button>
        <span>
          {filters.page} / {Math.max(1, Math.ceil(total / filters.size))}
        </span>
        <button
          disabled={filters.page * filters.size >= total || loading}
          onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
        >
          Next
        </button>
      </div>
      {/* Native showModal manages background inert/Escape; form method dialog closes without HTTP submit. */}
      <dialog ref={dialog} className="order-detail" onClose={() => setDetail(null)}>
        <h3>Order details</h3>
        {detail && (
          <dl>
            <dt>Customer</dt>
            <dd>{detail.customer}</dd>
            <dt>Amount</dt>
            <dd>{detail.amountMinor}</dd>
          </dl>
        )}
        <form method="dialog">
          <button>Close</button>
        </form>
      </dialog>
      {/* Return JSX root. */}
    </section>
  );
  // End component.
}
