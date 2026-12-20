# Python — language and standard library

[한국어](01-language-reference.ko.md)

## Getting started and prerequisites

Python 3.12, `python -m venv .venv`, `python orders.py`; expect 12.50. Learn imports, venv, typing and SQL.

## Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `int, float, bool, str, Decimal, None` | Arbitrary precision int; Decimal from string for money; None is absence. |
| `name = value; global n; nonlocal n` | Names bind objects; avoid shared mutable globals and default list arguments. |
| `@property; @name.setter; @dataclass(frozen=True)` | Managed attributes and shallow immutable records. |
| `int(x,base=10); str(x); float(x); Decimal(str)` | Catch ValueError; int(float) truncates; Decimal avoids binary float error. |
| `list.append(x) -> None; list.extend(iterable); tuple(iterable)` | List dynamic, tuple immutable container; mutable items remain mutable. |
| `dict.get(key,default); dict.items(); set.add(x)` | Hash map and set; insertion-ordered dict; keys must be hashable. |
| `for x in xs; enumerate(xs,start=0); zip(a,b,strict=True)` | Indexed or parallel iteration; strict zip detects mismatched lengths. |
| `if/elif/else; match/case; while; for/else` | Loop else executes if no break; no do-while keyword. |
| `map(fn,iterable); filter(fn,iterable); sorted(xs,key=fn)` | Lazy map/filter; sorted returns new list. |
| `with open(path,"r",encoding="utf-8") as f; try/except/finally` | Deterministic close; catch narrow exceptions. |
| `async def f(); await; asyncio.TaskGroup` | Use structured concurrency; do not block event loop with sync I/O. |

## Coding exercise

```python
from dataclasses import dataclass
from decimal import Decimal
@dataclass(frozen=True)
class Order:
    id: int
    amount: Decimal
def main():
    rows = [Order(int("42"), Decimal("12.50"))]
    index = {row.id: row for row in rows}
    total = sum((row.amount for row in rows), Decimal("0"))
    if 42 in index:
        print(total)
if __name__ == "__main__":
    main()
```

## Advanced implementation and failure handling

Use DB-API parameter binding; connections/transactions scoped to request, check driver thread safety. Async database client for async endpoints, bounded worker for CPU, profile with cProfile/tracemalloc. Validate input with schema; type hints do not enforce runtime types.

## Official references

- https://docs.python.org/3/tutorial/
- https://docs.python.org/3/library/
