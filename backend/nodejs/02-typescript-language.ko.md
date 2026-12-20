# TypeScript — 타입 기반 애플리케이션 개발

[English](02-typescript-language.md)

## 시작하기와 선수 지식

Node와 프로젝트 고정 TS 설치: `npm install -D typescript`; `npx tsc --strict --target es2022 orders.ts`, `node orders.js`. Node 타입 제거는 타입 검사 아님.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `let x:number; const name:string; unknown; never; any` | unknown 좁히기 필요, any 검사 해제; 타입 런타임 소거. |
| `type Order={readonly id:number}; interface Repo<T>` | 구조 타입, readonly 얕음, interface 선언 병합 가능. |
| `class X { private _id=0; get id():number; }` | TS private 컴파일 시, JS # 런타임; getter 본문 필요. |
| `function parse(x:unknown):number; x as T` | 타입 단언 검증 아님; 타입 가드/스키마 사용. |
| `T[]; ReadonlyArray<T>; [number,string]; Map<K,V>; Set<T>` | 배열, 읽기전용 배열, 튜플, 해시맵, set. |
| `Partial<T>; Pick<T,K>; Omit<T,K>; Record<K,V>` | 갱신/프로젝션 타입 모델링; mass assignment 주의. |
| `type Result = {ok:true;value:T} or {ok:false;error:string}` | 판별 유니온; value 접근 전 ok 좁히기. |
| `if, switch, for...of, while, do; typeof; in` | JS 제어문 및 컴파일 타임 좁히기. |
| `Promise<T>; async function f():Promise<T>` | 비동기 결과 타입, HTTP 응답 unknown 검증. |
| `strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes` | null/부재/안전하지 않은 인덱스 컴파일 검사. |

## 코딩 실습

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

## 고급 구현 및 장애 대응

OpenAPI 생성 타입을 프론트/백에 공유하되 신뢰 경계에서 각각 검증. JSON 직단언 금지, 스키마 가드·union 완전성·project references·strict CI. 번들·컴파일 크기 추적.

## 공식 참조

- https://www.typescriptlang.org/docs/handbook/intro.html
- https://www.typescriptlang.org/tsconfig/
