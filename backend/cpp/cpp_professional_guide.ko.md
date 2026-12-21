# C++ Professional Guide

[English](cpp_professional_guide.md)

## 시작하기와 선수 지식

C++20: `c++ -std=c++20 -Wall -Wextra -Werror cpp.cpp -o cpp && ./cpp`; 결과 order. C 메모리·RAII·템플릿 선수 학습.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `int, double, std::string, const auto` | 초기화된 값 우선, 좁히기 변환 범위 확인. |
| `inline constexpr int limit=10; static int n;` | constexpr 불변 설정; static 공유 상태 경합. |
| `int id() const; void set_id(int v);` | const getter 및 setter에서 불변조건 유지. |
| `std::vector<T>::push_back(const T&); at(size_t) -> T&` | 동적 배열, 재할당 참조 무효화; at 경계 검사. |
| `std::array<T,N>; std::list<T>; std::tuple<T,U>` | 고정배열·연결리스트·이종 튜플, list 지역성 낮음. |
| `std::map<K,V>; std::unordered_map<K,V>; find(const K&)` | 정렬 로그시간 vs 평균 상수 해시; [] 누락 키 삽입. |
| `std::optional<T>; std::variant<T,U>` | 매직 값 대신 부재/태그 타입 표현. |
| `std::from_chars(first,last,int&)` | ec, ptr 확인; 예외 없이 파싱. |
| `static_cast<T>(x); dynamic_cast<T*>(p)` | 명시적 숫자 변환도 손실 가능; 런타임 다형 캐스트 null 가능. |
| `if, switch, for, for(auto& x : xs), while, do` | 참조 range 반복으로 복사 방지; 삭제 시 iterator 안전성. |
| `std::unique_ptr<T>; std::shared_ptr<T>; std::move(x)` | RAII 단일/공유 소유, move 이후 많은 타입은 유효하지만 값 미지정. |
| `std::sort(first,last,cmp); std::find(first,last,value)` | 비교 함수 엄격 약순서; find 선형. |

## 코딩 실습

```cpp
// DOC: 표준 콘솔 입출력 선언 import.
#include <iostream>
// DOC: 연속 동적 vector container import.
#include <vector>
// DOC: 정렬 key-value map import.
#include <map>
// DOC: 숫자/문자열 변환 API, 반환 상태 확인.
#include <charconv>
// DOC: 문자열 또는 byte buffer API·타입 import.
#include <string>
// DOC: RAII 스마트 포인터 소유 함수 import.
#include <memory>
// DOC: 타입 주문/요청 VO 선언·필드 데이터 계약.
struct Order { int id; std::string name; };
// DOC: 프로그램 진입점, 초기화·예제 실행.
int main() {
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  int id{};
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  std::string input="42";
  // DOC: 문자열 입력 숫자 ID 변환, 타입/범위 검사 후 사용.
  auto [ptr, ec] = std::from_chars(input.data(),input.data()+input.size(),id);
  // DOC: 변환 실패·정수 정확도·범위 검사 후 좁히기.
  if (ec != std::errc{} || ptr != input.data()+input.size()) return 1;
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  auto order=std::make_unique<Order>(Order{id,"order"});
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  std::vector<Order> rows{*order};
  // DOC: 반복 선형검색 대신 key-value index 생성.
  std::map<int,std::string> index;
  // DOC: 제한 컬렉션/stream 반복, 현재 요소 바인딩.
  for (const auto& row : rows) index.emplace(row.id,row.name);
  // DOC: 콘솔 결과 출력, 실제 비밀 정보 로그 금지.
  std::cout << index.at(42) << '\n';
// DOC: 현재 class/function/expression scope 종료.
}
```

## 고급 구현 및 장애 대응

scoped lock 사용, 네트워크 호출 중 잠금 유지 금지. DB prepared statement·트랜잭션 RAII. p99 할당 압력·캐시 미스 측정 후 자료구조 선택. 크래시 시 sanitizer·심볼로 iterator와 수명 검증.

## 공식 참조

- https://en.cppreference.com/w/cpp
- https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines


## 계층별 구현 규칙과 자료구조 선택

C++ 서비스는 RAII·typed DTO struct·VO·추상 interface 또는 template adapter, 수동 소유권 기본 금지. HTTP adapter 인증·파싱, service 집계, repo 바인딩 SQL.

