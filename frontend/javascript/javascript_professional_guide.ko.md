# JavaScript Professional Guide

[English](javascript_professional_guide.md)

## 시작하기와 선수 지식

Node.js 24: `node orders.mjs`; 결과 1250. 브라우저 DOM과 Node 서버 API 구별.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `let, const, var; number, bigint, string, boolean, null, undefined` | 블록/함수 스코프 구별, const 객체 불변 아님; number IEEE 754. |
| `globalThis; export const; let count=0` | 모듈 스코프 우선; 전역 가변 데이터 요청 사이 누수. |
| `get id() { ... }; set id(value) { ... }` | 접근자 프로퍼티, 입력 검증, # private 필드. |
| `Number(value); Number.parseInt(str,radix); String(value)` | 유한값/안전정수 확인; parseInt는 접두부만 파싱 가능. |
| `Array.isArray(x); arr.push(...items) -> number; arr.slice(start,end)` | 동적 배열; slice 얕은 복사, splice 변경. |
| `arr.map(fn); filter(fn); reduce(fn,initial); find(fn)` | 콜백 요소/인덱스/배열; find 누락시 undefined. |
| `Map.set(key,value) -> Map; get(key); Set.add(value)` | 임의 키, object 키 문자열/symbol 강제; native tuple 없음. |
| `if, switch, for, for...of, for...in, while, do` | of 값, in 열거 키; forEach 내부 await 대기 안 됨. |
| `===; ??; ?. ; destructuring; ...spread` | 엄격 동등성, nullish 기본값 0 유지, spread 얕은 복사. |
| `async function f(); Promise.all(iterable); Promise.allSettled(...)` | all 실패 우선, settled 결과 전체; 동시성 제한, race 취소 아님. |
| `try/catch/finally; throw new Error(message,{cause})` | 맥락 포함 오류 전달; 비밀 로그 금지. |

## 코딩 실습

```javascript
const id = Number("42");
if (!Number.isSafeInteger(id)) throw new Error("invalid id");
const rows = [{id, amount:1250}];
const index = new Map(rows.map(row => [row.id,row]));
const total = rows.reduce((sum,row) => sum+row.amount,0);
if (index.has(id)) console.log(total);
```

## 고급 구현 및 장애 대응

정수 최소 화폐 단위 또는 decimal 라이브러리, JSON 스키마 검증·SQL 바인딩·대용량 파일 스트리밍·AbortSignal. 이벤트루프 지연/힙/핸들로 동기 차단·누수 진단.

## 공식 참조

- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
- https://nodejs.org/api/
