# Angular Frontend Professional Guide

[한국어](angular_professional_guide.ko.md)

## Preserved full advanced guide

## Angular Senior Frontend Engineer Interview Guide

> A senior-level guide to Angular's application architecture, standalone components, dependency injection, signals and RxJS, backend integration, strengths, trade-offs, and interview questions.

## 1. Angular's Design and Application Model

Angular is a full-featured TypeScript framework with an integrated component model, dependency injection, routing, forms, HTTP client, testing support, and build tooling. Compared with a UI library that leaves more choices to the application, Angular provides stronger conventions and a broad set of first-party building blocks.

Modern Angular applications commonly use standalone components, directives, and pipes. Standalone components became the default in Angular 19; older applications may still be organized around NgModules and can migrate incrementally. [Angular Component Anatomy](https://angular.dev/guide/components)

Senior candidates should be ready to discuss:

- Component tree, templates, inputs/outputs, directives, pipes, and content projection.
- Hierarchical dependency injection and provider scopes.
- Router, route-level lazy loading, guards/resolvers, and route data.
- Reactive forms and validation boundaries.
- Signals for synchronous reactive state and RxJS for asynchronous streams/composition.
- Angular CLI/build configuration, environment configuration, tests, SSR/hydration, and deployment.

## 2. Components, Dependency Injection, and Change Detection

### Standalone components and feature boundaries

Standalone components declare their template dependencies directly in their `imports`, which makes dependencies more visible and can reduce NgModule ceremony. NgModules remain relevant in existing codebases and interop scenarios. A migration is an architectural change to plan and validate, not a reason to rewrite a stable application without benefit.

Organize features around routes and domains, lazy-load large feature areas, keep templates readable, and make dependencies explicit. Avoid oversized components that combine presentation, API orchestration, business rules, and form lifecycle.

### Dependency injection

Angular's DI system constructs and supplies dependencies, supports test substitutions, and scopes providers across injectors. Services commonly own API access, domain operations, or cross-component state.

Senior DI questions:

- What is the provider scope: application, route/feature, component subtree, or test?
- Does the lifetime match the state being stored? A root singleton should not accidentally own request/user-specific SSR state.
- Is the dependency a stable abstraction or an unnecessary interface/indirection?
- Can a feature be tested by replacing its boundary without mocking the entire framework?
- Are circular dependencies or service-locator patterns hiding ownership problems?

`inject()` is a modern way to obtain dependencies in supported injection contexts; constructor injection remains common and useful. Choose consistent conventions and be explicit about lifecycle and scope. [Angular Dependency Injection](https://angular.dev/essentials/dependency-injection)

### Change detection, signals, and zoneless Angular

Angular Signals track where values are read and notify consumers when state changes. Signals, computed values, inputs, and effects have different purposes; computed state should remain derived, while effects are for synchronization with APIs that are not signal-aware. [Angular Signals](https://angular.dev/guide/signals)

Change detection concepts for senior discussions:

- **OnPush:** narrows when a component subtree needs checking and works well with immutable inputs and explicit reactive notifications.
- **Signals:** provide fine-grained dependency tracking for synchronous state used by templates.
- **RxJS:** models asynchronous streams, cancellation, combination, and event sequences.
- **Zone-based scheduling:** historically used Zone.js to observe async activity and schedule checks.
- **Zoneless:** Angular v21+ enables zoneless change detection by default; notifications include signal updates, bound listeners, and APIs such as `markForCheck`. Older or explicitly configured applications may use Zone.js. [Angular Zoneless Change Detection API](https://angular.dev/api/core/provideZonelessChangeDetection)

Do not treat Signals and RxJS as a forced either/or. Use Signals for reactive application/UI state where they simplify reads and derived values; use RxJS when stream semantics such as cancellation, time-based operators, WebSockets, or complex event composition are valuable. Define interop and ownership boundaries clearly.

## 3. RxJS and Asynchronous Work

An RxJS `Observable` is a description of a stream that can be subscribed to; operators transform and combine values. It is not the same thing as a Promise, and subscription lifecycle matters.

Senior-level RxJS decisions:

- Choose flattening operators deliberately: `switchMap` cancels/replaces prior inner work, `concatMap` queues in order, `mergeMap` runs concurrently, and `exhaustMap` ignores new input while work is active.
- Be explicit about error placement. An error caught outside a long-lived stream can terminate the whole stream; catch inside a per-request inner stream when later events should continue.
- Ensure subscriptions are bounded by component/service lifetime; use the `async` pipe or lifecycle-aware teardown patterns.
- Avoid nested subscriptions; compose streams declaratively so cancellation and errors remain visible.
- Do not use `shareReplay` without deciding cache lifetime, reset behavior, and error behavior; it can retain values and subscriptions.
- Avoid creating multiple subscriptions that trigger duplicate HTTP requests unless the stream is intentionally shared.
- Keep operators readable. Dense pipelines that obscure state transitions are harder to debug than a small number of named functions.

## 4. Backend Integration

### Typical request path

```text
Angular component / route
  → facade or feature service
  → HttpClient (interceptors, typed DTOs)
  → HTTPS API (REST, GraphQL, RPC gateway)
  → backend service
```

`HttpClient` is Angular's first-party HTTP API. It supports typed request/response APIs, interceptors, and RxJS-based composition. Types are compile-time contracts, not runtime validation of arbitrary server responses. [Angular HTTP Client](https://angular.dev/guide/http)

### REST, GraphQL, and BFF

- **REST:** resource-oriented APIs with HTTP semantics, status codes, cache behavior, pagination, and explicit schemas.
- **GraphQL:** client-selected fields over a schema can reduce over/under-fetching; enforce query cost/depth limits, resolver-level authorization, and a cache strategy.
- **BFF (Backend for Frontend):** can aggregate APIs, shape UI-specific data, protect secrets, and manage a server-side session. It adds operational ownership and must not become an unbounded catch-all service.
- Generate API clients/types from OpenAPI or schema definitions when they improve alignment. Add runtime validation at trust boundaries where needed.

### HttpClient and interceptors

Interceptors can add cross-cutting behavior such as correlation IDs, authentication headers, timeout policy, and telemetry. Keep them predictable and avoid embedding feature-specific business decisions in global interceptors.

- Do not blindly retry all requests; distinguish safe/idempotent reads from writes and use bounded retries with jitter for transient failures.
- Avoid logging tokens, personal data, or full request/response bodies by default.
- Preserve the original request semantics when cloning requests and handling errors.
- Ensure auth refresh logic does not create recursive interceptor loops or send multiple refreshes concurrently.
- Model validation, authentication, authorization, rate limits, offline/network failures, and server errors distinctly.

### Authentication and browser security

- Secure session cookies (`HttpOnly`, `Secure`, appropriate `SameSite`) can reduce JavaScript access to credentials but require CSRF protection and correct cross-site settings.
- If using bearer tokens, define storage, refresh, expiry, revocation, and XSS exposure explicitly; do not assume local storage is safe for long-lived secrets.
- The backend is the authorization authority. Angular route guards and hidden UI elements are not security controls for API resources.
- Configure CORS narrowly on the server. CORS is a browser policy, not authentication.
- Apply CSRF defenses for cookie-authenticated state changes, and protect against XSS through safe templates, sanitization where appropriate, and Content Security Policy.
- Do not embed private service credentials in browser-delivered environment files or bundles.

### Forms and API boundaries

Reactive forms provide explicit form models and validation state, useful for complex workflows and testable form logic. Treat frontend validation as user assistance; validate all input again on the backend. For large forms, define dirty/pristine semantics, async validation, server-side field errors, and submission idempotency.

## 5. SSR, Performance, and Production Quality

Angular supports client-side rendering, server-side rendering (SSR), and static prerendering (SSG) strategies, with hydration for making server-rendered HTML interactive. Select per route/use case based on SEO, first-content latency, personalization, and operational cost. [Angular Rendering Strategies](https://angular.dev/guide/routing/rendering-strategies)

Senior SSR concerns:

- Ensure server/client output is deterministic enough to hydrate without mismatch.
- Do not access browser-only APIs during server rendering without platform guards or appropriate abstraction.
- Keep identity-specific data and caches request-scoped; avoid leaking state across server requests.
- Protect server-only secrets from browser serialization.
- Account for server rendering CPU, cache variation, cookie/auth boundaries, and backend call fan-out.
- Use the safe supported HTTP backend for SSR; Angular docs recommend the default fetch backend and warn against XHR in SSR environments. [HttpClient Setup](https://angular.dev/guide/http/setup)

### Performance workflow

1. Define the user-facing target and measure route bundle, interaction latency, API time, rendering, and Core Web Vitals.
2. Profile with browser tools and Angular DevTools; inspect change-detection frequency, large lists, DOM size, and long tasks.
3. Lazy-load route features and defer non-critical code where it reduces initial work.
4. Use OnPush, signals, memoized derivations, and virtual scrolling when measurements show they help.
5. Optimize images/fonts, caching, and API payloads; separate frontend CPU from backend latency.
6. Validate on low-end devices and slow networks.

### Testing and operations

- Unit-test services, validators, pure transformations, and RxJS pipelines.
- Component-test user behavior, rendering, and accessibility semantics.
- Test HttpClient behavior with a controlled backend/mock facility and include integration/contract tests against real API schemas.
- Browser-test critical journeys including login, refresh, route guard behavior, errors, and form submissions.
- Use structured logs and traces with correlation IDs; avoid PII and credential leakage.
- Treat bundle size, accessibility, error rates, and Web Vitals as production quality signals.

## 6. Angular Strengths and Trade-Offs

### Strengths

- Integrated framework with first-party routing, DI, HTTP, forms, build tools, and testing conventions.
- Strong TypeScript-first design and explicit dependency wiring support large teams and long-lived applications.
- Signals add fine-grained reactive state, and modern Angular supports zoneless change detection by default in v21+.
- RxJS is powerful for complex asynchronous data flows and event composition.
- Standalone components reduce module ceremony and make component dependencies visible.
- Good fit for large enterprise applications that benefit from consistent conventions, dependency injection, forms, and a cohesive platform.
- Official rendering strategies include CSR, SSR, and SSG options for route-level needs.

### Trade-Offs

- More framework concepts and conventions create a steeper learning curve than a minimal UI library.
- RxJS can become difficult to maintain when operators, subscriptions, and error boundaries are not taught consistently.
- DI scopes and singleton lifetimes can hide state ownership, especially in SSR or multi-tenant contexts.
- Older applications may mix NgModules, Zone.js assumptions, older patterns, and modern standalone/signals APIs, raising migration cost.
- Strong framework conventions can feel heavy for small or highly bespoke widgets.
- Signals, RxJS, forms, and change detection require clear team guidance to avoid multiple overlapping state patterns.

## 7. Senior-Level Angular Interview Questions

### Q1. How do you choose between Signals and RxJS?

**Strong answer:** Use Signals for synchronous state and derived values read by templates; use RxJS for asynchronous streams, cancellation, event composition, timing, and multi-source coordination. Define boundaries and avoid converting back and forth indiscriminately. Mention lifecycle, errors, and whether a stream should be shared/cached.

### Q2. Explain `switchMap`, `concatMap`, `mergeMap`, and `exhaustMap` with a backend use case.

**Strong answer:** `switchMap` is useful for latest-search-wins and cancels obsolete work; `concatMap` serializes writes requiring order; `mergeMap` allows bounded parallel work; `exhaustMap` ignores duplicate triggers while a submit is in flight. Discuss cancellation support in the underlying HTTP request and safe server semantics.

### Q3. What is the danger of a root-provided service?

**Strong answer:** It is typically shared for the application lifetime, so mutable user/session state can outlive a route and can be unsafe in SSR if shared across requests. Choose provider scope based on lifecycle, keep user-specific SSR state request-scoped, and test concurrent identities.

### Q4. How would you migrate an NgModule application toward standalone components?

**Strong answer:** Start with current Angular compatibility and build/test baseline, migrate incrementally by feature, make dependencies explicit, update routing/lazy loading, remove modules only when safe, and validate provider scope, tests, and bundle behavior. Avoid a broad rewrite without measurable benefit.

### Q5. What changes with zoneless change detection?

**Strong answer:** Angular no longer depends on Zone.js async task tracking to schedule checks; state changes must notify Angular through supported mechanisms such as signals, bound events, inputs, or `markForCheck`. Review legacy `NgZone` assumptions and ensure tests do not pass only because they manually force change detection. Confirm the target Angular version/configuration.

### Q6. How do you handle authentication token refresh with interceptors?

**Strong answer:** Centralize narrowly scoped auth behavior, avoid recursive refresh calls, coordinate concurrent 401s so only one refresh occurs, define behavior when refresh fails, preserve request idempotency, and never log credentials. The backend still enforces authorization.

### Q7. How do you choose SSR versus CSR for an Angular route?

**Strong answer:** Evaluate SEO, first-content time, personalization, data freshness, cacheability, server capacity, and deployment complexity. Prefer SSG for stable build-time content, SSR for request-specific content needing early HTML, and CSR for authenticated/internal experiences where those benefits do not justify server rendering. Measure route-level impact.

### Q8. Why isn't a typed `HttpClient.get<User>()` proof that the server returned a valid `User`?

**Strong answer:** The generic type is a TypeScript compile-time assertion; JSON is untrusted runtime data. Validate at runtime where schema correctness/security matters, use generated contracts and integration tests, and handle missing/extra/invalid fields according to compatibility policy.

## 8. Interview Preparation Checklist

- Explain a performance investigation and how you distinguished change detection from API latency.
- Describe a DI/provider-scope decision and the state lifetime it enforced.
- Walk through an RxJS cancellation/error-handling pipeline used in production.
- Explain the role of Signals and whether your Angular target is zoneless.
- Discuss an NgModule-to-standalone migration or a feature boundary decision.
- Describe SSR/hydration trade-offs and request isolation if applicable.
- Explain auth, authorization, CORS, CSRF, and interceptor behavior end to end.
- Be able to describe what Angular provides versus what is a backend contract or third-party package.

## References

- [Angular Guide: Components](https://angular.dev/guide/components)
- [Angular Guide: Dependency Injection](https://angular.dev/essentials/dependency-injection)
- [Angular Guide: Signals](https://angular.dev/guide/signals)
- [Angular Guide: HTTP Client](https://angular.dev/guide/http)
- [Angular Guide: HTTP Client Setup](https://angular.dev/guide/http/setup)
- [Angular Guide: Rendering Strategies](https://angular.dev/guide/routing/rendering-strategies)
- [Angular API: Zoneless Change Detection](https://angular.dev/api/core/provideZonelessChangeDetection)

---

*Prepared as a senior interview study guide. Angular APIs and defaults evolve; confirm behavior for the target Angular version and migration state.*

## Installation, development, adoption and operational failure modes

**Representative failure mode:** DI or change detection fault

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check supported versions and lock |
| Development/integration and diagnosis | inspect build, console and Angular DevTools |
| Mitigation and recovery | fix provider scope/lifecycle and restore prior assets |
| Exit and acceptance | verify routes, forms, authorization and performance |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)

## Angular professional — forms, RxJS and data screens

Install supported Angular CLI, ng new orders, ng add @angular/material. provideHttpClient in bootstrap providers, ReactiveFormsModule and AsyncPipe in component imports. FormControl<T> typed, valueChanges, Validators, RxJS switchMap unsubscribes obsolete HTTP calls, catchError inside switchMap keeps stream alive. Use HttpInterceptor for approved auth/trace, never indiscriminate retries. MatTable/MatSort/MatPaginator server mapping; avoid client-only filtering remote pages. Signals useful local state, Observable for async stream. Configure OnPush and track row id; destroy subscriptions with async pipe or takeUntilDestroyed. Inspect injector errors, CORS, duplicate subscriptions and change detection.

### Implementation example

```typescript
import {Component,inject} from "@angular/core";
import {AsyncPipe} from "@angular/common";
import {ReactiveFormsModule,FormControl} from "@angular/forms";
import {HttpClient} from "@angular/common/http";
import {debounceTime,distinctUntilChanged,switchMap,startWith,catchError,of,map} from "rxjs";
type Row={id:number;amountMinor:number};
@Component({selector:"app-orders",standalone:true,imports:[ReactiveFormsModule,AsyncPipe],
 template:`<label>Search <input [formControl]="q"></label>
 @if (state$ | async; as state) {
  <p role="alert">{{state.error}}</p>
  <table><tbody>@for(row of state.items; track row.id){
   <tr><td>{{row.id}}</td><td>{{row.amountMinor}}</td></tr>
  }</tbody></table>
 }`})
export class OrdersComponent {
 private http=inject(HttpClient);
 q=new FormControl("",{nonNullable:true});
 state$=this.q.valueChanges.pipe(startWith(""),debounceTime(300),distinctUntilChanged(),
   switchMap(q=>this.http.get<{items:Row[]}>("/api/orders",{params:{q}}).pipe(
     map(res=>({items:res.items,error:""})),
     catchError(()=>of({items:[] as Row[],error:"Request failed"})))));
}
```

### Official resources

- https://angular.dev/guide/http
- https://material.angular.io/components/table/overview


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


## Angular standalone component, API state and grid screen

Angular 17+ project with FormsModule; app root proxy /api to demo. Angular HttpClient alternative inject provideHttpClient() and use HttpParams.set; HttpClient.get<T>(url,{params,observe:"body"}), post(url,FormData,{reportProgress:true,observe:"events"}); RxJS switchMap cancels prior HTTP subscription. This example intentionally uses shared Axios to preserve contract across browser frameworks. No click bypasses backend authorization.

```typescript
import {Component,ElementRef,ViewChild,OnInit,OnDestroy} from "@angular/core";
import {FormsModule} from "@angular/forms";
import {getPage,getDetail,uploadFile,downloadFile,exportXlsx,importXlsx,beginResize,initialFilters,type Filters,type Order} from "../../shared/api/screenApi";
@Component({selector:"app-orders",standalone:true,imports:[FormsModule],styleUrls:["../../shared/styles/grid.css"],template:`
<section class="order-screen"><h2>Orders</h2><div class="order-toolbar">
<label>Search<input [ngModel]="filters.q" (ngModelChange)="search($event)"></label>
<label>Size<select [ngModel]="filters.size" (ngModelChange)="setSize($event)"><option [ngValue]="10">10</option><option [ngValue]="25">25</option><option [ngValue]="50">50</option></select></label>
<label>Width<input type="range" min="80" max="600" [(ngModel)]="width"></label><button (click)="download(true)">Export XLSX</button>
<label>Excel<input type="file" accept=".xlsx" (change)="files($event,true)"></label><label>Document<input type="file" accept=".png,.txt" (change)="files($event,false)"></label><button [disabled]="!doc" (click)="download(false)">Download</button></div>
<p role="status">{{loading?"Loading":notice}}</p><p role="alert" class="order-error">{{error}}</p>
<div class="order-scroll"><table class="order-table"><colgroup><col style="width:90px"><col [style.width.px]="width"><col style="width:150px"><col style="width:150px"><col style="width:100px"></colgroup>
<thead><tr><th scope="col">ID</th><th scope="col"><button (click)="sort()">Customer</button><span class="order-resize" aria-hidden="true" (pointerdown)="resize($event)"></span></th><th scope="col">Day</th><th scope="col">Amount</th><th scope="col">Detail</th></tr></thead>
<tbody>@for (row of rows; track row.id){<tr><td>{{row.id}}</td><td [title]="row.customer">{{row.customer}}</td><td>{{row.day}}</td><td>{{row.amountMinor}}</td><td><button (click)="show(row.id)">Open</button></td></tr>}</tbody></table></div>
<div class="order-pages"><button [disabled]="filters.page<=1||loading" (click)="page(-1)">Previous</button><span>{{filters.page}} / {{lastPage}}</span><button [disabled]="filters.page*filters.size>=total||loading" (click)="page(1)">Next</button></div>
<dialog #dialog class="order-detail" (close)="detail=null"><h3>Order detail</h3>@if(detail){<p>{{detail.customer}} — {{detail.amountMinor}}</p>}<form method="dialog"><button>Close</button></form></dialog></section>`})
export class OrdersComponent implements OnInit,OnDestroy{
 filters:Filters={...initialFilters};rows:Order[]=[];total=0;loading=false;error="";notice="";width=220;doc="";detail:Order|null=null;
 @ViewChild("dialog") dialog!:ElementRef<HTMLDialogElement>;
 private request?:AbortController;private detailRequest?:AbortController;private timer?:ReturnType<typeof setTimeout>;
 get lastPage(){return Math.max(1,Math.ceil(this.total/this.filters.size));}
 ngOnInit(){this.load();}
 ngOnDestroy(){clearTimeout(this.timer);this.request?.abort();this.detailRequest?.abort();}
 search(q:string){this.filters={...this.filters,q,page:1};this.load();}
 setSize(size:number){this.filters={...this.filters,size,page:1};this.load();}
 page(delta:number){this.filters={...this.filters,page:this.filters.page+delta};this.load();}
 sort(){const f=this.filters;this.filters={...f,sort:"customer",direction:f.sort==="customer"&&f.direction==="asc"?"desc":"asc",page:1};this.load();}
 resize(e:PointerEvent){beginResize(e,n=>this.width=n,this.width);}
 load(){clearTimeout(this.timer);this.request?.abort();const c=new AbortController();this.request=c;this.loading=true;this.error="";this.timer=setTimeout(async()=>{try{const p=await getPage(this.filters,c.signal);if(!c.signal.aborted){this.rows=p.items;this.total=p.total;}}catch{if(!c.signal.aborted){this.error="Load failed";this.rows=[];this.total=0;}}finally{if(!c.signal.aborted)this.loading=false;}},250);}
 async show(id:number){this.detailRequest?.abort();const c=new AbortController();this.detailRequest=c;try{const item=await getDetail(id,c.signal);if(!c.signal.aborted){this.detail=item;if(!this.dialog.nativeElement.open)this.dialog.nativeElement.showModal();}}catch{if(!c.signal.aborted)this.error="Detail failed";}}
 async files(e:Event,excel:boolean){const input=e.target as HTMLInputElement;const file=input.files?.[0];input.value="";if(!file)return;try{if(excel){const r=await importXlsx(file);this.notice="Imported "+r.imported;this.load();}else{const r=await uploadFile(file,undefined,n=>this.notice="Upload "+n+"%");this.doc=r.id;this.notice=r.status;}}catch{this.error="Upload failed";}}
 async download(excel:boolean){try{if(excel)await exportXlsx(this.filters);else await downloadFile(this.doc);}catch{this.error="Download failed";}}
}
```

| Line | Explanation of the code |
|---|---|
| 1 | Component decorator, DOM handle, lifecycle interfaces. |
| 2 | ngModel two-way binding directive module. |
| 3 | Import shared API and DTOs. |
| 4 | Standalone component imports forms; stylesheet relative path; inline template literal starts. |
| 5 | Feature root and toolbar. |
| 6 | One-way model plus change event emits updated string. |
| 7 | ngValue numeric options, no unintended string conversion. |
| 8 | Two-way width model, export handler. |
| 9 | File change events and doc availability guard. |
| 10 | Angular escaped interpolation and statuses. |
| 11 | Style binding width.px sets numeric width, shared scroll. |
| 12 | Sort event and header resize pointer. |
| 13 | Angular 17+ @for with identity tracking; escaped data values. |
| 14 | Property disabled binding and computed last page getter. |
| 15 | Template ref for dialog, conditional detail, native popup close. |
| 16 | Component implements lifecycle interfaces. |
| 17 | Typed state, explicit defaults, no global mutation. |
| 18 | Query template reference; initialized after view; clicked only after rendered. |
| 19 | Latest request and timer lifecycle private fields. |
| 20 | Getter computes count for template. |
| 21 | Initial data request on component init. |
| 22 | Cleanup timer and in-flight requests. |
| 23 | Update filter, reset page, reload. |
| 24 | Typed page size change. |
| 25 | Relative page navigation. |
| 26 | Stable allowed sort and direction toggle. |
| 27 | Pointer callback writes pixel width. |
| 28 | Debounce and cancel previous query; prevent stale results; update UI in default zone-based Angular. |
| 29 | Fetch authorized detail; latest request wins; native dialog. |
| 30 | Multipart import/upload, handle progress, refresh after success. |
| 31 | Export filtered XLSX / object download using common module. |
| 32 | End component. |

For OnPush/zoneless Angular use signals or markForCheck after async callbacks; use HttpClient RxJS takeUntilDestroyed for Angular-native network stack. Angular Material MatTable + MatPaginator/MatSort can map pageIndex+1 to shared filter; server-side total is separate.
