// sort and min algorithms.
#include <algorithm>
// Fixed-width amount type.
#include <cstdint>
// Output stream.
#include <iostream>
// Checked integer bounds.
#include <limits>
// Typed standard exceptions.
#include <stdexcept>
// Owning strings.
#include <string>
// Hash map container.
#include <unordered_map>
// Resizable contiguous list.
#include <vector>
// Request DTO owns search text.
struct Query {
  std::size_t page, size;
  std::string q;
};
// Private VO state, explicit constructor avoids implicit conversion, const getter.
class Money {
  std::int64_t minor_;

 public:
  explicit Money(std::int64_t n) : minor_(n) {
    if (n < 0) throw std::invalid_argument("amount");
  }
  std::int64_t minor() const { return minor_; }
};
// Internal row with immutable value semantics.
struct Row {
  std::string customer;
  Money amount;
};
// Response DTO.
struct Item {
  std::string customer;
  std::int64_t minor;
};
// Owned vector and total count.
struct Page {
  std::vector<Item> items;
  std::size_t total;
};
// Abstract contract and virtual destructor; const borrowed tenant reference.
struct Repository {
  virtual ~Repository() = default;
  virtual std::vector<Row> rows(const std::string& tenant) const = 0;
};
// Service interface, pure virtual method.
struct Service {
  virtual ~Service() = default;
  virtual Page search(const std::string&, const Query&) const = 0;
};
// Concrete implementation final class.
class ServiceImpl final : public Service {
  // Non-owning borrowed reference; repo lifetime must outlast service.
  const Repository& repo_;
  // Constructor member initializer; no dependency copy.
 public:
  explicit ServiceImpl(const Repository& r) : repo_(r) {}
  // Const method compiler checks override.
  Page search(const std::string& tenant, const Query& q) const override {
    // Validate bounds before arithmetic.
    if (q.page > 1000 || q.size < 1 || q.size > 100 || q.q.size() > 100)
      throw std::invalid_argument("query");
    // Request-local hash map keyed by customer.
    std::unordered_map<std::string, std::int64_t> totals;
    // Range-for const references to temporary result whose lifetime spans loop.
    for (const auto& row : repo_.rows(tenant)) {
      // find searches literal substring, npos means absent.
      if (row.customer.find(q.q) == std::string::npos) continue;
      // operator[] inserts default zero; reference to existing value.
      auto& v = totals[row.customer];
      // Check overflow before addition.
      if (v > std::numeric_limits<std::int64_t>::max() - row.amount.minor())
        throw std::overflow_error("sum");
      // Accumulate minor units.
      v += row.amount.minor();
      // End loop; average O(n) aggregation.
    }
    // Reserve capacity k, length still zero.
    std::vector<Item> out;
    out.reserve(totals.size());
    // Structured binding const reference, push response object.
    for (const auto& [k, v] : totals) out.push_back({k, v});
    // Comparator lambda, strict weak order.
    std::sort(out.begin(), out.end(),
              [](const Item& a, const Item& b) { return a.customer < b.customer; });
    // Calculate safe page bounds.
    auto start = std::min(out.size(), q.page * q.size),
         end = std::min(out.size(), start + q.size);
    // Copy page range to owned vector; total before slicing.
    return {std::vector<Item>(out.begin() + start, out.begin() + end), out.size()};
    // End service method.
  }
  // End class declaration.
};
// Fixture only tenant a, returns vector by value.
struct Fixture final : Repository {
  std::vector<Row> rows(const std::string& t) const override {
    if (t != "a") return {};
    return {{"Kim", Money(100)}, {"Kim", Money(200)}};
  }
};
// Adapter receives authenticated principal and owning request DTO.
Page controller(const Service& s, const std::string& principal, Query q) {
  return s.search(principal, q);
}
// Wire, invoke and verify group; at checks index; RAII frees containers.
int main() {
  Fixture repo;
  ServiceImpl s(repo);
  auto p = controller(s, "a", {0, 10, "Kim"});
  if (p.total != 1 || p.items.at(0).minor != 300) return 1;
  std::cout << "C++ order layers OK\n";
}
