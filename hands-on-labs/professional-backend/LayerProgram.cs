// Exceptions and console primitives.
using System;
// Generic List and Dictionary.
using System.Collections.Generic;
// Ordering and projection extensions.
using System.Linq;
// Immutable request DTO, generated property accessors.
record Query(int Page, int Size, string Q);
// VO get-only property and validated constructor.
record Money {
  public long Minor { get; }
  public Money(long n) {
    if (n < 0)
      throw new ArgumentException("amount");
    Minor = n;
  }
}
// Repository row.
record Row(string Customer, Money Amount);
// Response DTO.
record Item(string Customer, long AmountMinor);
// Read-only interface and total.
record Page(IReadOnlyList<Item> Items, int Total);
// Tenant-scoped repository contract.
interface IRepository {
  IReadOnlyList<Row> Rows(string tenant);
}
// Service interface.
interface IService {
  Page Search(string tenant, Query q);
}
// Sealed concrete service class.
sealed class ServiceImpl : IService {
  // Constructor-injected reference, readonly not object freeze.
  private readonly IRepository repo;
  // Constructor assigns property from parameter.
  public ServiceImpl(IRepository repo) {
    this.repo = repo;
  }
  // Business method interface implementation.
  public Page Search(string tenant, Query q) {
    // Validate before offset arithmetic.
    if (q.Page < 0 || q.Page > 1000 || q.Size < 1 || q.Size > 100 || q.Q.Length > 100)
      throw new ArgumentException("query");
    // Hash map, ordinal string key comparer, inferred variable type.
    var totals = new Dictionary<string, long>(StringComparer.Ordinal);
    // Enumerate trusted repository output.
    foreach (var row in repo.Rows(tenant)) {
      // Skip literal mismatch with explicit comparison.
      if (!row.Customer.Contains(q.Q, StringComparison.Ordinal))
        continue;
      // TryGetValue returns bool and out variable; absent default zero.
      totals.TryGetValue(row.Customer, out long prev);
      // Checked addition throws on overflow.
      totals[row.Customer] = checked(prev + row.Amount.Minor);
      // End aggregation.
    }
    // LINQ OrderBy/Select lazy then ToList materializes.
    var rows = totals.OrderBy(x => x.Key, StringComparer.Ordinal)
                   .Select(x => new Item(x.Key, x.Value))
                   .ToList();
    // Skip/Take bounded page, copy array, count all groups.
    return new Page(rows.Skip(q.Page * q.Size).Take(q.Size).ToArray(), rows.Count);
    // End search.
  }
  // End service.
}
// Tenant-filtered synthetic repository, conditional expression and target-typed new.
sealed class Fixture : IRepository {
  public IReadOnlyList<Row> Rows(string tenant) =>
      tenant == "a" ? new List<Row> { new("Kim", new Money(100)), new("Kim", new Money(200)) }
                    : Array.Empty<Row>();
}
// Adapter injects interface and maps bound params to DTO.
record Controller(IService Service) {
  public Page Get(string principal, int page, int size, string q) =>
      Service.Search(principal, new Query(page, size, q));
}
// Static entry point wires layers and checks result.
class Program {
  static void Main() {
    var p = new Controller(new ServiceImpl(new Fixture())).Get("a", 0, 10, "Kim");
    if (p.Total != 1 || p.Items[0].AmountMinor != 300)
      throw new Exception("test");
    Console.WriteLine("C# order layers OK");
  }
}
