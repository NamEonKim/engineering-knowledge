import {useEffect,useRef,useState} from "react";
import {getPage,getDetail,uploadFile,downloadFile,exportXlsx,importXlsx,beginResize,initialFilters,type Filters,type Order} from "../../shared/api/screenApi";
import "../../shared/styles/grid.css";
export default function Orders(){
 const [filters,setFilters]=useState<Filters>({...initialFilters});
 const [rows,setRows]=useState<Order[]>([]),[total,setTotal]=useState(0);
 const [loading,setLoading]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [width,setWidth]=useState(220),[detail,setDetail]=useState<Order|null>(null),[doc,setDoc]=useState("");
 const dialog=useRef<HTMLDialogElement>(null);const detailRequest=useRef<AbortController|null>(null);
 const [reload,setReload]=useState(0);
 useEffect(()=>{
  const c=new AbortController();setLoading(true);setError("");
  const timer=setTimeout(()=>getPage(filters,c.signal).then(p=>{if(!c.signal.aborted){setRows(p.items);setTotal(p.total);}}).catch(()=>{if(!c.signal.aborted){setError("Unable to load");setRows([]);setTotal(0);}}).finally(()=>{if(!c.signal.aborted)setLoading(false);}),250);
  return ()=>{clearTimeout(timer);c.abort();};
 },[filters,reload]);
 useEffect(()=>()=>detailRequest.current?.abort(),[]);
 async function show(id:number){detailRequest.current?.abort();const c=new AbortController();detailRequest.current=c;try{const x=await getDetail(id,c.signal);if(!c.signal.aborted){setDetail(x);if(!dialog.current?.open)dialog.current?.showModal();}}catch{if(!c.signal.aborted)setError("Detail failed");}}
 async function fileAction(file:File|undefined,excel:boolean){if(!file)return;setError("");try{if(excel){const x=await importXlsx(file);setNotice("Imported "+x.imported);setReload(n=>n+1);}else{const x=await uploadFile(file,undefined,n=>setNotice("Upload "+n+"%"));setDoc(x.id);setNotice(x.status);}}catch{setError("Upload/import failed");}}
 async function download(excel:boolean){try{if(excel)await exportXlsx(filters);else await downloadFile(doc);}catch{setError("Download failed");}}
 return <section className="order-screen"><h2>Orders</h2>
  <div className="order-toolbar"><label>Search<input value={filters.q} onChange={e=>setFilters(f=>({...f,q:e.target.value,page:1}))}/></label>
  <label>Size<select value={filters.size} onChange={e=>setFilters(f=>({...f,size:Number(e.target.value),page:1}))}>{[10,25,50].map(n=><option key={n}>{n}</option>)}</select></label>
  <label>Customer width<input type="range" min="80" max="600" value={width} onChange={e=>setWidth(Number(e.target.value))}/></label>
  <button onClick={()=>{void download(true);}}>Export XLSX</button>
  <label>Import XLSX<input type="file" accept=".xlsx" onChange={e=>{const f=e.target.files?.[0];e.target.value="";void fileAction(f,true);}}/></label>
  <label>Document<input type="file" accept=".png,.txt" onChange={e=>{const f=e.target.files?.[0];e.target.value="";void fileAction(f,false);}}/></label>
  <button disabled={!doc} onClick={()=>{void download(false);}}>Download document</button></div>
  <p role="status">{loading?"Loading":notice}</p><p role="alert" className="order-error">{error}</p>
  <div className="order-scroll"><table className="order-table"><colgroup><col style={{width:90}}/><col style={{width}}/><col style={{width:150}}/><col style={{width:150}}/><col style={{width:100}}/></colgroup>
  <thead><tr><th scope="col">ID</th><th scope="col"><button onClick={()=>setFilters(f=>({...f,sort:"customer",direction:f.sort==="customer"&&f.direction==="asc"?"desc":"asc",page:1}))}>Customer</button><span className="order-resize" aria-hidden="true" onPointerDown={e=>beginResize(e.nativeEvent,setWidth,width,e.currentTarget)}/></th><th scope="col">Day</th><th scope="col">Amount</th><th scope="col">Detail</th></tr></thead>
  <tbody>{rows.map(row=><tr key={row.id}><td>{row.id}</td><td title={row.customer}>{row.customer}</td><td>{row.day}</td><td>{row.amountMinor}</td><td><button onClick={()=>{void show(row.id);}}>Open</button></td></tr>)}</tbody></table></div>
  <div className="order-pages"><button disabled={filters.page<=1||loading} onClick={()=>setFilters(f=>({...f,page:f.page-1}))}>Previous</button><span>{filters.page} / {Math.max(1,Math.ceil(total/filters.size))}</span><button disabled={filters.page*filters.size>=total||loading} onClick={()=>setFilters(f=>({...f,page:f.page+1}))}>Next</button></div>
  <dialog ref={dialog} className="order-detail" onClose={()=>setDetail(null)}><h3>Order details</h3>{detail&&<dl><dt>Customer</dt><dd>{detail.customer}</dd><dt>Amount</dt><dd>{detail.amountMinor}</dd></dl>}<form method="dialog"><button>Close</button></form></dialog>
 </section>;
}
