# C — systems and enterprise programming

[한국어](README.ko.md)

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
