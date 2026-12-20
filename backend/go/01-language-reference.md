# Go — language and service programming

[한국어](01-language-reference.ko.md)

## Getting started and prerequisites

Install Go toolchain, save main.go, `go run main.go`, expect 1250 minor units. Learn modules and interfaces.

## Syntax and standard API reference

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

## Coding exercise

```go
package main
import ("fmt"; "strconv")
type Order struct { ID int; Amount int64 }
func main() {
 id, err := strconv.Atoi("42")
 if err != nil { panic(err) }
 rows := []Order{{ID:id, Amount:1250}}
 index := make(map[int]Order)
 var total int64
 for _, row := range rows { index[row.ID] = row; total += row.Amount }
 if _, ok := index[id]; ok { fmt.Println(total) }
}
```

## Advanced implementation and failure handling

Use database/sql QueryContext, parameterize using driver placeholder dialect, defer rows.Close and check rows.Err. Context deadlines, bounded worker pool, go test -race, pprof goroutine and heap profiles; do not leak goroutines waiting on a cancelled sender.

## Official references

- https://go.dev/doc/
- https://pkg.go.dev/std
