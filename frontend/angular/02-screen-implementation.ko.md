# Angular Professional — 폼·RxJS·데이터 화면

[English](02-screen-implementation.md)

지원 Angular CLI 설치, ng new orders, ng add @angular/material. bootstrap providers provideHttpClient, 컴포넌트 imports ReactiveFormsModule/AsyncPipe. FormControl<T> 유형, valueChanges·Validators·RxJS switchMap 이전 HTTP 구독 해제, 내부 catchError로 스트림 유지. HttpInterceptor 승인 인증/trace, 무조건 재시도 금지. MatTable/MatSort/MatPaginator 서버 연결, 원격 페이지 client 필터 금지. signal 로컬 상태, Observable 비동기 스트림. OnPush·row id 추적, async pipe/takeUntilDestroyed 구독 정리. injector/CORS/중복 구독/change detection 진단.


## 구현 예제

```typescript
import {Component,inject} from "@angular/core";
import {AsyncPipe} from "@angular/common";
import {ReactiveFormsModule,FormControl} from "@angular/forms";
import {HttpClient} from "@angular/common/http";
import {debounceTime,distinctUntilChanged,switchMap,startWith,catchError,of,map} from "rxjs";
type Row={id:number;amountMinor:number};
@Component({selector:"app-orders",standalone:true,imports:[ReactiveFormsModule,AsyncPipe],
 template:`<label>Search <input [formControl]="q"></label>
 @if (state$ | async; as state) {
  <p role="alert">{{state.error}}</p>
  <table><tbody>@for(row of state.items; track row.id){
   <tr><td>{{row.id}}</td><td>{{row.amountMinor}}</td></tr>
  }</tbody></table>
 }`})
export class OrdersComponent {
 private http=inject(HttpClient);
 q=new FormControl("",{nonNullable:true});
 state$=this.q.valueChanges.pipe(startWith(""),debounceTime(300),distinctUntilChanged(),
   switchMap(q=>this.http.get<{items:Row[]}>("/api/orders",{params:{q}}).pipe(
     map(res=>({items:res.items,error:""})),
     catchError(()=>of({items:[] as Row[],error:"Request failed"})))));
}
```


## 공식 자료

- https://angular.dev/guide/http
- https://material.angular.io/components/table/overview
