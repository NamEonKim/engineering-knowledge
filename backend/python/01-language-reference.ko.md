# Python — 언어·표준 라이브러리

[English](01-language-reference.md)

## 시작하기와 선수 지식

Python 3.12, `python -m venv .venv`, `python orders.py`; 12.50. import·venv·타입·SQL 선수 학습.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `int, float, bool, str, Decimal, None` | 임의정밀도 int, 금액 Decimal 문자열, None 부재. |
| `name = value; global n; nonlocal n` | 이름은 객체 바인딩, 공유 가변 전역/기본 list 인자 금지. |
| `@property; @name.setter; @dataclass(frozen=True)` | 관리 속성·얕은 불변 레코드. |
| `int(x,base=10); str(x); float(x); Decimal(str)` | ValueError, int(float) 잘림; Decimal 이진 부동소수 오차 방지. |
| `list.append(x) -> None; list.extend(iterable); tuple(iterable)` | list 동적, tuple 불변 컨테이너; 내부 가변 객체 유지. |
| `dict.get(key,default); dict.items(); set.add(x)` | 해시맵/set, dict 삽입순서, 키 해시 가능해야 함. |
| `for x in xs; enumerate(xs,start=0); zip(a,b,strict=True)` | 인덱스·병렬 순회; strict zip 길이 불일치 검출. |
| `if/elif/else; match/case; while; for/else` | break 없으면 반복 else 실행; do-while 없음. |
| `map(fn,iterable); filter(fn,iterable); sorted(xs,key=fn)` | map/filter 지연, sorted 새 리스트. |
| `with open(path,"r",encoding="utf-8") as f; try/except/finally` | 결정적 close, 구체 예외 처리. |
| `async def f(); await; asyncio.TaskGroup` | 구조적 동시성, 동기 I/O로 이벤트 루프 차단 금지. |

## 코딩 실습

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

## 고급 구현 및 장애 대응

DB-API 바인딩, 요청별 연결/트랜잭션, 드라이버 스레드 안전 확인. 비동기 endpoint는 async DB client, CPU worker 제한, cProfile/tracemalloc. 입력 스키마 검증; 타입 힌트 런타임 강제 아님.

## 공식 참조

- https://docs.python.org/3/tutorial/
- https://docs.python.org/3/library/
