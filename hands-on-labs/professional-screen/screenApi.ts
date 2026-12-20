import axios from "axios";
export type Order={id:number;customer:string;day:string;amountMinor:number};
export type Filters={page:number;size:number;q:string;sort:"id"|"customer"|"day"|"amountMinor";direction:"asc"|"desc"};
export type PageResult={items:Order[];total:number};
export const initialFilters:Filters={page:1,size:25,q:"",sort:"id",direction:"asc"};
const api=axios.create({baseURL:"/api",timeout:15000,headers:{Accept:"application/json"}});
export async function getPage(filters:Filters,signal?:AbortSignal):Promise<PageResult>{
 const res=await api.get<PageResult>("/orders",{params:filters,signal});
 if(!Array.isArray(res.data.items)||!Number.isSafeInteger(res.data.total)||res.data.total<0||!res.data.items.every(isOrder))throw new Error("invalid response");
 return res.data;
}
function isOrder(v:unknown):v is Order {
 if(typeof v!=="object"||v===null)return false;
 const x=v as Record<string,unknown>;
 return typeof x.id==="number"&&Number.isSafeInteger(x.id)&&typeof x.customer==="string"&&typeof x.day==="string"&&typeof x.amountMinor==="number"&&Number.isSafeInteger(x.amountMinor);
}
export async function getDetail(id:number,signal?:AbortSignal):Promise<Order>{
 if(!Number.isSafeInteger(id)||id<1)throw new Error("id");
 const {data}=await api.get<unknown>("/orders/"+id,{signal});
 if(!isOrder(data))throw new Error("invalid detail");return data;
}
function form(file:File){
 if(file.size<1||file.size>1024*1024)throw new Error("demo file limit");
 const fd=new FormData();fd.append("file",file,file.name);return fd;
}
export async function uploadFile(file:File,signal?:AbortSignal,onProgress?:(percent:number)=>void){
 const res=await api.post<{id:string;status:string}>("/documents",form(file),{signal,onUploadProgress:e=>{if(e.total)onProgress?.(Math.round(e.loaded/e.total*100));}});
 if(typeof res.data.id!=="string")throw new Error("invalid document");return res.data;
}
function saveBlob(blob:Blob,filename:string){
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export async function downloadFile(id:string){
 const r=await api.get("/documents/"+encodeURIComponent(id)+"/content",{responseType:"blob"});
 saveBlob(r.data,"document");
}
export async function exportXlsx(filters:Filters){
 const r=await api.get("/orders/export",{params:filters,responseType:"blob"});
 saveBlob(r.data,"orders.xlsx");
}
export async function importXlsx(file:File){
 if(!file.name.toLowerCase().endsWith(".xlsx"))throw new Error("XLSX required");
 const {data}=await api.post<{imported:number}>("/orders/import",form(file));
 return data;
}
export function beginResize(e:PointerEvent,onWidth:(width:number)=>void,current:number,element?:HTMLElement){
 const target=element??(e.currentTarget as HTMLElement);const start=e.clientX;target.setPointerCapture(e.pointerId);
 const move=(p:PointerEvent)=>onWidth(Math.max(80,Math.min(600,current+p.clientX-start)));
 const end=()=>{target.removeEventListener("pointermove",move);target.removeEventListener("pointerup",end);target.removeEventListener("pointercancel",end);};
 target.addEventListener("pointermove",move);target.addEventListener("pointerup",end);target.addEventListener("pointercancel",end);
}
