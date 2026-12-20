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
