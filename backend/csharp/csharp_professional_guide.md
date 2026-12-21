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
// DOC: Import or declare the named module, namespace or standard-library dependency.
using System;
// DOC: Import or declare the named module, namespace or standard-library dependency.
using System.Collections.Generic;
// DOC: Import or declare the named module, namespace or standard-library dependency.
using System.Linq;
// DOC: Declare typed order/request value object; fields define its data contract.
record Order(int Id, decimal Amount);
// DOC: Define a class/interface; methods and fields belong to this type.
class Program {
  // DOC: Executable entry point; initialize and invoke business example here.
  static void Main() {
    // DOC: Convert textual input to numeric ID; check invalid type/range before use.
    if (!int.TryParse("42", out int id)) return;
    // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
    var orders = new List<Order> { new(id, 12.50m), new(43, 5m) };
    // DOC: Construct key-to-value index for direct lookup rather than repeated linear scans.
    var index = orders.ToDictionary(x => x.Id);
    // DOC: Look up key existence before reading corresponding value.
    if (index.TryGetValue(id, out var order))
      // DOC: Emit result to console; never log confidential real work data.
      Console.WriteLine(order.Amount);
    // DOC: Iterate bounded collection/stream; each iteration binds current element.
    foreach (var row in orders.Where(x => x.Amount > 10m))
      // DOC: Emit result to console; never log confidential real work data.
      Console.WriteLine(row.Id);
  // DOC: Close the current class, function or expression scope.
  }
// DOC: Close the current class, function or expression scope.
}
```

## Advanced implementation and failure handling

Use ASP.NET Core scoped DbContext, EF Core parameterized LINQ, projection and AsNoTracking for reads. Inspect generated SQL, detect N+1, use optimistic concurrency tokens and transaction retries only for idempotent operations. Monitor thread pool starvation, allocations, connection pooling.

## Official references

- https://learn.microsoft.com/dotnet/csharp/
- https://learn.microsoft.com/ef/core/


## Layer responsibilities and collection choices

ASP.NET Core Controller → IOrderService → OrderService → repository; immutable records for DTO/VO, EF Core DbContext per request (scoped). Strong .NET types, LINQ and async I/O.

| Syntax / collection | When and why |
|---|---|
| public / private / readonly / record | Visibility, read-only reference, value equality records; not deep freeze. |
| T[] / List<T> / IReadOnlyList<T> | Fixed array, resizable list, read-only contract (underlying may mutate). |
| Dictionary<TKey,TValue> / HashSet<T> | Expected O(1) lookup/membership; TryGetValue avoids missing exception. |
| foreach / for / while / LINQ | Row, index, cursor, projection/filter; IQueryable translates DB, IEnumerable in memory. |
| async / await / Task<T> / CancellationToken | Async I/O composition, propagate request cancellation; avoid .Result. |
| using / checked / decimal | Dispose resources, throw overflow, exact decimal money. |

Official references: https://learn.microsoft.com/dotnet/csharp/ · https://learn.microsoft.com/aspnet/core/mvc/controllers/dependency-injection


## C# executable console layered model

Use dotnet new console -n LayerLab, replace Program.cs with sample; dotnet run. Not an ASP.NET HTTP project; controller adapter in next fragment. SDK verification pending where unavailable.

```csharp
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
```




## ASP.NET Core controller and EF Core query adapter

Use Controllers/, Services/Contracts/, Services/Implementations/, DTOs/, Domain/, Repositories/, Infrastructure/, Auth/. ASP.NET fragment needs application definitions for IOrderService and verified principal; configure AddScoped and UseAuthentication/UseAuthorization.

```csharp
// Authorization attribute.
using Microsoft.AspNetCore.Authorization;
// ControllerBase, routing, ActionResult.
using Microsoft.AspNetCore.Mvc;
// Async EF query extensions.
using Microsoft.EntityFrameworkCore;
// Require configured authenticated user policy.
[Authorize]
// Binding validation and API conventions.
[ApiController]
// Common route prefix.
[Route("api/orders")]
// Primary constructor dependency, C# 12+; use regular constructor otherwise.
public class OrdersController(IOrderService service) : ControllerBase {
  // GET action route.
  [HttpGet]
  // Query-bound params, defaults, cancellation from request; async response.
  public async Task<ActionResult<OrderPage>> List([FromQuery] int page = 0,
                                                  [FromQuery] int size = 25,
                                                  [FromQuery] string q = "",
                                                  CancellationToken ct = default) {
    // Verified auth claim; configure claim issuer/authorization policy.
    var tenant = User.FindFirst("tenant_id")?.Value;
    // Do not take tenant ID from query/body.
    if (tenant is null)
      return Forbid();
    // Validate bounds before SQL.
    if (page < 0 || page > 1000 || size < 1 || size > 100 || q.Length > 100)
      return BadRequest();
    // Await service and return 200; typed DTO.
    return Ok(await service.SearchAsync(tenant, page, size, q, ct));
    // End action.
  }
  // End controller.
}
// Scoped EF Core DbContext dependency.
public class OrderRepository(AppDbContext db) {
  // Repository async typed method; service validates page bounds.
  public Task<List<OrderRow>> ListAsync(string tenant, int page, int size,
                                        CancellationToken ct) =>
      // No tracking for reads, parameterized predicate and stable order.
      db.Orders.AsNoTracking()
          .Where(x => x.TenantId == tenant)
          .OrderBy(x => x.Id)
          // Provider translates pagination/projection, executes with cancellation.
          .Skip(page * size)
          .Take(size)
          .Select(x => new OrderRow(x.Id, x.AmountMinor))
          .ToListAsync(ct);
  // End repository.
}
```

IOrderService.SearchAsync returns Task<OrderPage>, implement scoped OrderService and transaction where needed. AddScoped<IOrderService,OrderService>(); AddDbContext with safe connection config. Never share DbContext across parallel tasks.


## ASP.NET Core request DTO, EF Core, file and XLSX implementation

Use ASP.NET Core ControllerBase, EF Core, approved ClosedXML release, injected repository and file service. Excerpts are independent methods; CurrentTenant() reads validated identity claims, not user parameters. Use [Authorize], antiforgery for cookies, RequestSizeLimit and multipart limits.

```csharp
// Immutable request record with defaults; validate through service or model validation.
public sealed record SearchDto(string Q = "", int Page = 1, int Size = 25, string Sort = "id",
                               string Direction = "asc");
