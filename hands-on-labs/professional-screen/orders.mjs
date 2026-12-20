const $=id=>document.getElementById(id);
let filters={q:"",page:1,size:25,sort:"id",direction:"asc"},total=0,doc="",request,timer;
async function call(path,init={}){
 const r=await fetch("/api"+path,{...init,credentials:"same-origin"});
 if(!r.ok)throw new Error("HTTP "+r.status);return r;
}
const query=()=>new URLSearchParams(filters).toString();
function pageButtons(){ $("pages").textContent=filters.page+" / "+Math.max(1,Math.ceil(total/filters.size));$("prev").disabled=filters.page<=1;$("next").disabled=filters.page*filters.size>=total;}
function render(items){$("rows").replaceChildren();for(const row of items){const tr=document.createElement("tr");for(const v of [row.id,row.customer,row.day,row.amountMinor]){const td=document.createElement("td");td.textContent=String(v);tr.append(td);}const cell=document.createElement("td"),button=document.createElement("button");button.textContent="Open";button.onclick=()=>show(row.id);cell.append(button);tr.append(cell);$("rows").append(tr);}}
function load(){clearTimeout(timer);request?.abort();const c=new AbortController();request=c;$("status").textContent="Loading";$("error").textContent="";
 timer=setTimeout(async()=>{try{const r=await call("/orders?"+query(),{signal:c.signal});const p=await r.json();if(!c.signal.aborted){total=p.total;render(p.items);pageButtons();}}catch{if(!c.signal.aborted){total=0;render([]);pageButtons();$("error").textContent="Load failed";}}finally{if(!c.signal.aborted)$("status").textContent="";}},250);
}
let detailRequest;async function show(id){detailRequest?.abort();const c=new AbortController();detailRequest=c;try{const row=await (await call("/orders/"+encodeURIComponent(id),{signal:c.signal})).json();if(c.signal.aborted)return;$("detail-text").textContent=row.customer+" / "+row.amountMinor;if(!$("detail").open)$("detail").showModal();}catch{if(!c.signal.aborted)$("error").textContent="Detail failed";}}
function multipart(file){if(!file||file.size<1||file.size>1048576)throw new Error("size");const form=new FormData();form.append("file",file,file.name);return form;}
async function submit(input,excel){const file=input.files[0];input.value="";if(!file)return;try{const r=await call(excel?"/orders/import":"/documents",{method:"POST",body:multipart(file)});const data=await r.json();if(excel){$("status").textContent="Imported "+data.imported;load();}else{doc=data.id;$("download").disabled=false;$("status").textContent=data.status;}}catch{$("error").textContent="Upload/import failed";}}
async function download(excel){try{const r=await call(excel?"/orders/export?"+query():"/documents/"+encodeURIComponent(doc)+"/content");const blob=await r.blob(),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=excel?"orders.xlsx":"document";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{$("error").textContent="Download failed";}}
$("q").oninput=e=>{filters.q=e.target.value;filters.page=1;load();};
$("size").onchange=e=>{filters.size=Number(e.target.value);filters.page=1;load();};
$("prev").onclick=()=>{if(filters.page>1){filters.page--;load();}};$("next").onclick=()=>{if(filters.page*filters.size<total){filters.page++;load();}};
$("sort").onclick=()=>{filters.direction=filters.sort==="customer"&&filters.direction==="asc"?"desc":"asc";filters.sort="customer";filters.page=1;load();};
$("width").oninput=e=>$("customer-col").style.width=Number(e.target.value)+"px";
$("file").onchange=e=>submit(e.target,false);$("excel").onchange=e=>submit(e.target,true);
$("export").onclick=()=>download(true);$("download").onclick=()=>download(false);load();
