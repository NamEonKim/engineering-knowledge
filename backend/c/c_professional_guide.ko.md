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
// DOC: 표준 콘솔 입출력 선언 import.
#include <stdio.h>
// DOC: 숫자/문자열 변환 API, 반환 상태 확인.
#include <stdlib.h>
// DOC: 문자열 또는 byte buffer API·타입 import.
#include <string.h>
// DOC: C library 변환 실패 errno import.
#include <errno.h>
// DOC: 좁히기 overflow 방지 정수 한계 import.
#include <limits.h>
// DOC: 타입 주문/요청 VO 선언·필드 데이터 계약.
typedef struct { int id; char name[32]; } Item;
// DOC: const borrow 포인터 ID 읽기, 호출자 유효 객체 보장.
static int get_id(const Item *p) { return p->id; }
// DOC: mutable pointer 통해 ID 쓰기, 객체 복사 없음.
static void set_id(Item *p, int id) { p->id = id; }
// DOC: 프로그램 진입점, 초기화·예제 실행.
int main(void) {
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  char *end;
  // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
  errno = 0;
  // DOC: 문자열 입력 숫자 ID 변환, 타입/범위 검사 후 사용.
  long n = strtol("42", &end, 10);
  // DOC: 변환 실패·정수 정확도·범위 검사 후 좁히기.
  if (errno || *end || n < 0 || n > INT_MAX) return 1;
  // DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
  Item x = {0};
  // DOC: 전달 key/value 또는 pointer로 요소 삽입·변경.
  set_id(&x, (int)n);
  // DOC: 콘솔 결과 출력, 실제 비밀 정보 로그 금지.
  int len = snprintf(x.name, sizeof x.name, "%s", "order");
  // DOC: 조건 guard 유효 상태에서만 다음 동작.
  if (len < 0 || (size_t)len >= sizeof x.name) return 2;
  // DOC: 콘솔 결과 출력, 실제 비밀 정보 로그 금지.
  printf("%d %s\n", get_id(&x), x.name);
  // DOC: 계산 결과 또는 응답 호출자 반환.
  return 0;
// DOC: 현재 class/function/expression scope 종료.
}
```

## 고급 구현 및 장애 대응

DB 드라이버 prepared statement 사용, sprintf SQL 금지. 크기 경계 검증, -fsanitize=address,undefined 빌드로 재현. 승인된 환경에서 코어덤프 확인하되 비밀정보 노출 금지. FFI ABI 소유권·mutex/atomic·스레드별 errno 검토.

## 공식 참조

- https://en.cppreference.com/w/c
- https://man7.org/linux/man-pages/man3/bzero.3.html


## 계층별 구현 규칙과 자료구조 선택

C는 네이티브·임베디드·성능 중심. ISO C에는 Java class/interface/ArrayList/예외/GC 없음; struct·함수 포인터·호출자 buffer·오류 코드 사용. HTTP 라이브러리 adapter가 파싱/인증, repo driver prepared statement.

| 구문 / 자료구조 | 적용 이유 및 주의점 |
|---|---|
| struct / typedef / const / static | 구조체 레이아웃, 별칭, 포인터 읽기 전용, 내부 연결 또는 정적 수명. |
| T a[N] / T *p / size_t n | 고정 배열·포인터·길이, pointer sizeof 배열 길이 아님. |
| malloc / calloc / realloc / free | 동적 배열 할당/오버플로 검증, realloc 임시 포인터, free 1회. |
| memset / memcpy / memmove / strcpy / snprintf | 바이트 채움·비중첩 복사·중첩 복사·무검증 문자열 복사·제한 포맷, bzero 레거시. |
| for / while / if / switch / break | size_t 경계 인덱스, sentinel 반복, 분기·명시 종료. |
| Hash table / linked list | 표준 컨테이너 없음, 검증 해시 라이브러리, 연결 리스트 조회 O(n), 배열 locality. |

공식 문서: https://en.cppreference.com/w/c · https://www.sqlite.org/c3ref/prepare.html


## C 제한된 요청·DTO·서비스·Repository 예제

cc -std=c17 -Wall -Wextra -Werror order_layers.c -o /tmp/c_order 후 실행. 작은 제한 배열 고객 집계, 선형 조회 O(n*k); k 증가 시 검증 hash 또는 SQL GROUP BY, 위험한 자체 map 금지. HTTP 서버 아님.

```c
// 고정폭 정수 및 INT64_MAX.
#include <stdint.h>
// size_t 크기 타입.
#include <stddef.h>
// printf와 snprintf.
#include <stdio.h>
// strcmp·strlen·strstr 선언.
#include <string.h>
// 빌린 NUL 종료 문자열 repository 행.
typedef struct {
  const char* tenant;
  const char* customer;
  int64_t minor;
} Row;
// 요청 DTO; q 호출 수명 유효.
typedef struct {
  size_t page, size;
  const char* q;
} QueryDTO;
// 고정 고객 buffer 소유, 빌린 데이터 외부 반환 금지.
typedef struct {
  char customer[32];
  int64_t minor;
} ItemDTO;
// 제한 결과 용량 및 그룹 수.
typedef struct {
  ItemDTO items[16];
  size_t count, total;
} PageDTO;
// repo 빌린 배열+명시 길이.
typedef struct {
  const Row* rows;
  size_t count;
} Repo;
// 상태 반환·출력 포인터, const repo/tenant 해당 포인터 변경 금지.
static int service_impl(const Repo* repo, const char* tenant, QueryDTO q, PageDTO* out) {
  // NULL·범위 검사, 호출자 NUL 문자열 보장.
  if (!repo || !tenant || !q.q || !out || q.size < 1 || q.size > 16 || q.page > 1000) return -1;
  // 스택 배열 초기화·count, 그룹 최대 16.
  ItemDTO groups[16] = {0};
  size_t n = 0;
  // 길이 기반 index, -> 포인터 struct 접근.
  for (size_t i = 0; i < repo->count; i++) {
    // 배열 원소 주소, 빌린 행.
    const Row* r = &repo->rows[i];
    // tenant 완전 일치·부분 검색, 불일치 건너뜀.
    if (strcmp(r->tenant, tenant) != 0 || strstr(r->customer, q.q) == NULL) continue;
    // 금액·buffer 범위, strlen NUL 종료 전제.
    if (r->minor < 0 || strlen(r->customer) >= sizeof groups[0].customer) return -2;
    // 고객 선형 조회, 단락으로 범위 이탈 방지.
    size_t j = 0;
    while (j < n && strcmp(groups[j].customer, r->customer) != 0) j++;
    // 용량 확인, 검증 이름 제한 복사, 그룹 추가.
    if (j == n) {
      if (n == 16) return -3;
      snprintf(groups[n].customer, sizeof groups[n].customer, "%s", r->customer);
      n++;
    }
    // 덧셈 전 오버플로 검사.
    if (groups[j].minor > INT64_MAX - r->minor) return -4;
    // 최소 단위 정수 합산.
    groups[j].minor += r->minor;
    // 조회 반복 종료.
  }
  // 작은 제한 배열 삽입 정렬, 구조체 값 복사, O(k²).
  for (size_t i = 1; i < n; i++) {
    ItemDTO x = groups[i];
    size_t j = i;
    while (j > 0 && strcmp(groups[j - 1].customer, x.customer) > 0) {
      groups[j] = groups[j - 1];
      j--;
    }
    groups[j] = x;
  }
  // 집계 성공 후 초기화 결과 출력.
  *out = (PageDTO){0};
  out->total = n;
  // 제한 페이지 복사, 할당·dangling pointer 없음.
  size_t start = q.page * q.size;
  for (size_t i = start; i < n && out->count < q.size; i++)
    out->items[out->count++] = groups[i];
  // 성공 상태 코드, 호출자가 오류 매핑.
  return 0;
  // 서비스 종료.
}
// HTTP adapter 형태 인증 principal·값 DTO·응답 포인터.
static int controller(const Repo* repo, const char* principal, QueryDTO request,
                      PageDTO* response) {
  return service_impl(repo, principal, request, response);
}
// 명령행 인자 없는 진입.
int main(void) {
  // 타 tenant 포함 불변 합성 배열.
  const Row rows[] = {{"a", "Kim", 100}, {"a", "Kim", 200}, {"b", "Kim", 999}};
  // 포인터 decay 전 배열 길이 계산, 출력 스택 할당.
  Repo repo = {rows, sizeof rows / sizeof rows[0]};
  PageDTO page;
  // 주소 전달, 상태·집계·tenant 검증.
  if (controller(&repo, "a", (QueryDTO){0, 10, "Kim"}, &page) != 0 || page.total != 1 ||
      page.items[0].minor != 300)
    return 1;
  // 성공 출력 및 종료 코드.
  puts("C order layers OK");
  return 0;
  // main 종료.
}
```

운영 폴더 src/http, src/service, src/repository, include/domain.h, tests. SQLite sqlite3_prepare_v2, sqlite3_bind_text(stmt,1,tenant,-1,SQLITE_TRANSIENT), sqlite3_step, sqlite3_column_int64, 모든 경로 sqlite3_finalize. 수명·오류 코드 관리, 무제한 입력 buffer 금지.


## C native service: SQLite prepared query·제한 파일 IO·XLSX 라이브러리

C17 SQLite3·libxlsxwriter·xlsxio(수식 판별 어려우면 격리 import worker). libmicrohttpd/CivetWeb HTTP query/multipart/응답 parser는 서비스 밖, 단순 substring multipart 파싱 금지. Linux private directory fd·생성 key. 검증 DTO·인증 tenant·오류 cleanup을 전제한 함수 본문 조각.

```c
// 요청 struct NUL 문자열 borrow, 수명·범위·enum 검사.
typedef struct {
  const char* q;
  int page, size;
  enum { SORT_ID, SORT_CUSTOMER } sort;
  int descending;
} search_dto;
// VO 고정 buffer 소유, UTF-8 byte 기준·NUL 종료.
typedef struct {
  int64_t id, amount_minor;
  char customer[101], day[11];
} order_vo;
// 호출자 소유 제한 배열·길이/용량·total, 암묵 resize 금지.
typedef struct {
  order_vo* items;
  size_t capacity, count;
  int64_t total;
} page_vo;
// repository 함수 포인터·출력 포인터·상태, 상속 없음.
typedef int (*search_fn)(void* repo, const char* tenant, const search_dto* q, page_vo* out);
// 고정 SQL prepare, 정렬별 상수 SQL 선택 또는 거부.
sqlite3_stmt* st = NULL;
int rc =
    sqlite3_prepare_v2(db,
                       "SELECT id,customer,day,amount_minor FROM orders WHERE tenant=? AND "
                       "instr(lower(customer),lower(?))>0 ORDER BY id ASC LIMIT ? OFFSET ?",
                       -1, &st, NULL);