// Response VO avoids mutable EF tracking entities.
public sealed record OrderVo(long Id, string Customer, string Day, long AmountMinor);
// Read-only ordered collection contract and total.
public sealed record PageVo(IReadOnlyList<OrderVo> Items, long Total);
// Service abstraction asynchronous Task, nullable missing detail, cancellation token.
public interface IScreenService {
  Task<PageVo> SearchAsync(string tenant, SearchDto q, CancellationToken ct);
  Task<OrderVo?> DetailAsync(string tenant, long id, CancellationToken ct);
  Task<int> ImportAsync(string tenant, IFormFile file, CancellationToken ct);
}
// Bind query DTO; retrieve trusted tenant, forward cancellation.
[HttpGet("/api/orders")]
public Task<PageVo> Search([FromQuery] SearchDto q,
                           CancellationToken ct) => service.SearchAsync(CurrentTenant(), q, ct);
// Typed ID, null maps to 404 without tenant existence leak.
[HttpGet("/api/orders/{id:long}")]
public async Task<IActionResult> Detail(long id, CancellationToken ct) =>
    await service.DetailAsync(CurrentTenant(), id, ct) is {}
v? Ok(v) : NotFound();
// EF LINQ expression translated to parameterized SQL; no tracking for read-only DTO.
var query = db.Orders.AsNoTracking().Where(o => o.Tenant == tenant && o.Customer.Contains(q.Q));
// Validate paging and sort direction; sort column switch rejects unsupported names.
if (q.Page < 1 || q.Page > 10000 || q.Size < 1 || q.Size > 100 ||
    q.Direction is not("asc" or "desc"))
  throw new ArgumentException("filter");
