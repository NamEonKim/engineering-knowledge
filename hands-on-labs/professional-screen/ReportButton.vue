<script setup lang="ts">
import { onUnmounted, ref } from "vue";
import {
  ReportClient,
  downloadReport,
  type ReportFilters,
} from "./report-client";

// Parent passes reactive filters; snapshot on click to avoid mid-job edits.
const props = defineProps<{ filters: ReportFilters }>();
const status = ref("");
const busy = ref(false);
let active: AbortController | undefined;
let retry = { fingerprint: "", key: "" };

// Dispose network request when the route/component is removed.
onUnmounted(() => active?.abort());

async function start() {
  if (active) return;
  const fingerprint = JSON.stringify(props.filters);
  if (retry.fingerprint !== fingerprint || !retry.key) {
    retry = { fingerprint, key: crypto.randomUUID() };
  }
  const controller = new AbortController();
  active = controller;
  busy.value = true;
  try {
    const path = await new ReportClient().createAndWait(
      JSON.parse(fingerprint) as ReportFilters,
      retry.key,
      controller.signal,
      (state) => {
        if (!controller.signal.aborted) status.value = state;
      },
    );
    if (!controller.signal.aborted) {
      downloadReport(path);
      retry.key = "";
      status.value = "Report downloaded";
    }
  } catch {
    if (!controller.signal.aborted)
      status.value = "Report failed; retry safely";
  } finally {
    if (active === controller) {
      active = undefined;
      if (!controller.signal.aborted) busy.value = false;
    }
  }
}
// User cancellation stops polling; retry key survives.
function stop() {
  active?.abort();
  active = undefined;
  busy.value = false;
  status.value = "Stopped waiting; server job may continue";
}
</script>

<template>
  <!-- Vue template events bind to named methods; refs unwrap in templates. -->
  <section>
    <button :disabled="busy" @click="start">Generate report</button>
    <button :disabled="!busy" @click="stop">Stop waiting</button>
    <output aria-live="polite">{{ status }}</output>
  </section>
</template>
