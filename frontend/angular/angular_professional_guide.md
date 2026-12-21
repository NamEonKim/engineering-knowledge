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
// DOC: Import or declare the named module, namespace or standard-library dependency.
import {Component,inject} from "@angular/core";
// DOC: Import or declare the named module, namespace or standard-library dependency.
import {AsyncPipe} from "@angular/common";
// DOC: Import or declare the named module, namespace or standard-library dependency.
import {ReactiveFormsModule,FormControl} from "@angular/forms";
// DOC: Import or declare the named module, namespace or standard-library dependency.
import {HttpClient} from "@angular/common/http";
// DOC: Import or declare the named module, namespace or standard-library dependency.
import {debounceTime,distinctUntilChanged,switchMap,startWith,catchError,of,map} from "rxjs";
// DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
type Row={id:number;amountMinor:number};
// DOC: Framework/decorator metadata binds class, lifecycle, route or immutable data contract.
@Component({selector:"app-orders",standalone:true,imports:[ReactiveFormsModule,AsyncPipe],
 template:`<label>Search <input [formControl]="q"></label>
 @if (state$ | async; as state) {
  <p role="alert">{{state.error}}</p>
  <table><tbody>@for(row of state.items; track row.id){
   <tr><td>{{row.id}}</td><td>{{row.amountMinor}}</td></tr>
  }</tbody></table>
 }`})
