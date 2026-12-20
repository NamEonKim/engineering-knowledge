"""Synthetic SQLite screen repository; no public service or real document scanning."""
import csv
import hashlib
import io
import sqlite3

class ScreenStore:
    def __init__(self):
        self.db = sqlite3.connect(":memory:")
        self.db.executescript("""
        CREATE TABLE orders(id INTEGER PRIMARY KEY, tenant TEXT NOT NULL,
          day TEXT NOT NULL, amount_minor INTEGER NOT NULL);
        CREATE INDEX order_tenant_day ON orders(tenant,day,id);
        CREATE TABLE docs(id INTEGER PRIMARY KEY, tenant TEXT NOT NULL,
          request_key TEXT NOT NULL, digest TEXT NOT NULL, content BLOB NOT NULL,
          status TEXT NOT NULL, UNIQUE(tenant,request_key));
        """)
        self.db.executemany("INSERT INTO orders VALUES(?,?,?,?)",
                            [(1,"a","2026-01-01",100),(2,"a","2026-01-01",200),
                             (3,"a","2026-01-02",400),(4,"b","2026-01-01",999)])
        self.db.commit()

    def grid(self, tenant, page=1, size=25, sort="day", direction="desc"):
        if not 1 <= size <= 100 or page < 1 or page > 10000:
            raise ValueError("invalid page")
        if sort not in {"day","id","amount_minor"} or direction not in {"asc","desc"}:
            raise ValueError("invalid sort")
        with self.db:
            total = self.db.execute("SELECT COUNT(*) FROM orders WHERE tenant=?",(tenant,)).fetchone()[0]
            items = self.db.execute(
                f"SELECT id,day,amount_minor FROM orders WHERE tenant=? ORDER BY {sort} {direction},id {direction} LIMIT ? OFFSET ?",
                (tenant,size,(page-1)*size)).fetchall()
        return {"items":[dict(zip(("id","day","amountMinor"),r)) for r in items],"total":total}

    def summary(self, tenant, start, end):
        return self.db.execute("""
        SELECT day,COUNT(*),SUM(amount_minor) FROM orders
        WHERE tenant=? AND day>=? AND day<? GROUP BY day ORDER BY day
        """,(tenant,start,end)).fetchall()

    def upload(self, tenant, key, data):
        if not data or len(data)>1024 or not key:
            raise ValueError("invalid lab document")
        digest=hashlib.sha256(data).hexdigest()
        with self.db:
            old=self.db.execute("SELECT id,digest FROM docs WHERE tenant=? AND request_key=?",
                                (tenant,key)).fetchone()
            if old:
                if old[1]!=digest: raise ValueError("idempotency conflict")
                return old[0]
            return self.db.execute("INSERT INTO docs(tenant,request_key,digest,content,status) VALUES(?,?,?,?,?)",
                                   (tenant,key,digest,data,"QUARANTINED")).lastrowid

    def simulate_scan_pass(self, tenant, doc_id):
        # Synthetic test only. Production must use a real restricted scanning worker.
        with self.db:
            self.db.execute("UPDATE docs SET status='READY' WHERE tenant=? AND id=? AND status='QUARANTINED'",
                            (tenant,doc_id))

    def download(self, tenant, doc_id):
        row=self.db.execute("SELECT digest,content FROM docs WHERE tenant=? AND id=? AND status='READY'",
                            (tenant,doc_id)).fetchone()
        if not row: raise LookupError("not available")
        if hashlib.sha256(row[1]).hexdigest()!=row[0]: raise ValueError("checksum mismatch")
        return row[1]

    def report(self, tenant, start, end):
        buf=io.StringIO(newline="")
        writer=csv.writer(buf)
        writer.writerow(("day","count","amountMinor"))
        writer.writerows(self.summary(tenant,start,end))
        return buf.getvalue()
