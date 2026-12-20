# TypeScript Professional Guide

[한국어](typescript_professional_guide.ko.md)

## Getting started and prerequisites

Install Node and project-pinned TypeScript: `npm install -D typescript`; `npx tsc --strict --target es2022 orders.ts`, then `node orders.js`. Node native type stripping is not type-checking.

## Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `let x:number; const name:string; unknown; never; any` | unknown requires narrowing; any disables checking; types erased at runtime. |
| `type Order={readonly id:number}; interface Repo<T>` | Structural typing; readonly shallow; interfaces can merge. |
| `class X { private _id=0; get id():number; }` | TS private compile-time; JS # fields runtime. Getter requires body. |
| `function parse(x:unknown):number; x as T` | Assertion does not validate; use type guards and validation. |
| `T[]; ReadonlyArray<T>; [number,string]; Map<K,V>; Set<T>` | Array, readonly array, fixed tuple shape, hash map and set. |
| `Partial<T>; Pick<T,K>; Omit<T,K>; Record<K,V>` | Model update and projection shapes; avoid mass assignment. |
| `type Result = {ok:true;value:T} or {ok:false;error:string}` | Discriminated union; narrow by ok before accessing value. |
| `if, switch, for...of, while, do; typeof; in` | JavaScript control flow with compile-time narrowing. |
| `Promise<T>; async function f():Promise<T>` | Type async result; validate HTTP response as unknown. |
| `strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes` | Compiler settings catch null, absent and unsafe index access. |

## Coding exercise

```typescript
type Order = { readonly id: number; amount: number };
function parseId(value: unknown): number {
  if (typeof value !== "string" && typeof value !== "number")
    throw new Error("bad type");
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("bad id");
  return id;
}
const rows: Order[] = [{id:parseId("42"),amount:1250}];
const index = new Map<number,Order>(rows.map(row => [row.id,row]));
console.log(index.get(42)?.amount);
```

## Advanced implementation and failure handling

Share generated OpenAPI types between frontend and backend but validate at both trust boundaries. Never cast JSON directly; use schema guards, exhaustive union checks, project references and strict CI. Track bundle and compilation size.

## Official references

- https://www.typescriptlang.org/docs/handbook/intro.html
- https://www.typescriptlang.org/tsconfig/

## TypeScript Frontend Professional

[한국어](typescript_professional_guide.ko.md)

Start with [JavaScript](javascript_professional_guide.md), then [TypeScript language](typescript_professional_guide.md). In the browser, use strict types for props, form data and API DTOs; DOM elements can be null, event.target is EventTarget and must be narrowed, and JSON must be validated at runtime.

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

Use project-pinned tsc --noEmit in CI plus browser tests. A type assertion does not validate the server response. Diagnose invalid schema, null DOM, stale requests and failed API contracts before modifying frontend types. See [AJAX](../01-ajax-http-client.md), [React](../react/react_professional_guide.md), [Vue](../vue/vue_professional_guide.md), [Angular](../angular/angular_professional_guide.md), and [grid/chart](../02-grid-chart-ui.md).