// DOC: Define a class/interface; methods and fields belong to this type.
export class OrdersComponent {
 // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
 private http=inject(HttpClient);
 // DOC: Initialize reactive state/control; framework schedules updates.
 q=new FormControl("",{nonNullable:true});
 // DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
 state$=this.q.valueChanges.pipe(startWith(""),debounceTime(300),distinctUntilChanged(),
   // DOC: Issue asynchronous HTTP request with endpoint and optional cancellation/timeout.
   switchMap(q=>this.http.get<{items:Row[]}>("/api/orders",{params:{q}}).pipe(
     // DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
     map(res=>({items:res.items,error:""})),
     // DOC: Check HTTP or async error before exposing result to user.
     catchError(()=>of({items:[] as Row[],error:"Request failed"})))));
// DOC: Close the current class, function or expression scope.
}
```

### Official resources

- https://angular.dev/guide/http
- https://material.angular.io/components/table/overview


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


## Angular standalone component, API state and grid screen

Angular 17+ project with FormsModule; app root proxy /api to demo. Angular HttpClient alternative inject provideHttpClient() and use HttpParams.set; HttpClient.get<T>(url,{params,observe:"body"}), post(url,FormData,{reportProgress:true,observe:"events"}); RxJS switchMap cancels prior HTTP subscription. This example intentionally uses shared Axios to preserve contract across browser frameworks. No click bypasses backend authorization.

```typescript
// Component decorator, DOM handle, lifecycle interfaces.
import { Component, ElementRef, ViewChild, OnInit, OnDestroy } from "@angular/core";
// ngModel two-way binding directive module.
import { FormsModule } from "@angular/forms";
// Import shared API and DTOs.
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
// Standalone component imports forms; stylesheet relative path; inline template literal starts.
@Component({
  selector: "app-orders",
  standalone: true,
  imports: [FormsModule],
  styleUrls: ["../../shared/styles/grid.css"],
  template: ` <!-- Feature root and toolbar. -->
    <section class="order-screen">
      <h2>Orders</h2>
      <div class="order-toolbar">
        <!-- One-way model plus change event emits updated string. -->
        <label>Search<input [ngModel]="filters.q" (ngModelChange)="search($event)" /></label>
        <!-- ngValue numeric options, no unintended string conversion. -->
        <label
          >Size<select [ngModel]="filters.size" (ngModelChange)="setSize($event)">
            <option [ngValue]="10">10</option>
            <option [ngValue]="25">25</option>
            <option [ngValue]="50">50</option>
          </select></label
        >
        <!-- Two-way width model, export handler. -->
        <label>Width<input type="range" min="80" max="600" [(ngModel)]="width" /></label
        ><button (click)="download(true)">Export XLSX</button>
        <!-- File change events and doc availability guard. -->
        <label>Excel<input type="file" accept=".xlsx" (change)="files($event, true)" /></label
        ><label
          >Document<input
            type="file"
            accept=".png,.txt"
            (change)="files($event, false)" /></label
        ><button [disabled]="!doc" (click)="download(false)">Download</button>
      </div>
      <!-- Angular escaped interpolation and statuses. -->
      <p role="status">{{ loading ? "Loading" : notice }}</p>
      <p role="alert" class="order-error">{{ error }}</p>
      <!-- Style binding width.px sets numeric width, shared scroll. -->
      <div class="order-scroll">
        <table class="order-table">
          <colgroup>
            <col style="width:90px" />
            <col [style.width.px]="width" />
            <col style="width:150px" />
            <col style="width:150px" />
            <col style="width:100px" />
          </colgroup>
          <!-- Sort event and header resize pointer. -->
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">
                <button (click)="sort()">Customer</button
                ><span
                  class="order-resize"
                  aria-hidden="true"
                  (pointerdown)="resize($event)"
                ></span>
              </th>
              <th scope="col">Day</th>
              <th scope="col">Amount</th>
              <th scope="col">Detail</th>
            </tr>
          </thead>
          <!-- Angular 17+ @for with identity tracking; escaped data values. -->
          <tbody>
            @for (row of rows; track row.id) {
              <tr>
                <td>{{ row.id }}</td>
                <td [title]="row.customer">{{ row.customer }}</td>
                <td>{{ row.day }}</td>
                <td>{{ row.amountMinor }}</td>
                <td><button (click)="show(row.id)">Open</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <!-- Property disabled binding and computed last page getter. -->
      <div class="order-pages">
        <button [disabled]="filters.page <= 1 || loading" (click)="page(-1)">Previous</button
        ><span>{{ filters.page }} / {{ lastPage }}</span
        ><button [disabled]="filters.page * filters.size >= total || loading" (click)="page(1)">
          Next
        </button>
      </div>
      <!-- Template ref for dialog, conditional detail, native popup close. -->
      <dialog #dialog class="order-detail" (close)="detail = null">
        <h3>Order detail</h3>
        @if (detail) {
          <p>{{ detail.customer }} — {{ detail.amountMinor }}</p>
        }
        <form method="dialog"><button>Close</button></form>
      </dialog>
    </section>`,
})
// Component implements lifecycle interfaces.
export class OrdersComponent implements OnInit, OnDestroy {
  // Typed state, explicit defaults, no global mutation.
  filters: Filters = { ...initialFilters };
  rows: Order[] = [];
  total = 0;
  loading = false;
  error = "";
  notice = "";
  width = 220;
  doc = "";
  detail: Order | null = null;
  // Query template reference; initialized after view; clicked only after rendered.
  @ViewChild("dialog") dialog!: ElementRef<HTMLDialogElement>;
  // Latest request and timer lifecycle private fields.
  private request?: AbortController;
  private detailRequest?: AbortController;
  private timer?: ReturnType<typeof setTimeout>;
  // Getter computes count for template.
  get lastPage() {
    return Math.max(1, Math.ceil(this.total / this.filters.size));
  }
  // Initial data request on component init.
  ngOnInit() {
    this.load();
  }
  // Cleanup timer and in-flight requests.
  ngOnDestroy() {
    clearTimeout(this.timer);
    this.request?.abort();
    this.detailRequest?.abort();
  }
  // Update filter, reset page, reload.
  search(q: string) {
    this.filters = { ...this.filters, q, page: 1 };
    this.load();
  }
  // Typed page size change.
  setSize(size: number) {
    this.filters = { ...this.filters, size, page: 1 };
    this.load();
  }
  // Relative page navigation.
  page(delta: number) {
    this.filters = { ...this.filters, page: this.filters.page + delta };
    this.load();
  }
  // Stable allowed sort and direction toggle.
  sort() {
    const f = this.filters;
    this.filters = {
      ...f,
      sort: "customer",
      direction: f.sort === "customer" && f.direction === "asc" ? "desc" : "asc",
      page: 1,
    };
    this.load();
  }
  // Pointer callback writes pixel width.
  resize(e: PointerEvent) {
    beginResize(e, (n) => (this.width = n), this.width);
  }
  // Debounce and cancel previous query; prevent stale results; update UI in default zone-based Angular.
  load() {
    clearTimeout(this.timer);
    this.request?.abort();
    const c = new AbortController();
    this.request = c;
    this.loading = true;
    this.error = "";
    this.timer = setTimeout(async () => {
      try {
        const p = await getPage(this.filters, c.signal);
        if (!c.signal.aborted) {
          this.rows = p.items;
          this.total = p.total;
        }
      } catch {
        if (!c.signal.aborted) {
          this.error = "Load failed";
          this.rows = [];
          this.total = 0;
        }
      } finally {
        if (!c.signal.aborted) this.loading = false;
      }
    }, 250);
  }
  // Fetch authorized detail; latest request wins; native dialog.
  async show(id: number) {
    this.detailRequest?.abort();
    const c = new AbortController();
    this.detailRequest = c;
    try {
      const item = await getDetail(id, c.signal);
      if (!c.signal.aborted) {
        this.detail = item;
        if (!this.dialog.nativeElement.open) this.dialog.nativeElement.showModal();
      }
    } catch {
      if (!c.signal.aborted) this.error = "Detail failed";
    }
  }
  // Multipart import/upload, handle progress, refresh after success.
  async files(e: Event, excel: boolean) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      if (excel) {
        const r = await importXlsx(file);
        this.notice = "Imported " + r.imported;
        this.load();
      } else {
        const r = await uploadFile(file, undefined, (n) => (this.notice = "Upload " + n + "%"));
        this.doc = r.id;
        this.notice = r.status;
      }
    } catch {
      this.error = "Upload failed";
    }
  }
  // Export filtered XLSX / object download using common module.
  async download(excel: boolean) {
    try {
      if (excel) await exportXlsx(this.filters);
      else await downloadFile(this.doc);
    } catch {
      this.error = "Download failed";
    }
  }
  // End component.
}
```

For OnPush/zoneless Angular use signals or markForCheck after async callbacks; use HttpClient RxJS takeUntilDestroyed for Angular-native network stack. Angular Material MatTable + MatPaginator/MatSort can map pageIndex+1 to shared filter; server-side total is separate.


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



Use Angular Material via ng add @angular/material; MatTable/MatSort/MatPaginator with explicit server page. Angular HttpClient provideHttpClient and RxJS switchMap is framework-native alternative to Axios; this example uses HttpClient. Configure proxy /api.


### Angular component class, FormGroup, HttpClient and chart

```typescript
// Component metadata and lifecycle DI.
import {
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnInit,
  OnDestroy,
  inject,
} from "@angular/core";
// Native HTTP client and immutable params.
import { HttpClient, HttpParams } from "@angular/common/http";
// Typed form events and module.
import { FormBuilder, ReactiveFormsModule } from "@angular/forms";
// Material table directive module.
import { MatTableModule } from "@angular/material/table";
// Paginator module and event DTO.
import { MatPaginatorModule, type PageEvent } from "@angular/material/paginator";
// Sort directive and typed event.
import { MatSortModule, type Sort } from "@angular/material/sort";
// Reactive request pipeline operators.
import { catchError, debounceTime, Subject, switchMap, of } from "rxjs";
// Tie subscriptions to component lifecycle.
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
// Chart.js integration.
import { Chart, registerables } from "chart.js";
// Register chart components once.
Chart.register(...registerables);
// Grid DTO.
type Row = { id: number; customer: string; day: string; amountMinor: number };
// Daily aggregation DTO.
type Point = { day: string; count: number; amountMinor: number };
// HTTP response envelope.
type Result = { items: Row[]; total: number; series: Point[] };
// Standalone component imports and external template.
@Component({
  selector: "app-advanced-orders",
  standalone: true,
  imports: [ReactiveFormsModule, MatTableModule, MatSortModule, MatPaginatorModule],
  templateUrl: "./advanced-orders.html",
})
// Class implements page lifecycle contracts.
export class AdvancedOrdersComponent implements OnInit, AfterViewInit, OnDestroy {
  // Dependency injected HTTP client, configure provideHttpClient in bootstrap.
  private http = inject(HttpClient);
  // DestroyRef for automatic subscription cancellation.
  private destroy = inject(DestroyRef);
  // Non-nullable typed FormBuilder.
  private fb = inject(FormBuilder).nonNullable;
  // Typed reactive form controls incl multi-select string array.
  filters = this.fb.group({
    q: "",
    mode: "sql",
    customers: this.fb.control<string[]>([]),
    combo: "",
    start: "",
    end: "",
  });
  // MatPaginator zero-based and column width in px.
  page = 0;
  size = 25;
  sort = "id";
  direction = "asc";
  width = 220;
  // Explicit data and UI state fields.
  rows: Row[] = [];
  points: Point[] = [];
  total = 0;
  error = "";
  busy = false;
  detail: Row | null = null;
  // Material table displayedColumns list.
  columns = ["customer", "day", "amountMinor"];
  // Subject emits search trigger without payload.
  private reload$ = new Subject<void>();
  // Template #chart ref available after view init.
  @ViewChild("chart") canvas!: ElementRef<HTMLCanvasElement>;
  // Native detail dialog ref.
  @ViewChild("detailDialog") dialog!: ElementRef<HTMLDialogElement>;
  // Chart instance owned by this component.
  private chart?: Chart<"bar", number[], string>;
  // Page entry hook runs once.
  ngOnInit() {
    // Reactive form individual change emits, reset paging and trigger search.
    this.filters.valueChanges.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      this.page = 0;
      this.reload();
    });
    // Debounce then cancel prior HTTP observable on newer request.
    this.reload$
      .pipe(
        debounceTime(300),
        switchMap(() => {
          // Set loading and clear error.
          this.busy = true;
          this.error = "";
          // Typed form values incl multi array.
          const f = this.filters.getRawValue();
          // HttpParams is immutable; capture returned instances; convert page index.
          let params = new HttpParams()
            .set("q", f.q)
            .set("mode", f.mode)
            .set("start", f.start)
            .set("end", f.end)
            .set("page", this.page + 1)
            .set("size", this.size)
            .set("sort", this.sort)
            .set("direction", this.direction);
          // Repeat multiselect keys.
          for (const c of f.customers) params = params.append("customer", c);
          // Combobox value adds filter.
          if (f.combo) params = params.append("customer", f.combo);
          // Typed GET and per-request error recovery preserves outer stream.
          return this.http.get<Result>("/api/search", { params }).pipe(
            catchError(() => {
              this.error = "Search unavailable";
              return of({ items: [], total: 0, series: [] });
            }),
          );
          // Only latest result updates table/dashboard; teardown on destroy.
        }),
        takeUntilDestroyed(this.destroy),
      )
      .subscribe((data) => {
        this.rows = data.items;
        this.total = data.total;
        this.points = data.series;
        this.busy = false;
        this.draw();
      });
    // Initial query trigger.
    this.reload();
    // End init.
  }
  // DOM mount hook, chart canvas ready.
  ngAfterViewInit() {
    // Chart click patches calendar form, triggers query.
    this.chart = new Chart(this.canvas.nativeElement, {
      type: "bar",
      data: { labels: [], datasets: [{ label: "Orders", data: [] }] },
      options: {
        onClick: (_, elements) => {
          const p = this.points[elements[0]?.index];
          if (p) this.filters.patchValue({ start: p.day, end: p.day });
        },
      },
    });
    // Render data already returned before view init.
    this.draw();
    // End view init.
  }
  // Destroy chart; RxJS subscriptions automatically disposed.
  ngOnDestroy() {
    this.chart?.destroy();
  }
  // Search button handler emits request trigger.
  reload() {
    this.reload$.next();
  }
  // Reset all form controls and paging.
  reset() {
    this.filters.reset();
    this.page = 0;
    this.reload();
  }
  // Paginator pageIndex/pageSize typed parameters.
  onPage(event: PageEvent) {
    this.page = event.pageIndex;
    this.size = event.pageSize;
    this.reload();
  }
  // MatSort active/direction; empty direction uses default.
  onSort(event: Sort) {
    this.sort = event.active || "id";
    this.direction = event.direction || "asc";
    this.page = 0;
    this.reload();
  }
  // Column width numeric clamp.
  onResize(px: number) {
    this.width = Math.max(80, Math.min(600, px));
  }
  // Scroll metrics; use rAF throttle for heavy logic.
  onScroll(event: Event) {
    const e = event.currentTarget as HTMLElement;
    e.dataset.pos = e.scrollLeft + "," + e.scrollTop;
  }
  // Detail typed HTTP, modal and destroy cancellation; add switchMap for rapid clicks.
  open(id: number) {
    this.http
      .get<Row>("/api/orders/" + id)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (r) => {
          this.detail = r;
          if (!this.dialog.nativeElement.open) this.dialog.nativeElement.showModal();
        },
        error: () => (this.error = "Detail unavailable"),
      });
  }
  // Update chart labels/data without animation; aggregate API source.
  private draw() {
    if (!this.chart) return;
    this.chart.data.labels = this.points.map((p) => p.day);
    this.chart.data.datasets[0].data = this.points.map((p) => p.count);
    this.chart.update("none");
  }
  // End component class.
}
```


### Angular Material template: events, calendar, controls and pagination

```html
<!-- Breadcrumb route depth. -->
<nav aria-label="Breadcrumb">Operations / Orders</nav>
<!-- Reactive form group submit binding. -->
<form [formGroup]="filters" (ngSubmit)="reload()">
  <!-- Text control valueChanges handled by class. -->
  <input formControlName="q" aria-label="Search" />
  <!-- Single select bound to form. -->
  <select formControlName="mode" aria-label="Engine">
    <option>sql</option>
    <option>elastic</option>
    <option>vector</option>
    <option>hybrid</option>
  </select>
  <!-- Multi select array control. -->
  <select multiple formControlName="customers" aria-label="Customers">
    <option>Kim</option>
    <option>Lee</option>
  </select>
  <!-- Editable native combo and list. -->
  <input
    formControlName="combo"
    list="angular-customers"
    aria-label="Customer combo"
  /><datalist id="angular-customers">
    <option value="Kim"></option>
    <option value="Lee"></option>
  </datalist>
  <!-- ISO date calendar controls. -->
  <input type="date" formControlName="start" aria-label="From" /><input
    type="date"
    formControlName="end"
    aria-label="To"
  />
  <!-- Submit and explicit reset action. -->
  <button type="submit">Search</button><button type="button" (click)="reset()">Reset</button>
  <!-- End form. -->
