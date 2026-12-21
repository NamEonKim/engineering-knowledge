# C Professional Guide

[한국어](c_professional_guide.ko.md)

## Getting started and prerequisites

Install GCC/Clang; compile `cc -std=c17 -Wall -Wextra -Werror c.c -o c`; run `./c`. Expect 42 order. Learn stack/heap, bytes and process exit codes.

## Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `int, size_t, uint64_t, char *, const char *` | Check widths using stdint.h, lengths using size_t; pointers have no automatic bounds. |
| `static int counter; extern int counter;` | File scope static has internal linkage; extern refers to another translation unit. Avoid unprotected mutable globals. |
| `int get(const struct Item *p); void set(struct Item *p, int v);` | Encapsulate memory ownership via opaque structs; const prevents writes via pointer. |
| `char *strcpy(char *d, const char *s)` | Copies through NUL; destination must fit strlen(s)+1. Prefer checked snprintf, do not use for untrusted size. |
| `void *memset(void *p, int c, size_t n)` | Writes n bytes; bzero(void *, size_t) is historical BSD, not ISO C; memset(p,0,n) is portable byte zeroing, not universal semantic initialization. |
| `void *memcpy(void *d,const void *s,size_t n); memmove(...)` | memcpy requires nonoverlap; memmove permits overlap. |
| `size_t strlen(const char *s); int strcmp(const char *a,const char *b)` | Requires NUL-terminated accessible arrays; compare sign, not exactly ±1. |
| `long strtol(const char *s,char **end,int base)` | Check errno, end pointer, range; atoi cannot report invalid conversion. |
| `int snprintf(char *dst,size_t n,const char *fmt,...)` | Returns would-be byte length excluding NUL; negative or >= n indicates error/truncation. |
| `void *malloc(size_t n); void free(void *p);` | Check overflow before multiplication, check NULL, free once; realloc via temporary pointer. |
| `int a[3]; struct Item { int id; };` | Fixed array; no standard list/map/tuple, use struct and dynamic array or audited hash table. |
| `if, else, switch, for, while, do while` | switch falls through unless break; unsigned reverse loops need care. |
| `FILE *fopen(const char *path,const char *mode); size_t fread(void *,size_t,size_t,FILE *)` | Check ferror/feof and close. Use binary mode for portable bytes. |

## Coding exercise

```c
// DOC: Import standard console formatted input/output declarations.
#include <stdio.h>
// DOC: Import numeric/string conversion APIs; callers check conversion status.
#include <stdlib.h>
// DOC: Import string or byte-buffer APIs and associated types.
#include <string.h>
// DOC: Import errno for failed C library conversions.
#include <errno.h>
// DOC: Import numeric limits used to prevent narrowing overflow.
#include <limits.h>
// DOC: Declare typed order/request value object; fields define its data contract.
typedef struct { int id; char name[32]; } Item;
// DOC: Read id from a const borrowed pointer; caller must supply valid object.
static int get_id(const Item *p) { return p->id; }
// DOC: Write id through mutable pointer; does not copy the object.
static void set_id(Item *p, int id) { p->id = id; }
// DOC: Executable entry point; initialize and invoke business example here.
int main(void) {
  // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
  char *end;
  // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
  errno = 0;
  // DOC: Convert textual input to numeric ID; check invalid type/range before use.
  long n = strtol("42", &end, 10);
  // DOC: Check conversion failure, integer precision and range before narrowing.
  if (errno || *end || n < 0 || n > INT_MAX) return 1;
  // DOC: Evaluate this expression within the surrounding declaration or method; preserve its input/output contract.
  Item x = {0};
  // DOC: Add/update element with the supplied key/value or pointer parameter.
  set_id(&x, (int)n);
  // DOC: Emit result to console; never log confidential real work data.
  int len = snprintf(x.name, sizeof x.name, "%s", "order");
  // DOC: Conditional guard ensures following action only for valid state.
  if (len < 0 || (size_t)len >= sizeof x.name) return 2;
  // DOC: Emit result to console; never log confidential real work data.
  printf("%d %s\n", get_id(&x), x.name);
  // DOC: Return computed result or response to caller.
  return 0;
// DOC: Close the current class, function or expression scope.
}
```

## Advanced implementation and failure handling

Use prepared DB statements via driver handles, not sprintf SQL. Bound all sizes; compile sanitizer build with -fsanitize=address,undefined; reproduce with minimal input, inspect core dump in approved environment, avoid dumping secrets. Define ABI ownership for FFI, enforce thread safety with mutexes/atomics and review errno per thread.

## Official references

- https://en.cppreference.com/w/c
- https://man7.org/linux/man-pages/man3/bzero.3.html


## Layer responsibilities and collection choices

