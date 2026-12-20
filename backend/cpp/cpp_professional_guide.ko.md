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