</form>
<!-- Numeric range value, keyboard resizing. -->
<input
  #w
  type="range"
  min="80"
  max="600"
  [value]="width"
  (input)="onResize(w.valueAsNumber)"
  aria-label="Column width"
/>
<!-- Both scroll axes and event object. -->
<div style="overflow: auto; max-height: 400px" (scroll)="onScroll($event)">
  <!-- Material server sort event; raw page rows not MatTableDataSource client filtering. -->
  <table
    mat-table
    [dataSource]="rows"
    matSort
    (matSortChange)="onSort($event)"
    style="min-width: 800px; table-layout: fixed"
  >
    <!-- Header sort/width and row detail click. -->
    <ng-container matColumnDef="customer"
      ><th mat-header-cell *matHeaderCellDef mat-sort-header [style.width.px]="width">
        Customer
      </th>
      <td mat-cell *matCellDef="let row">
        <button (click)="open(row.id)">{{row.customer}}</button>
      </td></ng-container
    >
    <!-- Date grid column. -->
    <ng-container matColumnDef="day"
      ><th mat-header-cell *matHeaderCellDef mat-sort-header>Day</th>
      <td mat-cell *matCellDef="let row">{{row.day}}</td></ng-container
    >
    <!-- Numeric amount grid column. -->
    <ng-container matColumnDef="amountMinor"
      ><th mat-header-cell *matHeaderCellDef mat-sort-header>Amount</th>
      <td mat-cell *matCellDef="let row">{{row.amountMinor}}</td></ng-container
    >
    <!-- Sticky header and typed column list. -->
    <tr mat-header-row *matHeaderRowDef="columns; sticky: true"></tr>
    <tr mat-row *matRowDef="let row; columns: columns"></tr>
    <!-- Close grid. -->
  </table>
  <!-- Close scroll wrapper. -->
