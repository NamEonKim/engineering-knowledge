# Java — language, APIs and enterprise coding

[한국어](01-language-reference.ko.md)

## Getting started and prerequisites

JDK 21 or later; save as Orders.java, `java Orders.java`. Expected 12.50. Learn JVM, JDK, build tools and JDBC.

## Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `int, long, double, boolean, Integer, String, BigDecimal` | Primitive vs boxed reference; BigDecimal from string for money. |
| `static final int LIMIT=10; static int count;` | Class-level immutable constant vs shared mutable state; final reference not deep immutable. |
| `private int id; int getId(); void setId(int id); record Order(...)` | Bean getter/setter; records expose id() and are shallow immutable. |
| `Integer.parseInt(String) -> int; Long.parseLong(String); String.valueOf(Object)` | Handle NumberFormatException; check range before cast. |
| `int[]; List<T>; ArrayList<T>.add(T) -> boolean; get(int) -> T` | Arrays fixed size, ArrayList amortized O(1) append and random access. |
| `Map<K,V>; HashMap<K,V>.put(K,V) -> V; getOrDefault(K,V)` | HashMap unordered with nullable values; ConcurrentHashMap for concurrent use, no null keys/values. |
| `Set<T>; HashSet<T>; TreeMap<K,V>; ArrayDeque<T>` | Unique values; ordered map O(log n); queue/deque. No built-in general tuple; record. |
| `Stream<T>.filter(Predicate<T>); map(Function<T,R>); reduce(...)` | Lazy pipeline, single use; do not mutate shared state in parallel stream. |
| `Optional<T>.orElseGet(Supplier<T>) -> T` | Explicit absence, lazy fallback; not entity field default. |
| `if, switch, for, enhanced for, while, do while` | Switch expression uses yield/arrow; enhanced loop avoids index errors. |
| `try/catch/finally; try (var resource=...)` | Checked vs unchecked exceptions; AutoCloseable resources. |
| `CompletableFuture<T>; ExecutorService` | Bound concurrency and context; timeout/cancellation need underlying operation support. |

## Coding exercise

```java
import java.util.*;
import java.math.BigDecimal;
class Orders {
  record Order(int id, BigDecimal amount) {}
  public static void main(String[] args) {
    int id = Integer.parseInt("42");
    List<Order> rows = new ArrayList<>();
    rows.add(new Order(id, new BigDecimal("12.50")));
    Map<Integer, Order> index = new HashMap<>();
    for (Order o : rows) index.put(o.id(), o);
    BigDecimal total = rows.stream().map(Order::amount)
        .reduce(BigDecimal.ZERO, BigDecimal::add);
    if (index.containsKey(id)) System.out.println(total);
  }
}
```

## Advanced implementation and failure handling

Use JDBC PreparedStatement, explicit transaction boundaries, Spring transaction proxy rules and DTOs. Select lazy relationships deliberately, avoid N+1 with projection/entity graphs. Diagnose deadlocks with thread dumps, latency with JFR, heap retention via allocation profiling; cap executor and connection pool independently.

## Official references

- https://dev.java/learn/
- https://docs.oracle.com/en/java/javase/21/docs/api/
