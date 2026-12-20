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