</div>
<!-- Remote pagination receives full count and event DTO. -->
<mat-paginator
  [length]="total"
  [pageIndex]="page"
  [pageSize]="size"
  [pageSizeOptions]="[10,25,50]"
  (page)="onPage($event)"
></mat-paginator>
<!-- Chart view ref. -->
<canvas #chart aria-label="Daily orders"></canvas>
<!-- Error message. -->
<p role="alert">{{error}}</p>
<!-- Detail popup with close dialog form. -->
<dialog #detailDialog>
  <p>{{detail?.customer}}</p>
  <form method="dialog"><button>Close</button></form>
</dialog>
```


### Event verification checklist

Page entry and exit; rapid route switching; click/double-click; pointerdown/move/up/cancel; Enter/Escape/Tab and focus/blur; compositionstart/end (Korean IME); input/change/submit/reset; checkbox and multi-select; dropdown and combo; date range invalid/empty; pagination first/last; sort ascending/descending; resize min/max; horizontal/vertical scroll and virtualization; loading/error/empty/stale; chart drill-down and resize; upload progress/cancel; download; import/export; dashboard totals and consistent tenant. UI E2E framework/runtime not assumed by API unit tests.


### Angular Router route and input event methods

```typescript
// Standalone component dependencies.
import { Component, DestroyRef, inject, OnInit } from "@angular/core";
// Route param stream, imperative navigate and nested link/outlet.
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from "@angular/router";
// Automatic lifecycle unsubscribe.
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
// Nested route link and outlet.
@Component({
  selector: "app-order-route",
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: "<a routerLink='/orders'>Orders</a><router-outlet></router-outlet>",
})
// Component route methods.
export class OrderRoute implements OnInit {
  // ActivatedRoute current route state.
  private route = inject(ActivatedRoute);
  // Router navigation service.
  private router = inject(Router);
  // Lifecycle cancellation.
  private destroy = inject(DestroyRef);
  // Class field UI state.
  value = "";
  focused = false;
  // Init and parameter changes stream, no leaked subscriptions.
  ngOnInit() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroy)).subscribe((p) => {
      const id =
        p.get("id"); /* validate id; use switchMap with HTTP detail in real component */
    });
  }
  // Route segment array and typed ID.
  goDetail(id: number) {
    void this.router.navigate(["/orders", id]);
  }
  // Focus event handler.
  onFocus() {
    this.focused = true;
  }
  // Blur normalization.
  onBlur() {
    this.focused = false;
    this.value = this.value.trim();
  }
  // Keyboard Escape reset.
  onKey(e: KeyboardEvent) {
    if (e.key === "Escape") this.value = "";
  }
  // End component route class.
}
```


Menu depth: use a validated route tree with Angular Material MatSidenav, MatNavList, MatExpansionPanel or MatTree; use routerLink and routerLinkActive, track stable ID with @for. Route guard can redirect but API checks authority.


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
`report-button.component.ts`

```typescript
import { Component, DestroyRef, inject, input, signal } from "@angular/core";
import {
  ReportClient,
  downloadReport,
  type ReportFilters,
} from "./report-client";

