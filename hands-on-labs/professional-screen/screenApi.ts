// Import default axios client from project dependency.
import axios from "axios";
// Shared response DTO, safe integer amount in minor currency units.
export type Order = { id: number; customer: string; day: string; amountMinor: number };
// Allowed fields, one-based page, typed sort enum; runtime validation remains server's job.
export type Filters = {
  page: number;
  size: number;
  q: string;
  sort: "id" | "customer" | "day" | "amountMinor";
  direction: "asc" | "desc";
};
// Envelope total before pagination.
export type PageResult = { items: Order[]; total: number };
// Default request values; clone when updating state.
export const initialFilters: Filters = {
  page: 1,
  size: 25,
  q: "",
  sort: "id",
  direction: "asc",
};
// Axios instance relative base, 15-second timeout ms and accept JSON; no browser secrets.
const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: { Accept: "application/json" },
});
// Optional AbortSignal enables cancellation; promise resolves DTO.
export async function getPage(filters: Filters, signal?: AbortSignal): Promise<PageResult> {
  // GET second argument config; params encoded as URL query, signal forwarded.
  const res = await api.get<PageResult>("/orders", { params: filters, signal });
  // Do runtime validation, TS generic alone does not validate HTTP payload.
  if (
    !Array.isArray(res.data.items) ||
    !Number.isSafeInteger(res.data.total) ||
    res.data.total < 0 ||
    !res.data.items.every(isOrder)
  )
    throw new Error("invalid response");
  // Return data, not entire AxiosResponse.
  return res.data;
  // End page function.
}
// Type predicate narrows unknown after shape checks.
function isOrder(v: unknown): v is Order {
  // Exclude null and primitives.
  if (typeof v !== "object" || v === null) return false;
  // Access unknown values without any assertion to actual DTO.
  const x = v as Record<string, unknown>;
  // Validate all required wire fields before use.
  return (
    typeof x.id === "number" &&
    Number.isSafeInteger(x.id) &&
    typeof x.customer === "string" &&
    typeof x.day === "string" &&
    typeof x.amountMinor === "number" &&
    Number.isSafeInteger(x.amountMinor)
  );
  // End validator.
}
// Accept numeric order id and optional cancellation.
export async function getDetail(id: number, signal?: AbortSignal): Promise<Order> {
  // Reject invalid id locally; server authorizes object.
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("id");
  // GET detail with cancellation; unknown response.
  const { data } = await api.get<unknown>("/orders/" + id, { signal });
  // Validate then narrow returned type.
  if (!isOrder(data)) throw new Error("invalid detail");
  return data;
  // End detail.
}
// Browser File object, helper constructs multipart form.
function form(file: File) {
  // Demo maximum 1 MiB; server independently enforces.
  if (file.size < 1 || file.size > 1024 * 1024) throw new Error("demo file limit");
  // append field name, bytes and filename; browser boundary automatic.
  const fd = new FormData();
  fd.append("file", file, file.name);
  return fd;
  // End multipart helper.
}
// Optional progress callback and abort signal arguments.
export async function uploadFile(
  file: File,
  signal?: AbortSignal,
  onProgress?: (percent: number) => void,
) {
  // POST data FormData, config progress uses loaded/total bytes if known.
  const res = await api.post<{ id: string; status: string }>("/documents", form(file), {
    signal,
    onUploadProgress: (e) => {
      if (e.total) onProgress?.(Math.round((e.loaded / e.total) * 100));
    },
  });
  // Check returned document identifier; production poll quarantine state.
  if (typeof res.data.id !== "string") throw new Error("invalid document");
  return res.data;
  // End upload.
}
// Bounded download as browser Blob plus safe fixed name.
function saveBlob(blob: Blob, filename: string) {
  // Temporary local object URL, not remote URL.
  const url = URL.createObjectURL(blob);
  // Create, start attachment download and remove temporary DOM element.
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  // Revoke after browser initiates download to free blob reference.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  // End download helper.
}
// Document id is metadata key, not filesystem path.
export async function downloadFile(id: string) {
  // Encode ID path component; blob responseType avoids JSON parsing.
  const r = await api.get("/documents/" + encodeURIComponent(id) + "/content", {
    responseType: "blob",
  });
  // Safe fixed default filename, production may parse validated Content-Disposition.
  saveBlob(r.data, "document");
  // End download.
}
// Export filtered query, server selects all bounded matching records.
export async function exportXlsx(filters: Filters) {
  // GET export; response bytes XLSX; server defines export limit.
  const r = await api.get("/orders/export", { params: filters, responseType: "blob" });
  // Download actual XLSX not renamed CSV.
  saveBlob(r.data, "orders.xlsx");
  // End export.
}
// Import selected workbook; frontend extension check is UX only.
export async function importXlsx(file: File) {
  // Reject obvious mismatch early, backend validates contents and formulas.
  if (!file.name.toLowerCase().endsWith(".xlsx")) throw new Error("XLSX required");
  // POST workbook file; server validates rows transactionally.
  const { data } = await api.post<{ imported: number }>("/orders/import", form(file));
  // Return imported count to UI; refresh only on success.
  return data;
  // End import.
}
// Pointer event, callback setter and current width in pixels.
export function beginResize(
  e: PointerEvent,
  onWidth: (width: number) => void,
  current: number,
  element?: HTMLElement,
) {
  // Capture pointer so horizontal drag continues outside handle.
  const target = element ?? (e.currentTarget as HTMLElement);
  const start = e.clientX;
  target.setPointerCapture(e.pointerId);
  // Clamp width 80–600 pixels and pass next width.
  const move = (p: PointerEvent) =>
    onWidth(Math.max(80, Math.min(600, current + p.clientX - start)));
  // Remove handlers at end/cancel; no leaked listeners.
  const end = () => {
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerup", end);
    target.removeEventListener("pointercancel", end);
  };
  // Register pointer lifecycle, release capture happens on pointerup/cancel.
  target.addEventListener("pointermove", move);
  target.addEventListener("pointerup", end);
  target.addEventListener("pointercancel", end);
  // End resize helper.
}
