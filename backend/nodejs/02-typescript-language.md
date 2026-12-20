# TypeScript — typed application development

[한국어](02-typescript-language.ko.md)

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
