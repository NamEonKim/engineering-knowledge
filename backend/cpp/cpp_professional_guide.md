# C++ Professional Guide

[한국어](cpp_professional_guide.ko.md)

## Getting started and prerequisites

C++20: `c++ -std=c++20 -Wall -Wextra -Werror cpp.cpp -o cpp && ./cpp`; expect order. Learn C memory plus RAII and templates.

## Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `int, double, std::string, const auto` | Prefer initialized values; explicit narrowing checks. |
| `inline constexpr int limit=10; static int n;` | constexpr immutable config; static storage may race. |
| `int id() const; void set_id(int v);` | Const getter; setter maintains invariants. |
| `std::vector<T>::push_back(const T&); at(size_t) -> T&` | Dynamic array; reallocation invalidates references; at checks bounds. |
| `std::array<T,N>; std::list<T>; std::tuple<T,U>` | Fixed-size, linked list, heterogeneous fixed arity; list poor locality. |
| `std::map<K,V>; std::unordered_map<K,V>; find(const K&)` | Ordered log-time vs average constant hash lookup; operator[] inserts missing keys. |
| `std::optional<T>; std::variant<T,U>` | Represent missing or tagged alternatives without magic values. |
| `std::from_chars(first,last,int&)` | Check result.ec and result.ptr; no exceptions for parsing. |
| `static_cast<T>(x); dynamic_cast<T*>(p)` | Explicit numeric conversion still may lose data; runtime polymorphic cast can return null. |
| `if, switch, for, for(auto& x : xs), while, do` | Range loop by reference avoids copies; erase safely. |
| `std::unique_ptr<T>; std::shared_ptr<T>; std::move(x)` | RAII, single/shared ownership; move leaves valid unspecified state for many types. |
| `std::sort(first,last,cmp); std::find(first,last,value)` | Comparator must satisfy strict weak ordering; find linear. |

## Coding exercise

```cpp
#include <iostream>
#include <vector>
#include <map>
#include <charconv>
#include <string>
#include <memory>
struct Order { int id; std::string name; };
int main() {
  int id{};
  std::string input="42";
  auto [ptr, ec] = std::from_chars(input.data(),input.data()+input.size(),id);
  if (ec != std::errc{} || ptr != input.data()+input.size()) return 1;
  auto order=std::make_unique<Order>(Order{id,"order"});
  std::vector<Order> rows{*order};
  std::map<int,std::string> index;
  for (const auto& row : rows) index.emplace(row.id,row.name);
  std::cout << index.at(42) << '\n';
}
```

## Advanced implementation and failure handling

Use scoped locks, never hold across network calls. Use prepared statements and transaction RAII, measure p99 allocator pressure, profile cache misses before replacing vector with list. For crashes use sanitizer builds and symbols; validate iterator invalidation and lifetime.

## Official references

- https://en.cppreference.com/w/cpp
- https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines


## Layer responsibilities and collection choices

C++ services use RAII, typed DTO structs, value objects, abstract interfaces or templated adapters, no manual ownership by default. HTTP library adapter verifies auth and parses request; service implements aggregation; repository uses bound SQL.

| Syntax / collection | When and why |
|---|---|
| std::array<T,N> / std::vector<T> | Fixed contiguous array vs resizable contiguous vector; reserve capacity; iterator invalidation. |
| std::list<T> / std::map<K,V> / std::unordered_map<K,V> | Node list O(n) indexing; ordered tree O(log n); hash expected O(1). |
| const T& / T&& / std::move | Borrow read-only ref, rvalue ref, move cast; object lifetime and moved-from validity. |
| auto / for / range-for / if | Type deduction, indexed iteration, reference iteration, branching. |
| virtual / override / =0 / unique_ptr | Polymorphic contract, override compiler check, pure virtual, owned RAII ptr. |
| optional / exception / RAII | Missing value vs error; destructors release resource on exceptional exits. |

Official references: https://en.cppreference.com/w/cpp · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines


## C++ DTOs, value object, interface and implementation

