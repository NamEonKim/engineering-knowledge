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
