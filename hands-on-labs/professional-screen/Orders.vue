<!-- Composition API compiler macro, TS setup script. -->
<script setup lang="ts">
// Reactive refs, watcher, lifecycle cleanup.
import { ref, watch, onUnmounted } from "vue";
// Import shared API functions and types.
import {
  getPage,
  getDetail,
  uploadFile,
  downloadFile,
  exportXlsx,
  importXlsx,
  beginResize,
  initialFilters,
  type Filters,
  type Order,
} from "../../shared/api/screenApi";
// Scoped shared CSS selectors loaded once by bundler.
import "../../shared/styles/grid.css";
// Reactive filter object, row list and group count; .value in script.
const filters = ref<Filters>({ ...initialFilters });
const rows = ref<Order[]>([]);
const total = ref(0);
// State for status, file id, width and refresh.
const loading = ref(false),
  error = ref(""),
  notice = ref(""),
  doc = ref(""),
  width = ref(220),
  reload = ref(0);
// Typed detail and template DOM ref; latest controller retained non-reactively.
const detail = ref<Order | null>(null),
  dialog = ref<HTMLDialogElement | null>(null);
let detailRequest: AbortController | undefined;
// Watch filter reference and refresh signal; replace object rather than mutate.
watch(
  [filters, reload],
  (_new, _old, onCleanup) => {
    // Allocate request lifecycle and busy flag.
    const c = new AbortController();
    loading.value = true;
    error.value = "";
    // Debounced async request; cancellation suppresses stale data/error.
    const t = setTimeout(async () => {
      try {
        const p = await getPage(filters.value, c.signal);
        if (!c.signal.aborted) {
          rows.value = p.items;
          total.value = p.total;
        }
      } catch {
        if (!c.signal.aborted) {
          error.value = "Load failed";
          rows.value = [];
          total.value = 0;
        }
      } finally {
        if (!c.signal.aborted) loading.value = false;
      }
    }, 250);
    // Invalidate timer and request on watcher rerun or unmount.
    onCleanup(() => {
      clearTimeout(t);
      c.abort();
    });
    // Fetch first page on setup.
  },
  { immediate: true },
);
// Cancel detail request on component disposal.
onUnmounted(() => detailRequest?.abort());
// Typed input event, reset paging and replace reactive object.
function search(e: Event) {
  filters.value = { ...filters.value, q: (e.target as HTMLInputElement).value, page: 1 };
}
// Select values strings, coerce known options.
function changeSize(e: Event) {
  filters.value = {
    ...filters.value,
    size: Number((e.target as HTMLSelectElement).value),
    page: 1,
  };
}
// Server sort, toggle direction and reset page.
function sort() {
  const f = filters.value;
  filters.value = {
    ...f,
    sort: "customer",
    direction: f.sort === "customer" && f.direction === "asc" ? "desc" : "asc",
    page: 1,
  };
}
// Relative page navigation, UI buttons enforce bounds.
function page(delta: number) {
  filters.value = { ...filters.value, page: filters.value.page + delta };
}
// Authorized detail API, abort previous, show native modal.
async function show(id: number) {
  detailRequest?.abort();
  const c = new AbortController();
  detailRequest = c;
  try {
    const x = await getDetail(id, c.signal);
    if (!c.signal.aborted) {
      detail.value = x;
      if (!dialog.value?.open) dialog.value?.showModal();
    }
  } catch {
    if (!c.signal.aborted) error.value = "Detail failed";
  }
}
// Read FileList safely, shared import/upload callbacks, refresh only after commit.
async function files(e: Event, excel: boolean) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  try {
    if (excel) {
      const r = await importXlsx(file);
      notice.value = "Imported " + r.imported;
      reload.value++;
    } else {
      const r = await uploadFile(file, undefined, (n) => (notice.value = "Upload " + n + "%"));
      doc.value = r.id;
      notice.value = r.status;
    }
  } catch {
    error.value = "Upload failed";
  }
}
// Handle download errors in UI.
async function download(excel: boolean) {
  try {
    if (excel) await exportXlsx(filters.value);
    else await downloadFile(doc.value);
  } catch {
    error.value = "Download failed";
  }
}
// Pointer helper updates reactive width.
function resize(e: PointerEvent) {
  beginResize(e, (n) => (width.value = n), width.value);
}
</script>
<!-- End setup script. -->
<!-- Declarative template with automatic ref unwrapping. -->
<template>
  <!-- Shared layout root and toolbar. -->
  <section class="order-screen">
    <h2>Orders</h2>
    <div class="order-toolbar">
      <!-- Value binding, event handler, v-for stable option key. -->
      <label>Search<input :value="filters.q" @input="search" /></label
      ><label
        >Size<select :value="filters.size" @change="changeSize">
          <option v-for="n in [10, 25, 50]" :key="n">{{ n }}</option>
        </select></label
      >
      <!-- v-model.number width conversion and export event. -->
      <label>Width<input type="range" min="80" max="600" v-model.number="width" /></label
      ><button @click="download(true)">Export XLSX</button>
      <!-- Upload inputs and doc download enabled by id. -->
      <label>Excel<input type="file" accept=".xlsx" @change="files($event, true)" /></label
      ><label
        >Document<input type="file" accept=".png,.txt" @change="files($event, false)" /></label
      ><button :disabled="!doc" @click="download(false)">Download</button>
    </div>
    <!-- Interpolation escapes text, screen-reader statuses. -->
    <p role="status">{{ loading ? "Loading" : notice }}</p>
    <p role="alert" class="order-error">{{ error }}</p>
    <!-- Colgroup dynamic width and scroll wrapper. -->
    <div class="order-scroll">
      <table class="order-table">
        <colgroup>
          <col style="width: 90px" />
          <col :style="{ width: width + 'px' }" />
          <col style="width: 150px" />
          <col style="width: 150px" />
          <col style="width: 100px" />
        </colgroup>
        <!-- Sort button and pointer drag handle, accessible column label. -->
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">
              <button @click="sort">Customer</button
              ><span class="order-resize" aria-hidden="true" @pointerdown="resize"></span>
            </th>
            <th scope="col">Day</th>
            <th scope="col">Amount</th>
            <th scope="col">Detail</th>
          </tr>
        </thead>
        <!-- Stable row key, text interpolation, detail API id. -->
        <tbody>
          <tr v-for="row in rows" :key="row.id">
            <td>{{ row.id }}</td>
            <td :title="row.customer">{{ row.customer }}</td>
            <td>{{ row.day }}</td>
            <td>{{ row.amountMinor }}</td>
            <td><button @click="show(row.id)">Open</button></td>
          </tr>
        </tbody>
      </table>
    </div>
    <!-- Paging buttons use server total and page size. -->
    <div class="order-pages">
      <button :disabled="filters.page <= 1 || loading" @click="page(-1)">Previous</button
      ><span>{{ filters.page }} / {{ Math.max(1, Math.ceil(total / filters.size)) }}</span
      ><button :disabled="filters.page * filters.size >= total || loading" @click="page(1)">
        Next
      </button>
    </div>
    <!-- Native modal, v-if detail, Escape/close without HTTP submit. -->
    <dialog ref="dialog" class="order-detail" @close="detail = null">
      <h3>Details</h3>
      <p v-if="detail">{{ detail.customer }} — {{ detail.amountMinor }}</p>
      <form method="dialog"><button>Close</button></form>
    </dialog>
  </section>
  <!-- End template. -->
</template>
