# React professional — state, forms and HTTP screens

[한국어](02-screen-implementation.ko.md)

Use npm create vite@latest (React TypeScript), install approved UI library e.g. @mui/material with emotion dependencies. React core has no grid kit. Controlled input value/onChange, component props/children, useState, useMemo only for costly derived computation, useEffect for external lifecycle. Stable list key, immutable setState, label and error feedback. Share server state through query library if appropriate; avoid duplicate caches. MUI DataGrid server pagination, AG Grid, TanStack Table; Recharts/Chart.js. API request cancelled on effect cleanup; report status polling should stop on unmount. Failed request shows retry, not empty success. StrictMode development repeats setup/cleanup; avoid mutation-on-mount.


## Implementation example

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


## Official resources

- https://react.dev/learn
- https://mui.com/x/react-data-grid/