C is suitable for native systems, embedded or performance-bound services. There are no Java-style classes, interfaces, ArrayList, exceptions or GC in ISO C; use structs, function-pointer contracts, caller-owned buffers, explicit error codes. HTTP framework/lib adapter owns parsing and auth; repository driver prepares statements.

| Syntax / collection | When and why |
|---|---|
| struct / typedef / const / static | Record layout, alias, read-only access through pointer, internal linkage or static lifetime. |
| T a[N] / T *p / size_t n | Fixed array, pointer, explicit length; sizeof on pointer not array length. |
| malloc / calloc / realloc / free | Dynamic array with checked allocation and overflow; temporary realloc pointer; free exactly once. |
| memset / memcpy / memmove / strcpy / snprintf | Byte fill, non-overlap copy, overlap copy, unchecked text copy, bounded formatting; bzero legacy non-ISO. |
| for / while / if / switch / break | Index with size_t and bound, sentinel loop, branch and explicit exit. |
| Hash table / linked list | No standard containers; use vetted library for hash; linked list O(n) lookup, array cache locality. |

Official references: https://en.cppreference.com/w/c · https://www.sqlite.org/c3ref/prepare.html


## C bounded request/DTO/service/repository example

Compile cc -std=c17 -Wall -Wextra -Werror order_layers.c -o /tmp/c_order and run. Small bounded array aggregation by customer, intentionally linear lookup O(n*k); for larger k use audited hash table or SQL GROUP BY, not custom unsafe map. No HTTP server.

```c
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
```

Production folders src/http, src/service, src/repository, include/domain.h, tests. SQLite: sqlite3_prepare_v2, sqlite3_bind_text(stmt,1,tenant,-1,SQLITE_TRANSIENT), sqlite3_step, sqlite3_column_int64, sqlite3_finalize on every path. Control lifetimes and return errors; no unbounded user buffers.


## C native service: SQLite prepared queries, bounded file IO and XLSX libraries

Use C17 with SQLite3, libxlsxwriter and xlsxio (or a sandboxed import worker when formulas cannot be reliably distinguished). HTTP adapters with libmicrohttpd/CivetWeb parse query, multipart and response; keep parser outside business service and never implement multipart by splitting on a substring. Linux example private object directory fd and generated key. These function-body fragments assume validated request DTO, authenticated tenant and error cleanup paths.