| 구문 / 자료구조 | 적용 이유 및 주의점 |
|---|---|
| std::array<T,N> / std::vector<T> | 고정 연속 배열 vs 동적 연속 vector; reserve, iterator 무효화. |
| std::list<T> / std::map<K,V> / std::unordered_map<K,V> | 노드 리스트 인덱싱 O(n), 정렬 트리 O(log n), 해시 기대 O(1). |
| const T& / T&& / std::move | 읽기 전용 빌림, rvalue 참조, move 캐스트; 수명·moved 상태. |
| auto / for / range-for / if | 타입 추론·인덱스 반복·참조 순회·분기. |
| virtual / override / =0 / unique_ptr | 다형 계약, override 검사, pure virtual, RAII 소유 포인터. |
| optional / exception / RAII | 부재 vs 오류, 예외 종료 소멸자 자원 해제. |

공식 문서: https://en.cppreference.com/w/cpp · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines


## C++ DTO·VO·interface·구현체

c++ -std=c++20 -Wall -Wextra -Werror order_layers.cpp -o /tmp/cpp_order. Controller adapter 일반 C++ 함수이며 서버 아님.

```cpp
// sort·min 알고리즘.
#include <algorithm>
// 고정폭 금액 타입.
#include <cstdint>
// 출력 스트림.
#include <iostream>
// 정수 범위 확인.
#include <limits>
// 표준 예외.
#include <stdexcept>
// 소유 문자열.
#include <string>
// 해시 map 컨테이너.
#include <unordered_map>
// 동적 연속 리스트.
#include <vector>
// 요청 DTO 검색어 소유.
struct Query {
  std::size_t page, size;
  std::string q;
};
// private VO, explicit 암묵 변환 방지, const getter.
class Money {
  std::int64_t minor_;

 public:
  explicit Money(std::int64_t n) : minor_(n) {
    if (n < 0) throw std::invalid_argument("amount");
  }
  std::int64_t minor() const { return minor_; }
};
// 값 의미 내부 행.
struct Row {
  std::string customer;
  Money amount;
};
// 응답 DTO.
struct Item {
  std::string customer;
  std::int64_t minor;
};
// 소유 vector와 total.
struct Page {
  std::vector<Item> items;
  std::size_t total;
};
// 추상 계약·가상 소멸자, const 빌린 tenant 참조.
struct Repository {
  virtual ~Repository() = default;
  virtual std::vector<Row> rows(const std::string& tenant) const = 0;
};
// 서비스 인터페이스 pure virtual.
struct Service {
  virtual ~Service() = default;
  virtual Page search(const std::string&, const Query&) const = 0;
};
// 구현체 final.
class ServiceImpl final : public Service {
  // 비소유 참조, repo 수명 service보다 길어야.
  const Repository& repo_;
  // 생성자 멤버 초기화, 의존 복사 없음.
 public:
  explicit ServiceImpl(const Repository& r) : repo_(r) {}
  // const 메서드 override 컴파일 확인.
  Page search(const std::string& tenant, const Query& q) const override {
    // 연산 전 범위 검증.
    if (q.page > 1000 || q.size < 1 || q.size > 100 || q.q.size() > 100)
      throw std::invalid_argument("query");
    // 요청 지역 고객 키 해시 map.
    std::unordered_map<std::string, std::int64_t> totals;
    // range-for const 참조, 임시 결과 수명이 반복 전체.
    for (const auto& row : repo_.rows(tenant)) {
      // find 문자열 검색, npos 부재.
      if (row.customer.find(q.q) == std::string::npos) continue;
      // [] 누락 zero 삽입, 값 참조.
      auto& v = totals[row.customer];
      // 덧셈 전 오버플로 검사.
      if (v > std::numeric_limits<std::int64_t>::max() - row.amount.minor())
        throw std::overflow_error("sum");
      // 최소 단위 합산.
      v += row.amount.minor();
      // 반복 종료, 평균 O(n) 집계.
    }
    // 용량 k reserve, 길이 0.
    std::vector<Item> out;
    out.reserve(totals.size());
    // 구조적 바인딩 const 참조, 응답 객체 추가.
    for (const auto& [k, v] : totals) out.push_back({k, v});
    // 비교 lambda, 엄격 약순서.
    std::sort(out.begin(), out.end(),
              [](const Item& a, const Item& b) { return a.customer < b.customer; });
    // 안전 페이지 범위 계산.
    auto start = std::min(out.size(), q.page * q.size),
         end = std::min(out.size(), start + q.size);
    // 페이지 범위를 소유 vector 복사, 페이지 전 total.
    return {std::vector<Item>(out.begin() + start, out.begin() + end), out.size()};
    // 서비스 메서드 종료.
  }
  // 클래스 선언 종료.
};
// tenant a fixture, vector 값 반환.
struct Fixture final : Repository {
  std::vector<Row> rows(const std::string& t) const override {
    if (t != "a") return {};
    return {{"Kim", Money(100)}, {"Kim", Money(200)}};
  }
};
// 인증 principal·소유 요청 DTO adapter.
Page controller(const Service& s, const std::string& principal, Query q) {
  return s.search(principal, q);
}
// 연결·호출·집계 검증, at 경계 검사, RAII 정리.
int main() {
  Fixture repo;
  ServiceImpl s(repo);
  auto p = controller(s, "a", {0, 10, "Kim"});
  if (p.total != 1 || p.items.at(0).minor != 300) return 1;
  std::cout << "C++ order layers OK\n";
}
```