// Standalone component exposes filter input and independent report state.
@Component({
  selector: "app-report-button",
  standalone: true,
  template: `
    <button [disabled]="busy()" (click)="start()">Generate report</button>
    <button [disabled]="!busy()" (click)="stop()">Stop waiting</button>
    <output aria-live="polite">{{ status() }}</output>
  `,
})
export class ReportButtonComponent {
  filters = input.required<ReportFilters>();
  status = signal("");
  busy = signal(false);
  private active?: AbortController;
  private retry = { fingerprint: "", key: "" };

  constructor() {
    // Tie request cancellation to route/component teardown.
    inject(DestroyRef).onDestroy(() => this.active?.abort());
  }

  async start() {
    if (this.active) return;
    const fingerprint = JSON.stringify(this.filters());
    if (this.retry.fingerprint !== fingerprint || !this.retry.key) {
      this.retry = { fingerprint, key: crypto.randomUUID() };
    }
    const controller = new AbortController();
    this.active = controller;
    this.busy.set(true);
    try {
      const path = await new ReportClient().createAndWait(
        JSON.parse(fingerprint) as ReportFilters,
        this.retry.key,
        controller.signal,
        (state) => {
          if (!controller.signal.aborted) this.status.set(state);
        },
      );
      if (!controller.signal.aborted) {
        downloadReport(path);
        this.retry.key = "";
        this.status.set("Report downloaded");
      }
    } catch {
      if (!controller.signal.aborted)
        this.status.set("Report failed; retry safely");
    } finally {
      if (this.active === controller) {
        this.active = undefined;
        if (!controller.signal.aborted) this.busy.set(false);
      }
    }
  }

  // Stop local polling; no false claim that a backend task was cancelled.
  stop() {
    this.active?.abort();
    this.active = undefined;
    this.busy.set(false);
    this.status.set("Stopped waiting; server job may continue");
  }
}
```

```typescript
// Add ReportButtonComponent to the parent's standalone imports array.
// In the parent template bind its input, e.g.:
// <app-report-button [filters]="reportFilters()" />
// The parent's computed signal converts current filters into a typed DTO.
reportFilters = computed<ReportFilters>(() => ({
  format: "XLSX",
  q: this.filters.controls.q.value,
  customers: this.filters.controls.customers.value,
  start: this.filters.controls.start.value,
  end: this.filters.controls.end.value,
}));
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