Compile c++ -std=c++20 -Wall -Wextra -Werror order_layers.cpp -o /tmp/cpp_order. Controller adapter is ordinary C++ function, not a server.

```cpp
#include <algorithm>
#include <cstdint>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <string>
#include <unordered_map>
#include <vector>
struct Query{std::size_t page,size;std::string q;};
class Money{std::int64_t minor_;public:explicit Money(std::int64_t n):minor_(n){if(n<0)throw std::invalid_argument("amount");}std::int64_t minor()const{return minor_;}};
struct Row{std::string customer;Money amount;};
struct Item{std::string customer;std::int64_t minor;};
struct Page{std::vector<Item> items;std::size_t total;};
struct Repository{virtual ~Repository()=default;virtual std::vector<Row> rows(const std::string& tenant)const=0;};
struct Service{virtual ~Service()=default;virtual Page search(const std::string&,const Query&)const=0;};
class ServiceImpl final:public Service{
 const Repository& repo_;
public: explicit ServiceImpl(const Repository& r):repo_(r){}
 Page search(const std::string& tenant,const Query& q)const override{
  if(q.page>1000||q.size<1||q.size>100||q.q.size()>100)throw std::invalid_argument("query");
  std::unordered_map<std::string,std::int64_t> totals;
  for(const auto& row:repo_.rows(tenant)){
   if(row.customer.find(q.q)==std::string::npos)continue;
   auto& v=totals[row.customer];
   if(v>std::numeric_limits<std::int64_t>::max()-row.amount.minor())throw std::overflow_error("sum");
   v+=row.amount.minor();
  }
  std::vector<Item> out;out.reserve(totals.size());
  for(const auto& [k,v]:totals)out.push_back({k,v});
  std::sort(out.begin(),out.end(),[](const Item& a,const Item& b){return a.customer<b.customer;});
  auto start=std::min(out.size(),q.page*q.size),end=std::min(out.size(),start+q.size);
  return {std::vector<Item>(out.begin()+start,out.begin()+end),out.size()};
 }
};
struct Fixture final:Repository{std::vector<Row> rows(const std::string& t)const override{if(t!="a")return {};return {{"Kim",Money(100)},{"Kim",Money(200)}};}};
Page controller(const Service& s,const std::string& principal,Query q){return s.search(principal,q);}
int main(){Fixture repo;ServiceImpl s(repo);auto p=controller(s,"a",{0,10,"Kim"});if(p.total!=1||p.items.at(0).minor!=300)return 1;std::cout<<"C++ order layers OK\n";}
```

| Line | Explanation of the code |
|---|---|
| 1 | sort and min algorithms. |
| 2 | Fixed-width amount type. |
| 3 | Output stream. |
| 4 | Checked integer bounds. |
| 5 | Typed standard exceptions. |
| 6 | Owning strings. |
| 7 | Hash map container. |
| 8 | Resizable contiguous list. |
| 9 | Request DTO owns search text. |
| 10 | Private VO state, explicit constructor avoids implicit conversion, const getter. |
| 11 | Internal row with immutable value semantics. |
| 12 | Response DTO. |
| 13 | Owned vector and total count. |
| 14 | Abstract contract and virtual destructor; const borrowed tenant reference. |
| 15 | Service interface, pure virtual method. |
| 16 | Concrete implementation final class. |
| 17 | Non-owning borrowed reference; repo lifetime must outlast service. |
| 18 | Constructor member initializer; no dependency copy. |
| 19 | Const method compiler checks override. |
| 20 | Validate bounds before arithmetic. |
| 21 | Request-local hash map keyed by customer. |
| 22 | Range-for const references to temporary result whose lifetime spans loop. |
| 23 | find searches literal substring, npos means absent. |
| 24 | operator[] inserts default zero; reference to existing value. |
| 25 | Check overflow before addition. |
| 26 | Accumulate minor units. |
| 27 | End loop; average O(n) aggregation. |
| 28 | Reserve capacity k, length still zero. |
| 29 | Structured binding const reference, push response object. |
| 30 | Comparator lambda, strict weak order. |
| 31 | Calculate safe page bounds. |
| 32 | Copy page range to owned vector; total before slicing. |
| 33 | End service method. |
| 34 | End class declaration. |
| 35 | Fixture only tenant a, returns vector by value. |
| 36 | Adapter receives authenticated principal and owning request DTO. |
| 37 | Wire, invoke and verify group; at checks index; RAII frees containers. |

