# Vue Frontend Professional Guide

[한국어](vue_professional_guide.ko.md)

## Preserved full advanced guide

## Vue Senior Frontend Engineer Interview Guide

> A senior-level guide to Vue's reactivity and component model, Composition API, state management, SSR, backend integration, strengths, trade-offs, and interview questions.

## 1. Vue's Design and Core Concepts

Vue is a progressive JavaScript framework for building user interfaces. It can enhance a small part of an existing page or serve as the foundation for a full application. Its single-file components (SFCs) commonly colocate template, script, and styles in `.vue` files while the build tool compiles them.

Senior candidates should understand both Vue APIs:

- **Options API:** organizes component concerns under options such as `data`, `computed`, `methods`, and lifecycle hooks. It remains supported and can be approachable for incremental adoption.
- **Composition API:** organizes logic by feature using functions such as `ref`, `reactive`, `computed`, `watch`, and composables. It scales well for reusable logic and TypeScript inference in complex components.
- **`<script setup>`:** compile-time syntax that reduces boilerplate for Composition API in SFCs.
- **Vue ecosystem:** Vue core handles rendering/reactivity; routing, global state, SSR, and application scaffolding are typically provided by Vue Router, Pinia, and a higher-level framework/toolchain such as Nuxt when needed.

## 2. Reactivity and Rendering

### Reactive primitives

- `ref(value)` creates a reactive reference; in script code, access/update its value through `.value`. Templates unwrap refs in common cases.
- `reactive(object)` returns a reactive proxy for an object.
- `computed()` creates a cached derived value that updates when its tracked dependencies change.
- `watch()` and `watchEffect()` run side effects in response to reactive dependencies; use them for synchronization, not as a replacement for derived state.
- `toRef`/`toRefs` can preserve reactivity when exposing properties of a reactive object; destructuring a primitive property directly can disconnect it from the proxy tracking behavior.

Senior considerations:

- Vue tracks dependencies as reactive values are read and triggers updates when they change. Understand which access is tracked and whether destructuring, closures, or object replacement changes that relationship.
- Keep derived values derived; storing a computed result separately creates redundant state.
- Watchers need explicit lifecycle and flush semantics when coordinating with DOM updates. Deep watching large graphs can be expensive.
- Avoid placing every value in one deeply reactive global object. Use the narrowest ownership scope that fits the feature.
- For large immutable data, consider shallow reactivity patterns to avoid proxying every nested object; measure before applying them.
- Rendering remains declarative: templates describe UI from current state, and Vue updates the DOM when dependencies change.

### Component communication and composables

- Props flow from parent to child; emitted events communicate child actions upward.
- Slots allow a component to define structural extension points while the parent supplies content.
- `provide`/`inject` support dependency sharing through an ancestor subtree; use typed keys and clear ownership rather than creating invisible global coupling.
- Composables (usually `use...` functions) package reusable stateful logic using the Composition API. Decide whether each composable returns per-component state or intentionally shared module-level state.
- Keep components focused on view composition; move reusable domain or data-access behavior into composables/services/repositories where appropriate.

## 3. State Management and Application Architecture

### Classify state before choosing a store

- **Local UI state:** open/closed, active tab, input draft; keep near the component.
- **Shared client state:** session UI or cross-route workflow; use Pinia or another deliberate store when multiple features need shared ownership.
- **Server state:** remote records with caching, staleness, retries, pagination, and invalidation; use a server-state/data layer rather than treating every API response as permanent global client state.
- **URL state:** navigable filters, search terms, and pagination; keep in route params/query when users should be able to share or reload it.

