// Built-in strict test assertions, no npm dependency.
import assert from "node:assert/strict";
// Immutable value object wrapper.
class Money {
  // Private field inaccessible outside class.
  #minor;
  // Validate safe integer and assign private state.
  constructor(n) {
    if (!Number.isSafeInteger(n) || n < 0) throw new TypeError("amount");
    this.#minor = n;
  }
  // Getter returns value, no setter.
  get minor() {
    return this.#minor;
  }
  // End value class.
}
// Concrete service with repo dependency.
class ServiceImpl {
  // Constructor injection, repository implements rows method.
  constructor(repo) {
    this.repo = repo;
  }
  // Destructure request DTO, optional cancellation signal, returns Promise.
  async search(tenant, { page, size, q }, signal) {
    // Strict param validation before paging.
    if (
      !Number.isSafeInteger(page) ||
      page < 0 ||
      page > 1000 ||
      !Number.isSafeInteger(size) ||
      size < 1 ||
      size > 100 ||
      typeof q !== "string" ||
      q.length > 100
    )
      throw new TypeError("query");
    // Await async repository scoped to authenticated tenant.
    const rows = await this.repo.rows(tenant, signal);
    // Map avoids unsafe prototype-key mutation and supports arbitrary keys.
    const totals = new Map();
    // for...of row destructuring; works with arrays and iterables.
    for (const { customer, amount } of rows) {
      // Optional signal checks cancellation.
      signal?.throwIfAborted();
      // Literal search, case-sensitive contract.
      if (!customer.includes(q)) continue;
      // Nullish fallback preserves zero, validated amount VO.
      const next = (totals.get(customer) ?? 0) + new Money(amount).minor;
      // Detect unsafe numeric sum.
      if (!Number.isSafeInteger(next)) throw new RangeError("sum");
      // set(key,value) insert or overwrite.
      totals.set(customer, next);
      // End loop; hash aggregation expected O(n).
    }
    // Map entries mapped to new response DTO array.
    const ordered = Array.from(totals, ([customer, amountMinor]) => ({
      customer,
      amountMinor,
    }));
    // Comparator negative/positive/zero, deterministic code-unit order; sort mutates local array.
    ordered.sort((a, b) => (a.customer < b.customer ? -1 : a.customer > b.customer ? 1 : 0));
    // Zero-based offset after validation.
    const start = page * size;
    // slice creates page shallow copy, total all groups.
    return { items: ordered.slice(start, start + size), total: ordered.length };
    // End async use case.
  }
  // End service class.
}
// Trusted principal and validated request adapter; Promise result.
async function controller(service, principal, query, signal) {
  return service.search(principal.tenant, query, signal);
}
// Synthetic tenant-filtered async fixture.
const repo = {
  async rows(tenant) {
    return tenant === "a"
      ? [
          { customer: "Kim", amount: 100 },
          { customer: "Kim", amount: 200 },
        ]
      : [];
  },
};
// Top-level await in ESM; wire and invoke.
const result = await controller(
  new ServiceImpl(repo),
  { tenant: "a" },
  { page: 0, size: 10, q: "Kim" },
);
// Assert exact DTO and total.
assert.deepEqual(result, { items: [{ customer: "Kim", amountMinor: 300 }], total: 1 });
// Success evidence.
console.log("Node order layers OK");
