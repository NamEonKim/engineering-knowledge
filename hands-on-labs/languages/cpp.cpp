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
