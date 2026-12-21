# Go Backend Professional Guide

[한국어](go_professional_guide.ko.md)

## Preserved full advanced guide

## Go Backend Senior Engineer Interview Guide

> A deep, interview-oriented guide to Go backend engineering: language and runtime fundamentals, concurrency, memory management, service design, performance, reliability, trade-offs, and comparison with Java.

## 1. How a Senior Engineer Should Frame Answers

A senior answer connects implementation choices to observable outcomes. Explain:

1. **The workload:** request rate, payload size, latency objectives, concurrency, data volume, and failure modes.
2. **The constraint:** CPU, memory, database connections, downstream quotas, network, or consistency requirements.
3. **The design:** ownership boundaries, goroutine lifetime, backpressure, and failure handling.
4. **The evidence:** profiles, traces, load tests, production metrics, and rollback criteria.
5. **The trade-off:** what becomes simpler, what becomes more expensive, and how the choice can be revisited.

Avoid answers like “Go is faster” or “goroutines make concurrency free.” State the conditions, measurements, and operational consequences.

## 2. Go Language and Runtime Fundamentals

### Compilation and deployment model

Go source is compiled by the Go toolchain into a native executable for a target OS and architecture. The executable includes the Go runtime, garbage collector, and scheduler. This commonly simplifies deployment, but “single binary” does not mean “no runtime concerns”: configuration, certificates, DNS, libc/cgo, CPU architecture, OS compatibility, and container behavior still matter.

Senior topics to discuss:

- Modules, `go.mod`, dependency versioning, reproducible builds, vendoring policy, and supply-chain controls.
- Cross-compilation and target `GOOS`/`GOARCH`; cgo changes portability and can introduce native dependencies.
- Build tags, generated code, linker flags, and how they affect reproducibility/debugging.
- Goroutine stacks grow dynamically, but goroutines still consume memory and runtime scheduling resources.
- Escape analysis is a compiler decision, not a source-level guarantee. Inspect compiler diagnostics and profiles rather than guessing where values allocate.

### Values, pointers, slices, maps, and interfaces

- Go passes values by value. A slice value contains a pointer to a backing array plus length and capacity; copying the slice copies that descriptor, not the backing data.
- Slices that share a backing array can observe one another's writes. Appending can reuse the existing array or allocate a new one, so capacity and aliasing matter.
- Maps are reference-like descriptors, but concurrent read/write access requires synchronization. A map is not a concurrency primitive.
- Interfaces are satisfied implicitly by implementing methods. This supports decoupling, but overly broad interfaces can hide dependencies and make APIs harder to understand.
- A nil interface and an interface holding a typed nil pointer are different values. This subtlety can cause confusing nil checks.
- Prefer small interfaces at the point of use when they improve substitutability; do not create interfaces for every concrete type by default.

### Errors and panics

Go commonly returns errors as values. Callers should handle, propagate, or deliberately classify errors. Wrapping with `%w` preserves the cause for `errors.Is`/`errors.As`; error messages should add useful operation context without duplicating noisy details at every layer.

- Use sentinel or typed errors when callers need stable machine-readable classification.
- Avoid parsing error strings for control flow.
- Reserve `panic` for programmer errors or unrecoverable invariants; do not use it as routine request-level error handling.
- Recover only at deliberate boundaries (for example, a server request boundary) where the program can log context and safely contain the failure. Recovery does not make shared state safe.
- Define whether partial work is possible and how it is cleaned up when an error is returned.

