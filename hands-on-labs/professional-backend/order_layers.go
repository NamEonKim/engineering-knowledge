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
