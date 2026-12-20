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
<script setup lang="ts">
import {ref,onUnmounted} from "vue";
const rows=ref<{id:number;amountMinor:number}[]>([]);
const total=ref(0), loading=ref(false), error=ref("");
const headers=[{title:"ID",key:"id"},{title:"Amount",key:"amountMinor",sortable:false}];
let active:AbortController | undefined;
async function load(options:{page:number;itemsPerPage:number}) {
  active?.abort(); const c=new AbortController(); active=c;
  loading.value=true; error.value="";
  try {
    const r=await fetch("/api/orders?"+new URLSearchParams({page:String(options.page),
      size:String(options.itemsPerPage)}),{signal:c.signal});
    if(!r.ok) throw new Error("HTTP "+r.status);
    const data=await r.json();
    if(active===c) {rows.value=data.items;total.value=data.total;}
  } catch(e) { if(!c.signal.aborted && active===c) error.value="Request failed"; }
  finally {if(active===c) loading.value=false;}
}
onUnmounted(()=>active?.abort());
</script>
<template>
  <p role="alert">{{error}}</p>
  <v-data-table-server :headers="headers" :items="rows" :items-length="total"
    :loading="loading" :items-per-page-options="[10,25,50]" @update:options="load" />
</template>
```

### Official resources

- https://vuejs.org/guide/
- https://vuetifyjs.com/en/api/v-data-table-server/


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


## Vue 3 TypeScript Composition API orders screen

Use Vue 3 + Vite TS, approved axios, shared API and CSS. Put this file at src/features/orders/Orders.vue. Vuetify 3 can replace table/display controls with VDataTableServer (items, items-length, loading, update:options); remote paging still uses same contract and sort whitelist. Scoped style for component-specific CSS; shared CSS imported globally.

```vue
<script setup lang="ts">
import {ref,watch,onUnmounted} from "vue";
import {getPage,getDetail,uploadFile,downloadFile,exportXlsx,importXlsx,beginResize,initialFilters,type Filters,type Order} from "../../shared/api/screenApi";
import "../../shared/styles/grid.css";
const filters=ref<Filters>({...initialFilters});const rows=ref<Order[]>([]);const total=ref(0);
const loading=ref(false),error=ref(""),notice=ref(""),doc=ref(""),width=ref(220),reload=ref(0);
const detail=ref<Order|null>(null),dialog=ref<HTMLDialogElement|null>(null);let detailRequest:AbortController|undefined;
watch([filters,reload],(_new,_old,onCleanup)=>{
 const c=new AbortController();loading.value=true;error.value="";
 const t=setTimeout(async()=>{try{const p=await getPage(filters.value,c.signal);if(!c.signal.aborted){rows.value=p.items;total.value=p.total;}}catch{if(!c.signal.aborted){error.value="Load failed";rows.value=[];total.value=0;}}finally{if(!c.signal.aborted)loading.value=false;}},250);
 onCleanup(()=>{clearTimeout(t);c.abort();});
},{immediate:true});
onUnmounted(()=>detailRequest?.abort());
function search(e:Event){filters.value={...filters.value,q:(e.target as HTMLInputElement).value,page:1};}
function changeSize(e:Event){filters.value={...filters.value,size:Number((e.target as HTMLSelectElement).value),page:1};}
function sort(){const f=filters.value;filters.value={...f,sort:"customer",direction:f.sort==="customer"&&f.direction==="asc"?"desc":"asc",page:1};}
function page(delta:number){filters.value={...filters.value,page:filters.value.page+delta};}
async function show(id:number){detailRequest?.abort();const c=new AbortController();detailRequest=c;try{const x=await getDetail(id,c.signal);if(!c.signal.aborted){detail.value=x;if(!dialog.value?.open)dialog.value?.showModal();}}catch{if(!c.signal.aborted)error.value="Detail failed";}}
async function files(e:Event,excel:boolean){const input=e.target as HTMLInputElement;const file=input.files?.[0];input.value="";if(!file)return;try{if(excel){const r=await importXlsx(file);notice.value="Imported "+r.imported;reload.value++;}else{const r=await uploadFile(file,undefined,n=>notice.value="Upload "+n+"%");doc.value=r.id;notice.value=r.status;}}catch{error.value="Upload failed";}}
async function download(excel:boolean){try{if(excel)await exportXlsx(filters.value);else await downloadFile(doc.value);}catch{error.value="Download failed";}}
function resize(e:PointerEvent){beginResize(e,n=>width.value=n,width.value);}
</script>
<template>
 <section class="order-screen"><h2>Orders</h2><div class="order-toolbar">
 <label>Search<input :value="filters.q" @input="search"></label><label>Size<select :value="filters.size" @change="changeSize"><option v-for="n in [10,25,50]" :key="n">{{n}}</option></select></label>
 <label>Width<input type="range" min="80" max="600" v-model.number="width"></label><button @click="download(true)">Export XLSX</button>
 <label>Excel<input type="file" accept=".xlsx" @change="files($event,true)"></label><label>Document<input type="file" accept=".png,.txt" @change="files($event,false)"></label><button :disabled="!doc" @click="download(false)">Download</button></div>
 <p role="status">{{loading?'Loading':notice}}</p><p role="alert" class="order-error">{{error}}</p>
 <div class="order-scroll"><table class="order-table"><colgroup><col style="width:90px"><col :style="{width:width+'px'}"><col style="width:150px"><col style="width:150px"><col style="width:100px"></colgroup>
 <thead><tr><th scope="col">ID</th><th scope="col"><button @click="sort">Customer</button><span class="order-resize" aria-hidden="true" @pointerdown="resize"></span></th><th scope="col">Day</th><th scope="col">Amount</th><th scope="col">Detail</th></tr></thead>
 <tbody><tr v-for="row in rows" :key="row.id"><td>{{row.id}}</td><td :title="row.customer">{{row.customer}}</td><td>{{row.day}}</td><td>{{row.amountMinor}}</td><td><button @click="show(row.id)">Open</button></td></tr></tbody></table></div>
 <div class="order-pages"><button :disabled="filters.page<=1||loading" @click="page(-1)">Previous</button><span>{{filters.page}} / {{Math.max(1,Math.ceil(total/filters.size))}}</span><button :disabled="filters.page*filters.size>=total||loading" @click="page(1)">Next</button></div>
 <dialog ref="dialog" class="order-detail" @close="detail=null"><h3>Details</h3><p v-if="detail">{{detail.customer}} — {{detail.amountMinor}}</p><form method="dialog"><button>Close</button></form></dialog></section>
