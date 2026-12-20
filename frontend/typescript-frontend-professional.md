# TypeScript Frontend Professional

[한국어](typescript-frontend-professional.ko.md)

Start with [JavaScript](../backend/nodejs/01-javascript-language.md), then [TypeScript language](../backend/nodejs/02-typescript-language.md). In the browser, use strict types for props, form data and API DTOs; DOM elements can be null, event.target is EventTarget and must be narrowed, and JSON must be validated at runtime.

```typescript
type Order = {id: number; amountMinor: number};
function isOrder(x: unknown): x is Order {
  if (typeof x !== "object" || x === null) return false;
  const y = x as Record<string, unknown>;
  return typeof y.id === "number" && Number.isSafeInteger(y.id)
    && typeof y.amountMinor === "number" && Number.isSafeInteger(y.amountMinor);
}
function onInput(e: Event) {
  if (e.target instanceof HTMLInputElement) console.log(e.target.value);
}
async function load(): Promise<Order[]> {
  const r = await fetch("/api/orders");
  if (!r.ok) throw new Error("HTTP "+r.status);
  const body: unknown = await r.json();
  if (typeof body !== "object" || body === null || !("items" in body)
      || !Array.isArray(body.items) || !body.items.every(isOrder))
    throw new Error("Invalid response schema");
  return body.items;
}
```

Use project-pinned tsc --noEmit in CI plus browser tests. A type assertion does not validate the server response. Diagnose invalid schema, null DOM, stale requests and failed API contracts before modifying frontend types. See [AJAX](01-ajax-http-client.md), [React](react/react-frontend-professional.md), [Vue](vue/vue-frontend-professional.md), [Angular](angular/angular-frontend-professional.md), and [grid/chart](02-grid-chart-ui.md).
