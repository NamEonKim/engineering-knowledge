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

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | sort·min 알고리즘. |
| 2 | 고정폭 금액 타입. |
| 3 | 출력 스트림. |
| 4 | 정수 범위 확인. |
| 5 | 표준 예외. |
| 6 | 소유 문자열. |
| 7 | 해시 map 컨테이너. |
| 8 | 동적 연속 리스트. |
| 9 | 요청 DTO 검색어 소유. |
| 10 | private VO, explicit 암묵 변환 방지, const getter. |
| 11 | 값 의미 내부 행. |
| 12 | 응답 DTO. |
| 13 | 소유 vector와 total. |
| 14 | 추상 계약·가상 소멸자, const 빌린 tenant 참조. |
| 15 | 서비스 인터페이스 pure virtual. |
| 16 | 구현체 final. |
| 17 | 비소유 참조, repo 수명 service보다 길어야. |
| 18 | 생성자 멤버 초기화, 의존 복사 없음. |
| 19 | const 메서드 override 컴파일 확인. |
| 20 | 연산 전 범위 검증. |
| 21 | 요청 지역 고객 키 해시 map. |
| 22 | range-for const 참조, 임시 결과 수명이 반복 전체. |
| 23 | find 문자열 검색, npos 부재. |
| 24 | [] 누락 zero 삽입, 값 참조. |
| 25 | 덧셈 전 오버플로 검사. |
| 26 | 최소 단위 합산. |
| 27 | 반복 종료, 평균 O(n) 집계. |
| 28 | 용량 k reserve, 길이 0. |
| 29 | 구조적 바인딩 const 참조, 응답 객체 추가. |
| 30 | 비교 lambda, 엄격 약순서. |
| 31 | 안전 페이지 범위 계산. |
| 32 | 페이지 범위를 소유 vector 복사, 페이지 전 total. |
| 33 | 서비스 메서드 종료. |
| 34 | 클래스 선언 종료. |
| 35 | tenant a fixture, vector 값 반환. |
| 36 | 인증 principal·소유 요청 DTO adapter. |
| 37 | 연결·호출·집계 검증, at 경계 검사, RAII 정리. |

운영 include/domain, src/http, src/service, src/repository, tests. 검증 Boost.Beast/oatpp/Drogon 또는 승인 프레임워크, RAII DB 연결/statement·bind; 비동기 작업 request 메모리 빌림 금지.
