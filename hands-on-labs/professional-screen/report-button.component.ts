import { Component, DestroyRef, inject, input, signal } from "@angular/core";
import {
  ReportClient,
  downloadReport,
  type ReportFilters,
} from "./report-client";

// Standalone component exposes filter input and independent report state.
@Component({
  selector: "app-report-button",
  standalone: true,
  template: `
    <button [disabled]="busy()" (click)="start()">Generate report</button>
    <button [disabled]="!busy()" (click)="stop()">Stop waiting</button>
    <output aria-live="polite">{{ status() }}</output>
  `,
})
export class ReportButtonComponent {
  filters = input.required<ReportFilters>();
  status = signal("");
  busy = signal(false);
  private active?: AbortController;
  private retry = { fingerprint: "", key: "" };

  constructor() {
    // Tie request cancellation to route/component teardown.
    inject(DestroyRef).onDestroy(() => this.active?.abort());
  }

  async start() {
    if (this.active) return;
    const fingerprint = JSON.stringify(this.filters());
    if (this.retry.fingerprint !== fingerprint || !this.retry.key) {
      this.retry = { fingerprint, key: crypto.randomUUID() };
    }
    const controller = new AbortController();
    this.active = controller;
    this.busy.set(true);
    try {
      const path = await new ReportClient().createAndWait(
        JSON.parse(fingerprint) as ReportFilters,
        this.retry.key,
        controller.signal,
        (state) => {
          if (!controller.signal.aborted) this.status.set(state);
        },
      );
      if (!controller.signal.aborted) {
        downloadReport(path);
        this.retry.key = "";
        this.status.set("Report downloaded");
      }
    } catch {
      if (!controller.signal.aborted)
        this.status.set("Report failed; retry safely");
    } finally {
      if (this.active === controller) {
        this.active = undefined;
        if (!controller.signal.aborted) this.busy.set(false);
      }
    }
  }

  // Stop local polling; no false claim that a backend task was cancelled.
  stop() {
    this.active?.abort();
    this.active = undefined;
    this.busy.set(false);
    this.status.set("Stopped waiting; server job may continue");
  }
}
