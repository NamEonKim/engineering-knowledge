# C# Professional Guide

[한국어](csharp_professional_guide.ko.md)

## Getting started and prerequisites

Install supported .NET SDK, `dotnet new console -n Orders`, replace Program.cs, `dotnet run --project Orders`. Local SDK not available here.

## Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `int, long, decimal, string, bool, int?` | decimal for monetary amounts; nullable value types explicitly model missing. |
| `static readonly T; const int` | Immutable reference is not immutable object; static mutable state races. |
| `public int Id { get; init; }` | init-only assignment; use private set and validation for controlled mutation. |
| `int.TryParse(string?, out int) -> bool; Convert.ToInt32(object?)` | Prefer TryParse at input boundary; Convert rounds some numeric types. |
| `T[]; List<T>.Add(T); Dictionary<K,V>.TryGetValue(K,out V)` | Fixed array vs resizing list; dictionary handles missing keys without exception. |
| `HashSet<T>.Add(T) -> bool; (int id,string name)` | Deduplication; value tuple for local return shape. |
| `IEnumerable<T>; IQueryable<T>; Select(Func<T,R>); Where(Func<T,bool>)` | LINQ deferred execution; IQueryable provider translation differs from in-memory LINQ. |
| `if, switch expression, for, foreach, while, do` | Pattern matching and nullable narrowing; do executes at least once. |
| `Task<T>; async Task<T> Method(CancellationToken ct); await` | Propagate cancellation; avoid sync-over-async deadlock. |
| `using IDisposable; await using IAsyncDisposable` | Dispose connection and stream deterministically. |

## Coding exercise

```csharp
using System;
using System.Collections.Generic;
using System.Linq;
record Order(int Id, decimal Amount);
class Program {
  static void Main() {
    if (!int.TryParse("42", out int id)) return;
    var orders = new List<Order> { new(id, 12.50m), new(43, 5m) };
    var index = orders.ToDictionary(x => x.Id);
    if (index.TryGetValue(id, out var order))
      Console.WriteLine(order.Amount);
    foreach (var row in orders.Where(x => x.Amount > 10m))
      Console.WriteLine(row.Id);
  }
}
```

## Advanced implementation and failure handling

Use ASP.NET Core scoped DbContext, EF Core parameterized LINQ, projection and AsNoTracking for reads. Inspect generated SQL, detect N+1, use optimistic concurrency tokens and transaction retries only for idempotent operations. Monitor thread pool starvation, allocations, connection pooling.

## Official references

- https://learn.microsoft.com/dotnet/csharp/
- https://learn.microsoft.com/ef/core/
