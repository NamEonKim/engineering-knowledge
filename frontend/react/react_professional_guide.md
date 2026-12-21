# React Frontend Professional Guide

[한국어](react_professional_guide.ko.md)

## Preserved full advanced guide

## React Senior Frontend Engineer Interview Guide

> A senior-level guide to React's component and rendering model, state and effects, performance, backend integration, strengths, trade-offs, and interview questions.

## 1. What React Is—and Is Not

React is a JavaScript library for building user interfaces from components. It provides the component model, rendering/reconciliation, state primitives, and integration points. Production applications commonly pair it with a framework or additional libraries for routing, server rendering, data loading/caching, forms, and build/deployment conventions. Those choices are part of the architecture, not features that should be assumed to come from React alone.

Senior candidates should distinguish:

- **React core:** components, props, state, context, hooks, rendering, Suspense-related primitives.
- **React DOM:** browser DOM rendering and hydration.
- **Application framework:** routing, server rendering, data loading, code splitting, server/client boundaries, deployment.
- **Data layer:** server-state cache, client-state store, API client, and persistence.

## 2. Component and Rendering Model

### Components as pure descriptions

A function component receives props and reads state/context to return a description of UI. Rendering should be a pure calculation: given the same inputs, it should not mutate external state or perform side effects. React's render/commit model separates calculating the next UI from applying necessary DOM changes. [Render and Commit](https://react.dev/learn/render-and-commit)

Senior implications:

- A component may render more than once. Render logic must therefore be idempotent and free of external side effects.
- A render is not equivalent to a DOM mutation. React can render and determine that the committed DOM need not change.
- Keep component state close to the UI that owns it; lift state only when multiple consumers need one source of truth.
- A component boundary is useful for ownership, reuse, testing, and scheduling—not just for reducing line count.

### Reconciliation, identity, and keys

