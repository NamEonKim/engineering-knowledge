// Fixed-width integer types and INT64_MAX.
#include <stdint.h>
// size_t size type.
#include <stddef.h>
// printf and snprintf.
#include <stdio.h>
// strcmp, strlen and strstr declarations.
#include <string.h>
// Repository row with borrowed NUL-terminated strings.
typedef struct {
  const char* tenant;
  const char* customer;
  int64_t minor;
} Row;
// Request DTO; query string valid during call.
typedef struct {
  size_t page, size;
  const char* q;
} QueryDTO;
// Owned fixed-size customer buffer; no borrowed data escapes.
typedef struct {
  char customer[32];
  int64_t minor;
} ItemDTO;
// Bounded result capacity and group counts.
typedef struct {
  ItemDTO items[16];
  size_t count, total;
} PageDTO;
// Repository adapter borrowed array plus explicit length.
typedef struct {
  const Row* rows;
  size_t count;
} Repo;
// Status return and output pointer; const repo/tenant not modified through pointers.
static int service_impl(const Repo* repo, const char* tenant, QueryDTO q, PageDTO* out) {
  // Validate NULL and numeric bounds; caller guarantees valid NUL strings.
  if (!repo || !tenant || !q.q || !out || q.size < 1 || q.size > 16 || q.page > 1000) return -1;
  // Initialize stack array and count, only 16 groups allowed.
  ItemDTO groups[16] = {0};
  size_t n = 0;
  // Index loop with length, -> accesses pointed struct.
  for (size_t i = 0; i < repo->count; i++) {
    // Address of array item, borrowed row.
    const Row* r = &repo->rows[i];
    // Exact tenant and substring search, continue nonmatches.
    if (strcmp(r->tenant, tenant) != 0 || strstr(r->customer, q.q) == NULL) continue;
    // Amount and buffer bound; strlen requires NUL-terminated input.
    if (r->minor < 0 || strlen(r->customer) >= sizeof groups[0].customer) return -2;
    // Linear lookup by customer; short-circuit prevents out-of-bounds.
    size_t j = 0;
    while (j < n && strcmp(groups[j].customer, r->customer) != 0) j++;
    // Check capacity, copy bounded validated name, initialize new group.
    if (j == n) {
      if (n == 16) return -3;
      snprintf(groups[n].customer, sizeof groups[n].customer, "%s", r->customer);
      n++;
    }
    // Checked arithmetic before addition.
    if (groups[j].minor > INT64_MAX - r->minor) return -4;
    // Accumulate integer minor unit.
    groups[j].minor += r->minor;
    // End scan.
  }
  // Insertion sort for tiny bounded arrays; moves whole struct; O(k²).
  for (size_t i = 1; i < n; i++) {
    ItemDTO x = groups[i];
    size_t j = i;
    while (j > 0 && strcmp(groups[j - 1].customer, x.customer) > 0) {
      groups[j] = groups[j - 1];
      j--;
    }
    groups[j] = x;
  }
  // Write initialized output only on successful aggregation.
  *out = (PageDTO){0};
  out->total = n;
  // Bounded page copy; no allocation and no dangling pointers.
  size_t start = q.page * q.size;
  for (size_t i = start; i < n && out->count < q.size; i++)
    out->items[out->count++] = groups[i];
  // Success status convention; caller maps errors.
  return 0;
  // End service.
}
// HTTP adapter shape: validated principal, DTO by value, response pointer.
static int controller(const Repo* repo, const char* principal, QueryDTO request,
                      PageDTO* response) {
  return service_impl(repo, principal, request, response);
}
// Program entry point no command args.
int main(void) {
  // Synthetic immutable array with second tenant.
  const Row rows[] = {{"a", "Kim", 100}, {"a", "Kim", 200}, {"b", "Kim", 999}};
  // Array length computed before decay, output stack allocation.
  Repo repo = {rows, sizeof rows / sizeof rows[0]};
  PageDTO page;
  // Call with addresses, assert status/group/tenant.
  if (controller(&repo, "a", (QueryDTO){0, 10, "Kim"}, &page) != 0 || page.total != 1 ||
      page.items[0].minor != 300)
    return 1;
  // Success message and exit code.
  puts("C order layers OK");
  return 0;
  // End main.
}
