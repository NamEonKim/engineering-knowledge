# Go — 언어·서비스 프로그래밍

[English](01-language-reference.md)

## 시작하기와 선수 지식

Go 설치, main.go 저장, `go run main.go`, 결과 최소 화폐 단위 1250. 모듈·인터페이스 선수 학습.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `int, int64, uint, string, bool, float64` | int 플랫폼 폭, string 불변 바이트, range rune 디코딩. |
| `var counter int; const Limit=10; n := 2` | 패키지 변수 공유, := 함수 내부 전용; 가변 전역 지양. |
| `func (o Order) ID() int; func (o *Order) SetID(v int)` | 값 receiver 복사, 포인터 receiver 변경. |
| `strconv.Atoi(string) (int,error); strconv.FormatInt(int64,int) string` | 오류와 범위 확인; 명시적 변환도 잘림 가능. |
| `[3]int; []int; append([]T,...T) []T` | 배열 값, 슬라이스 backing array 참조; append 반환 저장, 소유권 copy. |
| `map[K]V; v,ok := m[k]; delete(m,k)` | ok 미확인 시 누락 zero; nil map 쓰기 불가; 동시 쓰기 보호. |
| `struct; func f() (T,error); container/list.List` | tuple 대신 구조체 또는 다중 반환; 연결 리스트 드묾. |
| `if init; condition; switch; for i:=0; i<n; i++; for k,v:=range m` | 반복 키워드 for만 존재; map 순서 미정. |
| `defer f(); errors.Is(err,target); errors.As(...)` | 반환 시 정리, %w 래핑; 긴 반복 defer 주의. |
| `go f(); chan T; select; context.Context` | goroutine 제한, context 취소, 채널 sender 종료. |

## 코딩 실습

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

## 고급 구현 및 장애 대응

database/sql QueryContext·드라이버별 매개변수, rows.Close defer, rows.Err 검사. context 기한·worker pool 제한·go test -race·pprof goroutine/힙 진단. 취소 sender 대기 누수 방지.

## 공식 참조

- https://go.dev/doc/
- https://pkg.go.dev/std