운영 include/domain, src/http, src/service, src/repository, tests. 검증 Boost.Beast/oatpp/Drogon 또는 승인 프레임워크, RAII DB 연결/statement·bind; 비동기 작업 request 메모리 빌림 금지.


## C++ 서비스: 타입 요청/VO·RAII·native XLSX

C++20 SQLite·libxlsxwriter/xlsxio, Drogon 등 HTTP framework. C++ 소유권·타입 API. HTTP handler query DTO/multipart/인증 context 바인딩, private storage. 값 reader 전 격리 XLSX 수식/external 관계 검사.

```cpp
// scope enum, 소유 string, 기본 페이지·타입 정렬.
enum class Sort { Id, Customer, Day, Amount };
struct SearchDto {
  std::string q;
  int page = 1, size = 25;
  Sort sort = Sort::Id;
  bool descending = false;
};
// VO 값 semantics·연속 vector 순서·total 별도·return move.
struct OrderVo {
  std::int64_t id, amountMinor;
  std::string customer, day;
};
struct PageVo {
  std::vector<OrderVo> items;
  std::int64_t total;
};
// 순수 가상 계약·optional 상세·가상 소멸자, string_view 호출 중 borrow.
struct IRepository {
  virtual PageVo search(std::string_view tenant, const SearchDto& q) = 0;
  virtual std::optional<OrderVo> detail(std::string_view tenant, std::int64_t id) = 0;
  virtual ~IRepository() = default;
};
// RAII statement 예외/return 자동 finalize.
using Stmt = std::unique_ptr<sqlite3_stmt, decltype(&sqlite3_finalize)>;
// 고정 SQL prepare·검증 sort 상수 선택·raw handle 즉시 wrap.
sqlite3_stmt* raw = nullptr;
auto rc =
    sqlite3_prepare_v2(db,
                       "SELECT id,customer,day,amount_minor FROM orders WHERE tenant=? AND "
                       "instr(lower(customer),lower(?))>0 ORDER BY id ASC LIMIT ? OFFSET ?",
                       -1, &raw, nullptr);
Stmt st(raw, sqlite3_finalize);
if (rc != SQLITE_OK) throw std::runtime_error("prepare");
// tenant byte 길이 bind(제한), query·검증 page/size, 값 보간 금지.
if (sqlite3_bind_text(st.get(), 1, tenant.data(), static_cast<int>(tenant.size()),
                      SQLITE_TRANSIENT) != SQLITE_OK ||
    sqlite3_bind_text(st.get(), 2, q.q.c_str(), -1, SQLITE_TRANSIENT) != SQLITE_OK ||
    sqlite3_bind_int(st.get(), 3, q.size) != SQLITE_OK ||
    sqlite3_bind_int(st.get(), 4, (q.page - 1) * q.size) != SQLITE_OK)
  throw std::runtime_error("bind");
// 제한 capacity reserve·raw new/delete 없음.
std::vector<OrderVo> items;
items.reserve(static_cast<std::size_t>(q.size));
// SQLite borrow를 소유 string 복사·vector aggregate 순서, 운영 길이/UTF-8 검증.
while ((rc = sqlite3_step(st.get())) == SQLITE_ROW) {
  const auto* c = sqlite3_column_text(st.get(), 1);
  const auto* d = sqlite3_column_text(st.get(), 2);
  if (!c || !d) throw std::runtime_error("null field");
  items.push_back({sqlite3_column_int64(st.get(), 0), sqlite3_column_int64(st.get(), 3),
                   reinterpret_cast<const char*>(c), reinterpret_cast<const char*>(d)});
}
// 반복 DONE 확인, 동일 count·tenant/id bind optional 상세.
if (rc != SQLITE_DONE) throw std::runtime_error("step");
// exclusive path 확보 후 binary stream, span/vector 길이 검사·실패 metadata/object 보상.
std::ofstream out(verified_private_path, std::ios::binary | std::ios::out);
out.exceptions(std::ios::badbit | std::ios::failbit);
out.write(reinterpret_cast<const char*>(bytes.data()),
          static_cast<std::streamsize>(bytes.size()));
out.close();
// tenant/READY 인가 후 RAII stream·고정 array·마지막 partial, adapter binary.
std::ifstream file(authorized_private_path, std::ios::binary);
if (!file) throw std::runtime_error("missing object");
std::array<char, 8192> buffer{};
while (file.read(buffer.data(), buffer.size()) || file.gcount() > 0) {
  send_bytes(buffer.data(), static_cast<std::size_t>(file.gcount()));
}
if (file.bad()) throw std::runtime_error("read");
// libxlsxwriter handle·정확 1회 close scope guard·worksheet 검사.
auto* wb = workbook_new(verified_temp_path.c_str());
if (!wb) throw std::runtime_error("workbook");
auto* ws = workbook_add_worksheet(wb, "Orders");
// 문자열 header index·반환값 검사.
worksheet_write_string(ws, 0, 0, "customer", nullptr);
worksheet_write_string(ws, 0, 1, "day", nullptr);
worksheet_write_string(ws, 0, 2, "amountMinor", nullptr);
// const reference 복사 방지·c_str 수명·범위/반환 검사.
for (std::size_t i = 0; i < exportRows.size(); ++i) {
  const auto& v = exportRows[i];
  worksheet_write_string(ws, static_cast<lxw_row_t>(i + 1), 0, v.customer.c_str(), nullptr);
  worksheet_write_string(ws, static_cast<lxw_row_t>(i + 1), 1, v.day.c_str(), nullptr);
  worksheet_write_number(ws, static_cast<lxw_row_t>(i + 1), 2,
                         static_cast<double>(v.amountMinor), nullptr);
}
// 실제 XLSX 완료 뒤 첨부·명시 close 시 guard 해제.
if (workbook_close(wb) != LXW_NO_ERROR) throw std::runtime_error("export");
// package 검증 후 RAII xlsxio reader·null 실패.
using Reader =
    std::unique_ptr<std::remove_pointer_t<xlsxioreader>, decltype(&xlsxioread_close)>;
Reader reader(xlsxioread_open(verified_input_path.c_str()), xlsxioread_close);
if (!reader) throw std::runtime_error("xlsx");
// 역순 scope 소멸로 sheet 먼저 해제.
using Sheet = std::unique_ptr<std::remove_pointer_t<xlsxioreadersheet>,
                              decltype(&xlsxioread_sheet_close)>;
Sheet sheet(xlsxioread_sheet_open(reader.get(), nullptr, 0), xlsxioread_sheet_close);
if (!sheet) throw std::runtime_error("sheet");
// RAII cell buffer·vector 제한 컬럼·소유 string, 검증 행만 DB transaction.
std::vector<std::string> fields;
while (xlsxioread_sheet_next_row(sheet.get())) {
  fields.clear();
  while (char* cell = xlsxioread_sheet_next_cell(sheet.get())) {
    std::unique_ptr<char, decltype(&xlsxioread_free)> value(cell, xlsxioread_free);
    if (fields.size() >= 3) throw std::runtime_error("columns");
    fields.emplace_back(value.get());
  } /* validate header, ISO date, std::from_chars integer and collect OrderVo, capped rows */
}
```

실제 HTTP adapter는 GET orders/detail 서비스 위임, POST documents/import 제한 MultipartParser file part, GET content/export binary stream. 조각은 HTTP framework wiring·scanner·exclusive path helper 생략; SQLite transaction RAII commit/rollback·prepared statement. 고정 buffer array, 가변 순서 행 vector, 집계 unordered_map, 순서 필요 map.