Production folders include/domain, src/http, src/service, src/repository, tests. Use vetted Boost.Beast/oatpp/Drogon or approved framework, RAII DB connection/statement and prepared binding; avoid borrowing request memory across async tasks.


## C++ service: typed request/VO, RAII and native XLSX

C++20 + SQLite, libxlsxwriter / xlsxio, HTTP framework such as Drogon. The snippets show C++-specific ownership and typed API. HTTP handlers bind query DTO, multipart and authenticated context; storage root not public. Use sandboxed XLSX preflight that rejects formulas and external relationships before value-reader.

```cpp
enum class Sort{Id,Customer,Day,Amount};struct SearchDto{std::string q;int page=1,size=25;Sort sort=Sort::Id;bool descending=false;};
struct OrderVo{std::int64_t id,amountMinor;std::string customer,day;};struct PageVo{std::vector<OrderVo> items;std::int64_t total;};
struct IRepository{virtual PageVo search(std::string_view tenant,const SearchDto& q)=0;virtual std::optional<OrderVo> detail(std::string_view tenant,std::int64_t id)=0;virtual ~IRepository()=default;};
using Stmt=std::unique_ptr<sqlite3_stmt,decltype(&sqlite3_finalize)>;
sqlite3_stmt* raw=nullptr;auto rc=sqlite3_prepare_v2(db,"SELECT id,customer,day,amount_minor FROM orders WHERE tenant=? AND instr(lower(customer),lower(?))>0 ORDER BY id ASC LIMIT ? OFFSET ?",-1,&raw,nullptr);Stmt st(raw,sqlite3_finalize);if(rc!=SQLITE_OK)throw std::runtime_error("prepare");
if(sqlite3_bind_text(st.get(),1,tenant.data(),static_cast<int>(tenant.size()),SQLITE_TRANSIENT)!=SQLITE_OK||sqlite3_bind_text(st.get(),2,q.q.c_str(),-1,SQLITE_TRANSIENT)!=SQLITE_OK||sqlite3_bind_int(st.get(),3,q.size)!=SQLITE_OK||sqlite3_bind_int(st.get(),4,(q.page-1)*q.size)!=SQLITE_OK)throw std::runtime_error("bind");
std::vector<OrderVo> items;items.reserve(static_cast<std::size_t>(q.size));
while((rc=sqlite3_step(st.get()))==SQLITE_ROW){const auto* c=sqlite3_column_text(st.get(),1);const auto* d=sqlite3_column_text(st.get(),2);if(!c||!d)throw std::runtime_error("null field");items.push_back({sqlite3_column_int64(st.get(),0),sqlite3_column_int64(st.get(),3),reinterpret_cast<const char*>(c),reinterpret_cast<const char*>(d)});}
if(rc!=SQLITE_DONE)throw std::runtime_error("step");
std::ofstream out(verified_private_path,std::ios::binary|std::ios::out);out.exceptions(std::ios::badbit|std::ios::failbit);out.write(reinterpret_cast<const char*>(bytes.data()),static_cast<std::streamsize>(bytes.size()));out.close();
std::ifstream file(authorized_private_path,std::ios::binary);if(!file)throw std::runtime_error("missing object");std::array<char,8192> buffer{};while(file.read(buffer.data(),buffer.size())||file.gcount()>0){send_bytes(buffer.data(),static_cast<std::size_t>(file.gcount()));}if(file.bad())throw std::runtime_error("read");
auto* wb=workbook_new(verified_temp_path.c_str());if(!wb)throw std::runtime_error("workbook");auto* ws=workbook_add_worksheet(wb,"Orders");
worksheet_write_string(ws,0,0,"customer",nullptr);worksheet_write_string(ws,0,1,"day",nullptr);worksheet_write_string(ws,0,2,"amountMinor",nullptr);
for(std::size_t i=0;i<exportRows.size();++i){const auto& v=exportRows[i];worksheet_write_string(ws,static_cast<lxw_row_t>(i+1),0,v.customer.c_str(),nullptr);worksheet_write_string(ws,static_cast<lxw_row_t>(i+1),1,v.day.c_str(),nullptr);worksheet_write_number(ws,static_cast<lxw_row_t>(i+1),2,static_cast<double>(v.amountMinor),nullptr);}
if(workbook_close(wb)!=LXW_NO_ERROR)throw std::runtime_error("export");
using Reader=std::unique_ptr<std::remove_pointer_t<xlsxioreader>,decltype(&xlsxioread_close)>;Reader reader(xlsxioread_open(verified_input_path.c_str()),xlsxioread_close);if(!reader)throw std::runtime_error("xlsx");
using Sheet=std::unique_ptr<std::remove_pointer_t<xlsxioreadersheet>,decltype(&xlsxioread_sheet_close)>;Sheet sheet(xlsxioread_sheet_open(reader.get(),nullptr,0),xlsxioread_sheet_close);if(!sheet)throw std::runtime_error("sheet");
std::vector<std::string> fields;while(xlsxioread_sheet_next_row(sheet.get())){fields.clear();while(char* cell=xlsxioread_sheet_next_cell(sheet.get())){std::unique_ptr<char,decltype(&xlsxioread_free)> value(cell,xlsxioread_free);if(fields.size()>=3)throw std::runtime_error("columns");fields.emplace_back(value.get());}/* validate header, ISO date, std::from_chars integer and collect OrderVo, capped rows */}
```

