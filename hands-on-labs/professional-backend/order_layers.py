# Decorator creates constructor and equality.
from dataclasses import dataclass

# Structural interface contract.
from typing import Protocol

# Standard SQL driver.
import sqlite3


# Prevent field rebinding after init.
@dataclass(frozen=True)
# Request DTO.
class Query:
    # Zero-based page type hint, not runtime check.
    page: int
    # Size validated in service.
    size: int
    # Literal search.
    q: str


# Immutable value object.
@dataclass(frozen=True)
# Represents minor units, not entity identity.
class Money:
    # Integer minor units.
    minor: int

    # Hook after dataclass init.
    def __post_init__(self):
        # Reject bool/non-int and negative.
        if type(self.minor) is not int or self.minor < 0:
            raise ValueError("amount")


# Dependencies can implement structurally.
class Repository(Protocol):
    # Return row tuples scoped to tenant.
    def rows(self, tenant: str) -> list[tuple[str, int]]: ...


# Concrete SQL implementation.
class SqlRepository:
    # Inject connection via instance field.
    def __init__(self, conn: sqlite3.Connection):
        self.conn = conn

    # Typed parameter and return hints.
    def rows(self, tenant: str) -> list[tuple[str, int]]:
        # One-element tuple binds value; fetchall only tiny lab.
        return self.conn.execute(
            "SELECT customer,amount_minor FROM orders WHERE tenant=?", (tenant,)
        ).fetchall()


# Response DTO with immutable fields.
@dataclass(frozen=True)
# Output not persistent entity.
class Item:
    # Group key.
    customer: str
    # Sum amount.
    amount_minor: int


# Business implementation.
class ServiceImpl:
    # Inject dependency by Protocol.
    def __init__(self, repo: Repository):
        self.repo = repo

    # Request scoped aggregate, returns envelope.
    def search(self, tenant: str, query: Query) -> dict:
        # Validate type and range incl bool rejection.
        if (
            type(query.page) is not int
            or type(query.size) is not int
            or not 0 <= query.page <= 1000
            or not 1 <= query.size <= 100
        ):
            raise ValueError("page")
        # Validate search input.
        if not isinstance(query.q, str) or len(query.q) > 100:
            raise ValueError("search")
        # Hash map per request.
        totals: dict[str, int] = {}
        # Tuple unpacking per row.
        for customer, amount in self.repo.rows(tenant):
            # Case-insensitive literal search; skip unmatched.
            if query.q.strip().casefold() not in customer.casefold():
                continue
            # dict.get(key,default) handles first amount; VO validates.
            totals[customer] = totals.get(customer, 0) + Money(amount).minor
        # sorted entry tuples; comprehension creates list.
        ordered = [Item(k, v) for k, v in sorted(totals.items())]
        # Zero-based offset.
        start = query.page * query.size
        # Slice clamps end and maps DTO explicitly.
        return {
            "items": [
                {"customer": x.customer, "amountMinor": x.amount_minor}
                for x in ordered[start : start + query.size]
            ],
            "total": len(ordered),
        }


# Adapter signature; tenant trusted principal, other inputs untrusted.
def controller(service: ServiceImpl, principal_tenant: str, page: int, size: int, q: str):
    # Build DTO and delegate.
    return service.search(principal_tenant, Query(page, size, q))


# Main creates isolated connection.
def main():
    # Ephemeral SQLite.
    conn = sqlite3.connect(":memory:")
    # Ensure close even if assertion fails.
    try:
        # Create synthetic schema.
        conn.execute("CREATE TABLE orders(tenant TEXT,customer TEXT,amount_minor INTEGER)")
        # Bind each tuple, cross-tenant fixture.
        conn.executemany(
            "INSERT INTO orders VALUES(?,?,?)",
            [("a", "Kim", 100), ("a", "Kim", 200), ("b", "Kim", 999)],
        )
        # Inject layers and invoke query.
        result = controller(ServiceImpl(SqlRepository(conn)), "a", 0, 10, "kim")
        # Check aggregation and tenant isolation.
        assert result == {
            "items": [{"customer": "Kim", "amountMinor": 300}],
            "total": 1,
        }, result
        # Success evidence.
        print("Python order layers OK")
    # Close acquired resource always.
    finally:
        conn.close()


# Direct execution only, no side effects on import.
if __name__ == "__main__":
    main()
