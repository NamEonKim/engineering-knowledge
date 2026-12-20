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
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <errno.h>
#include <limits.h>
typedef struct { int id; char name[32]; } Item;
static int get_id(const Item *p) { return p->id; }
static void set_id(Item *p, int id) { p->id = id; }
int main(void) {
  char *end;
  errno = 0;
  long n = strtol("42", &end, 10);
  if (errno || *end || n < 0 || n > INT_MAX) return 1;
  Item x = {0};
  set_id(&x, (int)n);
  int len = snprintf(x.name, sizeof x.name, "%s", "order");
  if (len < 0 || (size_t)len >= sizeof x.name) return 2;
  printf("%d %s\n", get_id(&x), x.name);
  return 0;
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
#include <stdint.h>
#include <stddef.h>
#include <stdio.h>
#include <string.h>
typedef struct { const char *tenant; const char *customer; int64_t minor; } Row;
typedef struct { size_t page,size; const char *q; } QueryDTO;
typedef struct { char customer[32]; int64_t minor; } ItemDTO;
typedef struct { ItemDTO items[16]; size_t count,total; } PageDTO;
typedef struct { const Row *rows; size_t count; } Repo;
static int service_impl(const Repo *repo,const char *tenant,QueryDTO q,PageDTO *out){
 if(!repo||!tenant||!q.q||!out||q.size<1||q.size>16||q.page>1000)return -1;
 ItemDTO groups[16]={0};size_t n=0;
 for(size_t i=0;i<repo->count;i++){
  const Row *r=&repo->rows[i];
  if(strcmp(r->tenant,tenant)!=0||strstr(r->customer,q.q)==NULL)continue;
  if(r->minor<0||strlen(r->customer)>=sizeof groups[0].customer)return -2;
  size_t j=0;while(j<n&&strcmp(groups[j].customer,r->customer)!=0)j++;
  if(j==n){if(n==16)return -3;snprintf(groups[n].customer,sizeof groups[n].customer,"%s",r->customer);n++;}
  if(groups[j].minor>INT64_MAX-r->minor)return -4;
  groups[j].minor+=r->minor;
 }
 for(size_t i=1;i<n;i++){ItemDTO x=groups[i];size_t j=i;while(j>0&&strcmp(groups[j-1].customer,x.customer)>0){groups[j]=groups[j-1];j--;}groups[j]=x;}
 *out=(PageDTO){0};out->total=n;
 size_t start=q.page*q.size;for(size_t i=start;i<n&&out->count<q.size;i++)out->items[out->count++]=groups[i];
 return 0;
}
static int controller(const Repo *repo,const char *principal,QueryDTO request,PageDTO *response){return service_impl(repo,principal,request,response);}
int main(void){
 const Row rows[]={{"a","Kim",100},{"a","Kim",200},{"b","Kim",999}};
 Repo repo={rows,sizeof rows/sizeof rows[0]};PageDTO page;
 if(controller(&repo,"a",(QueryDTO){0,10,"Kim"},&page)!=0||page.total!=1||page.items[0].minor!=300)return 1;
 puts("C order layers OK");return 0;
}
```

| Line | Explanation of the code |
|---|---|
| 1 | Fixed-width integer types and INT64_MAX. |
| 2 | size_t size type. |
| 3 | printf and snprintf. |
| 4 | strcmp, strlen and strstr declarations. |
| 5 | Repository row with borrowed NUL-terminated strings. |
| 6 | Request DTO; query string valid during call. |
| 7 | Owned fixed-size customer buffer; no borrowed data escapes. |
| 8 | Bounded result capacity and group counts. |
| 9 | Repository adapter borrowed array plus explicit length. |
| 10 | Status return and output pointer; const repo/tenant not modified through pointers. |
| 11 | Validate NULL and numeric bounds; caller guarantees valid NUL strings. |
| 12 | Initialize stack array and count, only 16 groups allowed. |
| 13 | Index loop with length, -> accesses pointed struct. |
| 14 | Address of array item, borrowed row. |
| 15 | Exact tenant and substring search, continue nonmatches. |
| 16 | Amount and buffer bound; strlen requires NUL-terminated input. |
| 17 | Linear lookup by customer; short-circuit prevents out-of-bounds. |
| 18 | Check capacity, copy bounded validated name, initialize new group. |
| 19 | Checked arithmetic before addition. |
| 20 | Accumulate integer minor unit. |
| 21 | End scan. |
| 22 | Insertion sort for tiny bounded arrays; moves whole struct; O(k²). |
| 23 | Write initialized output only on successful aggregation. |
| 24 | Bounded page copy; no allocation and no dangling pointers. |
| 25 | Success status convention; caller maps errors. |
| 26 | End service. |
| 27 | HTTP adapter shape: validated principal, DTO by value, response pointer. |
| 28 | Program entry point no command args. |
| 29 | Synthetic immutable array with second tenant. |
| 30 | Array length computed before decay, output stack allocation. |
| 31 | Call with addresses, assert status/group/tenant. |
| 32 | Success message and exit code. |
| 33 | End main. |

Production folders src/http, src/service, src/repository, include/domain.h, tests. SQLite: sqlite3_prepare_v2, sqlite3_bind_text(stmt,1,tenant,-1,SQLITE_TRANSIENT), sqlite3_step, sqlite3_column_int64, sqlite3_finalize on every path. Control lifetimes and return errors; no unbounded user buffers.