</template>
```

| Line | Explanation of the code |
|---|---|
| 1 | Composition API compiler macro, TS setup script. |
| 2 | Reactive refs, watcher, lifecycle cleanup. |
| 3 | Import shared API functions and types. |
| 4 | Scoped shared CSS selectors loaded once by bundler. |
| 5 | Reactive filter object, row list and group count; .value in script. |
| 6 | State for status, file id, width and refresh. |
| 7 | Typed detail and template DOM ref; latest controller retained non-reactively. |
| 8 | Watch filter reference and refresh signal; replace object rather than mutate. |
| 9 | Allocate request lifecycle and busy flag. |
| 10 | Debounced async request; cancellation suppresses stale data/error. |
| 11 | Invalidate timer and request on watcher rerun or unmount. |
| 12 | Fetch first page on setup. |
| 13 | Cancel detail request on component disposal. |
| 14 | Typed input event, reset paging and replace reactive object. |
| 15 | Select values strings, coerce known options. |
| 16 | Server sort, toggle direction and reset page. |
| 17 | Relative page navigation, UI buttons enforce bounds. |
| 18 | Authorized detail API, abort previous, show native modal. |
| 19 | Read FileList safely, shared import/upload callbacks, refresh only after commit. |
| 20 | Handle download errors in UI. |
| 21 | Pointer helper updates reactive width. |
| 22 | End setup script. |
| 23 | Declarative template with automatic ref unwrapping. |
| 24 | Shared layout root and toolbar. |
| 25 | Value binding, event handler, v-for stable option key. |
| 26 | v-model.number width conversion and export event. |
| 27 | Upload inputs and doc download enabled by id. |
| 28 | Interpolation escapes text, screen-reader statuses. |
| 29 | Colgroup dynamic width and scroll wrapper. |
| 30 | Sort button and pointer drag handle, accessible column label. |
| 31 | Stable row key, text interpolation, detail API id. |
| 32 | Paging buttons use server total and page size. |
| 33 | Native modal, v-if detail, Escape/close without HTTP submit. |
| 34 | End template. |


