# C Professional Guide

[English](c_professional_guide.md)

## 시작하기와 선수 지식

GCC/Clang 설치 후 `cc -std=c17 -Wall -Wextra -Werror c.c -o c`, `./c`. 결과 42 order. 스택/힙·바이트·종료 코드 선수 학습.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `int, size_t, uint64_t, char *, const char *` | stdint.h로 폭을 확인하고 길이는 size_t 사용; 포인터에 경계 정보 없음. |
| `static int counter; extern int counter;` | 파일 static은 내부 연결, extern은 다른 번역 단위 심볼 참조. 공유 가변 전역 금지. |
| `int get(const struct Item *p); void set(struct Item *p, int v);` | 불투명 구조체로 소유권 캡슐화, const는 해당 포인터를 통한 쓰기 방지. |
| `char *strcpy(char *d, const char *s)` | 널까지 복사, 목적지 strlen(s)+1 필요. 신뢰하지 않는 크기에는 사용 금지; snprintf 결과 확인. |
| `void *memset(void *p, int c, size_t n)` | n 바이트 기록. bzero는 역사적 BSD 함수로 ISO C 아님. memset(p,0,n)은 바이트 초기화이며 모든 타입의 의미상 초기화는 아님. |
| `void *memcpy(void *d,const void *s,size_t n); memmove(...)` | memcpy는 영역 미중첩, memmove는 중첩 허용. |
| `size_t strlen(const char *s); int strcmp(const char *a,const char *b)` | 널 종료 배열 필요; strcmp는 ±1 고정값 아닌 부호로 비교. |
| `long strtol(const char *s,char **end,int base)` | errno, end, 범위 확인; atoi는 오류 구분 불가. |
| `int snprintf(char *dst,size_t n,const char *fmt,...)` | 널 제외 필요한 길이 반환; 음수 또는 n 이상이면 오류/잘림. |
| `void *malloc(size_t n); void free(void *p);` | 곱셈 오버플로 및 NULL 검사, 한 번만 free; realloc 임시 포인터 사용. |
| `int a[3]; struct Item { int id; };` | 고정 배열; 표준 list/map/tuple 없음. 구조체·동적 배열·검증된 해시 사용. |
| `if, else, switch, for, while, do while` | switch break 없으면 fall-through. unsigned 역방향 반복 주의. |
| `FILE *fopen(const char *path,const char *mode); size_t fread(void *,size_t,size_t,FILE *)` | ferror/feof 분리 확인하고 fclose. 바이너리 바이트는 rb 사용. |

## 코딩 실습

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

## 고급 구현 및 장애 대응

DB 드라이버 prepared statement 사용, sprintf SQL 금지. 크기 경계 검증, -fsanitize=address,undefined 빌드로 재현. 승인된 환경에서 코어덤프 확인하되 비밀정보 노출 금지. FFI ABI 소유권·mutex/atomic·스레드별 errno 검토.

## 공식 참조

- https://en.cppreference.com/w/c
- https://man7.org/linux/man-pages/man3/bzero.3.html
