# C# Professional Guide

[English](csharp_professional_guide.md)

## 시작하기와 선수 지식

지원 .NET SDK 설치, `dotnet new console -n Orders`, Program.cs 교체, `dotnet run --project Orders`. 이 환경 SDK 없음.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `int, long, decimal, string, bool, int?` | 금액 decimal; nullable 값 타입으로 부재 표현. |
| `static readonly T; const int` | readonly 참조라도 객체 불변 아님; 정적 가변 상태 경합. |
| `public int Id { get; init; }` | 초기화 전용; 제어된 변경은 private set 및 검증. |
| `int.TryParse(string?, out int) -> bool; Convert.ToInt32(object?)` | 입력은 TryParse; Convert는 일부 숫자 반올림. |
| `T[]; List<T>.Add(T); Dictionary<K,V>.TryGetValue(K,out V)` | 고정배열·동적 리스트·예외 없는 딕셔너리 조회. |
| `HashSet<T>.Add(T) -> bool; (int id,string name)` | 중복 제거; 값 튜플로 로컬 반환. |
| `IEnumerable<T>; IQueryable<T>; Select(Func<T,R>); Where(Func<T,bool>)` | LINQ 지연 실행, IQueryable 공급자 SQL 변환과 메모리 LINQ 구분. |
| `if, switch expression, for, foreach, while, do` | 패턴 매칭 및 null 좁히기; do 최소 1회. |
| `Task<T>; async Task<T> Method(CancellationToken ct); await` | 취소 전파; 동기 대기 교착 금지. |
| `using IDisposable; await using IAsyncDisposable` | 연결과 스트림 결정적으로 해제. |

## 코딩 실습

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

## 고급 구현 및 장애 대응

ASP.NET Core scoped DbContext, EF Core 매개변수화 LINQ, 조회 projection/AsNoTracking. 생성 SQL, N+1, 낙관적 동시성 토큰 검사; 멱등 작업만 트랜잭션 재시도. 스레드풀 고갈·할당·연결풀 모니터링.

## 공식 참조

- https://learn.microsoft.com/dotnet/csharp/
- https://learn.microsoft.com/ef/core/


## 계층별 구현 규칙과 자료구조 선택

ASP.NET Core Controller → IOrderService → OrderService → repository; record DTO/VO, EF Core DbContext 요청 scoped. .NET 강타입·LINQ·비동기 I/O.

| 구문 / 자료구조 | 적용 이유 및 주의점 |
|---|---|
| public / private / readonly / record | 접근 범위·readonly 참조·record 값 동등성, 깊은 불변 아님. |
| T[] / List<T> / IReadOnlyList<T> | 고정 배열, 동적 리스트, 읽기 전용 계약(내부 가변 가능). |
| Dictionary<TKey,TValue> / HashSet<T> | 기대 O(1) 조회·membership, TryGetValue 누락 예외 방지. |
| foreach / for / while / LINQ | 행·인덱스·cursor·projection/filter, IQueryable DB 변환, IEnumerable 메모리. |
| async / await / Task<T> / CancellationToken | 비동기 I/O 조합, 요청 취소 전파, .Result 금지. |
| using / checked / decimal | 자원 Dispose, overflow 예외, 정확 decimal 금액. |

공식 문서: https://learn.microsoft.com/dotnet/csharp/ · https://learn.microsoft.com/aspnet/core/mvc/controllers/dependency-injection


## C# 콘솔 계층 모델

