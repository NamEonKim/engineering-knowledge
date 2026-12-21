import { useEffect, useRef, useState } from "react";
import {
  ReportClient,
  downloadReport,
  type ReportFilters,
} from "./report-client";

// Component receives the current filter snapshot; never gets tenant credentials.
export function ReportButton({ filters }: { filters: ReportFilters }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  // Mutable request and retry identity do not trigger extra renders.
  const active = useRef<AbortController | null>(null);
  const retry = useRef({ fingerprint: "", key: "" });
  // Unmount stops only local waiting/network, not the accepted server job.
  useEffect(() => () => active.current?.abort(), []);

  async function start() {
    if (active.current) return;
    // Deeply copy JSON DTO before async work; later form edits are separate.
    const fingerprint = JSON.stringify(filters);
    if (retry.current.fingerprint !== fingerprint || !retry.current.key) {
      retry.current = { fingerprint, key: crypto.randomUUID() };
    }
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    try {
      const path = await new ReportClient().createAndWait(
        JSON.parse(fingerprint) as ReportFilters,
        retry.current.key,
        controller.signal,
        (state) => {
          if (!controller.signal.aborted) setStatus(state);
        },
      );
      if (!controller.signal.aborted) {
        downloadReport(path);
        retry.current.key = "";
        setStatus("Report downloaded");
      }
    } catch {
      if (!controller.signal.aborted) setStatus("Report failed; retry safely");
    } finally {
      if (active.current === controller) {
        active.current = null;
        if (!controller.signal.aborted) setBusy(false);
      }
    }
  }

  // Ref reset permits a later retry with the same key after explicit cancel.
  function stop() {
    active.current?.abort();
    active.current = null;
    setBusy(false);
    setStatus("Stopped waiting; server job may continue");
  }

  return (
    <section>
      {/* Separate report busy state from grid loading. */}
      <button disabled={busy} onClick={() => void start()}>
        Generate report
      </button>
      <button disabled={!busy} onClick={stop}>
        Stop waiting
      </button>
      <output aria-live="polite">{status}</output>
    </section>
  );
}