Reference: [Effective Go: Errors and Interfaces](https://go.dev/doc/effective_go).

## 3. Memory Management and Garbage Collection

Go uses a tracing garbage collector. The compiler and runtime decide whether values can remain on goroutine stacks or must escape to the heap. The exact allocation decision can change with compiler versions and code shape; treat it as an optimization to measure, not a contract.

Senior-level memory reasoning:

- Track allocation rate, live heap, heap goal, GC CPU, RSS, and memory-limit headroom separately.
- A small number of retained objects can keep a large object graph alive. A tiny subslice can retain a large backing array; copy a small long-lived subset when that meaningfully shortens the larger array's lifetime.
- High allocation churn can increase GC work even if objects die quickly. Profile `alloc_space` as well as `inuse_space`.
- Use `pprof` heap profiles, execution traces, runtime metrics, and heap profiles under representative load before changing `GOGC` or memory limits.
- Container memory limits should account for heap, goroutine stacks, runtime metadata, native/cgo memory, mapped files, and transient peaks.
- `sync.Pool` is a best-effort temporary object cache, not durable storage and not a correctness mechanism. GC may clear pooled values; pooling can increase complexity or retain large buffers.
- Do not introduce `unsafe` or manual object reuse without compelling evidence and clear ownership/lifetime rules.

The official GC guide describes the trade-off between GC CPU and memory and notes that allocation rate and live heap are important costs. It is version-scoped, so validate current behavior against the deployed Go release. [A Guide to the Go Garbage Collector](https://go.dev/doc/gc-guide)

## 4. Concurrency: Goroutines, Channels, and Synchronization

### Goroutines and the scheduler

Goroutines are lightweight execution units managed by the Go runtime and scheduled onto operating-system threads. They make it practical to write many concurrent tasks, but they are not free: leaked goroutines, unbounded fan-out, blocked channel operations, and unbounded queues can exhaust memory or starve useful work.

Senior questions to ask:

- Who creates each goroutine, and who is responsible for stopping and waiting for it?
- What happens if the parent request is canceled?
- Is concurrency bounded, and where is the queue?
- Can a goroutine block forever on a channel, lock, or network operation?
- Can work continue after the caller no longer cares about the result?
- Are errors and panics from child goroutines observed and returned?

### Channels versus mutexes

Channels are useful for communication, ownership transfer, coordination, and signaling. Mutexes are often simpler for protecting shared state such as a cache or counter. The slogan “share memory by communicating” is a design guideline, not a prohibition on locks.

- Use an unbuffered channel when rendezvous/backpressure is useful.
- Use a buffered channel only when the buffer capacity has a reason and full-buffer behavior is defined.
- Closing a channel signals that no more values will be sent; the sender should generally own and perform the close.
- Sending on a closed channel panics; receiving from a closed channel yields remaining buffered values, then zero values with `ok == false`.
- `select` with a `default` case can create a busy loop if used carelessly.
- A `sync.Mutex` protects invariants across one or more values. Keep the critical section short and avoid calling unknown or blocking code while holding a lock.
- `sync.RWMutex` is not automatically faster; measure contention and read/write ratio.
- `sync/atomic` is suitable for simple atomic state and counters, not a substitute for clear ownership of complex mutable state.

### Memory model and data races

The Go memory model defines when writes in one goroutine are guaranteed to be visible to reads in another. Goroutine creation alone does not make arbitrary shared access safe. Use synchronization primitives with defined ordering, or establish single-owner access. Run the race detector in tests and representative workloads, while remembering it only finds races exercised by that execution.

Reference: [The Go Memory Model](https://go.dev/ref/mem).

### Cancellation and context

`context.Context` carries deadlines, cancellation signals, and request-scoped values across API boundaries. For backend services:

- Pass context explicitly as the first parameter; do not store request contexts in long-lived structs.
- Call the cancellation function returned by `context.WithCancel`, `WithTimeout`, and related functions to release resources.
- Propagate deadlines to database, HTTP, and RPC calls; a canceled parent should stop downstream work where supported.
- Do not use context values as a general optional-parameter bag. Keep them for request-scoped metadata crossing API boundaries, such as trace or security identity where appropriate.
- Cancellation is cooperative: the callee must observe the context or use APIs that do.
- Ensure goroutines blocked on channels or custom work can also observe cancellation.

## 5. Backend Service Design

### HTTP and request lifecycle

Go's standard `net/http` package provides a capable foundation for servers and clients. Senior design still requires explicit decisions about timeouts, connection reuse, request/body limits, graceful shutdown, concurrency, and dependency budgets.

- Configure server read-header/read/write/idle timeouts appropriate to the service; do not leave public servers without relevant bounds.
- Reuse `http.Client` and its transport rather than constructing them per request; configure connection pools and timeouts deliberately.
- Always close response bodies. Understand when draining affects connection reuse and when a body must be bounded.
- Limit request body size and validate content types and input before expensive processing.
- Use graceful shutdown: stop accepting new traffic, allow bounded in-flight work to finish, then force termination after a deadline.
- Distinguish readiness from liveness. A live process may not be ready to receive traffic.
- Protect downstream dependencies with semaphores, bounded worker pools, rate limits, and deadlines.

### Database and transactions

- Treat `database/sql` pools as resource governors. Configure maximum open/idle connections and connection lifetime based on DB capacity and observed load.
- `*sql.DB` is a concurrency-safe pool handle, not one database connection. Use `sql.Tx` for a transaction and keep the transaction scope short.
- A `Rows` result must be closed; check `Rows.Err()` after iteration.
- Avoid holding a DB transaction open across slow external RPCs.
- Understand the database's isolation and locking behavior; language-level concurrency does not resolve transaction anomalies.
- Make retries idempotent or protect operations with an idempotency key/unique constraint. Timeouts can leave the caller uncertain whether a write committed.
- Use the outbox/inbox pattern or equivalent when database state and message publication need reliable coordination.
- Inspect query plans, indexes, cardinality, and pool wait time. Increasing pool size can overload the database instead of improving throughput.

### API, messaging, and resilience

- Define stable contracts, validation rules, backward compatibility, and error semantics.
- Propagate deadlines; use bounded retries with jitter only for transient failures and safe operations.
- Use circuit breakers, bulkheads, rate limits, and load shedding when they address the actual failure mode.
- Avoid retries at every service layer; retry multiplication can amplify an outage.
- Assume at-least-once message delivery unless stronger guarantees are documented. Make consumers idempotent and define ordering requirements explicitly.
- Separate authentication from authorization and enforce authorization at the resource/action level.
- Use structured logs, metrics, and distributed tracing with context propagation.

### Interfaces and package design

- Keep packages cohesive and APIs small. Avoid package cycles and global mutable state.
- Define consumer-facing interfaces close to the consumer when that helps testing or substitution; accept concrete dependencies when abstraction adds no value.
- Constructors should make required dependencies explicit and validate invalid configuration early.
- Minimize exported identifiers and document concurrency safety of public types.
- Avoid returning interfaces from constructors automatically; choose the abstraction that makes the contract and implementation ownership clear.
- Use generics when they remove meaningful duplication for type-safe algorithms or data structures, not to simulate every object-oriented pattern.

## 6. Performance Engineering and Operations

### Measure before optimizing

1. Define the objective: throughput, p95/p99 latency, error rate, CPU, memory, or cost per request.
2. Reproduce production-shaped traffic, payloads, and data distribution.
3. Use metrics and traces to identify the saturated resource and slow dependencies.
4. Use CPU/heap profiles, execution traces, `pprof`, runtime metrics, and database query plans as appropriate.
5. Change one important factor, rerun the same workload, and verify correctness and tail latency.

Common bottlenecks include lock contention, excessive allocations, serialization, poor query plans, connection-pool waits, chatty service calls, GC pressure, goroutine leaks, queue buildup, and data copying. A microbenchmark of a small in-memory function does not predict end-to-end service performance.

### Observability

- **Metrics:** request rate, error rate, latency histograms, saturation, goroutine count, queue depth, pool waits, GC, heap, and dependency health.
- **Logs:** structured, correlated, bounded in volume, and scrubbed of secrets and sensitive data.
- **Traces:** propagate context across HTTP/RPC, queues, and goroutines; identify dependency latency and fan-out.
- **SLOs:** define user-visible reliability objectives and error budgets; use them to guide release and resilience decisions.
- **Operational readiness:** dashboards, actionable alerts, runbooks, safe rollout, rollback, and incident learning.

### Testing

- Unit-test business logic and boundary cases; use table-driven tests where they improve clarity.
- Use integration tests for database, HTTP, and messaging behavior that fakes cannot prove.
- Run `go test -race` in CI or selected test suites and supplement it with realistic concurrency tests.
- Use fuzzing for parsers, protocol boundaries, and input-heavy code.
- Avoid tests that depend on timing sleeps; coordinate with channels, synchronization, and controllable clocks where feasible.
- Benchmark with `go test -bench` and compare profiles; do not treat one benchmark run as a production conclusion.

## 7. Security Topics for Senior Interviews

- Use least-privilege workload identities and short-lived credentials; do not commit secrets.
- Validate and limit input sizes, nesting, decompression, concurrency, and time spent parsing.
- Use parameterized SQL and context-aware output encoding.
- Protect data in transit and at rest; manage key rotation and prevent sensitive information from leaking into logs/traces.
- Keep the Go toolchain and dependencies updated; review dependency provenance, licenses, and vulnerability reports.
- Be explicit about TLS settings, certificate validation, redirects, proxy behavior, and timeouts for outbound HTTP clients.
- Treat `unsafe`, cgo, reflection, and custom serialization as higher-risk boundaries that need careful review.
- Separate authentication (who are you?) from authorization (what may you do?).

## 8. Go Strengths and Trade-Offs

### Advantages

- Small language surface and strong conventions can make code reviews and onboarding consistent across teams.
- Fast compilation and straightforward executable deployment support short feedback loops and simple container images.
- Goroutines make concurrent network services approachable without manually managing one OS thread per task.
- The standard library includes strong building blocks for HTTP, testing, cryptography, encoding, and profiling.
- Static binaries can simplify distribution and operations in suitable environments (with caveats for cgo, DNS, certificates, and target platform).
- Explicit error returns and simple composition can make control flow easy to follow when APIs are well designed.
- Built-in tooling for formatting, testing, race detection, benchmarking, and profiling encourages consistent workflows.

### Costs and Limitations

- Explicit error checks can be verbose; careless wrapping or ignored errors can obscure the true failure.
- Goroutines are lightweight, not free. Unbounded fan-out, blocked sends, and leaks can consume significant memory and make shutdown unreliable.
- Garbage collection and allocation behavior still matter for tight memory or tail-latency targets; Go is not a no-GC language.
- The language has fewer abstraction mechanisms than Java; complex domain modeling or framework-heavy enterprise conventions may require more explicit, hand-built structure.
- Interface choices can become too implicit or too broad, and package boundaries require deliberate design.
- A single binary does not remove deployment compatibility, observability, configuration, or dependency-management concerns.
- Some organizations may find the Java ecosystem's domain frameworks, libraries, or enterprise integrations more mature for their particular workload.

## 9. Go and Java: Commonalities and Differences

### Common Ground

- Both are statically typed, garbage-collected languages commonly used to build network services.
- Both support concurrency, HTTP services, database access, structured testing, profiling, and production observability.
- Both require explicit decisions about data ownership, synchronization, cancellation, retries, resource limits, and failure semantics.
- Neither language makes a service reliable or fast by itself; architecture, workload, libraries, deployment, and measurement matter.
- Both can be effective for microservices, monoliths, event-driven systems, and cloud-native workloads.

### Practical Differences

| Area | Go | Java |
|---|---|---|
| Runtime | Native executable produced by the Go toolchain; runtime and garbage collector are linked into the program | JVM bytecode with JIT compilation and a JVM runtime |
| Concurrency model | Goroutines, channels, mutexes, and a runtime scheduler over OS threads | Platform threads, executors, synchronization APIs, and virtual threads on modern JDKs |
| Typical blocking I/O style | Goroutines make concurrent blocking-style code lightweight; networking integrates with the runtime scheduler | Thread-per-task can be natural; virtual threads can scale many blocking tasks |
| Type abstraction | Struct composition and implicitly satisfied interfaces are central; generics are available for suitable reusable algorithms/data structures | Classes, inheritance, generics, interfaces, annotations, and reflection are widely used |
| Error handling | Errors are values returned explicitly; wrapping and inspection conventions are common | Exceptions are used for error/control flow depending on design; checked exceptions exist in the language |
| Ecosystem | Focused standard library and tooling; comparatively small language surface and conventions | Broad and mature enterprise ecosystem with many framework choices |
| Performance considerations | Allocation/escape behavior, GC, scheduler, syscalls, data copying, and binary/runtime footprint | JIT warm-up, heap/GC behavior, allocation, thread model, and framework overhead |
| Common strengths | Network services, infrastructure tooling, simple deployment, fast builds, straightforward concurrent services | Large enterprise systems, rich domain models, mature frameworks, extensive JVM diagnostics |

Do not claim that either language is universally faster. Benchmark representative workloads, including startup, warm-up, tail latency, CPU, memory, dependency behavior, and operational cost.

## 10. Senior-Level Go Interview Questions

### Q1. How do you prevent goroutine leaks in a request fan-out?

**Strong answer:** Give every child goroutine a defined owner and lifetime. Derive a context with a deadline, make sends and receives cancellation-aware, bound concurrency, collect errors, and wait for children before returning when their work is request-scoped. Check that downstream APIs honor the context. Test cancellation paths rather than only the success path.

### Q2. When should you use a channel versus a mutex?

**Strong answer:** Use channels for communication, coordination, ownership transfer, or signaling. Use a mutex when protecting shared mutable state or an invariant is simpler. The slogan about sharing memory by communicating is guidance, not a rule against locks. Explain ownership, blocking behavior, capacity, close responsibility, and how shutdown works.

### Q3. Is a Go map safe for concurrent access?

**Strong answer:** Concurrent reads are safe only when there are no concurrent writes; concurrent read/write or write/write access requires synchronization. A mutex or a design that gives one goroutine ownership can protect it. `sync.Map` is intended for specific access patterns and should not be chosen without understanding those semantics. Run the race detector, but also reason about the invariant.

### Q4. How do you investigate unexpectedly high memory usage?

**Strong answer:** Compare heap in-use and allocation profiles, RSS, goroutine count, GC metrics, container limit, and traffic shape. Look for retained references, large backing arrays kept alive by small slices, unbounded queues, buffer retention, and goroutine leaks. Capture profiles under representative load; tune GC only after understanding whether the problem is allocation churn, live data, or non-heap memory.

### Q5. What does `context.Context` solve, and what does it not solve?

**Strong answer:** It propagates cancellation, deadlines, and request-scoped metadata across API boundaries. Cancellation is cooperative: every callee or blocking operation must observe it. Context does not automatically stop arbitrary goroutines, roll back completed side effects, or replace explicit function parameters and resource ownership.

### Q6. How would you design graceful shutdown for an HTTP service?

**Strong answer:** Mark the instance unready, stop accepting new work, call server shutdown with a deadline, let bounded in-flight requests complete, stop background consumers, cancel and wait for owned goroutines, close resources, and force exit if the deadline expires. Ensure load balancer and orchestrator timing align with application shutdown.

### Q7. Why can increasing `MaxOpenConns` reduce performance?

**Strong answer:** It can exceed database concurrency capacity, increasing lock contention, CPU saturation, queueing, and tail latency. Treat pool settings as admission control. Compare pool wait time with database CPU/locks and query latency; tune from measurements and the workload's concurrency model.

### Q8. How do you make an event consumer safe under duplicate delivery?

**Strong answer:** Use a stable event/business key and make processing idempotent through a transactional deduplication record, unique constraint, or idempotent state transition. Define acknowledgment timing, retry/dead-letter behavior, ordering requirements, and replay/reconciliation. At-least-once delivery means duplicate processing must be expected.

### Q9. When would you choose Go over Java for a backend service?

**Strong answer:** Compare the actual team and workload. Go may fit a network service or infrastructure component that benefits from simple deployment, fast builds, and lightweight concurrent I/O. Java may fit a system that benefits from its enterprise framework ecosystem, mature domain libraries, JVM diagnostics, or existing platform expertise. Validate with a representative prototype and total operating cost rather than language stereotypes.

## 11. Interview Preparation Checklist

- Be ready to explain one production incident from detection through mitigation, root cause, and prevention.
- Bring a measured performance improvement with baseline, workload, result, and trade-offs.
- Explain a concurrency bug and the ownership or memory-model reasoning behind the fix.
- Discuss API/schema evolution and how compatibility was preserved.
- Describe capacity limits and how the service behaves when each is reached.
- Explain a goroutine lifecycle, cancellation path, and shutdown strategy from a real service.
- Explain why a past architecture choice fit its context and what evidence would make you change it.
- Verify the Go version, runtime behavior, dependencies, container limits, and target platform for the actual production environment.

## References

- [Effective Go](https://go.dev/doc/effective_go)
- [The Go Memory Model](https://go.dev/ref/mem)
- [A Guide to the Go Garbage Collector](https://go.dev/doc/gc-guide)
- [Go Code Review Comments](https://go.dev/wiki/CodeReviewComments)
- [Go Concurrency Code Review Guide](https://go.dev/wiki/CodeReviewConcurrency)
- [Go package `net/http`](https://pkg.go.dev/net/http)
- [Go package `database/sql`](https://pkg.go.dev/database/sql)
- [Go package `context`](https://pkg.go.dev/context)
- [Go package `runtime/pprof`](https://pkg.go.dev/runtime/pprof)
- [Go race detector](https://go.dev/doc/articles/race_detector)

---

*Prepared as a senior interview study guide. Use official documentation for the specific Go version and dependencies deployed in a real system.*

## Installation, development, adoption and operational failure modes

**Representative failure mode:** goroutine leak or missed cancellation

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify Go version, module files and race environment |
| Development/integration and diagnosis | run race tests and inspect goroutine/heap profiles in controlled environment |
| Mitigation and recovery | propagate deadlines, bound workers and restore previous deployment |
| Exit and acceptance | verify recovery after load and no detected races |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)

## Go — language and service programming

### Getting started and prerequisites

Install Go toolchain, save main.go, `go run main.go`, expect 1250 minor units. Learn modules and interfaces.

### Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `int, int64, uint, string, bool, float64` | int width platform dependent; string immutable bytes, range decodes runes. |
| `var counter int; const Limit=10; n := 2` | Package variable shared; short declaration local only; avoid mutable globals. |
| `func (o Order) ID() int; func (o *Order) SetID(v int)` | Value receiver copy vs pointer mutation. |
| `strconv.Atoi(string) (int,error); strconv.FormatInt(int64,int) string` | Check error and range; explicit conversions can truncate. |
| `[3]int; []int; append([]T,...T) []T` | Array value, slice references backing array; retain append return, copy for ownership. |
| `map[K]V; v,ok := m[k]; delete(m,k)` | Missing value zero unless ok checked; nil map cannot write; protect concurrent writes. |
| `struct; func f() (T,error); container/list.List` | Struct or multiple returns rather than tuple; linked list rarely needed. |
| `if init; condition; switch; for i:=0; i<n; i++; for k,v:=range m` | Only for loop keyword; map iteration order unspecified. |
| `defer f(); errors.Is(err,target); errors.As(...)` | Cleanup on return, wrap using %w; avoid defer in long loops. |
| `go f(); chan T; select; context.Context` | Bound goroutines, cancel via context and stop channel senders. |

### Coding exercise

```go
// DOC: Import or declare the named module, namespace or standard-library dependency.
package main

// DOC: Import or declare the named module, namespace or standard-library dependency.
import (
	"fmt"
	"strconv"
)

// DOC: Declare typed order/request value object; fields define its data contract.
type Order struct {
	ID     int
	Amount int64
}

// DOC: Executable entry point; initialize and invoke business example here.
func main() {
	// DOC: Convert textual input to numeric ID; check invalid type/range before use.
	id, err := strconv.Atoi("42")
	// DOC: Check conversion failure, integer precision and range before narrowing.
	if err != nil {
		panic(err)
	}
	// DOC: Initialize ordered collection of order data with declared element shape.
	rows := []Order{{ID: id, Amount: 1250}}
	// DOC: Construct key-to-value index for direct lookup rather than repeated linear scans.
	index := make(map[int]Order)
	// DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
	var total int64
	// DOC: Reduce rows into aggregate total using numeric type appropriate to amount.
	for _, row := range rows {
		index[row.ID] = row
		total += row.Amount
	}
	// DOC: Look up key existence before reading corresponding value.
	if _, ok := index[id]; ok {
		fmt.Println(total)
	}
	// DOC: Close the current class, function or expression scope.
}
```

### Advanced implementation and failure handling

Use database/sql QueryContext, parameterize using driver placeholder dialect, defer rows.Close and check rows.Err. Context deadlines, bounded worker pool, go test -race, pprof goroutine and heap profiles; do not leak goroutines waiting on a cancelled sender.

### Official references

- https://go.dev/doc/
- https://pkg.go.dev/std


## Layer responsibilities and collection choices

Go uses small interfaces, composition and explicit error returns. HTTP handler → service interface → struct implementation → repository; DTO structs have json tags, VO constructor validates fields. Do not imitate Java inheritance.

| Syntax / collection | When and why |
|---|---|
| var / := / const / type | Declare explicit type, infer local, compile constant, define type. |
| [N]T / []T / append | Fixed value array vs slice referencing backing array; append may allocate; assign returned slice. |
| map[K]V / v,ok := m[k] | Hash lookup expected O(1), comma-ok detects absent from zero-value. |
| for / range / switch | Single loop keyword, range value copy, switch default no fallthrough. |
| func / receiver / interface / error | Functions, methods on receiver, structural interface and explicit error. |
| context.Context / defer / goroutine | Cancellation/deadline, scope cleanup, bounded concurrency. |

Official references: https://go.dev/doc/ · https://pkg.go.dev/database/sql · https://pkg.go.dev/net/http


## Go order service, HTTP handler and tests

Run go run order_layers.go with Go SDK. net/http httptest invokes real handlers in-process; no public listener. Repository fixture scoped by tenant.

```go
// Executable package name.
package main

// Imports context, JSON encoder, HTTP interfaces, test recorder, sort, parse, search helpers.
import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sort"
	"strconv"
	"strings"
)

// Request DTO, int params and literal search.
type Query struct {
	Page int
	Size int
	Q    string
}

// Unexported field protects VO construction within package.
type Money struct{ minor int64 }

// Return value plus error; zero value on invalid amount.
func NewMoney(n int64) (Money, error) {
	if n < 0 {
		return Money{}, fmt.Errorf("negative")
	}
	return Money{n}, nil
}

// Internal repository row.
type Row struct {
	Customer string
	Amount   Money
}

// Response DTO fields, JSON tag selects wire key.
type Item struct {
	Customer string `json:"customer"`
	Amount   int64  `json:"amountMinor"`
}

// Slice of items and group count.
type Page struct {
	Items []Item `json:"items"`
	Total int    `json:"total"`
}

// Pass cancellation ctx and tenant, return rows or error.
type Repository interface {
	Rows(context.Context, string) ([]Row, error)
}

// Structural service contract.
type Service interface {
	Search(context.Context, string, Query) (Page, error)
}

// Inject repo into concrete struct.
type ServiceImpl struct{ Repo Repository }

// Receiver value, context and bound DTO params.
func (s ServiceImpl) Search(ctx context.Context, tenant string, q Query) (Page, error) {
	// Validate page size/search before work.
	if q.Page < 0 || q.Page > 1000 || q.Size < 1 || q.Size > 100 || len(q.Q) > 100 {
		return Page{}, fmt.Errorf("query")
	}
	// Multiple return assignment, propagate repo error.
	rows, err := s.Repo.Rows(ctx, tenant)
	if err != nil {
		return Page{}, err
	}
	// Allocate local hash map; zero value missing sum.
	totals := make(map[string]int64)
	// Ignore index, iterate value copy.
	for _, row := range rows {
		// Respect canceled context each iteration.
		if err := ctx.Err(); err != nil {
			return Page{}, err
		}
		// Skip nonmatching customer text.
		if !strings.Contains(row.Customer, q.Q) {
			continue
		}
		// Check signed int64 addition before overflow; assumes nonnegative amount.
		if row.Amount.minor < 0 || totals[row.Customer] > int64(^uint64(0)>>1)-row.Amount.minor {
			return Page{}, fmt.Errorf("overflow")
		}
		// Accumulate by key expected O(1).
		totals[row.Customer] += row.Amount.minor
		// End aggregate loop.
	}
	// Allocate slice length zero capacity k.
	out := make([]Item, 0, len(totals))
	// Map iteration unordered; append returns new slice descriptor.
	for k, v := range totals {
		out = append(out, Item{k, v})
	}
	// Sort using indices of comparator, deterministic key order.
	sort.Slice(out, func(i, j int) bool { return out[i].Customer < out[j].Customer })
	// Clamp offset and exclusive end (Go 1.21+ min).
	start := min(len(out), q.Page*q.Size)
	end := min(len(out), start+q.Size)
	// Return slice view and total; no error.
	return Page{out[start:end], len(out)}, nil
	// End service.
}

// Injected service and trusted resolver function.
type Controller struct {
	Service Service
	Tenant  func(*http.Request) (string, error)
}

// net/http handler interface method; writer response and pointer request.
func (c Controller) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	// Reject unsupported HTTP method.
	if r.Method != "GET" {
		http.Error(w, "method", 405)
		return
	}
	// Verified tenant resolver, never query parameter.
	tenant, err := c.Tenant(r)
	if err != nil {
		http.Error(w, "unauthorized", 401)
		return
	}
	// Parse query string page; invalid/missing 400 for this contract.
	p, e := strconv.Atoi(r.URL.Query().Get("page"))
	if e != nil {
		http.Error(w, "page", 400)
		return
	}
	// Parse size identically.
	z, e := strconv.Atoi(r.URL.Query().Get("size"))
	if e != nil {
		http.Error(w, "size", 400)
		return
	}
	// Validate all incoming params before calling service.
	if p < 0 || p > 1000 || z < 1 || z > 100 || len(r.URL.Query().Get("q")) > 100 {
		http.Error(w, "query", 400)
		return
	}
	// Propagate request cancellation; backend errors generic 500.
	result, err := c.Service.Search(r.Context(), tenant, Query{p, z, r.URL.Query().Get("q")})
	if err != nil {
		http.Error(w, "request failed", 500)
		return
	}
	// Set content type before body.
	w.Header().Set("Content-Type", "application/json")
	// Stream one JSON value; production log write failure after response start.
	_ = json.NewEncoder(w).Encode(result)
	// End handler.
}

// In-memory lab repository.
type Fixture struct{}

// Only tenant a fixture; ignore known-valid constructor errors in test only.
func (Fixture) Rows(_ context.Context, t string) ([]Row, error) {
	if t != "a" {
		return []Row{}, nil
	}
	a, _ := NewMoney(100)
	b, _ := NewMoney(200)
	return []Row{{"Kim", a}, {"Kim", b}}, nil
}

// Entry point runs HTTP test.
func main() {
	// Synthetic principal resolver only for in-process test, not production auth.
	c := Controller{ServiceImpl{Fixture{}}, func(_ *http.Request) (string, error) { return "a", nil }}
	// Create response recorder and request then invoke handler.
	w := httptest.NewRecorder()
	c.ServeHTTP(w, httptest.NewRequest("GET", "/api/orders?page=0&size=25&q=Kim", nil))
	// Check real HTTP encoding and expected total.
	if w.Code != 200 || !strings.Contains(w.Body.String(), ""+`"amountMinor":300`) {
		panic(w.Body.String())
	}
	// Success output.
	fmt.Println("Go order layers OK")
	// End main.
}
```

Real repository uses db.QueryContext(ctx, "SELECT ... WHERE tenant_id=$1", tenant) for PostgreSQL driver; defer rows.Close(); loop rows.Next(); rows.Scan(&customer,&minor); check rows.Err(); transaction uses the same Tx handle and bounded timeout. Folder internal/{transport/http,service,domain,repository}, cmd/api, migrations, config.


## Go feature adapters: net/http, sql.DB, io.Reader and Excelize

Use net/http Go 1.22+ route patterns, database/sql with configured PostgreSQL driver, Excelize v2 version compatible with your locked Go toolchain. Snippets are method-body examples using verified tenant from request context, validated SearchDTO and injected db/storage. Do not combine into a single function.

```go
// Request struct with explicit query fields; parse with strconv.Atoi and validate ranges.
type SearchDTO struct {
	Q               string
	Page, Size      int
	Sort, Direction string
}

// Value struct, int64 minor units; add json tags matching API contract.
type OrderVO struct {
	ID            int64
	Customer, Day string
	AmountMinor   int64
}

// Slice maintains order; separate total before pagination.
type PageVO struct {
	Items []OrderVO
	Total int64
}

// Repository contract context cancellation, verified tenant, error as explicit return.
type Repository interface {
	Search(context.Context, string, SearchDTO) (PageVO, error)
	Detail(context.Context, string, int64) (OrderVO, error)
	Import(context.Context, string, []OrderVO) error
}

// Method and path routing to typed handler functions; r.PathValue("id").
mux.HandleFunc("GET /api/orders", h.Search)
mux.HandleFunc("GET /api/orders/{id}", h.Detail)
// Register file routes scoped by authenticated middleware.
mux.HandleFunc("POST /api/documents", h.Upload)
mux.HandleFunc("GET /api/documents/{id}/content", h.Download)
// Distinct XLSX routes, not client-side grid export only.
mux.HandleFunc("GET /api/orders/export", h.Export)
mux.HandleFunc("POST /api/orders/import", h.Import)
// Map public names to static SQL identifier, never use arbitrary sort string.
allowed := map[string]string{"id": "id", "customer": "customer", "day": "day", "amountMinor": "amount_minor"}
// Two-value map lookup and direction validation; validate page/size separately.
col, ok := allowed[q.Sort]
if !ok || (q.Direction != "asc" && q.Direction != "desc") {
	return errors.New("sort")
}
// PostgreSQL placeholders and request context, rows closed on return.
rows, err := db.QueryContext(ctx, "SELECT id,customer,day,amount_minor FROM orders WHERE tenant=$1 AND POSITION(LOWER($2) IN LOWER(customer))>0 ORDER BY "+col+" "+q.Direction+",id ASC LIMIT $3 OFFSET $4", tenant, q.Q, q.Size, (q.Page-1)*q.Size)
if err != nil {
	return err
}
defer rows.Close()
// Pointer arguments Scan converts values; append ordered slice; check iterator error.
items := []OrderVO{}
for rows.Next() {
	var v OrderVO
	if err := rows.Scan(&v.ID, &v.Customer, &v.Day, &v.AmountMinor); err != nil {
		return err
	}
	items = append(items, v)
}
if err := rows.Err(); err != nil {
	return err
}
// Bound entire multipart body, parse file field, close stream; remove MultipartForm temp files after handler.
r.Body = http.MaxBytesReader(w, r.Body, 1<<20+8192)
file, header, err := r.FormFile("file")
if err != nil {
	http.Error(w, "bad upload", 400)
	return
}
defer file.Close()
// Read at most limit+1; verify length; original header.Filename only advisory metadata.
data, err := io.ReadAll(io.LimitReader(file, (1<<20)+1))
if err != nil || len(data) == 0 || len(data) > 1<<20 {
	http.Error(w, "file size", 400)
	return
}
// Generated ID (no user input), private file permission; persist hash/state with compensation.
id := generatedUUID
if err := os.WriteFile(filepath.Join(privateRoot, id), data, 0600); err != nil {
	return err
}
// Authorize tenant/id/READY first, then stream private file; propagate copy errors.
f, err := os.Open(filepath.Join(privateRoot, authorizedObjectKey))
if err != nil {
	return err
}
defer f.Close()
w.Header().Set("Content-Disposition", "attachment; filename=document")
_, err = io.Copy(w, f)
// Create workbook, sheet name and header as typed slice; check error.
book := excelize.NewFile()
defer book.Close()
sheet := book.GetSheetName(0)
if err := book.SetSheetRow(sheet, "A1", &[]any{"customer", "day", "amountMinor"}); err != nil {
	return err
}
// Iterate bounded slice and write cells, no formula-setting API; safe integer range.
for i, v := range exportRows {
	cell := fmt.Sprintf("A%d", i+2)
	if err := book.SetSheetRow(sheet, cell, &[]any{v.Customer, v.Day, v.AmountMinor}); err != nil {
		return err
	}
}
// Write XLSX to HTTP writer; after headers sent cannot return JSON error.
w.Header().Set("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
w.Header().Set("Content-Disposition", "attachment; filename=orders.xlsx")
if err := book.Write(w); err != nil {
	return err
}
// Read bounded XLSX via reader after package validation, restrict decompression.
imported, err := excelize.OpenReader(bytes.NewReader(data), excelize.Options{UnzipSizeLimit: 8 << 20, UnzipXMLSizeLimit: 2 << 20})
if err != nil {
	return err
}
defer imported.Close()
// GetRows string slice, header and row count; inspect formulas using GetCellFormula before parsing typed values.
records, err := imported.GetRows(imported.GetSheetName(0))
if err != nil {
	return err
}
if len(records) < 2 || len(records) > 1001 {
	return errors.New("row count")
}
// All rows validated first, rollback on any error, commit once; context cancels DB operation.
tx, err := db.BeginTx(ctx, nil)
if err != nil {
	return err
}
defer tx.Rollback()
for _, v := range validatedRows {
	if _, err := tx.ExecContext(ctx, "INSERT INTO orders(tenant,customer,day,amount_minor) VALUES($1,$2,$3,$4)", tenant, v.Customer, v.Day, v.AmountMinor); err != nil {
		return err
	}
}
return tx.Commit()
```

Imports as used: context, database/sql, net/http, strconv, errors, io, os, path/filepath, fmt, bytes, github.com/xuri/excelize/v2. h.* methods and generatedUUID, authorizedObjectKey, validatedRows, exportRows are application-owned inputs. In actual handlers map errors to HTTP statuses before writing any response. COUNT and detail use same tenant predicate. Large export cursor/stream; avoid io.ReadAll beyond bounded small device uploads.
