// Composition API state/watch lifecycle.
import { ref, watch, onMounted, onUnmounted } from "vue";
// Axios client.
import axios from "axios";
// Chart namespace import; use modular imports for smaller bundle.
import * as echarts from "echarts";
// Response row type.
type Row = { id: number; customer: string; day: string; amountMinor: number };
// Aggregate chart DTO.
type Point = { day: string; count: number; amountMinor: number };
// Composable owns screen state and returns binding functions.
export function useAdvancedOrders() {
  // Input, combo, engine and calendars as reactive refs.
  const q = ref(""),
    mode = ref("sql"),
    combo = ref(""),
    start = ref(""),
    end = ref("");
  // Multi select array and one-based page state.
  const customers = ref<string[]>([]),
    page = ref(1),
    size = ref(25),
    sort = ref("id"),
    direction = ref("asc");
  // Grid and chart result refs.
  const rows = ref<Row[]>([]),
    points = ref<Point[]>([]),
    total = ref(0),
    loading = ref(false),
    error = ref("");
  // Column width, chart DOM ref and detail popup.
  const width = ref(220),
    chartElement = ref<HTMLDivElement | null>(null),
    detail = ref<Row | null>(null),
    dialog = ref<HTMLDialogElement | null>(null);
  // Store non-reactive third-party instances.
  let chart: echarts.ECharts | undefined, observer: ResizeObserver | undefined;
  // Detail request lifetime.
  let detailRequest: AbortController | undefined;
  // Custom control update resets page.
  function changeFilter() {
    page.value = 1;
  }
  // Vuetify update:options event payload.
  function pageOptions(o: {
    page: number;
    itemsPerPage: number;
    sortBy: { key: string; order: string }[];
  }) {
    // One-based page and page size.
    page.value = o.page;
    size.value = o.itemsPerPage;
    // Only allow approved sort fields on backend.
    sort.value = o.sortBy[0]?.key ?? "id";
    direction.value = o.sortBy[0]?.order ?? "asc";
    // End grid options method.
  }
  // Clamp numeric width from slider/pointer.
  function resizeColumn(value: number) {
    width.value = Math.max(80, Math.min(600, value));
  }
  // Read horizontal/vertical coordinates; throttle in large lists.
  function scroll(e: Event) {
    const el = e.currentTarget as HTMLElement;
    el.dataset.pos = el.scrollLeft + "," + el.scrollTop;
  }
  // Detail by stable row ID, modal native open and stale guard.
  async function open(id: number) {
    detailRequest?.abort();
    const c = new AbortController();
    detailRequest = c;
    try {
      const { data } = await axios.get("/api/orders/" + id, { signal: c.signal });
      if (!c.signal.aborted) {
        detail.value = data;
        if (!dialog.value?.open) dialog.value?.showModal();
      }
    } catch {
      if (!c.signal.aborted) error.value = "Detail failed";
    }
  }
  // Explicit search button can refresh unchanged filters.
  const refresh = ref(0);
  function reload() {
    refresh.value++;
  }
  // Watch all filters and refresh counter; cleanup per invocation.
  watch(
    [q, mode, combo, start, end, customers, page, size, sort, direction, refresh],
    (_, __, onCleanup) => {
      // New request and loading state.
      const c = new AbortController();
      loading.value = true;
      error.value = "";
      // Debounce changes including typing.
      const t = setTimeout(async () => {
        // Convert reactive ref values to encoded query.
        const p = new URLSearchParams({
          q: q.value,
          mode: mode.value,
          start: start.value,
          end: end.value,
          page: String(page.value),
          size: String(size.value),
          sort: sort.value,
          direction: direction.value,
        });
        // Repeated multi values and combo.
        customers.value.forEach((v) => p.append("customer", v));
        if (combo.value) p.append("customer", combo.value);
        // Axios result, stale guard and independent state.
        try {
          const { data } = await axios.get("/api/search", {
            params: p,
            signal: c.signal,
            timeout: 15000,
          });
          if (!c.signal.aborted) {
            rows.value = data.items;
            total.value = data.total;
            points.value = data.series;
          }
        } catch {
          if (!c.signal.aborted) error.value = "Search unavailable";
        } finally {
          if (!c.signal.aborted) loading.value = false;
        }
        // Delay ms.
      }, 300);
      // Cancel old watch request.
      onCleanup(() => {
        clearTimeout(t);
        c.abort();
      });
      // Page entry executes once.
    },
    { immediate: true },
  );
  // ECharts updates axis/series using full aggregate.
  function draw() {
    chart?.setOption({
      xAxis: { type: "category", data: points.value.map((p) => p.day) },
      yAxis: { type: "value" },
      series: [{ type: "bar", data: points.value.map((p) => p.count) }],
    });
  }
  // Initialize canvas after template ref is ready.
  onMounted(() => {
    // Guard missing element.
    if (!chartElement.value) return;
    // Create chart on sized div.
    chart = echarts.init(chartElement.value);
    // Chart click date drill-down.
    chart.on("click", (event) => {
      const day = String(event.name);
      if (day) {
        start.value = day;
        end.value = day;
        changeFilter();
      }
    });
    // Resize chart with container and draw first data.
    observer = new ResizeObserver(() => chart?.resize());
    observer.observe(chartElement.value);
    draw();
    // End mount hook.
  });
  // Update chart after data change.
  watch(points, draw);
  // Unmount releases observer/chart/detail request.
  onUnmounted(() => {
    observer?.disconnect();
    chart?.dispose();
    detailRequest?.abort();
  });
  // Reset multi/combobox/calendar filters.
  function reset() {
    q.value = "";
    combo.value = "";
    customers.value = [];
    start.value = "";
    end.value = "";
    changeFilter();
  }
  // Expose state and event methods to SFC template.
  return {
    q,
    mode,
    combo,
    start,
    end,
    customers,
    page,
    size,
    rows,
    points,
    total,
    loading,
    error,
    width,
    chartElement,
    detail,
    dialog,
    changeFilter,
    pageOptions,
    resizeColumn,
    scroll,
    open,
    reload,
    reset,
  };
  // End composable.
}
