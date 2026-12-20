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
import {useEffect,useState} from "react";
type Row={id:number;amountMinor:number};
export default function Orders(){
 const [q,setQ]=useState(""), [rows,setRows]=useState<Row[]>([]);
 const [error,setError]=useState(""), [loading,setLoading]=useState(false);
 useEffect(()=>{
   const c=new AbortController(); setLoading(true); setError("");
   const timer=setTimeout(async()=>{
     try {
       const r=await fetch("/api/orders?"+new URLSearchParams({q}),{signal:c.signal});
       if(!r.ok) throw new Error("HTTP "+r.status);
       const body=await r.json(); if(!c.signal.aborted) setRows(body.items);
     }catch(e){if(!c.signal.aborted) setError("Request failed");}
     finally{if(!c.signal.aborted) setLoading(false);}
   },300);
   return ()=>{clearTimeout(timer);c.abort();};
 },[q]);
 return <><label>Search<input value={q} onChange={e=>setQ(e.target.value)}/></label>
 <p role="status">{loading?"Loading":error}</p>
 <table><thead><tr><th>ID</th><th>Minor amount</th></tr></thead><tbody>
 {rows.map(row=><tr key={row.id}><td>{row.id}</td><td>{row.amountMinor}</td></tr>)}
 </tbody></table></>;
}
```

### Official resources

- https://react.dev/learn
- https://mui.com/x/react-data-grid/


## Search, paging, detail, upload/download and XLSX with TypeScript Axios

Install axios using the approved locked version. Copy to src/shared/api/screenApi.ts. Demo API: GET /api/orders?page=1&size=25&q=...&sort=id&direction=asc, GET /api/orders/{id}; POST /api/documents multipart file; GET /api/documents/{id}/content; GET /api/orders/export (all filtered records, bounded); POST /api/orders/import multipart XLSX. In production server validates all parameters and session; use CSRF token header for cookie-authenticated writes. Demo never sends secrets.

```typescript
import axios from "axios";
export type Order={id:number;customer:string;day:string;amountMinor:number};
export type Filters={page:number;size:number;q:string;sort:"id"|"customer"|"day"|"amountMinor";direction:"asc"|"desc"};
export type PageResult={items:Order[];total:number};
export const initialFilters:Filters={page:1,size:25,q:"",sort:"id",direction:"asc"};
const api=axios.create({baseURL:"/api",timeout:15000,headers:{Accept:"application/json"}});
export async function getPage(filters:Filters,signal?:AbortSignal):Promise<PageResult>{
 const res=await api.get<PageResult>("/orders",{params:filters,signal});
 if(!Array.isArray(res.data.items)||!Number.isSafeInteger(res.data.total)||res.data.total<0||!res.data.items.every(isOrder))throw new Error("invalid response");
 return res.data;
}
function isOrder(v:unknown):v is Order {
 if(typeof v!=="object"||v===null)return false;
 const x=v as Record<string,unknown>;
 return typeof x.id==="number"&&Number.isSafeInteger(x.id)&&typeof x.customer==="string"&&typeof x.day==="string"&&typeof x.amountMinor==="number"&&Number.isSafeInteger(x.amountMinor);
}
export async function getDetail(id:number,signal?:AbortSignal):Promise<Order>{
 if(!Number.isSafeInteger(id)||id<1)throw new Error("id");
 const {data}=await api.get<unknown>("/orders/"+id,{signal});
 if(!isOrder(data))throw new Error("invalid detail");return data;
}
function form(file:File){
 if(file.size<1||file.size>1024*1024)throw new Error("demo file limit");
 const fd=new FormData();fd.append("file",file,file.name);return fd;
}
export async function uploadFile(file:File,signal?:AbortSignal,onProgress?:(percent:number)=>void){
 const res=await api.post<{id:string;status:string}>("/documents",form(file),{signal,onUploadProgress:e=>{if(e.total)onProgress?.(Math.round(e.loaded/e.total*100));}});
 if(typeof res.data.id!=="string")throw new Error("invalid document");return res.data;
}
function saveBlob(blob:Blob,filename:string){
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export async function downloadFile(id:string){
 const r=await api.get("/documents/"+encodeURIComponent(id)+"/content",{responseType:"blob"});
 saveBlob(r.data,"document");
}
export async function exportXlsx(filters:Filters){
 const r=await api.get("/orders/export",{params:filters,responseType:"blob"});
 saveBlob(r.data,"orders.xlsx");
}
export async function importXlsx(file:File){
 if(!file.name.toLowerCase().endsWith(".xlsx"))throw new Error("XLSX required");
 const {data}=await api.post<{imported:number}>("/orders/import",form(file));
 return data;
}
export function beginResize(e:PointerEvent,onWidth:(width:number)=>void,current:number,element?:HTMLElement){
 const target=element??(e.currentTarget as HTMLElement);const start=e.clientX;target.setPointerCapture(e.pointerId);
 const move=(p:PointerEvent)=>onWidth(Math.max(80,Math.min(600,current+p.clientX-start)));
 const end=()=>{target.removeEventListener("pointermove",move);target.removeEventListener("pointerup",end);target.removeEventListener("pointercancel",end);};
 target.addEventListener("pointermove",move);target.addEventListener("pointerup",end);target.addEventListener("pointercancel",end);
}
```

| Line | Explanation of the code |
|---|---|
| 1 | Import default axios client from project dependency. |
| 2 | Shared response DTO, safe integer amount in minor currency units. |
| 3 | Allowed fields, one-based page, typed sort enum; runtime validation remains server's job. |
| 4 | Envelope total before pagination. |
| 5 | Default request values; clone when updating state. |
| 6 | Axios instance relative base, 15-second timeout ms and accept JSON; no browser secrets. |
| 7 | Optional AbortSignal enables cancellation; promise resolves DTO. |
| 8 | GET second argument config; params encoded as URL query, signal forwarded. |
| 9 | Do runtime validation, TS generic alone does not validate HTTP payload. |
| 10 | Return data, not entire AxiosResponse. |
| 11 | End page function. |
| 12 | Type predicate narrows unknown after shape checks. |
| 13 | Exclude null and primitives. |
| 14 | Access unknown values without any assertion to actual DTO. |
| 15 | Validate all required wire fields before use. |
| 16 | End validator. |
| 17 | Accept numeric order id and optional cancellation. |
| 18 | Reject invalid id locally; server authorizes object. |
| 19 | GET detail with cancellation; unknown response. |
| 20 | Validate then narrow returned type. |
| 21 | End detail. |
| 22 | Browser File object, helper constructs multipart form. |
| 23 | Demo maximum 1 MiB; server independently enforces. |
| 24 | append field name, bytes and filename; browser boundary automatic. |
| 25 | End multipart helper. |
| 26 | Optional progress callback and abort signal arguments. |
| 27 | POST data FormData, config progress uses loaded/total bytes if known. |
| 28 | Check returned document identifier; production poll quarantine state. |
| 29 | End upload. |
| 30 | Bounded download as browser Blob plus safe fixed name. |
| 31 | Temporary local object URL, not remote URL. |
| 32 | Create, start attachment download and remove temporary DOM element. |
| 33 | Revoke after browser initiates download to free blob reference. |
| 34 | End download helper. |
| 35 | Document id is metadata key, not filesystem path. |
| 36 | Encode ID path component; blob responseType avoids JSON parsing. |
| 37 | Safe fixed default filename, production may parse validated Content-Disposition. |
| 38 | End download. |
| 39 | Export filtered query, server selects all bounded matching records. |
| 40 | GET export; response bytes XLSX; server defines export limit. |
| 41 | Download actual XLSX not renamed CSV. |
| 42 | End export. |
| 43 | Import selected workbook; frontend extension check is UX only. |
| 44 | Reject obvious mismatch early, backend validates contents and formulas. |
| 45 | POST workbook file; server validates rows transactionally. |
| 46 | Return imported count to UI; refresh only on success. |
| 47 | End import. |
| 48 | Pointer event, callback setter and current width in pixels. |
| 49 | Capture pointer so horizontal drag continues outside handle. |
| 50 | Clamp width 80–600 pixels and pass next width. |
| 51 | Remove handlers at end/cancel; no leaked listeners. |
| 52 | Register pointer lifecycle, release capture happens on pointerup/cancel. |
| 53 | End resize helper. |




## Responsive grid CSS: two-axis scrolling, modal, columns

Put in src/shared/styles/grid.css. Import once in app shell or feature entry. Scope selectors to .order-screen, use CSS custom properties/tokens and CSS modules or Angular encapsulation rather than global table/* resets. Vue scoped CSS covers local selectors; shared global stylesheet intentionally imported. Flutter uses ThemeData/BoxConstraints rather than CSS.

```css
.order-screen { --gap: 12px; --border: #cbd5e1; color: #1f2937; display: grid; gap: var(--gap); min-width: 0; }
.order-toolbar { display:flex; flex-wrap:wrap; align-items:center; gap:var(--gap); }
.order-toolbar input, .order-toolbar select, .order-toolbar button { font:inherit; padding:8px; }
.order-scroll { max-height: 440px; max-width:100%; overflow:auto; border:1px solid var(--border); }
.order-table { width:100%; min-width:680px; table-layout:fixed; border-collapse:separate; border-spacing:0; }
.order-table th, .order-table td { padding:10px; border-bottom:1px solid var(--border); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-align:left; }
.order-table th { position:sticky; top:0; background:#f1f5f9; z-index:1; }
.order-table th { position:sticky; }
.order-resize { position:absolute; right:0; top:0; bottom:0; width:10px; cursor:col-resize; touch-action:none; }
.order-table button:focus-visible, .order-toolbar button:focus-visible { outline:2px solid #2563eb; outline-offset:2px; }
.order-pages { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.order-detail { max-width:min(92vw,560px); padding:24px; border:1px solid var(--border); border-radius:8px; }
.order-detail::backdrop { background:rgb(0 0 0 / 45%); }
.order-error { color:#991b1b; }
@media (max-width:600px) {.order-toolbar {align-items:stretch;} .order-scroll {max-height:360px;} }
```

| Line | Explanation of the code |
|---|---|
| 1 | CSS custom properties, grid layout, min-width allows shrinking inside flex/grid parents. |
| 2 | Flex toolbar wraps controls for narrow screens. |
| 3 | Inherit font and control padding; labels remain visible. |
| 4 | One scroll container provides both horizontal/vertical bars when content overflows. |
| 5 | Fixed layout honors colgroup widths, min-width triggers horizontal scrolling. |
| 6 | Cell formatting and ellipsis; expose full content in detail view/title. |
| 7 | Sticky header within scroll container; opaque background. |
| 8 | Sticky element also anchors absolute resize handle position. |
| 9 | Handle on header edge, pointer drag, no touch scroll capture on handle. |
| 10 | Keyboard-visible focus, avoid outline removal. |
| 11 | Pagination controls responsive wrapping. |
| 12 | Native dialog max size responsive to viewport. |
| 13 | Modal backdrop dimming; native showModal handles inert background. |
| 14 | High contrast error; text and role alert, not color alone. |
| 15 | Small viewport adjust controls and table height; preserve column scroll. |

Keyboard resize alternative: provide range input for column width in every example; pointer handle is enhancement. Use semantic table header and explicit labels. Large datasets: server pagination and row virtualization if framework grid supports it.


## React TypeScript enterprise orders screen — all controls wired

Vite React-TS: create from approved template, npm install axios; put shared screenApi.ts and grid.css in src/shared. Feature src/features/orders/Orders.tsx. In development proxy /api to localhost:8765 without CORS; production same origin gateway. This native semantic table is dependency-light; for MUI DataGrid use paginationMode="server", rowCount, paginationModel zero-based converted to API page+1. React UI example requires frontend build/browser verification.

```tsx
import {useEffect,useRef,useState} from "react";
import {getPage,getDetail,uploadFile,downloadFile,exportXlsx,importXlsx,beginResize,initialFilters,type Filters,type Order} from "../../shared/api/screenApi";
import "../../shared/styles/grid.css";
export default function Orders(){
 const [filters,setFilters]=useState<Filters>({...initialFilters});
 const [rows,setRows]=useState<Order[]>([]),[total,setTotal]=useState(0);
 const [loading,setLoading]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [width,setWidth]=useState(220),[detail,setDetail]=useState<Order|null>(null),[doc,setDoc]=useState("");
 const dialog=useRef<HTMLDialogElement>(null);const detailRequest=useRef<AbortController|null>(null);
 const [reload,setReload]=useState(0);
 useEffect(()=>{
  const c=new AbortController();setLoading(true);setError("");
  const timer=setTimeout(()=>getPage(filters,c.signal).then(p=>{if(!c.signal.aborted){setRows(p.items);setTotal(p.total);}}).catch(()=>{if(!c.signal.aborted){setError("Unable to load");setRows([]);setTotal(0);}}).finally(()=>{if(!c.signal.aborted)setLoading(false);}),250);
  return ()=>{clearTimeout(timer);c.abort();};
 },[filters,reload]);
 useEffect(()=>()=>detailRequest.current?.abort(),[]);
 async function show(id:number){detailRequest.current?.abort();const c=new AbortController();detailRequest.current=c;try{const x=await getDetail(id,c.signal);if(!c.signal.aborted){setDetail(x);if(!dialog.current?.open)dialog.current?.showModal();}}catch{if(!c.signal.aborted)setError("Detail failed");}}
 async function fileAction(file:File|undefined,excel:boolean){if(!file)return;setError("");try{if(excel){const x=await importXlsx(file);setNotice("Imported "+x.imported);setReload(n=>n+1);}else{const x=await uploadFile(file,undefined,n=>setNotice("Upload "+n+"%"));setDoc(x.id);setNotice(x.status);}}catch{setError("Upload/import failed");}}
 async function download(excel:boolean){try{if(excel)await exportXlsx(filters);else await downloadFile(doc);}catch{setError("Download failed");}}
 return <section className="order-screen"><h2>Orders</h2>
  <div className="order-toolbar"><label>Search<input value={filters.q} onChange={e=>setFilters(f=>({...f,q:e.target.value,page:1}))}/></label>
  <label>Size<select value={filters.size} onChange={e=>setFilters(f=>({...f,size:Number(e.target.value),page:1}))}>{[10,25,50].map(n=><option key={n}>{n}</option>)}</select></label>
  <label>Customer width<input type="range" min="80" max="600" value={width} onChange={e=>setWidth(Number(e.target.value))}/></label>
  <button onClick={()=>{void download(true);}}>Export XLSX</button>
  <label>Import XLSX<input type="file" accept=".xlsx" onChange={e=>{const f=e.target.files?.[0];e.target.value="";void fileAction(f,true);}}/></label>
  <label>Document<input type="file" accept=".png,.txt" onChange={e=>{const f=e.target.files?.[0];e.target.value="";void fileAction(f,false);}}/></label>
  <button disabled={!doc} onClick={()=>{void download(false);}}>Download document</button></div>
  <p role="status">{loading?"Loading":notice}</p><p role="alert" className="order-error">{error}</p>
  <div className="order-scroll"><table className="order-table"><colgroup><col style={{width:90}}/><col style={{width}}/><col style={{width:150}}/><col style={{width:150}}/><col style={{width:100}}/></colgroup>
  <thead><tr><th scope="col">ID</th><th scope="col"><button onClick={()=>setFilters(f=>({...f,sort:"customer",direction:f.sort==="customer"&&f.direction==="asc"?"desc":"asc",page:1}))}>Customer</button><span className="order-resize" aria-hidden="true" onPointerDown={e=>beginResize(e.nativeEvent,setWidth,width,e.currentTarget)}/></th><th scope="col">Day</th><th scope="col">Amount</th><th scope="col">Detail</th></tr></thead>
  <tbody>{rows.map(row=><tr key={row.id}><td>{row.id}</td><td title={row.customer}>{row.customer}</td><td>{row.day}</td><td>{row.amountMinor}</td><td><button onClick={()=>{void show(row.id);}}>Open</button></td></tr>)}</tbody></table></div>
  <div className="order-pages"><button disabled={filters.page<=1||loading} onClick={()=>setFilters(f=>({...f,page:f.page-1}))}>Previous</button><span>{filters.page} / {Math.max(1,Math.ceil(total/filters.size))}</span><button disabled={filters.page*filters.size>=total||loading} onClick={()=>setFilters(f=>({...f,page:f.page+1}))}>Next</button></div>
  <dialog ref={dialog} className="order-detail" onClose={()=>setDetail(null)}><h3>Order details</h3>{detail&&<dl><dt>Customer</dt><dd>{detail.customer}</dd><dt>Amount</dt><dd>{detail.amountMinor}</dd></dl>}<form method="dialog"><button>Close</button></form></dialog>
 </section>;
}
```

| Line | Explanation of the code |
|---|---|
| 1 | Import lifecycle, DOM reference, state functions. |
| 2 | Shared runtime helpers plus erased TS types; relative path from feature folder. |
| 3 | Load shared scoped stylesheet via bundler. |
| 4 | Component returns React JSX tree. |
| 5 | State object cloned from shared template; never mutate existing state. |
| 6 | Typed row array and total, setters trigger rendering. |
| 7 | Separate busy, error and success status. |
| 8 | Column pixels, selected detail DTO, uploaded document ID. |
| 9 | DOM dialog ref and latest detail abort controller. |
| 10 | Refresh sequence changed after successful import. |
| 11 | Effect owns fetch lifecycle; dependencies are immutable filter object/reload counter. |
| 12 | New request controller and status. |
| 13 | Debounce 250 ms, suppress obsolete response and update statuses after settled. |
| 14 | Cleanup timer/request on filter change/unmount; StrictMode safe. |
| 15 | Effect reruns only when filters or refresh sequence changes. |
| 16 | Abort any detail request on unmount. |
| 17 | Cancel prior detail; store authorized DTO then native modal, errors separate. |
| 18 | File input may be absent; Excel import refresh only on success, upload progress and stored id. |
| 19 | Separate authorized document and filtered XLSX download. |
| 20 | Root semantic section and shared CSS scope. |
| 21 | Controlled input, event target.value string; reset page when filter changes. |
| 22 | Convert select string to number, stable option keys, reset page. |
| 23 | Keyboard-accessible width adjustment in pixels. |
| 24 | Export all filtered rows via server, not current visible DOM. |
| 25 | FileList first item, reset input allows same file again. |
| 26 | Image/file upload (accept is advisory, backend validates). |
| 27 | Button enabled only with returned object ID. |
| 28 | Live status/error visible to assistive technology. |
| 29 | Two-axis scroll, fixed column widths via colgroup and state. |
| 30 | Server sort toggle, pointer resize helper; range input keyboard alternative. |
| 31 | Stable id row keys, React escapes text, detail button uses id. |
| 32 | Server paging boundaries computed from total and size; disable while busy. |
| 33 | Native showModal manages background inert/Escape; form method dialog closes without HTTP submit. |
| 34 | Return JSX root. |
| 35 | End component. |