// Tuple pattern switch allows fixed columns; extend day and amount explicitly; stable
// tie-breaker.
var ordered = (q.Sort, q.Direction) switch {
  ("id", "asc") => query.OrderBy(o => o.Id),
  ("id", "desc") => query.OrderByDescending(o => o.Id),
  ("customer", "asc") => query.OrderBy(o => o.Customer).ThenBy(o => o.Id),
  ("customer", "desc") => query.OrderByDescending(o => o.Customer).ThenBy(o => o.Id),
  _ => throw new ArgumentException("sort")
};
// Count before page; LINQ Skip/Take, projection and asynchronously materialized List.
var total = await query.LongCountAsync(ct);
var items = await ordered.Skip((q.Page - 1) * q.Size)
                .Take(q.Size)
                .Select(o => new OrderVo(o.Id, o.Customer, o.Day, o.AmountMinor))
                .ToListAsync(ct);
// Bound buffered part, generated storage key, async copy; production registry must record
// PENDING before exposing ID and enqueue scan.
[HttpPost("/api/documents")]
[RequestSizeLimit(1056768)]
public async Task<IActionResult> Upload([FromForm] IFormFile file, CancellationToken ct) {
  if (file.Length < 1 || file.Length > 1048576)
    return BadRequest();
  var id = Guid.NewGuid().ToString();
  await using var destination =
      new FileStream(Path.Combine(privateRoot, id), FileMode.CreateNew, FileAccess.Write);
  await file.CopyToAsync(destination, ct);
  await destination.FlushAsync(ct);
  return Accepted(new { id, status = "PENDING" });
}
// Metadata tenant/READY lookup before opening generated key, stream owned by MVC response,
// range enabled.
[HttpGet("/api/documents/{id}/content")]
public async Task<IActionResult> Download(string id, CancellationToken ct) {
  var meta = await repository.FindReadyAsync(CurrentTenant(), id, ct);
  if (meta is null)
    return NotFound();
  return File(
      new FileStream(Path.Combine(privateRoot, meta.ObjectKey), FileMode.Open, FileAccess.Read),
      "application/octet-stream", "document", enableRangeProcessing: true);
}
// Create workbook and 1-based cell headers.
using var book = new ClosedXML.Excel.XLWorkbook();
var sheet = book.AddWorksheet("Orders");
sheet.Cell(1, 1).Value = "customer";
sheet.Cell(1, 2).Value = "day";
sheet.Cell(1, 3).Value = "amountMinor";
// Iterate bounded IEnumerable; set string value, not FormulaA1.
int i = 2;
foreach (var row in exportRows) {
  sheet.Cell(i, 1).Value = row.Customer;
  sheet.Cell(i, 2).Value = row.Day;
  sheet.Cell(i++, 3).Value = row.AmountMinor;
}
// GET /api/orders/export returns bytes; use streaming/job for large workbooks.
using var output = new MemoryStream();
book.SaveAs(output);
return File(output.ToArray(),
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "orders.xlsx");
// Multipart import delegates atomic service, count after commit.
[HttpPost("/api/orders/import")]
public async Task<IActionResult> Import([FromForm] IFormFile file, CancellationToken ct) =>
    Ok(new { imported = await service.ImportAsync(CurrentTenant(), file, ct) });
// Open bounded prevalidated XLSX, select first worksheet; reject unexpected worksheets.
using var stream = file.OpenReadStream();
using var input = new ClosedXML.Excel.XLWorkbook(stream);
var rows = input.Worksheet(1).RowsUsed();
// Reject formula, validate every record before any database update.
foreach (var row in rows) {
  if (row.CellsUsed().Any(c => c.HasFormula))
    throw new ArgumentException(
        "formula"); /* validate exact header, cells and allowed types; build List<Order>. */
}
// EF transaction, batch tracked entities, rollback on disposal if uncommitted; set tenant
// server-side.
await using var tx = await db.Database.BeginTransactionAsync(ct);
db.Orders.AddRange(validatedEntities);
await db.SaveChangesAsync(ct);
await tx.CommitAsync(ct);
```

Missing infrastructure is explicit: EF entities/DbContext, CurrentTenant and storage registry, service implementation wiring, workbook package bounds, MIME validation/scanner, error mapping. Do not deploy the illustrative upload until metadata/hash/compensation are implemented. ClosedXML loads workbook in memory; cap usage.