React uses element type, position, and keys to decide whether state should be preserved or reset. List keys should be stable identifiers for the item, not array positions when the list can be reordered, filtered, or updated. Incorrect keys can cause local state to follow the wrong row or input. [Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state), [Rendering Lists](https://react.dev/learn/rendering-lists)

### State as a render snapshot

State setters schedule future renders; they do not mutate the state variable captured by the current render's event handlers. This explains stale closures and why functional updates are needed when the next value depends on the previous value. [State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)

```jsx
// DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
setCount(current => current + 1);
```

Store only state that cannot be derived from existing props/state. Duplicated derived state creates synchronization bugs. State updates should be immutable so React can observe changes reliably.

## 3. Hooks, Effects, and State Ownership

### Hooks and component invariants

Hooks must be called consistently at the top level of React components or custom hooks. Their call order associates hook state with a render position. Conditional calls or calls inside loops break that invariant.

Custom hooks share stateful logic, not one shared state instance. Calling the same custom hook in two components normally creates two independent hook instances unless the hook connects to shared state.

### Effects are for external synchronization

An Effect synchronizes a component with an external system: a subscription, browser API, imperative widget, or connection. It has a setup/cleanup lifecycle tied to its dependencies. Effects are not a general-purpose place to derive one state value from another or to respond to a user event that belongs in an event handler.

Common Effect problems:

- Missing dependencies create stale reads; unstable dependencies can cause repeated setup.
- Fetching directly in Effects can cause waterfalls, duplicate requests, race conditions, and missing cache/preload behavior. React's docs recommend framework-integrated fetching for modern applications where available. [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- Cleanup must unsubscribe, abort, or release the resource that setup acquired.
- Strict Mode in development can expose impure rendering and missing cleanup by exercising setup/cleanup behavior more aggressively.
- Effects do not run during server rendering.

For backend data, prefer the application's route/framework loader or a dedicated server-state library when it provides cache keys, deduplication, invalidation, retries, and request lifecycle handling. Keep transient UI state separate from cached server state.

### State categories

- **Local UI state:** open/closed, selected tab, draft input; usually component state.
- **Shared client state:** session UI, wizard state, cross-route preferences; context or a client-state store when justified.
- **Server state:** remote records with freshness, caching, pagination, and invalidation; query/cache layer or framework data API.
- **URL state:** navigable filters, search terms, pagination, and selected resource IDs; often belongs in route parameters/query strings.

## 4. Backend Integration Patterns

### Browser-to-backend request flow

```text
React UI
  → feature/data-access layer
  → fetch/HTTP client or framework loader/action
  → HTTPS API (REST, GraphQL, RPC gateway)
  → backend service
```

The browser should call an intentional API boundary; it should not connect directly to a production database or contain privileged service credentials.

### REST and GraphQL

- **REST:** resource-oriented endpoints, HTTP semantics, status codes, caching, pagination, and explicit request/response schemas.
- **GraphQL:** client-selected fields and a schema/query model can reduce over/under-fetching, but require query cost controls, authorization at resolver/data boundaries, and caching strategy.
- **BFF (Backend for Frontend):** a server-side boundary tailored to the UI can aggregate services, protect secrets, normalize responses, and manage sessions. It adds another deployable layer and must avoid becoming an unowned monolith.
- Use OpenAPI or a schema/code-generation workflow when generated types improve contract alignment. Generated types do not replace runtime validation of untrusted responses.

### Authentication and security

- Prefer a secure session cookie with `HttpOnly`, `Secure`, and an appropriate `SameSite` policy when the architecture supports it; understand CSRF defenses and cross-site deployment constraints.
- If using bearer tokens, define storage, lifetime, refresh, revocation, and XSS exposure deliberately. Do not put long-lived secrets in local storage by default.
- The backend remains the authority for authorization. Hiding a button in the UI is not access control.
- Configure CORS narrowly on the server; CORS is a browser policy, not authentication.
- Protect against CSRF for cookie-authenticated state changes, and against XSS through safe rendering, escaping, and Content Security Policy.
- Do not expose private environment variables or backend credentials in a client bundle. Server-only code and client code must be separated by the framework's boundary.

### Robust request lifecycle

- Model loading, success, empty, partial, and error states explicitly.
- Abort obsolete requests when navigation or user intent changes; ignore stale responses when cancellation is unavailable.
- Use timeouts and retries only for appropriate idempotent operations. Avoid retrying writes blindly.
- Make mutations idempotent when duplicate submission is possible; disable/guard repeated UI actions but enforce correctness on the server.
- Define pagination, sorting, filtering, and cache invalidation consistently with backend contracts.
- Handle `401` (authentication), `403` (authorization), validation failures, rate limits, and transient server errors differently.
- Correlate frontend errors with request IDs and backend traces without logging tokens or sensitive payloads.

## 5. Performance, Accessibility, and Production Quality

### Performance diagnosis

1. Measure user-visible metrics and route-level bundle size before changing code.
2. Identify whether the bottleneck is network, JavaScript execution, rendering, layout, image/font delivery, or backend latency.
3. Use browser performance tools, React Profiler, Web Vitals, and production telemetry.
4. Apply code splitting, image optimization, caching, and server rendering only where they address the measured problem.
5. Re-test slower devices and networks; average desktop results can hide poor tail experience.

Memoization (`memo`, `useMemo`, `useCallback`) is not a default performance strategy. It adds complexity and is useful when a measured render cost or referential identity contract justifies it.

### SSR, hydration, and React Server Components

These are related but distinct:

- **SSR:** HTML is rendered on a server for an initial response; the client may hydrate it to attach interactivity.
- **SSG:** HTML is generated ahead of time for content that can be known at build time.
- **React Server Components (RSC):** components rendered on the server that are not sent as client component code. They can access server-side data/resources, but cannot use client-only interactivity such as `useState`. Client Components provide interactivity and are marked according to the framework's conventions. RSC support depends on a framework/build integration; it is not simply a switch in any client-side React app. [React Server Components](https://react.dev/reference/rsc/server-components)

Senior concerns include hydration consistency, serializable boundaries, request-scoped data, cache isolation between users, error handling during streaming, and preventing secrets from crossing to the browser.

### Accessibility and quality

- Use semantic HTML, keyboard-operable interactions, visible focus, labels, and accessible names.
- Announce meaningful asynchronous updates and manage focus after navigation/dialog transitions.
- Test behavior with unit/component tests, integration tests, browser tests, and assistive technology checks.
- Prefer tests based on user-visible behavior over implementation details.

## 6. React Strengths and Trade-Offs

### Strengths

- Flexible component model and large ecosystem; can be adopted incrementally in existing applications.
- Strong mental model for declarative UI, composable components, and one-way data flow.
- Large talent pool, library ecosystem, tooling, and community knowledge.
- Works with multiple rendering strategies and server frameworks, including SSR/SSG and framework-integrated RSC.
- Good fit for highly interactive interfaces and product surfaces with evolving UI requirements.
- Custom hooks enable reusable stateful logic without requiring a class hierarchy.

### Trade-Offs

- React intentionally leaves important application choices to the team; routing, server data, forms, state, and conventions can fragment.
- Effect misuse, duplicated state, stale closures, and unstable keys are common sources of subtle bugs.
- Rendering and hydration behavior require a clear understanding of client/server boundaries.
- Ecosystem churn and multiple competing libraries can increase upgrade and maintenance cost.
- A framework choice may bind the project to particular routing, rendering, or deployment assumptions.
- Large client bundles or excessive hydration can undermine initial performance if not measured and controlled.

## 7. Senior-Level React Interview Questions

### Q1. When should state live in a component, context, URL, or server-state cache?

**Strong answer:** Choose based on ownership and lifetime. Keep ephemeral UI state local, put navigable/searchable state in the URL, use context for relatively stable cross-tree dependencies, use a client store for genuinely shared client state, and use a query/cache layer for remote state with freshness and invalidation. Avoid duplicating the same source of truth.

### Q2. Why can an Effect create a race condition?

**Strong answer:** An earlier request can complete after a later request and overwrite newer state. Abort the old request or guard commits with a request identity; use a data layer that handles cancellation, deduplication, and cache keys. Define what should happen on unmount, navigation, and retry.

### Q3. Explain a stale closure.

**Strong answer:** A callback captures values from the render in which it was created. If asynchronous work later reads those captured values, it may act on outdated state. Use functional state updates, correct dependencies, or a deliberate ref/event abstraction depending on the intended semantics. Do not silence dependency warnings without understanding the lifecycle.

### Q4. How do keys affect UI correctness?

**Strong answer:** Keys identify siblings across renders so React can preserve or reset component state with the right logical item. Stable entity IDs are preferred for mutable lists. Index keys are only safe when order and membership never change and local item state is irrelevant.

### Q5. How would you reduce a slow route's interaction time?

**Strong answer:** Profile first. Separate server latency from bundle and main-thread time; inspect route chunks, long tasks, images/fonts, hydration, and render work. Consider server rendering or static generation if first content/SEO benefits, reduce unused JavaScript, split heavy components, cache data, and verify on low-end devices. Confirm backend timings separately.

### Q6. How do you protect an API-backed UI from duplicate submissions?

**Strong answer:** Prevent accidental repeated interaction in the UI, show pending state, use an idempotency key for operations that must not duplicate, and enforce idempotency/uniqueness on the backend. UI-level button disabling alone is not a correctness boundary.

### Q7. What changes when using Server Components?

**Strong answer:** The component tree has server/client execution boundaries. Server Components can access server-side resources and do not ship as client component code; interactive state and browser APIs belong in Client Components. Props crossing the boundary must be supported/serializable by the framework protocol. Protect request isolation, cache keys, and secrets; understand the framework's data and deployment model.

### Q8. How do you test frontend/backend integration?

**Strong answer:** Test data-access behavior against an API contract, add integration tests against a representative backend or controlled test server, and exercise browser flows for auth, errors, loading, pagination, and mutation retries. Keep contract drift visible with schema/code generation or contract tests. Never substitute frontend mocks for all backend integration evidence.

## 8. Interview Preparation Checklist

- Explain a production frontend performance investigation using measured evidence.
- Describe a state ownership decision and how you avoided multiple sources of truth.
- Give an example of a race/cancellation bug and its fix.
- Explain SSR/hydration or server/client boundaries used by your framework.
- Describe how authentication, authorization, CSRF, CORS, and token/session handling fit together.
- Explain how you coordinate frontend and backend schema evolution.
- Discuss accessibility as a product requirement, not a final polish task.
- Be clear which behaviors come from React itself and which come from the chosen framework or data library.

## References

- [React: Thinking in React](https://react.dev/learn/thinking-in-react)
- [React: Render and Commit](https://react.dev/learn/render-and-commit)
- [React: State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [React: Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)
- [React: Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [React: Server Components](https://react.dev/reference/rsc/server-components)

---

*Prepared as a senior interview study guide. Confirm current behavior against the React version and application framework used by the target team.*

## Installation, development, adoption and operational failure modes

**Representative failure mode:** hydration mismatch or repeated effects

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check versions and environment contract |
| Development/integration and diagnosis | inspect warning, profiler and duplicate network requests |
| Mitigation and recovery | align rendering, clean up effects and make requests idempotent |
| Exit and acceptance | verify SSR, navigation, StrictMode and production build |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)

## React professional — state, forms and HTTP screens

Use npm create vite@latest (React TypeScript), install approved UI library e.g. @mui/material with emotion dependencies. React core has no grid kit. Controlled input value/onChange, component props/children, useState, useMemo only for costly derived computation, useEffect for external lifecycle. Stable list key, immutable setState, label and error feedback. Share server state through query library if appropriate; avoid duplicate caches. MUI DataGrid server pagination, AG Grid, TanStack Table; Recharts/Chart.js. API request cancelled on effect cleanup; report status polling should stop on unmount. Failed request shows retry, not empty success. StrictMode development repeats setup/cleanup; avoid mutation-on-mount.

### Implementation example

```tsx
// DOC: Import or declare the named module, namespace or standard-library dependency.
import {useEffect,useState} from "react";
// DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
type Row={id:number;amountMinor:number};
// DOC: Function signature declares inputs and return type/behavior; invocation runs body.
export default function Orders(){
 // DOC: Initialize ordered collection of order data with declared element shape.
 const [q,setQ]=useState(""), [rows,setRows]=useState<Row[]>([]);
 // DOC: Initialize reactive state/control; framework schedules updates.
 const [error,setError]=useState(""), [loading,setLoading]=useState(false);
 // DOC: Page/update lifecycle: schedule or observe async data and clean up.
 useEffect(()=>{
   // DOC: Own asynchronous lifetime; cancel/close stale requests on update or exit.
   const c=new AbortController(); setLoading(true); setError("");
   // DOC: Page/update lifecycle: schedule or observe async data and clean up.
   const timer=setTimeout(async()=>{
     // DOC: Establish exception handling or guaranteed cleanup boundary.
     try {
       // DOC: Issue asynchronous HTTP request with endpoint and optional cancellation/timeout.
       const r=await fetch("/api/orders?"+new URLSearchParams({q}),{signal:c.signal});
       // DOC: Check HTTP or async error before exposing result to user.
       if(!r.ok) throw new Error("HTTP "+r.status);
       // DOC: Parse wire JSON into application data; runtime validate shape.
       const body=await r.json(); if(!c.signal.aborted) setRows(body.items);
     // DOC: Check HTTP or async error before exposing result to user.
     }catch(e){if(!c.signal.aborted) setError("Request failed");}
     // DOC: Establish exception handling or guaranteed cleanup boundary.
     finally{if(!c.signal.aborted) setLoading(false);}
   // DOC: Close the current class, function or expression scope.
   },300);
   // DOC: Own asynchronous lifetime; cancel/close stale requests on update or exit.
   return ()=>{clearTimeout(timer);c.abort();};
 // DOC: Close the current class, function or expression scope.
 },[q]);
 // DOC: Return computed result or response to caller.
 return <><label>Search<input value={q} onChange={e=>setQ(e.target.value)}/></label>
 {/* DOC: Render the corresponding template node and bind its declared value/event. */}
 <p role="status">{loading?"Loading":error}</p>
 {/* DOC: Render the corresponding template node and bind its declared value/event. */}
 <table><thead><tr><th>ID</th><th>Minor amount</th></tr></thead><tbody>
 {/* DOC: Transform/filter collection via callback; avoid mutation of input while iterating. */}
 {rows.map(row=><tr key={row.id}><td>{row.id}</td><td>{row.amountMinor}</td></tr>)}
 {/* DOC: Render the corresponding template node and bind its declared value/event. */}
 </tbody></table></>;
// DOC: Close the current class, function or expression scope.
}
```

### Official resources

- https://react.dev/learn
- https://mui.com/x/react-data-grid/


## Search, paging, detail, upload/download and XLSX with TypeScript Axios

Install axios using the approved locked version. Copy to src/shared/api/screenApi.ts. Demo API: GET /api/orders?page=1&size=25&q=...&sort=id&direction=asc, GET /api/orders/{id}; POST /api/documents multipart file; GET /api/documents/{id}/content; GET /api/orders/export (all filtered records, bounded); POST /api/orders/import multipart XLSX. In production server validates all parameters and session; use CSRF token header for cookie-authenticated writes. Demo never sends secrets.

```typescript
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
```




## Responsive grid CSS: two-axis scrolling, modal, columns

Put in src/shared/styles/grid.css. Import once in app shell or feature entry. Scope selectors to .order-screen, use CSS custom properties/tokens and CSS modules or Angular encapsulation rather than global table/* resets. Vue scoped CSS covers local selectors; shared global stylesheet intentionally imported. Flutter uses ThemeData/BoxConstraints rather than CSS.

```css
/* CSS custom properties, grid layout, min-width allows shrinking inside flex/grid parents. */
.order-screen {
  --gap: 12px;
  --border: #cbd5e1;
  color: #1f2937;
  display: grid;
  gap: var(--gap);
  min-width: 0;
}
/* Flex toolbar wraps controls for narrow screens. */
.order-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--gap);
}
/* Inherit font and control padding; labels remain visible. */
.order-toolbar input,
.order-toolbar select,
.order-toolbar button {
  font: inherit;
  padding: 8px;
}
/* One scroll container provides both horizontal/vertical bars when content overflows. */
.order-scroll {
  max-height: 440px;
  max-width: 100%;
  overflow: auto;
  border: 1px solid var(--border);
}
/* Fixed layout honors colgroup widths, min-width triggers horizontal scrolling. */
.order-table {
  width: 100%;
  min-width: 680px;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
}
/* Cell formatting and ellipsis; expose full content in detail view/title. */
.order-table th,
.order-table td {
  padding: 10px;
  border-bottom: 1px solid var(--border);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: left;
}
/* Sticky header within scroll container; opaque background. */
.order-table th {
  position: sticky;
  top: 0;
  background: #f1f5f9;
  z-index: 1;
}
/* Sticky element also anchors absolute resize handle position. */
.order-table th {
  position: sticky;
}
/* Handle on header edge, pointer drag, no touch scroll capture on handle. */
.order-resize {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 10px;
  cursor: col-resize;
  touch-action: none;
}
/* Keyboard-visible focus, avoid outline removal. */
.order-table button:focus-visible,
.order-toolbar button:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}
/* Pagination controls responsive wrapping. */
.order-pages {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
/* Native dialog max size responsive to viewport. */
.order-detail {
  max-width: min(92vw, 560px);
  padding: 24px;
  border: 1px solid var(--border);
  border-radius: 8px;
}
/* Modal backdrop dimming; native showModal handles inert background. */
.order-detail::backdrop {
  background: rgb(0 0 0 / 45%);
}
/* High contrast error; text and role alert, not color alone. */
.order-error {
  color: #991b1b;
}
/* Small viewport adjust controls and table height; preserve column scroll. */
@media (max-width: 600px) {
  .order-toolbar {
    align-items: stretch;
  }
  .order-scroll {
    max-height: 360px;
  }
}
```

Keyboard resize alternative: provide range input for column width in every example; pointer handle is enhancement. Use semantic table header and explicit labels. Large datasets: server pagination and row virtualization if framework grid supports it.


## React TypeScript enterprise orders screen — all controls wired

Vite React-TS: create from approved template, npm install axios; put shared screenApi.ts and grid.css in src/shared. Feature src/features/orders/Orders.tsx. In development proxy /api to localhost:8765 without CORS; production same origin gateway. This native semantic table is dependency-light; for MUI DataGrid use paginationMode="server", rowCount, paginationModel zero-based converted to API page+1. React UI example requires frontend build/browser verification.

```tsx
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
```




## Enterprise grid, chart and UI component ecosystems



### Implementing a table and chart
Define column schema (field/title/type/format/editor), stable row key, empty/loading/error, page size cap, row selection, sort and filter. Client-side mode for bounded dataset; server-side grid for large/permission-filtered datasets. Use virtual scrolling only for DOM cost, not network size. Grouping and pivot may require commercial features. Export all matching rows by async server job, not visible DOM. Accessible grid keyboard/focus/screen-reader, responsive width and column labels.

Example server pagination contract: GET /api/orders?page=1&size=25&sort=created_at&direction=desc returns items, total. For large changing data adopt keyset cursor including unique tie-breaker (created_at,id). Total counts may be expensive; do not claim exact if approximate. Chart endpoint GET /api/orders/summary?from=2026-01-01&to=2026-02-01 returns daily bucket, count and amountMinor; from inclusive/to exclusive. Server aggregates in requested business timezone, zero-fill missing dates explicitly, chart blanks mean unknown not zero. Line trend, bar comparison, stacked composition; avoid pie with many groups. Chart disposal/resize and downsampling.

### Failure handling
Wrong totals: inspect filters/auth conditions and shared API contract; duplicated pages: stable sort and cursor; slow grid: profile DOM and DB separately, query indexes and explain; chart shifts: timezone/bucket; stale request: cancel and generation guard; memory leak: destroy widget, observer and subscriptions. Validate accessibility and exports with same permission filters.




## Document upload, download, report generation and API/DB integration



### Architecture and choices
Web/mobile file picker → FormData or signed upload → API authorization → quarantine object store → checksum/antivirus → metadata transaction → READY → authorized stream or short-lived signed download. Large files use multipart/resumable uploads with part checksums, expiry and cleanup. Store bytes in object storage (small bounded BLOBs may suit transactional requirements); metadata in DB. Never trust filenames, extensions, MIME or client tenant ID. Authorize every object access, sanitize file name and serve untrusted content as attachment. Prevent path traversal, zip bombs, macro malware, SVG active content, CSV formula injection. Audit actor/action/object; no sensitive bytes in logs.

### HTTP contract
| Method/path | Input | Output |
|---|---|---|
| POST /api/documents | multipart file + title, Idempotency-Key | 202: id,status=QUARANTINED |
| GET /api/documents/{id} | authorized principal | metadata, status |
| GET /api/documents/{id}/content | authorized principal, optional Range | 200/206 stream, Content-Type, Content-Disposition |
| DELETE /api/documents/{id} | permission, version | 204 or 409 retention/conflict |
| POST /api/reports | allowed filters, format CSV/XLSX/PDF | 202 job id |
| GET /api/reports/{id} | job owner or permitted role | QUEUED/RUNNING/READY/FAILED |
| GET /api/orders | page,size,sort,direction,q | items,total |
| GET /api/orders/summary | from,to,timezone | grouped items |

State machine: quarantine→scan→ready or rejected; report queued→running→ready/failed, cancellation and retention. Upload idempotency is tenant+key with request fingerprint; same key/different payload conflict. Object store commit and SQL commit not atomic; outbox reconciliation repairs dangling objects/rows. Download Range support only if implemented with correct Content-Range. Stream chunks and set length when known; avoid reading whole file into heap. Protect report jobs with quota, concurrency and export snapshot. Stale reports visibly timestamped. PDF via controlled templates, no arbitrary remote URLs; XLSX via Apache POI/openpyxl or streaming writer, escape formula-capable input; CSV quote using library.

### Backend and DB options
Spring MultipartFile + service + MyBatis mapper/JPA repository; stream InputStream to quarantine, not getBytes for unbounded data. JDBC/JPA native SQL for database-specific aggregation, DTO projections for reads; use @Version or UPDATE WHERE version. Node multipart streaming e.g. busboy + pg; Python FastAPI UploadFile and SQLAlchemy bound params; ASP.NET Core IFormFile with size limits + EF Core; Go multipart reader + database/sql. Set gateway and application body limits, object permissions, async worker timeouts. Use tenant from authenticated identity. No browser direct database access.

Database schema:


### Implementation example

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


### Official resources

- https://swagger.io/specification/
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Disposition
- https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html


### Failure handling and acceptance

413 compare gateway/app limits; 415 examine supported formats and actual signature; 429 quota; long scan wait worker backlog/DLQ; 403/404 per-object tenant/role; partial download Content-Length/Range/proxy timeout; orphan metadata outbox reconciliation; report totals snapshot/timezone/filters. Use synthetic files; test cross-tenant access, duplicate request, retention, huge memory use, network interruption, malicious input and CSV formulas, accessibility. Verify checksums before closure.

### OpenAPI and Swagger UI

Store contract in `openapi.yaml`, publish Swagger UI internally, generate TypeScript/Java client from the pinned schema and run compatibility checks in CI. Swagger UI Try it out uses the caller's test credentials; disable against production mutations or restrict by RBAC. A minimal multipart contract:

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

Map API problem responses (RFC 9457) to field-level UI messages, keep trace ID, test 202 and 409 as distinct states. API versioning is independent of frontend release; add optional fields before requiring them.


## Enterprise screen events: page entry, menu, search and dashboard

Separate route/filter state, data lifecycle, selection, UI-only state and business actions. On page entry parse route ID and URL filter, fetch authorized data, initialize widgets once; on exit cancel requests/timers/listeners/chart. Menu Operations → Orders → Detail: stable IDs, parentId, route and permission key; 2–3 visible levels, breadcrumb, keyboard navigation, collapse and deep-link. Reject menu cycles/orphans; menu visibility is not API authorization.

Local API: GET /api/search?q=Kim&customer=Kim&customer=Lee&start=2026-01-01&end=2026-01-31&page=1&size=25&sort=id&direction=asc&mode=sql. Repeated customer params represent multi-select; dates ISO inclusive business dates in lab. Response items,total,series (day,count,amountMinor),mode. Chart and count use ALL authorized matching rows, not current page. Elastic/vector/hybrid return 501 in lab until provisioned; never fake results.

- SQL exact/prefix: bound tenant and filters, composite B-tree tenant/customer/id or tenant/day/id; prefix collation/index compatibility; contains can scan, consider PostgreSQL trigram/FTS and measure EXPLAIN, p95, count cost.
- Elasticsearch: server bool.filter tenant/date + multi_match fields, analyzer/mapping for Korean, refresh lag, PIT + search_after deep paging; no index credentials in browser.
- Vector DB: backend embed query with same model/dimension and metric; topK and tenant metadata filtering; return ranked hits, score and source; not SQL total.
- Hybrid: combine lexical and vector ranks (RRF), bounded topK plus reranking, tenant filter on both paths; explicit deadline/degraded mode.
- Autocomplete: minimum length, IME guard, debounce 250–400ms, abort+epoch, cache by tenant/filter/version, invalidate on writes. Indexed SQL, Elastic cursor and vector topK have different paging semantics.
- Dashboard: KPI cards from aggregate API, bar comparisons, line trends, chart click updates filter, independent errors/loading, timezone and snapshot timestamp; never sum current DOM page. ResizeObserver or framework size hooks, scroll throttle, virtualization, chart point caps, accessible keyboard and labels.
- Report: POST /api/reports → 202 job id, GET /api/reports/{id} poll with backoff until READY, cancel on exit, authorized binary URL. Preserve common filter model, metadata and audit; private bucket and no browser DB credentials.
Official: https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-multi-match-query · https://www.elastic.co/docs/reference/query-languages/querydsl



Use React Router for page entry and nested routes (loader/useParams/useSearchParams), MUI X DataGrid for remote grid (install @mui/x-data-grid @mui/material @emotion/react @emotion/styled), Chart.js + React ref or Recharts. The component below uses a local SQL result API; useEffect aborts on change/unmount. MUI columns/resizing and virtualization depend on chosen edition.


### React typed event component and chart lifecycle

```typescript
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
```


### Event verification checklist

Page entry and exit; rapid route switching; click/double-click; pointerdown/move/up/cancel; Enter/Escape/Tab and focus/blur; compositionstart/end (Korean IME); input/change/submit/reset; checkbox and multi-select; dropdown and combo; date range invalid/empty; pagination first/last; sort ascending/descending; resize min/max; horizontal/vertical scroll and virtualization; loading/error/empty/stale; chart drill-down and resize; upload progress/cancel; download; import/export; dashboard totals and consistent tenant. UI E2E framework/runtime not assumed by API unit tests.


### React Router nested menu and input event methods

```typescript
// Routing primitives, nested Outlet and typed params.
import { Link, Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
// Hooks and event type imports.
import React, { useEffect, useState } from "react";
// Recursive menu model.
type Menu = {
  id: string;
  label: string;
  path?: string;
  permission?: string;
  children?: Menu[];
};
// Component props include validated tree and permission set.
function MenuBranch({ nodes, permissions }: { nodes: Menu[]; permissions: Set<string> }) {
  // Recursive nested links with stable key and conditional authorization UI.
  return React.createElement(
    "ul",
    null,
    ...nodes
      .filter((n) => !n.permission || permissions.has(n.permission))
      .map((n) =>
        React.createElement(
          "li",
          { key: n.id },
          n.path
            ? React.createElement(Link, { to: n.path }, n.label)
            : React.createElement(
                "details",
                null,
                React.createElement("summary", null, n.label),
                React.createElement(MenuBranch, { nodes: n.children ?? [], permissions }),
              ),
        ),
      ),
  );
  // End menu component.
}
// Route component page entry example.
function OrderRoute() {
  // URL dynamic parameter; validate before API use.
  const { id } = useParams();
  // Current location pathname/search.
  const location = useLocation();
  // Programmatic navigation callback.
  const navigate = useNavigate();
  // Controlled input state.
  const [value, setValue] = useState("");
  // Route parameter change cancels previous detail request.
  useEffect(() => {
    const controller = new AbortController();
    /* Fetch detail using validated id and controller.signal. */ return () =>
      controller.abort();
  }, [id]);
  // Keyboard event key and clear action.
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") setValue("");
  };
  // Focus event target allows select all text.
  const onFocus = (e: React.FocusEvent<HTMLInputElement>) => e.currentTarget.select();
  // Blur normalizes final field value.
  const onBlur = (e: React.FocusEvent<HTMLInputElement>) =>
    setValue(e.currentTarget.value.trim());
  // Back button, route breadcrumb, controlled events and child outlet.
  return React.createElement(
    "section",
    null,
    React.createElement("button", { onClick: () => navigate(-1) }, "Back"),
    React.createElement("p", null, location.pathname),
    React.createElement("input", {
      value,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValue(e.currentTarget.value),
      onKeyDown: onKey,
      onFocus,
      onBlur,
    }),
    React.createElement(Outlet),
  );
  // End route component.
}
```


## Report button, asynchronous job status and XLSX download lab

Start `hands-on-labs/professional-screen/server.py`. POST /api/reports captures all authorized matching rows (up to 1,000), returns 202 and an ID; GET /api/reports/{id} returns QUEUED/RUNNING/READY/FAILED. Only READY permits a binary GET /api/reports/{id}/content. Reuse the same Idempotency-Key for the same filter snapshot after an ambiguous failure; a changed request with that key returns 409. Stop local HTTP/polling on navigation without claiming to cancel the server job. This local XLSX-only lab retains at most 16 jobs in process memory and loses them on restart. CSV/PDF, durable workers, real identity/authorization and retention require production integration. Never silently replace external search results with a SQL export.

### Report API class, DTOs and polling method

Place the following file beside the consuming component.
`report-client.ts`

```typescript
// Report request DTO accepts explicit filters only; tenant is server-derived.
export type ReportFilters = {
  format: "XLSX";
  q: string;
  customers?: string[];
  start?: string;
  end?: string;
  sort?: "id" | "customer" | "day" | "amountMinor";
  direction?: "asc" | "desc";
};
// Poll response DTO; READY is the only downloadable state.
export type ReportStatus = "QUEUED" | "RUNNING" | "READY" | "FAILED";
type Job = { id: string; status: ReportStatus };

// Runtime validation at the HTTP boundary, not merely a TypeScript cast.
function parseJob(value: unknown): Job {
  if (!value || typeof value !== "object")
    throw new Error("Invalid job response");
  const job = value as Record<string, unknown>;
  // Reject unexpected IDs and statuses before constructing an API path.
  if (
    typeof job.id !== "string" ||
    !/^[0-9a-f-]{36}$/.test(job.id) ||
    !["QUEUED", "RUNNING", "READY", "FAILED"].includes(String(job.status))
  ) {
    throw new Error("Invalid job response");
  }
  return { id: job.id, status: job.status as ReportStatus };
}

// Request helper propagates HTTP errors; credentials remain same-origin.
async function json(path: string, init: RequestInit): Promise<unknown> {
  const response = await fetch(path, { credentials: "same-origin", ...init });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}

// Abort-aware delay: remove listener whether the timer fires or is cancelled.
function wait(ms: number, signal: AbortSignal): Promise<void> {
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
  async createAndWait(
    filters: ReportFilters,
    idempotencyKey: string,
    signal: AbortSignal,
    onStatus: (status: ReportStatus) => void,
  ): Promise<string> {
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
export function downloadReport(path: string): void {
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
### Framework component and registration
`ReportButton.tsx`

```tsx
import { useEffect, useRef, useState } from "react";
import {
  ReportClient,
  downloadReport,
  type ReportFilters,
} from "./report-client";

// Component receives the current filter snapshot; never gets tenant credentials.
export function ReportButton({ filters }: { filters: ReportFilters }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  // Mutable request and retry identity do not trigger extra renders.
  const active = useRef<AbortController | null>(null);
  const retry = useRef({ fingerprint: "", key: "" });
  // Unmount stops only local waiting/network, not the accepted server job.
  useEffect(() => () => active.current?.abort(), []);

  async function start() {
    if (active.current) return;
    // Deeply copy JSON DTO before async work; later form edits are separate.
    const fingerprint = JSON.stringify(filters);
    if (retry.current.fingerprint !== fingerprint || !retry.current.key) {
      retry.current = { fingerprint, key: crypto.randomUUID() };
    }
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    try {
      const path = await new ReportClient().createAndWait(
        JSON.parse(fingerprint) as ReportFilters,
        retry.current.key,
        controller.signal,
        (state) => {
          if (!controller.signal.aborted) setStatus(state);
        },
      );
      if (!controller.signal.aborted) {
        downloadReport(path);
        retry.current.key = "";
        setStatus("Report downloaded");
      }
    } catch {
      if (!controller.signal.aborted) setStatus("Report failed; retry safely");
    } finally {
      if (active.current === controller) {
        active.current = null;
        if (!controller.signal.aborted) setBusy(false);
      }
    }
  }

  // Ref reset permits a later retry with the same key after explicit cancel.
  function stop() {
    active.current?.abort();
    active.current = null;
    setBusy(false);
    setStatus("Stopped waiting; server job may continue");
  }

  return (
    <section>
      {/* Separate report busy state from grid loading. */}
      <button disabled={busy} onClick={() => void start()}>
        Generate report
      </button>
      <button disabled={!busy} onClick={stop}>
        Stop waiting
      </button>
      <output aria-live="polite">{status}</output>
    </section>
  );
}
```

```tsx
// Import the report button inside the order screen component.
import { ReportButton } from "./ReportButton";
// Pass selected filters independently of page and page size.
<ReportButton filters={{ format: "XLSX", q, customers, start, end }} />
```

Acceptance: test queued/running/success/failure, retry identity, unmount, tenant isolation and downloaded workbook contents. Flutter SDK build and platform file-saving require separate verification.


### SQL / Elasticsearch / Vector DB search adapter integration

The screen sends the existing mode parameter; the authenticated API server chooses the adapter. SQL binds values and uses indexes; Elasticsearch uses text/keyword/date mapping plus tenant/date filters; the vector service embeds server-side and filters tenant payload before ranking. In production send the assembled Elasticsearch JSON from a trusted backend endpoint/service identity, and encode PIT + search_after in a signed server-owned cursor. The Qdrant example runs against a real in-memory collection with fixed synthetic vectors. Hybrid uses reciprocal-rank fusion, then hydrates and reauthorizes IDs in the source database. No external Elasticsearch cluster or embedding API is configured in this lab; the screen API returns 501 for those unconfigured modes. Do not equate vector top-k or approximate totals with exact SQL counts.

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