| Line | Explanation of the code |
|---|---|
| 1 | Scoped enum, owned string, default pagination and type-safe ordering. |
| 2 | VO value semantics, vector contiguous order; count separate; move on return. |
| 3 | Pure virtual contract, optional missing detail, virtual destructor; string_view borrowed only for invocation. |
| 4 | RAII statement wrapper invokes finalize automatically on exception/return. |
| 5 | Prepare fixed query; choose constant SQL by validated sort, immediately wrap raw handle. |
| 6 | Bind explicit tenant byte length (bounded) and query, checked page/size; no interpolation of values. |
| 7 | Reserve bounded capacity, no raw new/delete. |
| 8 | Copy SQLite borrowed values into owned std::string; vector aggregate order matches struct; production validate length/UTF-8. |
| 9 | Loop must end with SQLITE_DONE; count same predicate; optional detail uses tenant/id binding. |
| 10 | Binary storage stream after secure exclusive path reservation, span/vector byte length checked; catch failure and compensate metadata/object. |
| 11 | After tenant/READY authorization, RAII stream and fixed array for partial final chunk; adapter sends binary. |
| 12 | libxlsxwriter native handle; use scope guard that closes exactly once, check worksheet pointer. |
| 13 | Explicit text header indices, check each result. |
| 14 | Const reference avoids DTO copies, c_str lifetime until write returns; range/return checks required. |
| 15 | Finish actual XLSX before sending attachment; scope guard disarmed on explicit close. |
| 16 | RAII xlsxio reader after package preflight; null failure. |
| 17 | Sheet handle destroyed before reader by reverse scope order. |
| 18 | RAII cell buffer, vector bounded columns and owned strings; validated rows only enter DB transaction. |

For actual HTTP adapter, map GET /api/orders and /api/orders/{id} to service delegates, POST /api/documents and /api/orders/import to bounded MultipartParser file part, GET document content and export to binary streaming. Implementation fragments omit HTTP framework wiring, scanner and secure exclusive path helper; use SQLite transaction RAII with commit/rollback and prepared statements. Prefer bounded arrays for fixed buffers, vector for ordered variable-sized rows, unordered_map for aggregation, map when order needed.
