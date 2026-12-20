# Angular professional — forms, RxJS and data screens

[한국어](02-screen-implementation.ko.md)

Install supported Angular CLI, ng new orders, ng add @angular/material. provideHttpClient in bootstrap providers, ReactiveFormsModule and AsyncPipe in component imports. FormControl<T> typed, valueChanges, Validators, RxJS switchMap unsubscribes obsolete HTTP calls, catchError inside switchMap keeps stream alive. Use HttpInterceptor for approved auth/trace, never indiscriminate retries. MatTable/MatSort/MatPaginator server mapping; avoid client-only filtering remote pages. Signals useful local state, Observable for async stream. Configure OnPush and track row id; destroy subscriptions with async pipe or takeUntilDestroyed. Inspect injector errors, CORS, duplicate subscriptions and change detection.


## Implementation example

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


## Official resources

- https://angular.dev/guide/http
- https://material.angular.io/components/table/overview
