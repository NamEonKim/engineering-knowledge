# React Professional — 상태·폼·HTTP 화면

[English](02-screen-implementation.md)

npm create vite@latest(React TypeScript), @mui/material 및 emotion 의존성 등 승인 UI 설치. React core grid kit 없음. controlled input value/onChange, props/children, useState, 비용 큰 파생값만 useMemo, 외부 생명주기 useEffect. 안정 list key·불변 setState·label/error. 필요시 query 서버 상태 라이브러리; 중복 캐시 금지. MUI DataGrid 서버 페이징, AG Grid, TanStack Table; Recharts/Chart.js. effect cleanup 요청 취소, report 상태 폴링 unmount 종료. 실패는 retry 표시, 빈 성공 금지. StrictMode 개발 setup/cleanup 반복; mount 변경요청 지양.


## 구현 예제

```tsx
import {useEffect,useState} from "react";
type Row={id:number;amountMinor:number};
export default function Orders(){
 const [q,setQ]=useState(""), [rows,setRows]=useState<Row[]>([]);
 const [error,setError]=useState(""), [loading,setLoading]=useState(false);
 useEffect(()=>{
   const c=new AbortController(); setLoading(true); setError("");
   const timer=setTimeout(async()=>{
     try {
       const r=await fetch("/api/orders?"+new URLSearchParams({q}),{signal:c.signal});
       if(!r.ok) throw new Error("HTTP "+r.status);
       const body=await r.json(); if(!c.signal.aborted) setRows(body.items);
     }catch(e){if(!c.signal.aborted) setError("Request failed");}
     finally{if(!c.signal.aborted) setLoading(false);}
   },300);
   return ()=>{clearTimeout(timer);c.abort();};
 },[q]);
 return <><label>Search<input value={q} onChange={e=>setQ(e.target.value)}/></label>
 <p role="status">{loading?"Loading":error}</p>
 <table><thead><tr><th>ID</th><th>Minor amount</th></tr></thead><tbody>
 {rows.map(row=><tr key={row.id}><td>{row.id}</td><td>{row.amountMinor}</td></tr>)}
 </tbody></table></>;
}
```


## 공식 자료

- https://react.dev/learn
- https://mui.com/x/react-data-grid/
