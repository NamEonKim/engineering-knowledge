// Component decorator, DOM handle, lifecycle interfaces.
import { Component, ElementRef, ViewChild, OnInit, OnDestroy } from "@angular/core";
// ngModel two-way binding directive module.
import { FormsModule } from "@angular/forms";
// Import shared API and DTOs.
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
// Standalone component imports forms; stylesheet relative path; inline template literal starts.
@Component({
  selector: "app-orders",
  standalone: true,
  imports: [FormsModule],
  styleUrls: ["../../shared/styles/grid.css"],
  template: ` <!-- Feature root and toolbar. -->
    <section class="order-screen">
      <h2>Orders</h2>
      <div class="order-toolbar">
        <!-- One-way model plus change event emits updated string. -->
        <label>Search<input [ngModel]="filters.q" (ngModelChange)="search($event)" /></label>
        <!-- ngValue numeric options, no unintended string conversion. -->
        <label
          >Size<select [ngModel]="filters.size" (ngModelChange)="setSize($event)">
            <option [ngValue]="10">10</option>
            <option [ngValue]="25">25</option>
            <option [ngValue]="50">50</option>
          </select></label
        >
        <!-- Two-way width model, export handler. -->
        <label>Width<input type="range" min="80" max="600" [(ngModel)]="width" /></label
        ><button (click)="download(true)">Export XLSX</button>
        <!-- File change events and doc availability guard. -->
        <label>Excel<input type="file" accept=".xlsx" (change)="files($event, true)" /></label
        ><label
          >Document<input
            type="file"
            accept=".png,.txt"
            (change)="files($event, false)" /></label
        ><button [disabled]="!doc" (click)="download(false)">Download</button>
      </div>
      <!-- Angular escaped interpolation and statuses. -->
      <p role="status">{{ loading ? "Loading" : notice }}</p>
      <p role="alert" class="order-error">{{ error }}</p>
      <!-- Style binding width.px sets numeric width, shared scroll. -->
      <div class="order-scroll">
        <table class="order-table">
          <colgroup>
            <col style="width:90px" />
            <col [style.width.px]="width" />
            <col style="width:150px" />
            <col style="width:150px" />
            <col style="width:100px" />
          </colgroup>
          <!-- Sort event and header resize pointer. -->
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">
                <button (click)="sort()">Customer</button
                ><span
                  class="order-resize"
                  aria-hidden="true"
                  (pointerdown)="resize($event)"
                ></span>
              </th>
              <th scope="col">Day</th>
              <th scope="col">Amount</th>
              <th scope="col">Detail</th>
            </tr>
          </thead>
          <!-- Angular 17+ @for with identity tracking; escaped data values. -->
          <tbody>
            @for (row of rows; track row.id) {
              <tr>
                <td>{{ row.id }}</td>
                <td [title]="row.customer">{{ row.customer }}</td>
                <td>{{ row.day }}</td>
                <td>{{ row.amountMinor }}</td>
                <td><button (click)="show(row.id)">Open</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <!-- Property disabled binding and computed last page getter. -->
      <div class="order-pages">
        <button [disabled]="filters.page <= 1 || loading" (click)="page(-1)">Previous</button
        ><span>{{ filters.page }} / {{ lastPage }}</span
        ><button [disabled]="filters.page * filters.size >= total || loading" (click)="page(1)">
          Next
        </button>
      </div>
      <!-- Template ref for dialog, conditional detail, native popup close. -->
      <dialog #dialog class="order-detail" (close)="detail = null">
        <h3>Order detail</h3>
        @if (detail) {
          <p>{{ detail.customer }} — {{ detail.amountMinor }}</p>
        }
        <form method="dialog"><button>Close</button></form>
      </dialog>
    </section>`,
})
// Component implements lifecycle interfaces.
export class OrdersComponent implements OnInit, OnDestroy {
  // Typed state, explicit defaults, no global mutation.
  filters: Filters = { ...initialFilters };
  rows: Order[] = [];
  total = 0;
  loading = false;
  error = "";
  notice = "";
  width = 220;
  doc = "";
  detail: Order | null = null;
  // Query template reference; initialized after view; clicked only after rendered.
  @ViewChild("dialog") dialog!: ElementRef<HTMLDialogElement>;
  // Latest request and timer lifecycle private fields.
  private request?: AbortController;
  private detailRequest?: AbortController;
  private timer?: ReturnType<typeof setTimeout>;
  // Getter computes count for template.
  get lastPage() {
    return Math.max(1, Math.ceil(this.total / this.filters.size));
  }
  // Initial data request on component init.
  ngOnInit() {
    this.load();
  }
  // Cleanup timer and in-flight requests.
  ngOnDestroy() {
    clearTimeout(this.timer);
    this.request?.abort();
    this.detailRequest?.abort();
  }
  // Update filter, reset page, reload.
  search(q: string) {
    this.filters = { ...this.filters, q, page: 1 };
    this.load();
  }
  // Typed page size change.
  setSize(size: number) {
    this.filters = { ...this.filters, size, page: 1 };
    this.load();
  }
  // Relative page navigation.
  page(delta: number) {
    this.filters = { ...this.filters, page: this.filters.page + delta };
    this.load();
  }
  // Stable allowed sort and direction toggle.
  sort() {
    const f = this.filters;
    this.filters = {
      ...f,
      sort: "customer",
      direction: f.sort === "customer" && f.direction === "asc" ? "desc" : "asc",
      page: 1,
    };
    this.load();
  }
  // Pointer callback writes pixel width.
  resize(e: PointerEvent) {
    beginResize(e, (n) => (this.width = n), this.width);
  }
  // Debounce and cancel previous query; prevent stale results; update UI in default zone-based Angular.
  load() {
    clearTimeout(this.timer);
    this.request?.abort();
    const c = new AbortController();
    this.request = c;
    this.loading = true;
    this.error = "";
    this.timer = setTimeout(async () => {
      try {
        const p = await getPage(this.filters, c.signal);
        if (!c.signal.aborted) {
          this.rows = p.items;
          this.total = p.total;
        }
      } catch {
        if (!c.signal.aborted) {
          this.error = "Load failed";
          this.rows = [];
          this.total = 0;
        }
      } finally {
        if (!c.signal.aborted) this.loading = false;
      }
    }, 250);
  }
  // Fetch authorized detail; latest request wins; native dialog.
  async show(id: number) {
    this.detailRequest?.abort();
    const c = new AbortController();
    this.detailRequest = c;
    try {
      const item = await getDetail(id, c.signal);
      if (!c.signal.aborted) {
        this.detail = item;
        if (!this.dialog.nativeElement.open) this.dialog.nativeElement.showModal();
      }
    } catch {
      if (!c.signal.aborted) this.error = "Detail failed";
    }
  }
  // Multipart import/upload, handle progress, refresh after success.
  async files(e: Event, excel: boolean) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      if (excel) {
        const r = await importXlsx(file);
        this.notice = "Imported " + r.imported;
        this.load();
      } else {
        const r = await uploadFile(file, undefined, (n) => (this.notice = "Upload " + n + "%"));
        this.doc = r.id;
        this.notice = r.status;
      }
    } catch {
      this.error = "Upload failed";
    }
  }
  // Export filtered XLSX / object download using common module.
  async download(excel: boolean) {
    try {
      if (excel) await exportXlsx(this.filters);
      else await downloadFile(this.doc);
    } catch {
      this.error = "Download failed";
    }
  }
  // End component.
}
