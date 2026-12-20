# Vue 3 professional — screen implementation

[한국어](02-screen-implementation.ko.md)

Install via npm create vue@latest, choose TypeScript, Router, test tools; npm install vuetify, configure createVuetify and import styles. Composition API ref/reactive for state, computed for derived values, watch for side effects, onUnmounted for cleanup. v-model two-way form binding; v-if destroys subtree, v-show toggles CSS; v-for stable :key. Props down, emits up, Pinia for shared state, API client separate. Use VTextField, VSelect, VDialog, VBtn, VDataTableServer; labels and keyboard accessible. Chart.js/ECharts via isolated lifecycle. Example component expects Vuetify registered and /api/orders. Server pagination includes total.


## Implementation example

```vue
<script setup lang="ts">
import {ref,onUnmounted} from "vue";
const rows=ref<{id:number;amountMinor:number}[]>([]);
const total=ref(0), loading=ref(false), error=ref("");
const headers=[{title:"ID",key:"id"},{title:"Amount",key:"amountMinor",sortable:false}];
let active:AbortController | undefined;
async function load(options:{page:number;itemsPerPage:number}) {
  active?.abort(); const c=new AbortController(); active=c;
  loading.value=true; error.value="";
  try {
    const r=await fetch("/api/orders?"+new URLSearchParams({page:String(options.page),
      size:String(options.itemsPerPage)}),{signal:c.signal});
    if(!r.ok) throw new Error("HTTP "+r.status);
    const data=await r.json();
    if(active===c) {rows.value=data.items;total.value=data.total;}
  } catch(e) { if(!c.signal.aborted && active===c) error.value="Request failed"; }
  finally {if(active===c) loading.value=false;}
}
onUnmounted(()=>active?.abort());
</script>
<template>
  <p role="alert">{{error}}</p>
  <v-data-table-server :headers="headers" :items="rows" :items-length="total"
    :loading="loading" :items-per-page-options="[10,25,50]" @update:options="load" />
</template>
```


## Official resources

- https://vuejs.org/guide/
- https://vuetifyjs.com/en/api/v-data-table-server/
