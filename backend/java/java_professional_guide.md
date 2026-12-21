# Java Backend Professional Guide

[한국어](java_professional_guide.ko.md)

## Preserved full advanced guide

## Java Backend Senior Engineer Interview Guide

> A deep, interview-oriented guide to Java backend engineering: language and JVM fundamentals, concurrency, performance, reliability, architecture, trade-offs, and comparison with Go.

## 1. How a Senior Engineer Should Frame Answers

A senior answer connects implementation choices to observable outcomes. Explain:

1. **The workload:** request rate, payload size, latency objectives, concurrency, data volume, and failure modes.
2. **The constraint:** CPU, memory, database connections, downstream quotas, network, or consistency requirements.
3. **The design:** isolation boundaries, concurrency model, data ownership, backpressure, and failure handling.
4. **The evidence:** profiles, traces, load tests, production metrics, and rollback criteria.
5. **The trade-off:** what becomes simpler, what becomes more expensive, and how the choice can be revisited.

Avoid answers like “Java is faster” or “microservices scale better.” State the conditions, measurements, and operational consequences.

## 2. Java Runtime and Execution Model

### Source, bytecode, and the JVM

Java source is compiled to JVM bytecode. The JVM loads classes, verifies bytecode, links classes, and executes methods through interpretation and Just-In-Time (JIT) compilation. Hot code can be compiled to optimized machine code using runtime profiling information. This enables portability at the bytecode/API level while allowing implementation-specific optimization.

Senior topics to discuss:

- Class loading, class loaders, linking, initialization, and class-loader leaks in long-lived application servers.
- Warm-up and tiered compilation: cold-start behavior may differ from steady-state throughput.
- JIT assumptions and deoptimization: speculative optimization can be invalidated when observed behavior changes.
- Heap, thread stacks, metaspace, direct/native buffers, code cache, and native allocations are different parts of process memory.
- A Java process can exceed its configured heap because the container limit also includes non-heap/native memory and thread stacks.

### Garbage collection and memory ownership

Java uses automatic memory management. The JVM specification does not mandate one collector; collector behavior and tuning depend on the JVM implementation and workload. Objects reachable from GC roots are live; unreachable objects may be reclaimed. Collection reduces manual lifetime management but does not eliminate memory leaks: retaining references in caches, static fields, listeners, thread locals, or unbounded queues keeps objects reachable.

Senior-level GC reasoning:

- Separate **allocation rate**, **live-set size**, **heap occupancy**, and **pause/latency distribution**. A high allocation rate can increase GC work even when the live set is small.
- Diagnose with allocation profiling, GC logs, heap histograms/dumps, JFR, and request traces before changing collector flags.
- Size heap against container memory and reserve space for native memory, metaspace, stacks, direct buffers, agents, and safety margin.
- A larger heap can reduce collection frequency but may raise memory pressure and lengthen some collection work. No collector removes the need to manage object lifetimes and allocation patterns.
- Avoid finalizers for resource management. Use deterministic cleanup such as try-with-resources and `AutoCloseable` for sockets, files, and database resources.
- Backpressure and bounded queues matter: retaining work in a queue is also retaining its object graph.

### Java Memory Model (JMM)

The JMM defines the visibility and ordering guarantees for actions across threads. A data race occurs when conflicting accesses are not ordered by a happens-before relationship. “It works on my machine” is not a correctness argument; compiler and CPU reordering can expose bugs.

Key happens-before relationships include:

- Exiting a monitor (`synchronized`) happens-before a subsequent entry to the same monitor.
- A volatile write happens-before a subsequent read of that field.
- Actions before `Thread.start()` happen-before actions in the started thread.
- Actions in a thread happen-before another thread successfully returns from `join()` on it.
- Correctly constructed immutable objects and final fields have important guarantees, but safe publication still matters for mutable state.

Use the JMM to reason about correctness, not as a reason to sprinkle `volatile` everywhere. `volatile` provides visibility and ordering for a field, but does not make compound operations such as `count++` atomic.

