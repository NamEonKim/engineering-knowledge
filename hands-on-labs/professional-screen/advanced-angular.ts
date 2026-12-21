// Component metadata and lifecycle DI.
import {
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnInit,
  OnDestroy,
  inject,
} from "@angular/core";
// Native HTTP client and immutable params.
import { HttpClient, HttpParams } from "@angular/common/http";
// Typed form events and module.
import { FormBuilder, ReactiveFormsModule } from "@angular/forms";
// Material table directive module.
import { MatTableModule } from "@angular/material/table";
// Paginator module and event DTO.
import { MatPaginatorModule, type PageEvent } from "@angular/material/paginator";
// Sort directive and typed event.
import { MatSortModule, type Sort } from "@angular/material/sort";
// Reactive request pipeline operators.
import { catchError, debounceTime, Subject, switchMap, of } from "rxjs";
// Tie subscriptions to component lifecycle.
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
// Chart.js integration.
import { Chart, registerables } from "chart.js";
// Register chart components once.
Chart.register(...registerables);
// Grid DTO.
type Row = { id: number; customer: string; day: string; amountMinor: number };
// Daily aggregation DTO.
type Point = { day: string; count: number; amountMinor: number };
// HTTP response envelope.
type Result = { items: Row[]; total: number; series: Point[] };
// Standalone component imports and external template.
@Component({
  selector: "app-advanced-orders",
  standalone: true,
  imports: [ReactiveFormsModule, MatTableModule, MatSortModule, MatPaginatorModule],
  templateUrl: "./advanced-orders.html",
})
// Class implements page lifecycle contracts.
export class AdvancedOrdersComponent implements OnInit, AfterViewInit, OnDestroy {
  // Dependency injected HTTP client, configure provideHttpClient in bootstrap.
  private http = inject(HttpClient);
  // DestroyRef for automatic subscription cancellation.
  private destroy = inject(DestroyRef);
  // Non-nullable typed FormBuilder.
  private fb = inject(FormBuilder).nonNullable;
  // Typed reactive form controls incl multi-select string array.
  filters = this.fb.group({
    q: "",
    mode: "sql",
    customers: this.fb.control<string[]>([]),
    combo: "",
    start: "",
    end: "",
  });
  // MatPaginator zero-based and column width in px.
  page = 0;
  size = 25;
  sort = "id";
  direction = "asc";
  width = 220;
  // Explicit data and UI state fields.
  rows: Row[] = [];
  points: Point[] = [];
  total = 0;
  error = "";
  busy = false;
  detail: Row | null = null;
  // Material table displayedColumns list.
  columns = ["customer", "day", "amountMinor"];
  // Subject emits search trigger without payload.
  private reload$ = new Subject<void>();
  // Template #chart ref available after view init.
  @ViewChild("chart") canvas!: ElementRef<HTMLCanvasElement>;
  // Native detail dialog ref.
  @ViewChild("detailDialog") dialog!: ElementRef<HTMLDialogElement>;
  // Chart instance owned by this component.
  private chart?: Chart<"bar", number[], string>;
  // Page entry hook runs once.
  ngOnInit() {
    // Reactive form individual change emits, reset paging and trigger search.
    this.filters.valueChanges.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      this.page = 0;
      this.reload();
    });
    // Debounce then cancel prior HTTP observable on newer request.
    this.reload$
      .pipe(
        debounceTime(300),
        switchMap(() => {
          // Set loading and clear error.
          this.busy = true;
          this.error = "";
          // Typed form values incl multi array.
          const f = this.filters.getRawValue();
          // HttpParams is immutable; capture returned instances; convert page index.
          let params = new HttpParams()
            .set("q", f.q)
            .set("mode", f.mode)
            .set("start", f.start)
            .set("end", f.end)
            .set("page", this.page + 1)
            .set("size", this.size)
            .set("sort", this.sort)
            .set("direction", this.direction);
          // Repeat multiselect keys.
          for (const c of f.customers) params = params.append("customer", c);
          // Combobox value adds filter.
          if (f.combo) params = params.append("customer", f.combo);
          // Typed GET and per-request error recovery preserves outer stream.
          return this.http.get<Result>("/api/search", { params }).pipe(
            catchError(() => {
              this.error = "Search unavailable";
              return of({ items: [], total: 0, series: [] });
            }),
          );
          // Only latest result updates table/dashboard; teardown on destroy.
        }),
        takeUntilDestroyed(this.destroy),
      )
      .subscribe((data) => {
        this.rows = data.items;
        this.total = data.total;
        this.points = data.series;
        this.busy = false;
        this.draw();
      });
    // Initial query trigger.
    this.reload();
    // End init.
  }
  // DOM mount hook, chart canvas ready.
  ngAfterViewInit() {
    // Chart click patches calendar form, triggers query.
    this.chart = new Chart(this.canvas.nativeElement, {
      type: "bar",
      data: { labels: [], datasets: [{ label: "Orders", data: [] }] },
      options: {
        onClick: (_, elements) => {
          const p = this.points[elements[0]?.index];
          if (p) this.filters.patchValue({ start: p.day, end: p.day });
        },
      },
    });
    // Render data already returned before view init.
    this.draw();
    // End view init.
  }
  // Destroy chart; RxJS subscriptions automatically disposed.
  ngOnDestroy() {
    this.chart?.destroy();
  }
  // Search button handler emits request trigger.
  reload() {
    this.reload$.next();
  }
  // Reset all form controls and paging.
  reset() {
    this.filters.reset();
    this.page = 0;
    this.reload();
  }
  // Paginator pageIndex/pageSize typed parameters.
  onPage(event: PageEvent) {
    this.page = event.pageIndex;
    this.size = event.pageSize;
    this.reload();
  }
  // MatSort active/direction; empty direction uses default.
  onSort(event: Sort) {
    this.sort = event.active || "id";
    this.direction = event.direction || "asc";
    this.page = 0;
    this.reload();
  }
  // Column width numeric clamp.
  onResize(px: number) {
    this.width = Math.max(80, Math.min(600, px));
  }
  // Scroll metrics; use rAF throttle for heavy logic.
  onScroll(event: Event) {
    const e = event.currentTarget as HTMLElement;
    e.dataset.pos = e.scrollLeft + "," + e.scrollTop;
  }
  // Detail typed HTTP, modal and destroy cancellation; add switchMap for rapid clicks.
  open(id: number) {
    this.http
      .get<Row>("/api/orders/" + id)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (r) => {
          this.detail = r;
          if (!this.dialog.nativeElement.open) this.dialog.nativeElement.showModal();
        },
        error: () => (this.error = "Detail unavailable"),
      });
  }
  // Update chart labels/data without animation; aggregate API source.
  private draw() {
    if (!this.chart) return;
    this.chart.data.labels = this.points.map((p) => p.day);
    this.chart.data.datasets[0].data = this.points.map((p) => p.count);
    this.chart.update("none");
  }
  // End component class.
}
