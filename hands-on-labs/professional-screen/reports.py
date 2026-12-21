"""Bounded, in-memory report-job lab; not a durable production queue."""
from concurrent.futures import ThreadPoolExecutor
from threading import Lock
from uuid import uuid4
import io
import json
from openpyxl import Workbook


class ReportConflict(ValueError):
    """Idempotency key was reused with a different request."""


def workbook_bytes(rows):
    """Serialize only the accepted snapshot; force strings to be literal."""
    book = Workbook()
    try:
        sheet = book.active
        sheet.title = "Orders"
        sheet.append(("customer", "day", "amountMinor"))
        for row in rows:
            sheet.append((row["customer"], row["day"], row["amountMinor"]))
            sheet.cell(sheet.max_row, 1).data_type = "s"
            sheet.cell(sheet.max_row, 2).data_type = "s"
        output = io.BytesIO()
        book.save(output)
        return output.getvalue()
    finally:
        book.close()


class Reports:
    def __init__(self):
        # One bounded worker, in-memory results; no shared database connection.
        self.worker = ThreadPoolExecutor(max_workers=1)
        self.lock = Lock()
        self.jobs = {}
        self.keys = {}

    def submit(self, tenant, key, filters, snapshot):
        # Stable canonical fingerprint for the exact logical report request.
        if not isinstance(key, str) or not 1 <= len(key) <= 128:
            raise ValueError("idempotency key")
        fingerprint = json.dumps(filters, sort_keys=True, separators=(",", ":"))
        with self.lock:
            existing = self.keys.get((tenant, key))
            if existing:
                job = self.jobs[existing]
                if job["fingerprint"] != fingerprint:
                    raise ReportConflict("idempotency conflict")
                return {"id": existing, "status": job["status"]}
            # Finite lifetime capacity for this synthetic process.
            if len(self.jobs) >= 16:
                raise ValueError("report capacity")
            report_id = str(uuid4())
            self.jobs[report_id] = {
                "tenant": tenant, "fingerprint": fingerprint,
                "status": "QUEUED", "content": None,
            }
            self.keys[(tenant, key)] = report_id
        # Worker receives immutable-by-ownership copy, no DB or request handle.
        self.worker.submit(self._render, report_id, tuple(dict(row) for row in snapshot))
        return {"id": report_id, "status": "QUEUED"}

    def _render(self, report_id, snapshot):
        with self.lock:
            self.jobs[report_id]["status"] = "RUNNING"
        try:
            content = workbook_bytes(snapshot)
        except Exception:
            # Never disclose stack or source data through a report endpoint.
            with self.lock:
                self.jobs[report_id]["status"] = "FAILED"
            return
        with self.lock:
            self.jobs[report_id].update(status="READY", content=content)

    def status(self, tenant, report_id):
        with self.lock:
            job = self.jobs.get(report_id)
            if not job or job["tenant"] != tenant:
                raise LookupError("not found")
            return {"id": report_id, "status": job["status"]}

    def download(self, tenant, report_id):
        with self.lock:
            job = self.jobs.get(report_id)
            if not job or job["tenant"] != tenant:
                raise LookupError("not found")
            if job["status"] != "READY":
                raise ReportConflict("report not ready")
            return job["content"]

    def close(self):
        self.worker.shutdown(wait=True)
