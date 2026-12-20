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
