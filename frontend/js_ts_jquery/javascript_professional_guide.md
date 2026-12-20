# JavaScript Professional Guide

[한국어](javascript_professional_guide.ko.md)

## Getting started and prerequisites

Node.js 24: `node orders.mjs`; expect 1250. Browser JS uses DOM; Node.js uses server APIs.

## Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `let, const, var; number, bigint, string, boolean, null, undefined` | Block scope vs function scope; const binding not frozen object; number IEEE 754. |
| `globalThis; export const; let count=0` | Prefer module scope; global mutable data leaks between requests. |
| `get id() { ... }; set id(value) { ... }` | Accessor property; validate incoming value; private # fields. |
| `Number(value); Number.parseInt(str,radix); String(value)` | Check Number.isFinite/Number.isSafeInteger; parseInt accepts prefix. |
| `Array.isArray(x); arr.push(...items) -> number; arr.slice(start,end)` | Dynamic arrays; slice shallow copy, splice mutates. |
| `arr.map(fn); filter(fn); reduce(fn,initial); find(fn)` | Callback receives element/index/array; find undefined on miss. |
| `Map.set(key,value) -> Map; get(key); Set.add(value)` | Any key; object keys coerced to string/symbol; no native tuple type. |
| `if, switch, for, for...of, for...in, while, do` | for...of values, for...in enumerable property keys; avoid forEach with await. |
| `===; ??; ?. ; destructuring; ...spread` | Strict equality, nullish fallback keeps zero; spread shallow. |
| `async function f(); Promise.all(iterable); Promise.allSettled(...)` | Fail-fast all, settled outcomes; cap concurrency; Promise.race not cancellation. |
| `try/catch/finally; throw new Error(message,{cause})` | Propagate meaningful error; never log secrets. |

## Coding exercise

```javascript
const id = Number("42");
if (!Number.isSafeInteger(id)) throw new Error("invalid id");
const rows = [{id, amount:1250}];
const index = new Map(rows.map(row => [row.id,row]));
const total = rows.reduce((sum,row) => sum+row.amount,0);
if (index.has(id)) console.log(total);
```

## Advanced implementation and failure handling

Use integer minor currency units or decimal library, schema validation of JSON, parameterized SQL, streaming for huge files and AbortSignal for I/O. Event-loop delay, heap and active handles reveal blocking sync operations or resource leaks.

## Official references

- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
- https://nodejs.org/api/