Vue recommends Pinia for new applications that need a full-featured state-management solution; Vuex is in maintenance mode. [Vue State Management](https://vuejs.org/guide/scaling-up/state-management.html)

Senior design points:

- Make one source of truth for each piece of state.
- Define store actions and invariants so arbitrary components do not mutate shared state without a clear contract.
- Avoid over-centralizing ephemeral UI state in a store.
- In SSR, do not share user-specific mutable singleton state across requests. Create an app/store instance per request and serialize only safe state for hydration.
- Keep persistence explicit: persisted client state can become stale, leak sensitive information, or conflict with server truth.

## 4. Backend Integration Patterns

### Browser-to-backend flow

```text
Vue view/component
  → composable or feature data layer
  → API client / framework data loader
  → HTTPS API (REST, GraphQL, RPC gateway)
  → backend service
```

The browser should call an intentional API boundary; it should not connect directly to a production database or contain privileged service credentials.

### REST, GraphQL, and BFF

- **REST:** resource-oriented endpoints with HTTP methods/status codes, caching semantics, pagination, and explicit request/response schemas.
- **GraphQL:** a typed schema and client-selected fields can reduce over/under-fetching; production systems need query limits/cost controls, resolver-level authorization, and a clear caching model.
- **BFF (Backend for Frontend):** can aggregate services, normalize responses, protect secrets, and own UI-specific sessions. It adds a service to deploy and operate, so give it ownership and boundaries.
- OpenAPI/schema generation can align TypeScript DTOs and API clients, but generated static types do not validate arbitrary runtime payloads. Validate data at trust boundaries where correctness or security requires it.

### Authentication and security

- For browser apps, a secure session cookie with `HttpOnly`, `Secure`, and suitable `SameSite` settings can keep tokens out of JavaScript; account for CSRF and cross-site deployment constraints.
- If bearer tokens are used, define storage, expiry, refresh, revocation, and XSS impact deliberately. Avoid long-lived secrets in local storage by default.
- Authorization must be enforced by the backend at the resource/action level. Conditional rendering is only UI behavior.
- Configure CORS narrowly on the server; CORS is not authentication.
- Protect cookie-authenticated mutations against CSRF; protect against XSS with safe rendering, output encoding, and a suitable Content Security Policy.
- SSR server-only secrets must never be serialized into HTML or client bundles.

### Reliable request lifecycle

- Represent loading, success, empty, partial, and error states deliberately.
- Cancel stale requests on route changes or new user intent where supported; prevent an older response from overwriting newer state.
- Set timeouts and use bounded retries with jitter only for suitable transient failures. Do not blindly retry non-idempotent mutations.
- Use idempotency keys or server-side safeguards for payments and other duplicate-sensitive operations.
- Define cache keys, invalidation, pagination, sorting, and filters in alignment with the backend contract.
- Distinguish authentication, authorization, validation, rate-limit, network, and server failures in UX and telemetry.
- Correlate client errors with request IDs/traces without logging credentials or sensitive payloads.

### Vue SSR and hydration

SSR renders HTML on the server and hydrates it in the browser. It can improve time-to-content and SEO for relevant content, but adds a server runtime, more deployment complexity, and server rendering load. Static generation may be a better fit when content is known at build time. [Vue SSR Guide](https://vuejs.org/guide/scaling-up/ssr)

Senior SSR concerns:

- Create a fresh app instance, router, and user-specific store for each request to prevent cross-request state pollution.
- Avoid accessing `window`, `document`, or other browser-only APIs during server execution.
- Ensure server and client render deterministic markup; mismatched time zones, randomness, invalid HTML, and divergent data can trigger hydration mismatches.
- Ensure server-rendered fetches and client hydration share a deliberate data/dehydration strategy rather than issuing duplicate or inconsistent requests.
- Evaluate caching carefully when output varies by identity, cookies, locale, or authorization.

## 5. Performance, Testing, and Operations

### Performance approach

1. Define the user-visible target: initial content, interaction latency, route transition, or a Web Vital.
2. Measure route bundles, network waterfalls, component update frequency, DOM size, and long tasks.
3. Separate frontend rendering time from API latency and backend work using traces and request timings.
4. Use route-level lazy loading, code splitting, image/font optimization, SSR/SSG, and caching only where they address measured bottlenecks.
5. Test lower-end devices and slow networks, not only a warm desktop browser.

Avoid premature component micro-optimization. Use computed values and stable component boundaries appropriately; deep watchers and oversized reactive graphs can create unnecessary work.

### Testing strategy

- Unit-test composables and domain/data transformations.
- Component-test user-visible behavior, keyboard semantics, and emitted interactions.
- Integration-test routing, stores, API error states, and hydration where used.
- Use browser-level tests for critical user journeys and authentication/session behavior.
- Mock network boundaries selectively; maintain contract checks against generated schemas or a representative backend.
- Verify accessibility with automated checks and manual keyboard/screen-reader review.

## 6. Vue Strengths and Trade-Offs

### Strengths

- Progressive adoption: can enhance an existing page or support a full application.
- SFCs bring template, logic, and styles into a clear feature unit while retaining a build-time compilation model.
- Composition API and composables make cross-component logic reuse explicit and flexible.
- Reactivity system provides concise derived state and UI updates with a relatively approachable learning curve.
- Core team-maintained ecosystem recommendations (Vue Router, Pinia) provide coherent choices for routing and state.
- Good fit for product teams that want a balance of structure and flexibility without as much mandatory framework ceremony as some alternatives.
- SSR/SSG can be added through higher-level Vue frameworks when initial rendering or SEO requires it.

### Trade-Offs

- Vue's flexibility can lead teams to mix Options API, Composition API, and inconsistent state patterns without clear conventions.
- Proxy/ref semantics and destructuring pitfalls require team fluency, especially in complex TypeScript code.
- SSR introduces request-isolation and hydration concerns; browser-only assumptions can break server rendering.
- The ecosystem and hiring pool may be smaller in some markets than React or Angular.
- A core Vue app still needs explicit decisions for routing, server data caching, forms, and architecture; the framework itself does not settle every concern.
- Global reactive state is easy to create but can become hidden coupling or cross-request data leakage if mishandled.

## 7. Senior-Level Vue Interview Questions

### Q1. When do you use `ref`, `reactive`, `computed`, and `watch`?

**Strong answer:** Use `ref` for values and replaceable references, `reactive` for object-shaped state where proxy semantics help, `computed` for pure cached derivations, and watchers for side effects or external synchronization. Discuss `.value`, destructuring/reactivity preservation, deep-watch cost, and lifecycle cleanup.

### Q2. Why can destructuring a property from `reactive()` surprise you?

**Strong answer:** The proxy tracks property access. Destructuring a primitive property reads its current value into a local binding, which no longer follows later proxy updates. Use `toRef`/`toRefs`, retain the object, or return refs from a composable when consumers need reactivity.

### Q3. When should state go in Pinia?

**Strong answer:** Use a store when state has meaningful shared ownership or lifecycle across distant features/routes. Keep component-only state local, URL-addressable state in the route, and remote cache/freshness concerns in a server-state layer. Define actions and prevent arbitrary mutation where invariants matter.

### Q4. How do you prevent SSR user data from leaking between requests?

**Strong answer:** Avoid module-scope mutable user-specific state. Create a fresh app/router/store per request, scope caches by identity and authorization, serialize only safe state, and ensure shared caches cannot cross tenant boundaries. Test with concurrent requests for different users.

### Q5. What causes hydration mismatches?

**Strong answer:** Server and client render different DOM due to nondeterministic values, time zone/locale differences, invalid HTML corrected by the browser, request state divergence, or browser-only conditions. Make initial render deterministic, serialize needed state safely, and defer client-only behavior until the client lifecycle.

### Q6. How would you reduce slow initial content on a content-heavy site?

**Strong answer:** Profile network, JavaScript, and server render separately. Consider static generation for stable pages or SSR for request-specific content that benefits from early HTML. Cache safely, split route bundles, optimize images/fonts, control hydration cost, and verify Web Vitals and backend capacity under load.

### Q7. How should composables handle requests and cancellation?

**Strong answer:** Make ownership explicit, accept route/request context as needed, abort obsolete fetches when the caller's intent changes, guard stale results, expose loading/error states, and clean up subscriptions. Avoid a singleton composable that accidentally shares user data across app instances or SSR requests.

### Q8. How do you coordinate frontend and backend contract changes?

**Strong answer:** Version or evolve schemas compatibly, generate DTO/client types when useful, validate at runtime where inputs are untrusted, add contract/integration tests, and deploy changes in an order that supports both old and new clients. Keep API errors and pagination semantics explicit.

## 8. Interview Preparation Checklist

- Explain a production performance investigation using measured evidence.
- Describe a composable or component design that improved reuse without hiding ownership.
- Explain a reactivity bug and how you fixed it.
- Discuss state boundaries across component, Pinia, server cache, and URL.
- Describe SSR request isolation and hydration correctness if relevant to your experience.
- Explain authentication, authorization, CORS, CSRF, and token/session choices.
- Show how you test a backend integration and handle stale requests or duplicate writes.
- Be clear which decisions come from Vue core and which come from Nuxt or other libraries.

## References

- [Vue Guide: Introduction](https://vuejs.org/guide/introduction.html)
- [Vue Guide: Reactivity Fundamentals](https://vuejs.org/guide/essentials/reactivity-fundamentals.html)
- [Vue Guide: Composables](https://vuejs.org/guide/reusability/composables.html)
- [Vue Guide: State Management](https://vuejs.org/guide/scaling-up/state-management.html)
- [Vue Guide: Server-Side Rendering](https://vuejs.org/guide/scaling-up/ssr)
- [Vue Guide: Performance](https://vuejs.org/guide/best-practices/performance)

---

*Prepared as a senior interview study guide. Confirm current behavior against the Vue version and application framework used by the target team.*

## Installation, development, adoption and operational failure modes

**Representative failure mode:** lost reactivity or router state fault

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | pin Node, Vue, toolchain and lock |
| Development/integration and diagnosis | inspect reactive state, watchers and route guards |
| Mitigation and recovery | clarify ownership, dispose watchers and restore assets |
| Exit and acceptance | test navigation, async races and unmount |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)

## Vue 3 professional — screen implementation

Install via npm create vue@latest, choose TypeScript, Router, test tools; npm install vuetify, configure createVuetify and import styles. Composition API ref/reactive for state, computed for derived values, watch for side effects, onUnmounted for cleanup. v-model two-way form binding; v-if destroys subtree, v-show toggles CSS; v-for stable :key. Props down, emits up, Pinia for shared state, API client separate. Use VTextField, VSelect, VDialog, VBtn, VDataTableServer; labels and keyboard accessible. Chart.js/ECharts via isolated lifecycle. Example component expects Vuetify registered and /api/orders. Server pagination includes total.

### Implementation example

```vue
<!-- DOC: Render the corresponding template node and bind its declared value/event. -->
<script setup lang="ts">
// DOC: Import or declare the named module, namespace or standard-library dependency.
import {ref,onUnmounted} from "vue";
// DOC: Initialize ordered collection of order data with declared element shape.
const rows=ref<{id:number;amountMinor:number}[]>([]);
// DOC: Initialize reactive state/control; framework schedules updates.
const total=ref(0), loading=ref(false), error=ref("");
// DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
const headers=[{title:"ID",key:"id"},{title:"Amount",key:"amountMinor",sortable:false}];
// DOC: Own asynchronous lifetime; cancel/close stale requests on update or exit.
let active:AbortController | undefined;
// DOC: Function signature declares inputs and return type/behavior; invocation runs body.
async function load(options:{page:number;itemsPerPage:number}) {
  // DOC: Own asynchronous lifetime; cancel/close stale requests on update or exit.
  active?.abort(); const c=new AbortController(); active=c;
  // DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
  loading.value=true; error.value="";
  // DOC: Establish exception handling or guaranteed cleanup boundary.
  try {
    // DOC: Issue asynchronous HTTP request with endpoint and optional cancellation/timeout.
    const r=await fetch("/api/orders?"+new URLSearchParams({page:String(options.page),
      // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
      size:String(options.itemsPerPage)}),{signal:c.signal});
    // DOC: Check HTTP or async error before exposing result to user.
    if(!r.ok) throw new Error("HTTP "+r.status);
    // DOC: Parse wire JSON into application data; runtime validate shape.
    const data=await r.json();
    // DOC: Function signature declares inputs and return type/behavior; invocation runs body.
    if(active===c) {rows.value=data.items;total.value=data.total;}
  // DOC: Check HTTP or async error before exposing result to user.
  } catch(e) { if(!c.signal.aborted && active===c) error.value="Request failed"; }
  // DOC: Establish exception handling or guaranteed cleanup boundary.
  finally {if(active===c) loading.value=false;}
// DOC: Close the current class, function or expression scope.
}
// DOC: Own asynchronous lifetime; cancel/close stale requests on update or exit.
onUnmounted(()=>active?.abort());
<!-- DOC: Render the corresponding template node and bind its declared value/event. -->
</script>
<!-- DOC: Render the corresponding template node and bind its declared value/event. -->
<template>
  <!-- DOC: Render the corresponding template node and bind its declared value/event. -->
  <p role="alert">{{error}}</p>
  <!-- DOC: Render the corresponding template node and bind its declared value/event. -->
  <v-data-table-server :headers="headers" :items="rows" :items-length="total"
    :loading="loading" :items-per-page-options="[10,25,50]" @update:options="load" />
<!-- DOC: Render the corresponding template node and bind its declared value/event. -->
</template>
```

### Official resources

- https://vuejs.org/guide/
- https://vuetifyjs.com/en/api/v-data-table-server/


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


## Vue 3 TypeScript Composition API orders screen

Use Vue 3 + Vite TS, approved axios, shared API and CSS. Put this file at src/features/orders/Orders.vue. Vuetify 3 can replace table/display controls with VDataTableServer (items, items-length, loading, update:options); remote paging still uses same contract and sort whitelist. Scoped style for component-specific CSS; shared CSS imported globally.

```vue
<!-- Composition API compiler macro, TS setup script. -->
<script setup lang="ts">
// Reactive refs, watcher, lifecycle cleanup.
import { ref, watch, onUnmounted } from "vue";
// Import shared API functions and types.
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
// Scoped shared CSS selectors loaded once by bundler.
import "../../shared/styles/grid.css";
// Reactive filter object, row list and group count; .value in script.
const filters = ref<Filters>({ ...initialFilters });
const rows = ref<Order[]>([]);
const total = ref(0);
// State for status, file id, width and refresh.
const loading = ref(false),
  error = ref(""),
  notice = ref(""),
  doc = ref(""),
  width = ref(220),
  reload = ref(0);
// Typed detail and template DOM ref; latest controller retained non-reactively.
const detail = ref<Order | null>(null),
  dialog = ref<HTMLDialogElement | null>(null);
let detailRequest: AbortController | undefined;
// Watch filter reference and refresh signal; replace object rather than mutate.
watch(
  [filters, reload],
  (_new, _old, onCleanup) => {
    // Allocate request lifecycle and busy flag.
    const c = new AbortController();
    loading.value = true;
    error.value = "";
    // Debounced async request; cancellation suppresses stale data/error.
    const t = setTimeout(async () => {
      try {
        const p = await getPage(filters.value, c.signal);
        if (!c.signal.aborted) {
          rows.value = p.items;
          total.value = p.total;
        }
      } catch {
        if (!c.signal.aborted) {
          error.value = "Load failed";
          rows.value = [];
          total.value = 0;
        }
      } finally {
        if (!c.signal.aborted) loading.value = false;
      }
    }, 250);
    // Invalidate timer and request on watcher rerun or unmount.
    onCleanup(() => {
      clearTimeout(t);
      c.abort();
    });
    // Fetch first page on setup.
  },
  { immediate: true },
);
// Cancel detail request on component disposal.
onUnmounted(() => detailRequest?.abort());
// Typed input event, reset paging and replace reactive object.
function search(e: Event) {
  filters.value = { ...filters.value, q: (e.target as HTMLInputElement).value, page: 1 };
}
// Select values strings, coerce known options.
function changeSize(e: Event) {
  filters.value = {
    ...filters.value,
    size: Number((e.target as HTMLSelectElement).value),
    page: 1,
  };
}
// Server sort, toggle direction and reset page.
function sort() {
  const f = filters.value;
  filters.value = {
    ...f,
    sort: "customer",
    direction: f.sort === "customer" && f.direction === "asc" ? "desc" : "asc",
    page: 1,
  };
}
// Relative page navigation, UI buttons enforce bounds.
function page(delta: number) {
  filters.value = { ...filters.value, page: filters.value.page + delta };
}
// Authorized detail API, abort previous, show native modal.
async function show(id: number) {
  detailRequest?.abort();
  const c = new AbortController();
  detailRequest = c;
  try {
    const x = await getDetail(id, c.signal);
    if (!c.signal.aborted) {
      detail.value = x;
      if (!dialog.value?.open) dialog.value?.showModal();
    }
  } catch {
    if (!c.signal.aborted) error.value = "Detail failed";
  }
}
// Read FileList safely, shared import/upload callbacks, refresh only after commit.
async function files(e: Event, excel: boolean) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  try {
    if (excel) {
      const r = await importXlsx(file);
      notice.value = "Imported " + r.imported;
      reload.value++;
    } else {
      const r = await uploadFile(file, undefined, (n) => (notice.value = "Upload " + n + "%"));
      doc.value = r.id;
      notice.value = r.status;
    }
  } catch {
    error.value = "Upload failed";
  }
}
// Handle download errors in UI.
async function download(excel: boolean) {
  try {
    if (excel) await exportXlsx(filters.value);
    else await downloadFile(doc.value);
  } catch {
    error.value = "Download failed";
  }
}
// Pointer helper updates reactive width.
function resize(e: PointerEvent) {
  beginResize(e, (n) => (width.value = n), width.value);
}
</script>
<!-- End setup script. -->
<!-- Declarative template with automatic ref unwrapping. -->
<template>
  <!-- Shared layout root and toolbar. -->
  <section class="order-screen">
    <h2>Orders</h2>
    <div class="order-toolbar">
      <!-- Value binding, event handler, v-for stable option key. -->
      <label>Search<input :value="filters.q" @input="search" /></label
      ><label
        >Size<select :value="filters.size" @change="changeSize">
          <option v-for="n in [10, 25, 50]" :key="n">{{ n }}</option>
        </select></label
      >
      <!-- v-model.number width conversion and export event. -->
      <label>Width<input type="range" min="80" max="600" v-model.number="width" /></label
      ><button @click="download(true)">Export XLSX</button>
      <!-- Upload inputs and doc download enabled by id. -->
      <label>Excel<input type="file" accept=".xlsx" @change="files($event, true)" /></label
      ><label
        >Document<input type="file" accept=".png,.txt" @change="files($event, false)" /></label
      ><button :disabled="!doc" @click="download(false)">Download</button>
    </div>
    <!-- Interpolation escapes text, screen-reader statuses. -->
    <p role="status">{{ loading ? "Loading" : notice }}</p>
    <p role="alert" class="order-error">{{ error }}</p>
    <!-- Colgroup dynamic width and scroll wrapper. -->
    <div class="order-scroll">
      <table class="order-table">
        <colgroup>
          <col style="width: 90px" />
          <col :style="{ width: width + 'px' }" />
          <col style="width: 150px" />
          <col style="width: 150px" />
          <col style="width: 100px" />
        </colgroup>
        <!-- Sort button and pointer drag handle, accessible column label. -->
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">
              <button @click="sort">Customer</button
              ><span class="order-resize" aria-hidden="true" @pointerdown="resize"></span>
            </th>
            <th scope="col">Day</th>
            <th scope="col">Amount</th>
            <th scope="col">Detail</th>
          </tr>
        </thead>
        <!-- Stable row key, text interpolation, detail API id. -->
        <tbody>
          <tr v-for="row in rows" :key="row.id">
            <td>{{ row.id }}</td>
            <td :title="row.customer">{{ row.customer }}</td>
            <td>{{ row.day }}</td>
            <td>{{ row.amountMinor }}</td>
            <td><button @click="show(row.id)">Open</button></td>
          </tr>
        </tbody>
      </table>
    </div>
    <!-- Paging buttons use server total and page size. -->
    <div class="order-pages">
      <button :disabled="filters.page <= 1 || loading" @click="page(-1)">Previous</button
      ><span>{{ filters.page }} / {{ Math.max(1, Math.ceil(total / filters.size)) }}</span
      ><button :disabled="filters.page * filters.size >= total || loading" @click="page(1)">
        Next
      </button>
    </div>
    <!-- Native modal, v-if detail, Escape/close without HTTP submit. -->
    <dialog ref="dialog" class="order-detail" @close="detail = null">
      <h3>Details</h3>
      <p v-if="detail">{{ detail.customer }} — {{ detail.amountMinor }}</p>
      <form method="dialog"><button>Close</button></form>
    </dialog>
  </section>
  <!-- End template. -->
</template>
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



Install Vuetify 3, axios and ECharts; register createVuetify in main.ts and import Vuetify CSS. VDataTableServer receives server total, while VAutocomplete, VSelect, VDateInput (version-dependent) offer richer controls. Native range and scroll container remain fallback.


### Vue Composition API: methods, reactive state and ECharts

```typescript
// Composition API state/watch lifecycle.
import { ref, watch, onMounted, onUnmounted } from "vue";
// Axios client.
import axios from "axios";
// Chart namespace import; use modular imports for smaller bundle.
import * as echarts from "echarts";
// Response row type.
type Row = { id: number; customer: string; day: string; amountMinor: number };
// Aggregate chart DTO.
type Point = { day: string; count: number; amountMinor: number };
// Composable owns screen state and returns binding functions.
export function useAdvancedOrders() {
  // Input, combo, engine and calendars as reactive refs.
  const q = ref(""),
    mode = ref("sql"),
    combo = ref(""),
    start = ref(""),
    end = ref("");
  // Multi select array and one-based page state.
  const customers = ref<string[]>([]),
    page = ref(1),
    size = ref(25),
    sort = ref("id"),
    direction = ref("asc");
  // Grid and chart result refs.
  const rows = ref<Row[]>([]),
    points = ref<Point[]>([]),
    total = ref(0),
    loading = ref(false),
    error = ref("");
  // Column width, chart DOM ref and detail popup.
  const width = ref(220),
    chartElement = ref<HTMLDivElement | null>(null),
    detail = ref<Row | null>(null),
    dialog = ref<HTMLDialogElement | null>(null);
  // Store non-reactive third-party instances.
  let chart: echarts.ECharts | undefined, observer: ResizeObserver | undefined;
  // Detail request lifetime.
  let detailRequest: AbortController | undefined;
  // Custom control update resets page.
  function changeFilter() {
    page.value = 1;
  }
  // Vuetify update:options event payload.
  function pageOptions(o: {
    page: number;
    itemsPerPage: number;
    sortBy: { key: string; order: string }[];
  }) {
    // One-based page and page size.
    page.value = o.page;
    size.value = o.itemsPerPage;
    // Only allow approved sort fields on backend.
    sort.value = o.sortBy[0]?.key ?? "id";
    direction.value = o.sortBy[0]?.order ?? "asc";
    // End grid options method.
  }
  // Clamp numeric width from slider/pointer.
  function resizeColumn(value: number) {
    width.value = Math.max(80, Math.min(600, value));
  }
  // Read horizontal/vertical coordinates; throttle in large lists.
  function scroll(e: Event) {
    const el = e.currentTarget as HTMLElement;
    el.dataset.pos = el.scrollLeft + "," + el.scrollTop;
  }
  // Detail by stable row ID, modal native open and stale guard.
  async function open(id: number) {
    detailRequest?.abort();
    const c = new AbortController();
    detailRequest = c;
    try {
      const { data } = await axios.get("/api/orders/" + id, { signal: c.signal });
      if (!c.signal.aborted) {
        detail.value = data;
        if (!dialog.value?.open) dialog.value?.showModal();
      }
    } catch {
      if (!c.signal.aborted) error.value = "Detail failed";
    }
  }
  // Explicit search button can refresh unchanged filters.
  const refresh = ref(0);
  function reload() {
    refresh.value++;
  }
  // Watch all filters and refresh counter; cleanup per invocation.
  watch(
    [q, mode, combo, start, end, customers, page, size, sort, direction, refresh],
    (_, __, onCleanup) => {
      // New request and loading state.
      const c = new AbortController();
      loading.value = true;
      error.value = "";
      // Debounce changes including typing.
      const t = setTimeout(async () => {
        // Convert reactive ref values to encoded query.
        const p = new URLSearchParams({
          q: q.value,
          mode: mode.value,
          start: start.value,
          end: end.value,
          page: String(page.value),
          size: String(size.value),
          sort: sort.value,
          direction: direction.value,
        });
        // Repeated multi values and combo.
        customers.value.forEach((v) => p.append("customer", v));
        if (combo.value) p.append("customer", combo.value);
        // Axios result, stale guard and independent state.
        try {
          const { data } = await axios.get("/api/search", {
            params: p,
            signal: c.signal,
            timeout: 15000,
          });
          if (!c.signal.aborted) {
            rows.value = data.items;
            total.value = data.total;
            points.value = data.series;
          }
        } catch {
          if (!c.signal.aborted) error.value = "Search unavailable";
        } finally {
          if (!c.signal.aborted) loading.value = false;
        }
        // Delay ms.
      }, 300);
      // Cancel old watch request.
      onCleanup(() => {
        clearTimeout(t);
        c.abort();
      });
      // Page entry executes once.
    },
    { immediate: true },
  );
  // ECharts updates axis/series using full aggregate.
  function draw() {
    chart?.setOption({
      xAxis: { type: "category", data: points.value.map((p) => p.day) },
      yAxis: { type: "value" },
      series: [{ type: "bar", data: points.value.map((p) => p.count) }],
    });
  }
  // Initialize canvas after template ref is ready.
  onMounted(() => {
    // Guard missing element.
    if (!chartElement.value) return;
    // Create chart on sized div.
    chart = echarts.init(chartElement.value);
    // Chart click date drill-down.
    chart.on("click", (event) => {
      const day = String(event.name);
      if (day) {
        start.value = day;
        end.value = day;
        changeFilter();
      }
    });
    // Resize chart with container and draw first data.
    observer = new ResizeObserver(() => chart?.resize());
    observer.observe(chartElement.value);
    draw();
    // End mount hook.
  });
  // Update chart after data change.
  watch(points, draw);
  // Unmount releases observer/chart/detail request.
  onUnmounted(() => {
    observer?.disconnect();
    chart?.dispose();
    detailRequest?.abort();
  });
  // Reset multi/combobox/calendar filters.
  function reset() {
    q.value = "";
    combo.value = "";
    customers.value = [];
    start.value = "";
    end.value = "";
    changeFilter();
  }
  // Expose state and event methods to SFC template.
  return {
    q,
    mode,
    combo,
    start,
    end,
    customers,
    page,
    size,
    rows,
    points,
    total,
    loading,
    error,
    width,
    chartElement,
    detail,
    dialog,
    changeFilter,
    pageOptions,
    resizeColumn,
    scroll,
    open,
    reload,
    reset,
  };
  // End composable.
}
```


### Vuetify template bindings

```html
<!-- Use script setup: destructure useAdvancedOrders() to refs and methods. -->
<template>
  <!-- Text input emits model value; debounce watch handles request. -->
  <v-text-field v-model="q" label="Search" @update:model-value="changeFilter" />
  <!-- Engine select change event. -->
  <v-select
    v-model="mode"
    :items="['sql','elastic','vector','hybrid']"
    @update:model-value="changeFilter"
  />
  <!-- Multiple array and removable chips. -->
  <v-select
    v-model="customers"
    :items="['Kim','Lee']"
    multiple
    chips
    @update:model-value="changeFilter"
  />
  <!-- Combo allows new value, normalize before API. -->
  <v-combobox v-model="combo" :items="['Kim','Lee']" @update:model-value="changeFilter" />
  <!-- Native calendar value. -->
  <v-text-field v-model="start" type="date" @update:model-value="changeFilter" />
  <!-- End date update. -->
  <v-text-field v-model="end" type="date" @update:model-value="changeFilter" />
  <!-- Click callbacks, no implicit form submit. -->
  <v-btn @click="reload">Search</v-btn><v-btn @click="reset">Reset</v-btn>
  <!-- Column pixel slider; pointer drag adapter can call same method. -->
  <v-slider :model-value="width" :min="80" :max="600" @update:model-value="resizeColumn" />
  <!-- Both axes overflow, passive scroll handler. -->
  <div style="overflow: auto; max-height: 420px" @scroll.passive="scroll">
    <!-- Server table options; no client filter on partial page. -->
    <v-data-table-server
      :headers="[{title:'Customer',key:'customer',width},{title:'Day',key:'day'},{title:'Amount',key:'amountMinor'}]"
      :items="rows"
      :items-length="total"
      :loading="loading"
      :items-per-page-options="[10,25,50]"
      @update:options="pageOptions"
    >
      <!-- Scoped slot receives row; click stable id. -->
      <template #item.customer="{item}"
        ><button @click="open(item.id)">{{item.customer}}</button></template
      >
      <!-- End grid. -->
    </v-data-table-server>
    <!-- End scroll wrapper. -->
  </div>
  <!-- Sized ECharts element. -->
  <div ref="chartElement" style="height: 300px"></div>
  <!-- Error status. -->
  <p role="alert">{{error}}</p>
  <!-- Native detail dialog. -->
  <dialog ref="dialog">
    <p>{{detail?.customer}}</p>
    <form method="dialog"><button>Close</button></form>
  </dialog>
  <!-- End SFC template. -->
</template>
```


### Event verification checklist

Page entry and exit; rapid route switching; click/double-click; pointerdown/move/up/cancel; Enter/Escape/Tab and focus/blur; compositionstart/end (Korean IME); input/change/submit/reset; checkbox and multi-select; dropdown and combo; date range invalid/empty; pagination first/last; sort ascending/descending; resize min/max; horizontal/vertical scroll and virtualization; loading/error/empty/stale; chart drill-down and resize; upload progress/cancel; download; import/export; dashboard totals and consistent tenant. UI E2E framework/runtime not assumed by API unit tests.


### Vue Router nested route and component event methods

```typescript
// Vue refs and cleanup.
import { ref, watch, onUnmounted } from "vue";
// Current route and router push/back methods.
import { useRoute, useRouter } from "vue-router";
// Route-specific composable.
export function useOrderRoute() {
  // Access route params/query and navigation.
  const route = useRoute(),
    router = useRouter();
  // Controlled text and focus state.
  const value = ref(""),
    focused = ref(false);
  // Active route request.
  let c: AbortController | undefined;
  // Page entry and param changes reinitialize detail.
  watch(
    () => route.params.id,
    (id) => {
      c?.abort();
      c = new AbortController(); /* Validate id and fetch detail with c.signal. */
    },
    { immediate: true },
  );
  // Named route avoids building untrusted URLs.
  function goDetail(id: number) {
    router.push({ name: "order-detail", params: { id } });
  }
  // Browser history back.
  function back() {
    router.back();
  }
  // Keyboard Escape clear.
  function onKey(e: KeyboardEvent) {
    if (e.key === "Escape") value.value = "";
  }
  // Focus handler state.
  function onFocus() {
    focused.value = true;
  }
  // Blur normalize.
  function onBlur() {
    focused.value = false;
    value.value = value.value.trim();
  }
  // Route component exit cleanup.
  onUnmounted(() => c?.abort());
  // Expose methods to template @keydown/@focus/@blur/@click and v-model.
  return { value, focused, goDetail, back, onKey, onFocus, onBlur };
  // End composable.
}
```


Menu component: use RouterLink :to="{name:node.route}" and recursive child components (v-for with :key=node.id); Vuetify VNavigationDrawer + VListGroup/v-list-item for depth and expand/collapse. Build parent-child tree from granted menu DTO before rendering; RouterView displays nested routes.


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
`ReportButton.vue`

```vue
<script setup lang="ts">
import { onUnmounted, ref } from "vue";
import {
  ReportClient,
  downloadReport,
  type ReportFilters,
} from "./report-client";

// Parent passes reactive filters; snapshot on click to avoid mid-job edits.
const props = defineProps<{ filters: ReportFilters }>();
const status = ref("");
const busy = ref(false);
let active: AbortController | undefined;
let retry = { fingerprint: "", key: "" };

// Dispose network request when the route/component is removed.
onUnmounted(() => active?.abort());

async function start() {
  if (active) return;
  const fingerprint = JSON.stringify(props.filters);
  if (retry.fingerprint !== fingerprint || !retry.key) {
    retry = { fingerprint, key: crypto.randomUUID() };
  }
  const controller = new AbortController();
  active = controller;
  busy.value = true;
  try {
    const path = await new ReportClient().createAndWait(
      JSON.parse(fingerprint) as ReportFilters,
      retry.key,
      controller.signal,
      (state) => {
        if (!controller.signal.aborted) status.value = state;
      },
    );
    if (!controller.signal.aborted) {
      downloadReport(path);
      retry.key = "";
      status.value = "Report downloaded";
    }
  } catch {
    if (!controller.signal.aborted)
      status.value = "Report failed; retry safely";
  } finally {
    if (active === controller) {
      active = undefined;
      if (!controller.signal.aborted) busy.value = false;
    }
  }
}
// User cancellation stops polling; retry key survives.
function stop() {
  active?.abort();
  active = undefined;
  busy.value = false;
  status.value = "Stopped waiting; server job may continue";
}
</script>

<template>
  <!-- Vue template events bind to named methods; refs unwrap in templates. -->
  <section>
    <button :disabled="busy" @click="start">Generate report</button>
    <button :disabled="!busy" @click="stop">Stop waiting</button>
    <output aria-live="polite">{{ status }}</output>
  </section>
</template>
```

```vue
<script setup lang="ts">
// Import the report component alongside the order grid.
import ReportButton from "./ReportButton.vue";
</script>
<template>
  <!-- Pass the existing validated screen query state as one snapshot. -->
  <ReportButton :filters="{ format: 'XLSX', q, customers, start, end }" />
</template>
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