dotnet new console -n LayerLab, Program.cs 교체, dotnet run. ASP.NET HTTP 프로젝트 아님; 다음 adapter 예제. SDK 없는 환경 실행 검증 미완료.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;
record Query(int Page,int Size,string Q);
record Money { public long Minor {get;} public Money(long n){if(n<0)throw new ArgumentException("amount");Minor=n;} }
record Row(string Customer,Money Amount);
record Item(string Customer,long AmountMinor);
record Page(IReadOnlyList<Item> Items,int Total);
interface IRepository { IReadOnlyList<Row> Rows(string tenant); }
interface IService { Page Search(string tenant,Query q); }
sealed class ServiceImpl:IService {
    private readonly IRepository repo;
    public ServiceImpl(IRepository repo){this.repo=repo;}
    public Page Search(string tenant,Query q){
        if(q.Page<0||q.Page>1000||q.Size<1||q.Size>100||q.Q.Length>100)throw new ArgumentException("query");
        var totals=new Dictionary<string,long>(StringComparer.Ordinal);
        foreach(var row in repo.Rows(tenant)){
            if(!row.Customer.Contains(q.Q,StringComparison.Ordinal))continue;
            totals.TryGetValue(row.Customer,out long prev);
            totals[row.Customer]=checked(prev+row.Amount.Minor);
        }
        var rows=totals.OrderBy(x=>x.Key,StringComparer.Ordinal).Select(x=>new Item(x.Key,x.Value)).ToList();
        return new Page(rows.Skip(q.Page*q.Size).Take(q.Size).ToArray(),rows.Count);
    }
}
sealed class Fixture:IRepository{public IReadOnlyList<Row> Rows(string tenant)=>tenant=="a"?new List<Row>{new("Kim",new Money(100)),new("Kim",new Money(200))}:Array.Empty<Row>();}
record Controller(IService Service){public Page Get(string principal,int page,int size,string q)=>Service.Search(principal,new Query(page,size,q));}
class Program{static void Main(){var p=new Controller(new ServiceImpl(new Fixture())).Get("a",0,10,"Kim");if(p.Total!=1||p.Items[0].AmountMinor!=300)throw new Exception("test");Console.WriteLine("C# order layers OK");}}
```

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | 예외·콘솔 기본 API. |
| 2 | 제네릭 List·Dictionary. |
| 3 | 정렬·projection 확장 메서드. |
| 4 | 불변 요청 DTO, 자동 property. |
| 5 | VO get 전용 property와 검증 생성자. |
| 6 | repo 행. |
| 7 | 응답 DTO. |
| 8 | 읽기전용 계약·total. |
| 9 | tenant 범위 repo 계약. |
| 10 | 서비스 인터페이스. |
| 11 | sealed 구체 서비스. |
| 12 | 생성자 의존 참조, readonly 객체 불변 아님. |
| 13 | 생성자 인자를 필드에 대입. |
| 14 | 업무 interface 구현. |
| 15 | offset 전 범위 검증. |
| 16 | 해시 map, ordinal 문자열 비교, var 추론. |
| 17 | tenant repo 결과 반복. |
| 18 | 명시 비교 불일치 건너뜀. |
| 19 | bool 반환·out 변수, 누락 기본 zero. |
| 20 | checked 덧셈 overflow 예외. |
| 21 | 집계 종료. |
| 22 | LINQ 정렬/projection 지연 후 ToList materialize. |
| 23 | Skip/Take 페이지, 배열 복사·total. |
| 24 | 검색 종료. |
| 25 | 서비스 종료. |
| 26 | tenant fixture, 조건식 및 target-typed new. |
| 27 | adapter interface 주입·DTO 변환. |
| 28 | static 진입·계층 연결·검증. |




## ASP.NET Core Controller·EF Core 조회 adapter

Controllers/, Services/Contracts/, Services/Implementations/, DTOs/, Domain/, Repositories/, Infrastructure/, Auth/. 앱 IOrderService/인증 principal 필요, AddScoped·UseAuthentication·UseAuthorization 설정.

```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
[Authorize]
[ApiController]
[Route("api/orders")]
public class OrdersController(IOrderService service):ControllerBase{
 [HttpGet]
 public async Task<ActionResult<OrderPage>> List([FromQuery]int page=0,[FromQuery]int size=25,[FromQuery]string q="",CancellationToken ct=default){
  var tenant=User.FindFirst("tenant_id")?.Value;
  if(tenant is null)return Forbid();
  if(page<0||page>1000||size<1||size>100||q.Length>100)return BadRequest();
  return Ok(await service.SearchAsync(tenant,page,size,q,ct));
 }
}
public class OrderRepository(AppDbContext db){
 public Task<List<OrderRow>> ListAsync(string tenant,int page,int size,CancellationToken ct)=>
  db.Orders.AsNoTracking().Where(x=>x.TenantId==tenant).OrderBy(x=>x.Id)
    .Skip(page*size).Take(size).Select(x=>new OrderRow(x.Id,x.AmountMinor)).ToListAsync(ct);
}
```

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | 인가 attribute. |
| 2 | ControllerBase·라우팅·ActionResult. |
| 3 | EF 비동기 쿼리 확장. |
| 4 | 설정 인증 사용자 정책 요구. |
| 5 | 바인딩 검증·API convention. |
| 6 | 공통 route prefix. |
| 7 | primary 생성자 의존, C#12+; 이전은 일반 생성자. |
| 8 | GET action 경로. |
| 9 | query 인자 기본값, 요청 취소, 비동기 응답. |
| 10 | 인증 claim, issuer/인가 설정 필요. |
| 11 | query/body tenant 사용 금지. |
| 12 | SQL 전 범위 검증. |
| 13 | 서비스 await, 200 DTO. |
| 14 | action 종료. |
| 15 | Controller 종료. |
| 16 | scoped DbContext 의존. |
| 17 | repo 비동기 타입 메서드, 서비스 범위 검증. |
| 18 | 조회 NoTracking, 값 bind 조건 및 안정 정렬. |
| 19 | provider 페이징/projection SQL 변환 및 취소 실행. |
| 20 | repo 종료. |

IOrderService.SearchAsync Task<OrderPage>, scoped OrderService 및 필요 트랜잭션 구현. AddScoped<IOrderService,OrderService>(); 안전 연결 설정 AddDbContext. 병렬 task DbContext 공유 금지.


## ASP.NET Core 요청 DTO·EF Core·파일·XLSX 구현

ASP.NET Core ControllerBase, EF Core, 승인 ClosedXML, 주입 repository/file service. 독립 메서드 조각; CurrentTenant() 검증 identity claim. [Authorize], cookie antiforgery, RequestSizeLimit·multipart 제한.

```csharp
public sealed record SearchDto(string Q="",int Page=1,int Size=25,string Sort="id",string Direction="asc");
public sealed record OrderVo(long Id,string Customer,string Day,long AmountMinor);
public sealed record PageVo(IReadOnlyList<OrderVo> Items,long Total);
public interface IScreenService {Task<PageVo> SearchAsync(string tenant,SearchDto q,CancellationToken ct);Task<OrderVo?> DetailAsync(string tenant,long id,CancellationToken ct);Task<int> ImportAsync(string tenant,IFormFile file,CancellationToken ct);}
[HttpGet("/api/orders")] public Task<PageVo> Search([FromQuery] SearchDto q,CancellationToken ct)=>service.SearchAsync(CurrentTenant(),q,ct);
[HttpGet("/api/orders/{id:long}")] public async Task<IActionResult> Detail(long id,CancellationToken ct)=>await service.DetailAsync(CurrentTenant(),id,ct) is {} v?Ok(v):NotFound();
var query=db.Orders.AsNoTracking().Where(o=>o.Tenant==tenant&&o.Customer.Contains(q.Q));
if(q.Page<1||q.Page>10000||q.Size<1||q.Size>100||q.Direction is not ("asc" or "desc"))throw new ArgumentException("filter");
var ordered=(q.Sort,q.Direction) switch{("id","asc")=>query.OrderBy(o=>o.Id),("id","desc")=>query.OrderByDescending(o=>o.Id),("customer","asc")=>query.OrderBy(o=>o.Customer).ThenBy(o=>o.Id),("customer","desc")=>query.OrderByDescending(o=>o.Customer).ThenBy(o=>o.Id),_=>throw new ArgumentException("sort")};
var total=await query.LongCountAsync(ct);var items=await ordered.Skip((q.Page-1)*q.Size).Take(q.Size).Select(o=>new OrderVo(o.Id,o.Customer,o.Day,o.AmountMinor)).ToListAsync(ct);
[HttpPost("/api/documents")] [RequestSizeLimit(1056768)] public async Task<IActionResult> Upload([FromForm] IFormFile file,CancellationToken ct){if(file.Length<1||file.Length>1048576)return BadRequest();var id=Guid.NewGuid().ToString();await using var destination=new FileStream(Path.Combine(privateRoot,id),FileMode.CreateNew,FileAccess.Write);await file.CopyToAsync(destination,ct);await destination.FlushAsync(ct);return Accepted(new{id,status="PENDING"});}
[HttpGet("/api/documents/{id}/content")] public async Task<IActionResult> Download(string id,CancellationToken ct){var meta=await repository.FindReadyAsync(CurrentTenant(),id,ct);if(meta is null)return NotFound();return File(new FileStream(Path.Combine(privateRoot,meta.ObjectKey),FileMode.Open,FileAccess.Read),"application/octet-stream","document",enableRangeProcessing:true);}
using var book=new ClosedXML.Excel.XLWorkbook();var sheet=book.AddWorksheet("Orders");sheet.Cell(1,1).Value="customer";sheet.Cell(1,2).Value="day";sheet.Cell(1,3).Value="amountMinor";
int i=2;foreach(var row in exportRows){sheet.Cell(i,1).Value=row.Customer;sheet.Cell(i,2).Value=row.Day;sheet.Cell(i++,3).Value=row.AmountMinor;}
using var output=new MemoryStream();book.SaveAs(output);return File(output.ToArray(),"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","orders.xlsx");
[HttpPost("/api/orders/import")] public async Task<IActionResult> Import([FromForm] IFormFile file,CancellationToken ct)=>Ok(new{imported=await service.ImportAsync(CurrentTenant(),file,ct)});
using var stream=file.OpenReadStream();using var input=new ClosedXML.Excel.XLWorkbook(stream);var rows=input.Worksheet(1).RowsUsed();
foreach(var row in rows){if(row.CellsUsed().Any(c=>c.HasFormula))throw new ArgumentException("formula");/* validate exact header, cells and allowed types; build List<Order>. */}
await using var tx=await db.Database.BeginTransactionAsync(ct);db.Orders.AddRange(validatedEntities);await db.SaveChangesAsync(ct);await tx.CommitAsync(ct);
```

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | 불변 요청 record 기본값, 서비스/모델 검증. |
| 2 | 응답 VO, EF 추적 entity 노출 방지. |
| 3 | 읽기전용 순서 컬렉션·total. |
| 4 | 서비스 Task 비동기, nullable 상세·취소 token. |
| 5 | query DTO·신뢰 tenant·취소 전달. |
| 6 | long ID·null 404, tenant 존재 노출 금지. |
| 7 | EF LINQ SQL bind 변환, read-only tracking 없음. |
| 8 | 페이지·방향 검사, switch 컬럼 거부. |
| 9 | tuple pattern switch 고정 컬럼, day/amount 명시 추가, tie-breaker. |
| 10 | 페이지 전 count, Skip/Take·projection·비동기 List. |
| 11 | 제한 part·생성 ID·비동기 copy, 운영 PENDING registry 및 scan enqueue 후 ID 노출. |
| 12 | metadata tenant/READY 확인·생성 key stream, MVC 소유·range. |
| 13 | workbook·1기반 cell 헤더. |
| 14 | 제한 IEnumerable 반복·문자열 Value, FormulaA1 금지. |
| 15 | GET export 실제 byte, 대량 stream/job. |
| 16 | multipart import 원자 서비스, commit 후 count. |
| 17 | 제한 사전 검증 XLSX 열기·첫 시트, 나머지 시트 거부. |
| 18 | 수식 거부·DB 변경 전 전체 행 검증. |
| 19 | EF 트랜잭션·batch tracked Entity·미commit dispose rollback·서버 tenant. |

생략 인프라: EF Entity/DbContext, CurrentTenant·storage registry, service DI, workbook package 제한·MIME/scan·오류 mapping. metadata/hash/보상 전 업로드 예제를 운영 배포 금지. ClosedXML 메모리 workbook, 제한 필수.