// SQLite 반환 검사, cleanup label.
if (rc != SQLITE_OK) goto cleanup;
// bind 1기반·TRANSIENT text 복사, offset 곱 검증.
if (sqlite3_bind_text(st, 1, tenant, -1, SQLITE_TRANSIENT) != SQLITE_OK ||
    sqlite3_bind_text(st, 2, q->q, -1, SQLITE_TRANSIENT) != SQLITE_OK ||
    sqlite3_bind_int(st, 3, q->size) != SQLITE_OK ||
    sqlite3_bind_int(st, 4, (q->page - 1) * q->size) != SQLITE_OK)
  goto cleanup;
// step 반복·bounds·SQLite 빌린 text 복사, 무제한 strcpy 금지.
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
// 완료 확인·total limit 별도.
if (rc != SQLITE_DONE)
  goto cleanup; /* run tenant-scoped COUNT with same predicate separately */
// 모든 경로 finalize, 성공/오류 구분·부분 count 실패 시 초기화.
cleanup : sqlite3_finalize(st);
// private directory fd 기준 생성 basename, symlink 금지·exclusive.
int fd = openat(private_dir_fd, generated_key, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW, 0600);
// 부분 write/EINTR 처리, 실패 partial 삭제·제한 사전검증.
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
// close 확인, scan 전 PENDING/hash metadata·DB 실패 보상.
if (close(fd) != 0) {
  unlinkat(private_dir_fd, generated_key, 0);
  return ERR_IO;
}
// tenant/id/READY 조회 후 생성 key open, URL 경로 금지.
int in = openat(private_dir_fd, authorized_key, O_RDONLY | O_NOFOLLOW);
if (in < 0) return ERR_IO;
// 제한 buffer stream·adapter 응답 callback·read/send 실패, 운영 EINTR 재시도.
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
// private unique temp path workbook, 할당 NULL 검사.
lxw_workbook* wb = workbook_new(verified_temp_path);
lxw_worksheet* ws = workbook_add_worksheet(wb, "Orders");
// 0기반 cell·문자열 header·lxw_error 검사.
worksheet_write_string(ws, 0, 0, "customer", NULL);
worksheet_write_string(ws, 0, 1, "day", NULL);
worksheet_write_string(ws, 0, 2, "amountMinor", NULL);
// 제한 row 배열·write_string 수식 방지·double 정확 범위·반환 검사.
for (size_t i = 0; i < row_count; i++) {
  worksheet_write_string(ws, (lxw_row_t)(i + 1), 0, rows[i].customer, NULL);
  worksheet_write_string(ws, (lxw_row_t)(i + 1), 1, rows[i].day, NULL);
  worksheet_write_number(ws, (lxw_row_t)(i + 1), 2, (double)rows[i].amount_minor, NULL);
}
// ZIP finalize, 완료 파일 stream·응답 끝 후 temp 정리.
if (workbook_close(wb) != LXW_NO_ERROR) return ERR_IO;
// 제한 사전검증 ZIP sandbox, xlsxio 값 reader이므로 수식/link 사전 차단.
xlsxioreader reader = xlsxioread_open(verified_input_path);
if (!reader) return ERR_FORMAT;
// 첫 시트, 호출자 시트 수/header 확인, 빈 cell 유지.
xlsxioreadersheet sheet = xlsxioread_sheet_open(reader, NULL, 0);
if (!sheet) {
  xlsxioread_close(reader);
  return ERR_FORMAT;
}
// 중첩 row/cell loop, 할당 문자열 즉시 free, ISO 및 strtoll endptr/errno 확인.
while (xlsxioread_sheet_next_row(sheet)) {
  size_t col = 0;
  char* value;
  while ((value = xlsxioread_sheet_next_cell(sheet)) !=
         NULL) { /* validate column and append bounded field to DTO */
    col++;
    xlsxioread_free(value);
  } /* reject wrong col count and excessive rows */
}
// sheet/reader close 후 SQLite transaction, 검증 DTO 배열 bind INSERT.
xlsxioread_sheet_close(sheet);
xlsxioread_close(reader);
```

의존 sqlite3.h,xlsxwriter.h,xlsxio_read.h,stdint.h,string.h,fcntl.h,unistd.h,errno.h; send_bytes/ERR_IO/ERR_FORMAT/generated_key 앱 adapter 계약. C HTTP adapter 검증 400·tenant 상세/문서 누락 404·초과 413·binary Content-Disposition/MIME. BEGIN/COMMIT/ROLLBACK, prepared INSERT·행마다 sqlite3_reset/clear_bindings. 공개 HTTP 프로세스에서 불신 XLSX 처리 금지.
