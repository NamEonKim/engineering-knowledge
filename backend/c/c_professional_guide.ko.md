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

| 줄 | 코드별 상세 설명 |
|---|---|
| 1 | 고정폭 정수 및 INT64_MAX. |
| 2 | size_t 크기 타입. |
| 3 | printf와 snprintf. |
| 4 | strcmp·strlen·strstr 선언. |
| 5 | 빌린 NUL 종료 문자열 repository 행. |
| 6 | 요청 DTO; q 호출 수명 유효. |
| 7 | 고정 고객 buffer 소유, 빌린 데이터 외부 반환 금지. |
| 8 | 제한 결과 용량 및 그룹 수. |
| 9 | repo 빌린 배열+명시 길이. |
| 10 | 상태 반환·출력 포인터, const repo/tenant 해당 포인터 변경 금지. |
| 11 | NULL·범위 검사, 호출자 NUL 문자열 보장. |
| 12 | 스택 배열 초기화·count, 그룹 최대 16. |
| 13 | 길이 기반 index, -> 포인터 struct 접근. |
| 14 | 배열 원소 주소, 빌린 행. |
| 15 | tenant 완전 일치·부분 검색, 불일치 건너뜀. |
| 16 | 금액·buffer 범위, strlen NUL 종료 전제. |
| 17 | 고객 선형 조회, 단락으로 범위 이탈 방지. |
| 18 | 용량 확인, 검증 이름 제한 복사, 그룹 추가. |
| 19 | 덧셈 전 오버플로 검사. |
| 20 | 최소 단위 정수 합산. |
| 21 | 조회 반복 종료. |
| 22 | 작은 제한 배열 삽입 정렬, 구조체 값 복사, O(k²). |
| 23 | 집계 성공 후 초기화 결과 출력. |
| 24 | 제한 페이지 복사, 할당·dangling pointer 없음. |
| 25 | 성공 상태 코드, 호출자가 오류 매핑. |
| 26 | 서비스 종료. |
| 27 | HTTP adapter 형태 인증 principal·값 DTO·응답 포인터. |
| 28 | 명령행 인자 없는 진입. |
| 29 | 타 tenant 포함 불변 합성 배열. |
| 30 | 포인터 decay 전 배열 길이 계산, 출력 스택 할당. |
| 31 | 주소 전달, 상태·집계·tenant 검증. |
| 32 | 성공 출력 및 종료 코드. |
| 33 | main 종료. |

운영 폴더 src/http, src/service, src/repository, include/domain.h, tests. SQLite sqlite3_prepare_v2, sqlite3_bind_text(stmt,1,tenant,-1,SQLITE_TRANSIENT), sqlite3_step, sqlite3_column_int64, 모든 경로 sqlite3_finalize. 수명·오류 코드 관리, 무제한 입력 buffer 금지.
