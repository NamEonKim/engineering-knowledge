// Import collection, comparator and Objects helpers; prefer explicit imports in production.
import java.util.*;
// Single launchable source file, default package for lab.
class OrderLayers {
  // Request DTO: zero-based page and literal search.
  record Query(int page, int size, String q) {}
  // VO: fixed minor currency unit, immutable record.
  record Money(long minor) {
    // Compact constructor checks invariant before assignment.
    Money {
      if (minor < 0)
        throw new IllegalArgumentException("negative");
    }
    // End value object.
  }
  // Internal entity-like row scoped to tenant.
  record Row(String tenant, String customer, Money amount) {}
  // Response DTO hides tenant and internal VO.
  record Item(String customer, long amountMinor) {}
  // Page envelope, total before paging.
  record Page(List<Item> items, int total) {}
  // Persistence contract receives authenticated tenant.
  interface Repository {
    List<Row> findByTenant(String tenant);
  }
  // Use case interface returns response DTO.
  interface Service {
    Page search(String tenant, Query request);
  }
  // Stateless implementation; final class, implements contract.
  static final class ServiceImpl implements Service {
    // Private constructor-injected reference.
    private final Repository repo;
    // this field vs parameter; reject null.
    ServiceImpl(Repository repo) {
      this.repo = Objects.requireNonNull(repo);
    }
    // Public override with trusted tenant and request DTO.
    public Page search(String tenant, Query request) {
      // Short-circuit validation before integer arithmetic.
      if (request.page() < 0 || request.page() > 1000 || request.size() < 1
          || request.size() > 100)
        throw new IllegalArgumentException("page");
      // Validate nonnull and trim search text.
      String q = Objects.requireNonNull(request.q()).strip();
      // Local hash map keyed by customer; expected O(1) lookup.
      Map<String, Long> totals = new HashMap<>();
      // Enhanced for traverses rows once.
      for (Row row : repo.findByTenant(tenant)) {
        // Extra tenant check, continue skips unmatched row.
        if (!row.tenant().equals(tenant) || !row.customer().contains(q))
          continue;
        // merge(key,value,BiFunction) inserts or checked-adds.
        totals.merge(row.customer(), row.amount().minor(), Math::addExact);
        // Expected O(n) aggregation and O(k) groups memory.
      }
      // Growable list of response items for sorting.
      List<Item> ordered = new ArrayList<>();
      // Iterate entries directly; add DTO.
      for (var e : totals.entrySet()) ordered.add(new Item(e.getKey(), e.getValue()));
      // Method reference sorts by customer deterministically O(k log k).
      ordered.sort(Comparator.comparing(Item::customer));
      // Clamp zero-based offset to end.
      int from = Math.min(ordered.size(), request.page() * request.size());
      // Exclusive end index, last page short.
      int to = Math.min(ordered.size(), from + request.size());
      // Copy subList view to immutable response list; total is all groups.
      return new Page(List.copyOf(ordered.subList(from, to)), ordered.size());
      // Close search method.
    }
    // Close implementation.
  }
  // Inject service interface rather than concrete DB.
  record Controller(Service service) {
    // HTTP adapter passes trusted tenant and bound query params.
    Page get(String principalTenant, int page, int size, String q) {
      // Build DTO, delegate rules.
      return service.search(principalTenant, new Query(page, size, q));
      // Close controller method.
    }
    // Close controller.
  }
  // Entry point, command-line String array.
  public static void main(String[] args) {
    // Fixture lambda deliberately contains other tenant to test defense.
    Repository repo = t
        -> List.of(new Row("a", "Kim", new Money(100)), new Row("a", "Kim", new Money(200)),
            new Row("b", "Kim", new Money(999)));
    // Wire three layers and request first page.
    Page p = new Controller(new ServiceImpl(repo)).get("a", 0, 10, "Kim");
    // Assert grouping and isolation.
    if (p.total() != 1 || p.items().get(0).amountMinor() != 300)
      throw new AssertionError(p);
    // Test evidence.
    System.out.println("Java order layers OK");
    // End main.
  }
  // End class.
}