```c
// Request struct borrows NUL-terminated string; validate lifetime/range and enum before use.
typedef struct {
  const char* q;
  int page, size;
  enum { SORT_ID, SORT_CUSTOMER } sort;
  int descending;
} search_dto;
// VO owns fixed-size buffers; UTF-8 bytes rather than character count; explicit terminator.
typedef struct {
  int64_t id, amount_minor;
  char customer[101], day[11];
} order_vo;
// Caller-owned bounded array with length/capacity and total; cannot resize implicitly.
typedef struct {
  order_vo* items;
  size_t capacity, count;
  int64_t total;
} page_vo;
// Repository function pointer contract, output pointer and explicit status, no inheritance.
typedef int (*search_fn)(void* repo, const char* tenant, const search_dto* q, page_vo* out);
// Prepare fixed SQL into statement pointer; select constant SQL variant for sort/direction else
// reject.
sqlite3_stmt* st = NULL;
int rc =
    sqlite3_prepare_v2(db,
                       "SELECT id,customer,day,amount_minor FROM orders WHERE tenant=? AND "
                       "instr(lower(customer),lower(?))>0 ORDER BY id ASC LIMIT ? OFFSET ?",
                       -1, &st, NULL);
// Check each SQLite return code before use, central cleanup label.
if (rc != SQLITE_OK) goto cleanup;
// Bind indexes start at 1; SQLITE_TRANSIENT copies text, validate offset multiplication before
// call.
if (sqlite3_bind_text(st, 1, tenant, -1, SQLITE_TRANSIENT) != SQLITE_OK ||
    sqlite3_bind_text(st, 2, q->q, -1, SQLITE_TRANSIENT) != SQLITE_OK ||
    sqlite3_bind_int(st, 3, q->size) != SQLITE_OK ||
    sqlite3_bind_int(st, 4, (q->page - 1) * q->size) != SQLITE_OK)
  goto cleanup;
// Step row loop, bounds, borrowed SQLite text copy before next step; no strcpy unbounded.
while ((rc = sqlite3_step(st)) == SQLITE_ROW) {
  if (out->count >= out->capacity) goto cleanup;
  const unsigned char* s = sqlite3_column_text(st, 1);
  int n = sqlite3_column_bytes(st, 1);
  if (!s || n < 1 || n > 100) goto cleanup;
  order_vo* v = &out->items[out->count++];
  v->id = sqlite3_column_int64(st, 0);
  memcpy(v->customer, s, (size_t)n);
  v->customer[n] = 0;
  v->amount_minor = sqlite3_column_int64(st, 3); /* copy validated day similarly */
}
// Check completion; total query independent from limit.
if (rc != SQLITE_DONE)
  goto cleanup; /* run tenant-scoped COUNT with same predicate separately */
// Finalize statement on every path; caller distinguishes success/error and resets partial count
// on failure.
cleanup : sqlite3_finalize(st);
// Open random basename relative to pre-opened private directory, no symlink following,
// exclusive creation.
int fd = openat(private_dir_fd, generated_key, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW, 0600);
// Handle partial writes/EINTR, remove partial object on error; bounded bytes verified first.
if (fd < 0) return ERR_IO;
size_t off = 0;
while (off < len) {
  ssize_t n = write(fd, bytes + off, len - off);
  if (n < 0 && errno == EINTR) continue;
  if (n <= 0) {
    close(fd);
    unlinkat(private_dir_fd, generated_key, 0);
    return ERR_IO;
  }
  off += (size_t)n;
}
// Check close; persist PENDING metadata and SHA-256 before scanning; compensate if DB fails.
if (close(fd) != 0) {
  unlinkat(private_dir_fd, generated_key, 0);
  return ERR_IO;
}
// Lookup tenant/id/READY and generated key before opening; do not use URL as path.
int in = openat(private_dir_fd, authorized_key, O_RDONLY | O_NOFOLLOW);
if (in < 0) return ERR_IO;
// Stream bounded buffer, adapter callback writes response, handle failed read/send; production
// retry EINTR.
unsigned char chunk[8192];
ssize_t got;
while ((got = read(in, chunk, sizeof chunk)) > 0) {
  if (send_bytes(response, chunk, (size_t)got) != 0) {
    close(in);
    return ERR_IO;
  }
}
close(in);
if (got < 0) return ERR_IO;
// Open output workbook in private unique temp path; check allocation returns before use.
lxw_workbook* wb = workbook_new(verified_temp_path);
lxw_worksheet* ws = workbook_add_worksheet(wb, "Orders");
// Zero-based cells; explicit string headers, check each lxw_error.
worksheet_write_string(ws, 0, 0, "customer", NULL);
worksheet_write_string(ws, 0, 1, "day", NULL);
worksheet_write_string(ws, 0, 2, "amountMinor", NULL);
// Bounded row array; write_string prevents formula interpretation; enforce exact double range;
// check results.
for (size_t i = 0; i < row_count; i++) {
  worksheet_write_string(ws, (lxw_row_t)(i + 1), 0, rows[i].customer, NULL);
  worksheet_write_string(ws, (lxw_row_t)(i + 1), 1, rows[i].day, NULL);
  worksheet_write_number(ws, (lxw_row_t)(i + 1), 2, (double)rows[i].amount_minor, NULL);
}
// Finalize ZIP; stream completed file and remove temp only after response ownership ends.
if (workbook_close(wb) != LXW_NO_ERROR) return ERR_IO;
// Open bounded prevalidated ZIP workbook in sandbox; xlsxio is value-reader, must reject
// formulas/links in package before this call.
xlsxioreader reader = xlsxioread_open(verified_input_path);
if (!reader) return ERR_FORMAT;
// Open first sheet; check count/header in caller, keep empty cells for exact column validation.
xlsxioreadersheet sheet = xlsxioread_sheet_open(reader, NULL, 0);
if (!sheet) {
  xlsxioread_close(reader);
  return ERR_FORMAT;
}
// Nested row/cell loops, allocated strings freed immediately, validate ISO date and strtoll
// with endptr/errno.
while (xlsxioread_sheet_next_row(sheet)) {
  size_t col = 0;
  char* value;
  while ((value = xlsxioread_sheet_next_cell(sheet)) !=
         NULL) { /* validate column and append bounded field to DTO */
    col++;
    xlsxioread_free(value);
  } /* reject wrong col count and excessive rows */
}
// Close sheet and reader before beginning SQLite transaction; validated DTO array only passed
// to bound INSERT.
xlsxioread_sheet_close(sheet);
xlsxioread_close(reader);
```

Dependencies: sqlite3.h, xlsxwriter.h, xlsxio_read.h, stdint.h, string.h, fcntl.h, unistd.h, errno.h; send_bytes/ERR_IO/ERR_FORMAT/generated_key are application adapter contracts. C HTTP adapter returns 400 for bad DTO, 404 for absent tenant-scoped detail/document, 413 for oversize, correct Content-Disposition/MIME for binary. Use BEGIN/COMMIT/ROLLBACK and prepared INSERT with sqlite3_reset/clear_bindings between validated rows. No untrusted XLSX processing in the public HTTP process.
