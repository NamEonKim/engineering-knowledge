<script setup lang="ts">
import {ref,watch,onUnmounted} from "vue";
import {getPage,getDetail,uploadFile,downloadFile,exportXlsx,importXlsx,beginResize,initialFilters,type Filters,type Order} from "../../shared/api/screenApi";
import "../../shared/styles/grid.css";
const filters=ref<Filters>({...initialFilters});const rows=ref<Order[]>([]);const total=ref(0);
const loading=ref(false),error=ref(""),notice=ref(""),doc=ref(""),width=ref(220),reload=ref(0);
const detail=ref<Order|null>(null),dialog=ref<HTMLDialogElement|null>(null);let detailRequest:AbortController|undefined;
watch([filters,reload],(_new,_old,onCleanup)=>{
 const c=new AbortController();loading.value=true;error.value="";
 const t=setTimeout(async()=>{try{const p=await getPage(filters.value,c.signal);if(!c.signal.aborted){rows.value=p.items;total.value=p.total;}}catch{if(!c.signal.aborted){error.value="Load failed";rows.value=[];total.value=0;}}finally{if(!c.signal.aborted)loading.value=false;}},250);
 onCleanup(()=>{clearTimeout(t);c.abort();});
},{immediate:true});
onUnmounted(()=>detailRequest?.abort());
function search(e:Event){filters.value={...filters.value,q:(e.target as HTMLInputElement).value,page:1};}
function changeSize(e:Event){filters.value={...filters.value,size:Number((e.target as HTMLSelectElement).value),page:1};}
function sort(){const f=filters.value;filters.value={...f,sort:"customer",direction:f.sort==="customer"&&f.direction==="asc"?"desc":"asc",page:1};}
function page(delta:number){filters.value={...filters.value,page:filters.value.page+delta};}
async function show(id:number){detailRequest?.abort();const c=new AbortController();detailRequest=c;try{const x=await getDetail(id,c.signal);if(!c.signal.aborted){detail.value=x;if(!dialog.value?.open)dialog.value?.showModal();}}catch{if(!c.signal.aborted)error.value="Detail failed";}}
async function files(e:Event,excel:boolean){const input=e.target as HTMLInputElement;const file=input.files?.[0];input.value="";if(!file)return;try{if(excel){const r=await importXlsx(file);notice.value="Imported "+r.imported;reload.value++;}else{const r=await uploadFile(file,undefined,n=>notice.value="Upload "+n+"%");doc.value=r.id;notice.value=r.status;}}catch{error.value="Upload failed";}}
async function download(excel:boolean){try{if(excel)await exportXlsx(filters.value);else await downloadFile(doc.value);}catch{error.value="Download failed";}}
function resize(e:PointerEvent){beginResize(e,n=>width.value=n,width.value);}
</script>
<template>
 <section class="order-screen"><h2>Orders</h2><div class="order-toolbar">
 <label>Search<input :value="filters.q" @input="search"></label><label>Size<select :value="filters.size" @change="changeSize"><option v-for="n in [10,25,50]" :key="n">{{n}}</option></select></label>
 <label>Width<input type="range" min="80" max="600" v-model.number="width"></label><button @click="download(true)">Export XLSX</button>
 <label>Excel<input type="file" accept=".xlsx" @change="files($event,true)"></label><label>Document<input type="file" accept=".png,.txt" @change="files($event,false)"></label><button :disabled="!doc" @click="download(false)">Download</button></div>
 <p role="status">{{loading?'Loading':notice}}</p><p role="alert" class="order-error">{{error}}</p>
 <div class="order-scroll"><table class="order-table"><colgroup><col style="width:90px"><col :style="{width:width+'px'}"><col style="width:150px"><col style="width:150px"><col style="width:100px"></colgroup>
 <thead><tr><th scope="col">ID</th><th scope="col"><button @click="sort">Customer</button><span class="order-resize" aria-hidden="true" @pointerdown="resize"></span></th><th scope="col">Day</th><th scope="col">Amount</th><th scope="col">Detail</th></tr></thead>
 <tbody><tr v-for="row in rows" :key="row.id"><td>{{row.id}}</td><td :title="row.customer">{{row.customer}}</td><td>{{row.day}}</td><td>{{row.amountMinor}}</td><td><button @click="show(row.id)">Open</button></td></tr></tbody></table></div>
 <div class="order-pages"><button :disabled="filters.page<=1||loading" @click="page(-1)">Previous</button><span>{{filters.page}} / {{Math.max(1,Math.ceil(total/filters.size))}}</span><button :disabled="filters.page*filters.size>=total||loading" @click="page(1)">Next</button></div>
 <dialog ref="dialog" class="order-detail" @close="detail=null"><h3>Details</h3><p v-if="detail">{{detail.customer}} — {{detail.amountMinor}}</p><form method="dialog"><button>Close</button></form></dialog></section>
</template>
