# Vue 3 Professional — 업무 화면 구현

[English](02-screen-implementation.md)

npm create vue@latest로 설치, TS/Router/test 선택; npm install vuetify, createVuetify 등록·styles import. Composition API ref/reactive 상태, computed 파생값, watch 부수효과, onUnmounted 정리. v-model 양방향, v-if 하위 제거/v-show CSS, v-for 안정 :key. props 하향/emits 상향, Pinia 공유 상태, API 클라이언트 분리. VTextField/VSelect/VDialog/VBtn/VDataTableServer 라벨·키보드 지원. Chart.js/ECharts 독립 생명주기. 예제는 Vuetify 등록 및 /api/orders 필요. 서버 페이징 total 포함.


## 구현 예제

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


## 공식 자료

- https://vuejs.org/guide/
- https://vuetifyjs.com/en/api/v-data-table-server/