Reference: [Java Language Specification, Chapter 17: Threads and Locks](https://docs.oracle.com/en/java/javase/26/docs/specs/jls/jls-17.html).

## 3. Concurrency and Parallelism

### Platform threads, executors, and task ownership

Platform threads are backed by operating-system threads. Creating one thread per request can work at modest concurrency but consumes stack and OS resources. For traditional server workloads, executors and bounded thread pools can control concurrency and resource usage.

Senior design questions:

- Is work CPU-bound or I/O-bound? A large thread pool does not make CPU-bound work execute in parallel beyond available CPU capacity.
- Is the executor queue bounded? An unbounded queue can turn overload into memory growth and extreme latency.
- What happens when the pool is saturated: reject, shed, block, or queue with a bounded wait?
- Are blocking calls made from a pool intended for CPU work? Separate pools or a different concurrency strategy may be needed.
- Do request deadlines and cancellation propagate through every blocking dependency?
- Are scarce resources (database connections, downstream quotas) bounded independently from the number of threads?

### Virtual threads

Virtual threads are lightweight `Thread` instances scheduled by the Java runtime over a smaller set of platform/carrier threads. They are useful for high-concurrency tasks that spend much of their time waiting on blocking I/O. They aim to increase throughput and simplify thread-per-task programming; they do not make CPU-bound code run faster and do not increase a downstream database's connection capacity. [Oracle Java 26 Core Libraries Guide: Virtual Threads](https://docs.oracle.com/en/java/javase/26/core/java-core-libraries-developer-guide.pdf)

Practical implications:

- Prefer one virtual thread per task for suitable blocking workloads over pooling virtual threads; limit actual scarce resources with semaphores or connection pools.
- Inspect blocking libraries and native calls. Not every blocking operation necessarily releases the carrier in the same way.
- Avoid using thread-local storage as a cache for expensive objects when many virtual threads may be created; per-task thread locals can multiply memory use.
- Keep CPU-heavy work bounded by CPU parallelism.
- Use request limits, timeouts, and backpressure even if creating a thread is cheap.

### Synchronization primitives

- `synchronized`: mutual exclusion plus monitor-based visibility guarantees; simple and often the best starting point.
- `volatile`: visibility/order for individual reads and writes, not atomic compound updates.
- `java.util.concurrent` locks, atomics, semaphores, latches, and concurrent collections: useful when their semantics match the problem; they do not automatically make a design correct.
- `CompletableFuture`: composition of asynchronous stages; executor selection, exception propagation, cancellation, and context propagation need explicit thought.
- Structured concurrency is a direction for expressing related concurrent tasks with a bounded lifetime and clearer cancellation/error handling; check the status and API availability for the target JDK before adopting a particular API.

### Common concurrency failure modes

- **Deadlock:** inconsistent lock ordering or waiting while holding a lock.
- **Starvation:** a task cannot make progress due to unfair scheduling, resource saturation, or priority inversion.
- **Thread-pool exhaustion:** blocked tasks occupy all workers needed to complete their own dependencies.
- **Thundering herd:** many requests retry or wake at once after a shared event.
- **Lost update / stale read:** incorrect synchronization or transaction isolation.
- **Unbounded concurrency:** too many requests reach a database or downstream API at once.
- **Context loss:** trace IDs, security context, deadlines, or transaction context fail to follow asynchronous work.

## 4. Backend Design and Data Management

### Request lifecycle and resource boundaries

For each request, identify where time and resources are spent: parsing, authentication, business logic, database access, remote calls, serialization, and queueing. Establish budgets for each dependency and enforce end-to-end deadlines. A timeout on the caller alone is insufficient if work continues consuming resources downstream.

### Transactions and persistence

- Keep transaction boundaries short; avoid holding DB locks while calling remote services.
- Understand isolation levels and anomalies such as dirty reads, non-repeatable reads, phantom reads, and write skew for the actual database.
- Use optimistic locking/version columns for conflict detection where appropriate; use pessimistic locks only when contention and correctness justify the cost.
- Make retries safe. A retry after an ambiguous timeout can duplicate a write unless the operation is idempotent or protected by an idempotency key/unique constraint.
- Use connection pools as hard resource limits, tune them from database capacity and measured concurrency, and observe wait time as well as connection count.
- Use the outbox/inbox pattern or equivalent when database state and message publication must be coordinated reliably. A distributed transaction is not a default solution.
- Design indexes and queries from access patterns; inspect query plans and production cardinality instead of assuming an ORM generates optimal SQL.

### API and service resilience

- Use explicit request/response contracts, validation, stable error semantics, and backward-compatible evolution.
- Apply deadlines, bounded retries with jitter, circuit breaking, bulkheads, rate limits, and load shedding according to the failure mode.
- Retry only failures likely to be transient, and avoid retry amplification across multiple service layers.
- Use idempotency for commands that can be submitted more than once.
- In event-driven systems, expect duplicate delivery and out-of-order events unless the broker and design prove otherwise. Make consumers idempotent and define ordering keys where necessary.
- Distinguish liveness from readiness. A process can be alive but unable to safely receive traffic.

### Frameworks and abstraction

Java's ecosystem offers mature frameworks for dependency injection, web services, persistence, messaging, validation, and observability. Frameworks can accelerate delivery but introduce lifecycle, proxying, reflection, configuration, and startup behavior that must be understood. At senior level, explain what an abstraction does, what it hides, and how to debug beneath it.

## 5. Performance Engineering and Production Operations

### Measure before optimizing

1. Define an objective: throughput, p95/p99 latency, error rate, CPU, memory, or cost per request.
2. Reproduce the production-shaped workload and data distribution.
3. Use metrics to locate the saturated resource and traces to locate slow spans.
4. Use JFR, async-profiler, JVM/GC logs, heap analysis, and database query plans as appropriate.
5. Change one important factor, rerun the same workload, and verify correctness and tail latency.

Common bottlenecks include lock contention, excessive allocation, serialization, poor query plans, connection-pool waits, chatty service calls, GC pressure, queue buildup, and inefficient batching. Benchmarking only a small in-memory function does not predict end-to-end service performance.

### Observability

- **Metrics:** request rate, error rate, latency histograms, saturation, queue depth, pool waits, GC, heap, thread states, and dependency health.
- **Logs:** structured, correlated, bounded in volume, and scrubbed of secrets and sensitive data.
- **Traces:** propagation across synchronous and asynchronous boundaries; identify dependency latency and fan-out.
- **SLOs:** define user-visible reliability targets and error budgets; use them to guide release and resilience decisions.
- **Operational readiness:** dashboards, alerts with actionable thresholds, runbooks, safe rollout, rollback, and incident learning.

## 6. Security Topics for Senior Interviews

- Use least-privilege service identities and short-lived credentials where possible; do not commit secrets.
- Validate input and enforce authorization at the resource/action level, not only at the UI or gateway.
- Use parameterized queries and context-aware output encoding; treat serialization and deserialization boundaries as attack surfaces.
- Protect sensitive data in transit and at rest, manage key rotation, and minimize what appears in logs and traces.
- Keep dependencies and base images patched; produce and review an SBOM where required.
- Set secure timeouts, request size limits, concurrency limits, and decompression limits to reduce denial-of-service risk.
- Separate authentication (who are you?) from authorization (what may you do?).

## 7. Java Strengths and Trade-Offs

### Advantages

- Mature JVM, JIT, profiling, diagnostics, and production operations ecosystem.
- Strong static typing, rich standard library, and mature concurrency primitives.
- Broad enterprise ecosystem for databases, messaging, HTTP, security, testing, and observability.
- Good fit for large codebases and teams that benefit from explicit contracts and established frameworks.
- Virtual threads provide a direct, readable model for high-concurrency blocking I/O workloads on supported JDKs.
- Cross-platform bytecode/runtime model and a large pool of experienced engineers.

### Costs and Limitations

- JVM startup, warm-up, memory footprint, and operational tuning can matter for short-lived or memory-constrained workloads.
- Frameworks and dependency graphs can increase build complexity, startup time, and debugging surface.
- Garbage collection requires live-set, allocation, and pause/latency management; automatic memory management does not prevent leaks.
- Platform-thread concurrency can be expensive at very high blocking concurrency; virtual threads help specific workloads but do not remove downstream bottlenecks.
- Language and framework features can produce several valid ways to solve the same problem, increasing consistency and maintenance demands.
- Heavy abstraction or ORM usage can obscure query behavior and transaction boundaries.

## 8. Java and Go: Commonalities and Differences

### Common Ground

- Both are statically typed, garbage-collected languages commonly used to build network services.
- Both support concurrency, HTTP services, database access, structured testing, profiling, and production observability.
- Both require explicit decisions about data ownership, synchronization, cancellation, retries, resource limits, and failure semantics.
- Neither language makes a service reliable or fast by itself; architecture, workload, libraries, deployment, and measurement matter.
- Both can be effective for microservices, monoliths, event-driven systems, and cloud-native workloads.

### Practical Differences

| Area | Java | Go |
|---|---|---|
| Runtime | JVM bytecode with JIT compilation and a JVM runtime | Native executable produced by the Go toolchain; runtime and garbage collector are linked into the program |
| Concurrency model | Platform threads, executors, synchronization APIs, and virtual threads on modern JDKs | Goroutines, channels, mutexes, and a runtime scheduler over OS threads |
| Typical blocking I/O style | Thread-per-task can be natural; virtual threads can scale many blocking tasks | Goroutines make concurrent blocking-style code lightweight; networking integrates with the runtime scheduler |
| Type abstraction | Classes, inheritance, generics, interfaces, annotations, and reflection are widely used | Struct composition and implicitly satisfied interfaces are central; generics are available for suitable reusable algorithms/data structures |
| Error handling | Exceptions for exceptional/control flow depending on design; checked exceptions exist in the language | Errors are values returned explicitly; wrapping and inspection conventions are common |
| Ecosystem | Broad and mature enterprise ecosystem with many framework choices | Focused standard library and tooling; comparatively small language surface and conventions |
| Performance considerations | JIT warm-up, heap/GC behavior, allocation, thread model, and framework overhead | Allocation/escape behavior, GC, scheduler, syscalls, data copying, and binary/runtime footprint |
| Common strengths | Large enterprise systems, rich domain models, mature frameworks, extensive JVM diagnostics | Network services, infrastructure tooling, simple deployment, fast builds, straightforward concurrent services |

Do not claim either language is universally faster. Benchmark representative workloads, including startup, warm-up, tail latency, CPU, memory, dependency behavior, and operational cost.

## 9. Senior-Level Java Interview Questions

### Q1. How would you diagnose rising p99 latency while average latency is unchanged?

**Strong answer:** Check latency histograms by route and dependency, queue depth, pool wait, thread states, GC/allocation, CPU throttling, and traces. Segment by payload, tenant, and downstream. Use a production-shaped test and compare p50/p95/p99. Do not simply add threads: that can increase queueing and downstream contention. State a mitigation (load shedding, pool limit, rollback) and a follow-up root-cause investigation.

### Q2. What does `volatile` guarantee, and what does it not guarantee?

**Strong answer:** It establishes visibility and ordering for reads/writes to that field under the JMM, including a happens-before relation from a write to a subsequent read. It does not make compound operations such as increment atomic, protect invariants across multiple fields, or replace a lock when exclusive access is required.

### Q3. When would you choose virtual threads?

**Strong answer:** For many concurrent tasks that spend much of their lifetime waiting on blocking I/O, especially where straightforward thread-per-request code is valuable. I would not expect them to accelerate CPU-bound code or enlarge database/downstream capacity. I would bound connections and concurrency, propagate deadlines, inspect native/blocking library behavior, and measure carrier utilization and tail latency.

### Q4. How do you distinguish a memory leak from healthy heap growth?

**Strong answer:** Observe post-GC live set over time under stable load, allocation rate, heap occupancy, and process RSS. Compare heap dumps/histograms and dominator paths across time. Look for unintended retention through caches, static references, listeners, queues, and thread locals. Heap size alone is not enough because the collector may keep committed memory for reuse.

### Q5. How do you prevent retries from duplicating a financial transaction?

**Strong answer:** Define an idempotency key tied to the business operation, enforce uniqueness transactionally, persist the result/status, and return the prior result for a replay. Use bounded retries only for appropriate failures, propagate a deadline, and design reconciliation for ambiguous outcomes. Do not rely on the client “probably not retrying.”

### Q6. Why can increasing a thread pool make throughput worse?

**Strong answer:** It may oversubscribe CPU, increase context switching, create more lock contention, flood a database beyond its useful concurrency, and build longer queues that worsen tail latency. Tune against the actual bottleneck and enforce independent limits for CPU tasks, DB connections, and downstream requests.

### Q7. How would you coordinate a database write and message publication?

**Strong answer:** Avoid a naive dual write. A transactional outbox commits business state and an event record in the same database transaction; a relay publishes it, and consumers are idempotent. Discuss ordering, duplicate delivery, outbox cleanup, monitoring lag, and replay/reconciliation.

### Q8. When is a modular monolith preferable to microservices?

**Strong answer:** When domain boundaries or team ownership are still evolving, independent scaling/release is not yet needed, and networked operational complexity would outweigh benefits. Preserve module boundaries and ownership so extraction remains possible. Split services when independent deployment, scaling, isolation, or team autonomy creates measurable value.

## 10. Interview Preparation Checklist

- Be ready to explain one production incident from detection through mitigation, root cause, and prevention.
- Bring a measured performance improvement with baseline, workload, result, and trade-offs.
- Explain a concurrency bug and the happens-before or ownership reasoning behind the fix.
- Discuss a schema/API evolution that preserved compatibility.
- Describe capacity limits and how the service behaves when each is reached.
- Explain why a past architecture choice fit its context and what evidence would make you change it.
- Verify the supported JDK, framework, collector, and virtual-thread behavior for the target environment rather than assuming all Java deployments are alike.

## References

- [Java Language Specification, Chapter 17: Threads and Locks](https://docs.oracle.com/en/java/javase/26/docs/specs/jls/jls-17.html)
- [Java Virtual Machine Specification, Java SE 26](https://docs.oracle.com/en/java/javase/26/docs/specs/jvms26.pdf)
- [Oracle Java 26 Core Libraries Developer Guide: Virtual Threads](https://docs.oracle.com/en/java/javase/26/core/java-core-libraries-developer-guide.pdf)
- [Oracle Java 21 Virtual Threads Guide](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)

---

*Prepared as a senior interview study guide. Use the official documentation for the specific JDK and framework versions deployed in a real system.*

## Installation, development, adoption and operational failure modes

**Representative failure mode:** GC pauses or thread-pool exhaustion

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify JDK, toolchain and container memory limits |
| Development/integration and diagnosis | inspect thread dump and JFR/GC logs |
| Mitigation and recovery | bound concurrency and apply backpressure; investigate leaks before resizing heap |
| Exit and acceptance | validate p99, pauses, queue and errors under load |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)

## Java — language, APIs and enterprise coding

### Getting started and prerequisites

JDK 21 or later; save as Orders.java, `java Orders.java`. Expected 12.50. Learn JVM, JDK, build tools and JDBC.

### Syntax and standard API reference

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

### Coding exercise

```java
// DOC: Import or declare the named module, namespace or standard-library dependency.
import java.util.*;
// DOC: Import or declare the named module, namespace or standard-library dependency.
import java.math.BigDecimal;
// DOC: Declare typed order/request value object; fields define its data contract.
class Orders {
  // DOC: Declare typed order/request value object; fields define its data contract.
  record Order(int id, BigDecimal amount) {}
  // DOC: Executable entry point; initialize and invoke business example here.
  public static void main(String[] args) {
    // DOC: Convert textual input to numeric ID; check invalid type/range before use.
    int id = Integer.parseInt("42");
    // DOC: Initialize ordered collection of order data with declared element shape.
    List<Order> rows = new ArrayList<>();
    // DOC: Add/update element with the supplied key/value or pointer parameter.
    rows.add(new Order(id, new BigDecimal("12.50")));
    // DOC: Construct key-to-value index for direct lookup rather than repeated linear scans.
    Map<Integer, Order> index = new HashMap<>();
    // DOC: Iterate bounded collection/stream; each iteration binds current element.
    for (Order o : rows) index.put(o.id(), o);
    // DOC: Transform/filter collection via callback; avoid mutation of input while iterating.
    BigDecimal total = rows.stream().map(Order::amount)
        // DOC: Reduce rows into aggregate total using numeric type appropriate to amount.
        .reduce(BigDecimal.ZERO, BigDecimal::add);
    // DOC: Look up key existence before reading corresponding value.
    if (index.containsKey(id)) System.out.println(total);
  // DOC: Close the current class, function or expression scope.
  }
// DOC: Close the current class, function or expression scope.
}
```

### Advanced implementation and failure handling

Use JDBC PreparedStatement, explicit transaction boundaries, Spring transaction proxy rules and DTOs. Select lazy relationships deliberately, avoid N+1 with projection/entity graphs. Diagnose deadlocks with thread dumps, latency with JFR, heap retention via allocation profiling; cap executor and connection pool independently.

### Official references

- https://dev.java/learn/
- https://docs.oracle.com/en/java/javase/21/docs/api/

## Java advanced runtime and transaction diagnostics

[한국어](java_professional_guide.ko.md) · [Spring Boot](spring-boot/spring_boot_professional_guide.md)

Prerequisites: JDK, Spring transactions, SQL and [capacity](../../architecture/02-resilience-capacity.md). On an authorized test JVM, start with `jcmd -l` then use `jcmd PID VM.flags`, `jcmd PID GC.heap_info`, `jcmd PID Thread.print`; replace PID. A JFR recording on a test process: `jcmd PID JFR.start name=lab settings=profile duration=30s filename=lab.jfr`. Profiling has overhead and recording data can be sensitive. Evidence: compare allocation rate, pauses, thread runnable/blocked state and external pool waits; a high heap alone is not proof of a leak. Check retained size and repeated live set after GC; use heap dumps only under explicit approval because they can expose secrets and consume storage.

### Concurrency

A DB pool of 20 with average connection-held time 100 ms has an ideal upper bound ~200 transactions/sec before overhead and contention. Virtual threads do not create more connections. Use bounded concurrency at DB/service boundary. Spring transactional proxies normally intercept external calls, not direct self-invocation; transaction rollback behavior depends on exception rules and configuration. Keep remote API calls outside long DB transactions and use durable idempotency/outbox for side effects. Test race and rollback using actual target database version.

### Staff/Principal

Tune with baseline and workload; compare GC pause objectives with CPU and memory, and classify p99 by route and version. Do not choose reactive or virtual threads solely by trend. Define service boundaries and compatible migrations, measurable performance gates, dependency BOM and patch policy. Set owner, audit access and recovery tests. See [order lab](../../hands-on-labs/README.md) for a language-neutral transaction exercise.

### Installation, development, adoption and operational failure modes

**Representative failure mode:** transaction proxy bypass or long locks

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | inspect transaction boundaries, propagation, isolation and pool |
| Development/integration and diagnosis | inspect thread dump, transaction age, rollback and self-call test |
| Mitigation and recovery | separate boundaries, shorten transactions and restore compatible artifact |
| Exit and acceptance | verify rollback, concurrent requests and outbox atomicity |


## Layer responsibilities and collection choices

Controller validates HTTP Request DTO and authenticated tenant; ServiceImpl owns rules and transactions; repository binds SQL parameters. Entity is persistent state, VO is immutable business value, DTO is transport shape. Teams sometimes use VO for view objects; specify convention.

| Syntax / collection | When and why |
|---|---|
| public / private / final / static | Visibility, immutable reference, class member; final not deep immutability. |
| record / interface / implements | Record accessor, interface contract, implementation body. |
| int[] / Order[] | Fixed length, direct indexing; primitive arrays avoid boxing. |
| List<T> / ArrayList<T> | Interface vs resizable array; add amortized O(1), get O(1), insertion O(n). |
| Map<K,V> / HashMap<K,V> / LinkedHashMap | Expected O(1) lookup; HashMap unordered, LinkedHashMap insertion order. |
| for / enhanced for / while / stream | Index, row iteration, bounded cursor, pure transformations; no shared mutation. |
| BigDecimal / long / Math.addExact | Exact decimal or minor unit integer; check overflow. |
| Optional<T> / throws | Represent missing result, map errors at controller advice. |

Official references: https://dev.java/learn/ · https://docs.spring.io/spring-framework/reference/web/webmvc.html


## Runnable layered order service

Save OrderLayers.java and run java OrderLayers.java. JDK-only teaching controller boundary, not a running Spring server. Tenant is trusted adapter argument. Group by customer then page sorted groups.

```java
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
```

For large data use SQL GROUP BY, bound WHERE tenant_id=?, stable ORDER BY and LIMIT/OFFSET; count grouped rows separately. Loading all DB rows into memory is not a production pattern.


## Spring MVC adapter, DTO and JDBC parameters

Spring Boot project: controller/OrderController.java, service/OrderService.java, service/impl/OrderServiceImpl.java, dto/OrderQuery.java, vo/Money.java, repository/OrderRepository.java, config/SecurityConfig.java. Move earlier contract types into public package classes. Fragment assumes Spring Boot Web/JDBC/Security and app-defined verified TenantPrincipal, public DTOs and service.

```java
// Route and parameter binding annotations.
// Typed list return.
import java.util.List;
// Prepared parameter binding and row mapping helper.
import org.springframework.jdbc.core.JdbcTemplate;
// Inject verified principal from security context.
import org.springframework.security.core.annotation.AuthenticationPrincipal;
// Marks persistence component for scanning.
import org.springframework.stereotype.Repository;
import org.springframework.web.bind.annotation.*;
// Serializes DTO to JSON via message converter.
@RestController
// Class-level route prefix.
@RequestMapping("/api/orders")
// HTTP boundary, not business logic.
class OrderController {
  // Interface dependency.
  private final OrderService service;
  // Constructor injection from Spring container.
  OrderController(OrderService service) {
    this.service = service;
  }
  // Handle GET method.
  @GetMapping
  // Custom verified principal; configure auth separately.
  OrderPage list(@AuthenticationPrincipal TenantPrincipal principal,
      // Integer query default 0, bad format produces 400.
      @RequestParam(defaultValue = "0") int page,
      // Default 25; service caps to 100.
      @RequestParam(defaultValue = "25") int size,
      // Optional literal search, validate length in service.
      @RequestParam(defaultValue = "") String q) {
    // Tenant from auth only; construct DTO and delegate.
    return service.search(principal.tenantId(), new OrderQuery(page, size, q));
    // End action.
  }
  // End controller.
}
// Component scan persistence bean.
@Repository
// SQL adapter.
class JdbcOrders {
  // Injected configured template; pool manages connections.
  private final JdbcTemplate jdbc;
  // Constructor injection.
  JdbcOrders(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }
  // Service validates paging before call.
  List<OrderRow> find(String tenant, int limit, int offset) {
    // Fixed SQL with bound placeholders (PostgreSQL-like dialect).
    return jdbc.query(
        "SELECT id,amount_minor FROM orders WHERE tenant_id=? ORDER BY id LIMIT ? OFFSET ?",
        // RowMapper receives result set and row index; values bind in order.
        (rs, i)
            -> new OrderRow(rs.getLong("id"), rs.getLong("amount_minor")),
        tenant, limit, offset);
    // End query.
  }
  // End repository.
}
```

Define OrderQuery(int page,int size,String q), OrderRow(long id,long amountMinor), OrderPage(List<OrderRow> items,long total) records; OrderService interface and @Service implementation, @Transactional as needed and ControllerAdvice for 400. TenantPrincipal custom type must be mapped by verified auth; do not trust client tenant header. MyBatis binds #{value}, not string substitution.


## Spring Boot request DTO, ServiceImpl and all six HTTP operations

Adapter excerpt: add Spring Web, Validation, Security, JDBC and Apache POI. ScreenService is an injected contract; implement it using the following repository/workbook examples. Principal must be mapped from verified authentication, never from request body. Configure multipart size caps at gateway and Spring.

```java
// Request DTO record with immutable fields; validate page >=1, size <=100, sort allowlist.
record SearchDto(String q, int page, int size, String sort, String direction) {}
// Response value record with exact minor units; immutable, not JPA entity.
record OrderVo(long id, String customer, String day, long amountMinor) {}
// List preserves order and count before pagination.
record PageVo(java.util.List<OrderVo> items, long total) {}
// Object ID and state; never return internal filesystem path.
record UploadVo(String id, String status) {}
// Service contract fixes six operations and checked I/O exceptions; implementation owns
// transactions and auth scope.
interface ScreenService {
  PageVo page(String tenant, SearchDto q);
  OrderVo detail(String tenant, long id);
  UploadVo upload(String tenant, MultipartFile file) throws java.io.IOException;
  byte[] download(String tenant, String id) throws java.io.IOException;
  byte[] export(String tenant, SearchDto q) throws java.io.IOException;
  int importXlsx(String tenant, MultipartFile file) throws java.io.IOException;
}
// Spring maps JSON by default; relative API prefix.
@RestController
@RequestMapping("/api")
// Controller maps HTTP to service, no SQL or storage credentials.
class ScreenController {
  // Constructor injection interface, final reference.
  private final ScreenService service;
  ScreenController(ScreenService service) {
    this.service = service;
  }
  // Bind query fields to DTO; authenticated principal supplies tenant.
  @GetMapping("/orders")
  PageVo page(@AuthenticationPrincipal AppPrincipal p, @ModelAttribute SearchDto q) {
    return service.page(p.tenant(), q);
  }
  // Path variable long conversion; scope lookup by tenant/id.
  @GetMapping("/orders/{id}")
  OrderVo detail(@AuthenticationPrincipal AppPrincipal p, @PathVariable long id) {
    return service.detail(p.tenant(), id);
  }
  // File part named file; size and content validated by service.
  @PostMapping(value = "/documents", consumes = "multipart/form-data")
  UploadVo upload(@AuthenticationPrincipal AppPrincipal p,
      @RequestParam("file") MultipartFile file) throws java.io.IOException {
    return service.upload(p.tenant(), file);
  }
  // Only authorized ready bytes; explicit binary media type.
  @GetMapping("/documents/{id}/content")
  ResponseEntity<byte[]> download(@AuthenticationPrincipal AppPrincipal p,
      @PathVariable String id) throws java.io.IOException {
    return attachment(service.download(p.tenant(), id), "document", "application/octet-stream");
  }
  // Stream bounded workbook bytes with correct media type and safe filename.
  @GetMapping("/orders/export")
  ResponseEntity<byte[]> export(@AuthenticationPrincipal AppPrincipal p,
      @ModelAttribute SearchDto q) throws java.io.IOException {
    return attachment(service.export(p.tenant(), q), "orders.xlsx",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }
  // Return committed row count as JSON map.
  @PostMapping(value = "/orders/import", consumes = "multipart/form-data")
  java.util.Map<String, Integer> load(@AuthenticationPrincipal AppPrincipal p,
      @RequestParam("file") MultipartFile file) throws java.io.IOException {
    return java.util.Map.of("imported", service.importXlsx(p.tenant(), file));
  }
  // Bounded binary response; names are fixed constants, not raw user headers.
  private static ResponseEntity<byte[]> attachment(byte[] bytes, String name, String mime) {
    return ResponseEntity.ok()
        .header("Content-Disposition", "attachment; filename=" + name)
        .contentType(MediaType.parseMediaType(mime))
        .body(bytes);
  }
  // End controller.
}
```

Required imports: org.springframework.web.bind.annotation.*, org.springframework.web.multipart.MultipartFile, org.springframework.http.*, org.springframework.security.core.annotation.AuthenticationPrincipal; AppPrincipal is application-defined. Implement validation defaults (page 1,size 25,sort id,direction asc,q empty) in DTO binder/service; map validation to 400 and missing tenant-scoped object to 404 via ControllerAdvice. For large files return StreamingResponseBody or authorized presigned URL.


## Java service internals: JDBC bind, private object and Apache POI

Independent implementation excerpts for ScreenServiceImpl methods. The examples use a validated DTO, injected JdbcTemplate, private Path root, and repository metadata methods. For JPA use Pageable with fixed Sort enum and a tenant-scoped specification; for MyBatis use #{value} binding and choose for identifiers, never raw user dollar substitution.

```java
// Map lookup resolves only allowed column names; reject null.
var order =
    java.util.Map
        .of("id", "id", "customer", "customer", "day", "day", "amountMinor", "amount_minor")
        .get(q.sort());
// Validate sort, range and paging before SQL construction.
if (order == null || !java.util.Set.of("asc", "desc").contains(q.direction()) || q.page() < 1
    || q.page() > 10000 || q.size() < 1 || q.size() > 100)
  throw new IllegalArgumentException("filter");
// PostgreSQL literal substring, allowlisted identifier and stable order; use same predicate in
// count/export.
var sql = "SELECT id,customer,day,amount_minor FROM orders WHERE tenant=? AND "
          + "POSITION(LOWER(?) IN LOWER(customer))>0 ORDER BY "
    + order + " " + q.direction() + ",id ASC LIMIT ? OFFSET ?";
// JdbcTemplate RowMapper maps ResultSet and positional prepared values; list ordered by query.
var items = jdbc.query(sql,
    (rs, n)
        -> new OrderVo(rs.getLong(1), rs.getString(2), rs.getString(3), rs.getLong(4)),
    tenant, q.q(), q.size(), (q.page() - 1) * q.size());
// Count before page, same tenant and search predicate.
var total = jdbc.queryForObject(
    "SELECT COUNT(*) FROM orders WHERE tenant=? AND POSITION(LOWER(?) IN LOWER(customer))>0",
    Long.class, tenant, q.q());
// Generate unpredictable object identifier after size/type/scan policy.
String key = java.util.UUID.randomUUID().toString();
// Try-with-resources closes MultipartFile stream; private root, no original filename; enforce
// bounded bytes before copy.
try (var in = file.getInputStream()) {
  java.nio.file.Files.copy(in, root.resolve(key));
}
// Create OOXML workbook and binary output stream; close both automatically.
try (var book = new org.apache.poi.xssf.usermodel.XSSFWorkbook();
    var out = new java.io.ByteArrayOutputStream()) {
  // Explicit header order and zero-based cell indices.
  var sheet = book.createSheet("Orders");
  var header = sheet.createRow(0);
  header.createCell(0).setCellValue("customer");
  header.createCell(1).setCellValue("day");
  header.createCell(2).setCellValue("amountMinor");
  // Bounded List iteration; setCellValue(String) is text, not setCellFormula. Integer amounts
  // limited to exact safe range.
  int n = 1;
  for (var row : exportRows) {
    var r = sheet.createRow(n++);
    r.createCell(0).setCellValue(row.customer());
    r.createCell(1).setCellValue(row.day());
    r.createCell(2).setCellValue(row.amountMinor());
  }
  // Serialize actual XLSX bytes (return from export method).
  book.write(out);
  byte[] xlsx = out.toByteArray();
  // Close resources.
}
// Open validated, bounded XLSX after package safety inspection; WorkbookFactory may accept
// non-XLSX so enforce format separately.
try (var in = file.getInputStream();
    var book = org.apache.poi.ss.usermodel.WorkbookFactory.create(in)) {
  // Detect formula before reading value; validate all rows and reject malformed workbook before
  // write.
  for (var row : book.getSheetAt(0)) {
    for (var cell : row) {
      if (cell.getCellType() == org.apache.poi.ss.usermodel.CellType.FORMULA)
        throw new IllegalArgumentException("formula");
    } /* Validate exact header, types, ISO day, amounts and collect immutable DTOs. */
  }
  // Close import workbook; invoke transactional JDBC batch update only after validation.
}
```

These are method-body fragments, not one compilable method. Use @Transactional on import service with jdbc.batchUpdate("INSERT INTO orders(tenant,customer,day,amount_minor) VALUES(?,?,?,?)", listOfObjectArrays). Object upload: persist PENDING, hash and scan, transition READY, compensate on failure; download lookup by tenant/id/READY then Files.newInputStream or S3 getObject. POI ZIP security policies and validation of formulas, external links, exact columns and row count are mandatory.
