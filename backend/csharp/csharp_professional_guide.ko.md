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
