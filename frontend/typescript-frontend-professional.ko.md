# TypeScript Frontend Professional

[English](typescript-frontend-professional.md)

[JavaScript](../backend/nodejs/01-javascript-language.ko.md), [TypeScript 언어](../backend/nodejs/02-typescript-language.ko.md) 순서로 학습한다. 브라우저 props/form/API DTO는 strict 타입, DOM 요소 null 체크, event.target EventTarget 좁히기, JSON 런타임 검증이 필요하다.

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

CI에서 프로젝트 고정 tsc --noEmit 및 브라우저 테스트. 타입 단언은 서버 응답 검증이 아니다. schema·null DOM·낡은 요청·API 계약 진단부터 진행. [AJAX](01-ajax-http-client.ko.md), [React](react/react-frontend-professional.ko.md), [Vue](vue/vue-frontend-professional.ko.md), [Angular](angular/angular-frontend-professional.ko.md), [그리드/차트](02-grid-chart-ui.ko.md) 연결.
