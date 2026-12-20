# C++ — modern enterprise and native development

[한국어](README.ko.md)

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
