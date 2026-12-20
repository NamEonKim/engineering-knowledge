import $ from "jquery";
let filters={q:"",page:1,size:25,sort:"id",direction:"asc"},total=0,doc="",pending,timer,detailPending,epoch=0;
const api=(url,settings={})=>$.ajax({url:"/api"+url,method:"GET",timeout:15000,...settings});
function render(items){const body=$("#rows").empty();$.each(items,(_,row)=>{const tr=$("<tr>");$.each([row.id,row.customer,row.day,row.amountMinor],(_,v)=>tr.append($("<td>").text(v)));tr.append($("<td>").append($("<button>").text("Open").on("click",()=>show(row.id))));body.append(tr);});}
function pages(){$("#pages").text(filters.page+" / "+Math.max(1,Math.ceil(total/filters.size)));$("#prev").prop("disabled",filters.page<=1);$("#next").prop("disabled",filters.page*filters.size>=total);}
function load(){const n=++epoch;clearTimeout(timer);pending?.abort();$("#status").text("Loading");$("#error").text("");
 timer=setTimeout(()=>{pending=api("/orders",{data:filters,dataType:"json"}).done(p=>{if(n===epoch){total=p.total;render(p.items);pages();}}).fail((xhr,status)=>{if(n===epoch&&status!=="abort"){total=0;render([]);pages();$("#error").text("Load failed "+xhr.status);}}).always(()=>{if(n===epoch)$("#status").text("");});},250);
}
function show(id){detailPending?.abort();detailPending=api("/orders/"+encodeURIComponent(id),{dataType:"json"}).done(row=>{$("#detail-text").text(row.customer+" / "+row.amountMinor);const d=$("#detail")[0];if(!d.open)d.showModal();}).fail((_,s)=>{if(s!=="abort")$("#error").text("Detail failed");});}
function send(input,excel){const file=input.files[0];input.value="";if(!file)return;if(file.size<1||file.size>1048576){$("#error").text("File size");return;}const data=new FormData();data.append("file",file,file.name);
 api(excel?"/orders/import":"/documents",{method:"POST",data,processData:false,contentType:false,dataType:"json"}).done(r=>{if(excel){$("#status").text("Imported "+r.imported);load();}else{doc=r.id;$("#download").prop("disabled",false);$("#status").text(r.status);}}).fail(()=>$("#error").text("Upload failed"));
}
function download(excel){api(excel?"/orders/export":"/documents/"+encodeURIComponent(doc)+"/content",{data:excel?filters:undefined,xhrFields:{responseType:"blob"}}).done(blob=>{const url=URL.createObjectURL(blob),a=$("<a>").attr({href:url,download:excel?"orders.xlsx":"document"}).appendTo("body");a[0].click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}).fail(()=>$("#error").text("Download failed"));}
$("#q").on("input",e=>{filters.q=e.target.value;filters.page=1;load();});$("#size").on("change",e=>{filters.size=Number(e.target.value);filters.page=1;load();});
$("#prev").on("click",()=>{if(filters.page>1){filters.page--;load();}});$("#next").on("click",()=>{if(filters.page*filters.size<total){filters.page++;load();}});
$("#sort").on("click",()=>{filters.direction=filters.sort==="customer"&&filters.direction==="asc"?"desc":"asc";filters.sort="customer";filters.page=1;load();});
$("#width").on("input",e=>$("#customer-col").css("width",Number(e.target.value)+"px"));
$("#file").on("change",e=>send(e.target,false));$("#excel").on("change",e=>send(e.target,true));
$("#export").on("click",()=>download(true));$("#download").on("click",()=>download(false));load();
