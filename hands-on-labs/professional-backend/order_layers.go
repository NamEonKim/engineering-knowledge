package main
import ("context";"encoding/json";"fmt";"net/http";"net/http/httptest";"sort";"strconv";"strings")
type Query struct { Page int; Size int; Q string }
type Money struct { minor int64 }
func NewMoney(n int64)(Money,error){ if n<0{return Money{},fmt.Errorf("negative")};return Money{n},nil }
type Row struct { Customer string; Amount Money }
type Item struct { Customer string `json:"customer"`; Amount int64 `json:"amountMinor"` }
type Page struct { Items []Item `json:"items"`; Total int `json:"total"` }
type Repository interface { Rows(context.Context,string)([]Row,error) }
type Service interface { Search(context.Context,string,Query)(Page,error) }
type ServiceImpl struct { Repo Repository }
func(s ServiceImpl) Search(ctx context.Context,tenant string,q Query)(Page,error){
 if q.Page<0||q.Page>1000||q.Size<1||q.Size>100||len(q.Q)>100{return Page{},fmt.Errorf("query")}
 rows,err:=s.Repo.Rows(ctx,tenant);if err!=nil{return Page{},err}
 totals:=make(map[string]int64)
 for _,row:=range rows {
  if err:=ctx.Err();err!=nil{return Page{},err}
  if !strings.Contains(row.Customer,q.Q){continue}
  if row.Amount.minor<0||totals[row.Customer]>int64(^uint64(0)>>1)-row.Amount.minor{return Page{},fmt.Errorf("overflow")}
  totals[row.Customer]+=row.Amount.minor
 }
 out:=make([]Item,0,len(totals))
 for k,v:=range totals{out=append(out,Item{k,v})}
 sort.Slice(out,func(i,j int)bool{return out[i].Customer<out[j].Customer})
 start:=min(len(out),q.Page*q.Size);end:=min(len(out),start+q.Size)
 return Page{out[start:end],len(out)},nil
}
type Controller struct { Service Service; Tenant func(*http.Request)(string,error) }
func(c Controller) ServeHTTP(w http.ResponseWriter,r *http.Request){
 if r.Method!="GET"{http.Error(w,"method",405);return}
 tenant,err:=c.Tenant(r);if err!=nil{http.Error(w,"unauthorized",401);return}
 p,e:=strconv.Atoi(r.URL.Query().Get("page"));if e!=nil{http.Error(w,"page",400);return}
 z,e:=strconv.Atoi(r.URL.Query().Get("size"));if e!=nil{http.Error(w,"size",400);return}
 if p<0||p>1000||z<1||z>100||len(r.URL.Query().Get("q"))>100{http.Error(w,"query",400);return}
 result,err:=c.Service.Search(r.Context(),tenant,Query{p,z,r.URL.Query().Get("q")});if err!=nil{http.Error(w,"request failed",500);return}
 w.Header().Set("Content-Type","application/json")
 _=json.NewEncoder(w).Encode(result)
}
type Fixture struct{}
func(Fixture) Rows(_ context.Context,t string)([]Row,error){ if t!="a"{return []Row{},nil};a,_:=NewMoney(100);b,_:=NewMoney(200);return []Row{{"Kim",a},{"Kim",b}},nil }
func main(){
 c:=Controller{ServiceImpl{Fixture{}},func(_ *http.Request)(string,error){return "a",nil}}
 w:=httptest.NewRecorder();c.ServeHTTP(w,httptest.NewRequest("GET","/api/orders?page=0&size=25&q=Kim",nil))
 if w.Code!=200||!strings.Contains(w.Body.String(),""+`"amountMinor":300`){panic(w.Body.String())}
 fmt.Println("Go order layers OK")
}
