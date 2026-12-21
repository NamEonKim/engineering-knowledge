"""Loopback-only synthetic screen API. Fixed demo tenant; no real authentication or malware scan."""
import hashlib
import io
import json
import re
import sqlite3
import tempfile
import uuid
import zipfile
from datetime import date
from email import policy
from email.parser import BytesParser
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from openpyxl import Workbook, load_workbook
from reports import Reports, ReportConflict

MAX_FILE = 1024 * 1024
HEADERS = ("customer", "day", "amountMinor")
XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"

class Store:
    def __init__(self, directory):
        self.root = Path(directory)
        self.reports = Reports()
        self.db = sqlite3.connect(":memory:")
        self.db.executescript("""
        CREATE TABLE orders(id INTEGER PRIMARY KEY, tenant TEXT NOT NULL,
          customer TEXT NOT NULL, day TEXT NOT NULL, amount_minor INTEGER NOT NULL);
        CREATE TABLE documents(id TEXT PRIMARY KEY, tenant TEXT NOT NULL,
          filename TEXT NOT NULL, checksum TEXT NOT NULL, status TEXT NOT NULL);
        """)
        self.db.executemany("INSERT INTO orders(tenant,customer,day,amount_minor) VALUES(?,?,?,?)",
            [("a","Kim","2026-01-01",100),("a","Lee","2026-01-02",200),("b","Private","2026-01-01",999)])
        self.db.commit()

    def search(self, tenant, q="", sort="id", direction="asc", page=1, size=25, all_rows=False):
        fields = {"id":"id","customer":"customer","day":"day","amountMinor":"amount_minor"}
        if sort not in fields or direction not in {"asc","desc"} or not 1<=page<=10000 or not 1<=size<=100 or len(q)>100:
            raise ValueError("invalid query")
        where = "tenant=? AND instr(lower(customer),lower(?))>0" if q else "tenant=?"
        args = (tenant,q) if q else (tenant,)
        total = self.db.execute(f"SELECT count(*) FROM orders WHERE {where}",args).fetchone()[0]
        if all_rows and total>1000: raise ValueError("export limit")
        sql = f"SELECT id,customer,day,amount_minor FROM orders WHERE {where} ORDER BY {fields[sort]} {direction},id ASC LIMIT ? OFFSET ?"
        rows = self.db.execute(sql,(*args,1000 if all_rows else size,0 if all_rows else (page-1)*size)).fetchall()
        return {"items":[dict(zip(("id",*HEADERS),r)) for r in rows],"total":total}

    def advanced_search(self,tenant,q="",customers=(),start="",end="",page=1,size=25,sort="id",direction="asc",mode="sql",all_rows=False):
        """One filtered snapshot for rows and daily dashboard aggregates."""
        fields={"id":"id","customer":"customer","day":"day","amountMinor":"amount_minor"}
        if mode not in ("sql","elastic","vector","hybrid") or len(q)>100 or not 1<=page<=10000 or not 1<=size<=100:
            raise ValueError("query")
        if sort not in fields or direction not in ("asc","desc") or len(customers)>20 or any(not 1<=len(c)<=100 for c in customers):
            raise ValueError("filters")
        for value in (start,end):
            if value and date.fromisoformat(value).isoformat()!=value:raise ValueError("date")
        if start and end and start>end:raise ValueError("date range")
        if mode!="sql":raise NotImplementedError("search engine not configured")
        conditions=["tenant=?"];args=[tenant]
        if q:conditions.append("instr(lower(customer),lower(?))>0");args.append(q)
        if customers:
            conditions.append("customer IN ("+",".join("?" for _ in customers)+")");args.extend(customers)
        if start:conditions.append("day>=?");args.append(start)
        if end:conditions.append("day<=?");args.append(end)
        where=" AND ".join(conditions)
        total=self.db.execute(f"SELECT count(*) FROM orders WHERE {where}",args).fetchone()[0]
        if all_rows and total > 1000:
            raise ValueError("report limit")
        limit, offset = (1000, 0) if all_rows else (size, (page - 1) * size)
        items=self.db.execute(f"SELECT id,customer,day,amount_minor FROM orders WHERE {where} ORDER BY {fields[sort]} {direction},id ASC LIMIT ? OFFSET ?",(*args,limit,offset)).fetchall()
        points=self.db.execute(f"SELECT day,count(*),sum(amount_minor) FROM orders WHERE {where} GROUP BY day ORDER BY day LIMIT 367",args).fetchall()
        if len(points)>366:raise ValueError("dashboard range exceeds 366 buckets")
        return {"items":[dict(zip(("id",*HEADERS),r)) for r in items],"total":total,
                "series":[dict(zip(("day","count","amountMinor"),r)) for r in points],"mode":"sql"}

    def create_report(self, tenant, key, body):
        # Whitelist request keys and allow only the implemented format.
        if not isinstance(body, dict) or set(body) - {
            "format", "q", "customers", "start", "end", "sort", "direction"
        } or body.get("format") != "XLSX":
            raise ValueError("report format or filters")
        filters = {k: body.get(k, default) for k, default in (
            ("q", ""), ("start", ""), ("end", ""), ("sort", "id"), ("direction", "asc")
        )}
        if any(not isinstance(value, str) for value in filters.values()):
            raise ValueError("report filter types")
        customers = body.get("customers", [])
        if not isinstance(customers, list) or any(not isinstance(c, str) for c in customers):
            raise ValueError("customers")
        filters["customers"] = tuple(customers)
        # Capture all matching authorized rows, never only the visible page.
        result = self.advanced_search(tenant, **filters, all_rows=True)
        return self.reports.submit(tenant, key, filters, result["items"])

    def detail(self,tenant,order_id):
        row=self.db.execute("SELECT id,customer,day,amount_minor FROM orders WHERE tenant=? AND id=?",(tenant,order_id)).fetchone()
        if not row:raise LookupError("not found")
        return dict(zip(("id",*HEADERS),row))

    def upload(self,tenant,name,content):
        # Only bounded synthetic text/PNG signatures; no production scanner.
        if not 0<len(content)<=MAX_FILE:raise ValueError("file size")
        suffix=Path(name).suffix.lower()
        if suffix not in (".txt",".png"):raise ValueError("unsupported file")
        if suffix==".png" and not content.startswith(b"\x89PNG\r\n\x1a\n"):raise ValueError("invalid PNG signature")
        if suffix==".txt":content.decode("utf-8")
        doc=str(uuid.uuid4())
        name="document"+suffix  # never use user filename as storage path
        key=self.root/doc
        key.write_bytes(content)
        try:
            with self.db:self.db.execute("INSERT INTO documents VALUES(?,?,?,?,?)",(doc,tenant,name,hashlib.sha256(content).hexdigest(),"READY"))
        except Exception:
            key.unlink(missing_ok=True)
            raise
        return {"id":doc,"status":"READY","warning":"synthetic demo, no malware scan"}

    def download(self,tenant,doc):
        row=self.db.execute("SELECT filename,checksum FROM documents WHERE id=? AND tenant=? AND status='READY'",(doc,tenant)).fetchone()
        if not row:raise LookupError("not found")
        data=(self.root/doc).read_bytes()
        if hashlib.sha256(data).hexdigest()!=row[1]:raise ValueError("checksum")
        return row[0],data

    def export(self,tenant,**filters):
        rows=self.search(tenant,all_rows=True,**filters)["items"]
        book=Workbook();sheet=book.active;sheet.title="Orders";sheet.append(HEADERS)
        for row in rows:
            sheet.append([row[k] for k in HEADERS])
            # Force user-controlled strings to text, never formula.
            sheet.cell(sheet.max_row,1).data_type="s"
        output=io.BytesIO();book.save(output);book.close();return output.getvalue()

    def import_xlsx(self,tenant,data):
        if not 0<len(data)<=MAX_FILE:raise ValueError("file size")
        # Cap ZIP expansion, entry count and forbid active/external parts.
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            entries=archive.infolist()
            if len(entries)>100 or sum(i.file_size for i in entries)>8*MAX_FILE:raise ValueError("ZIP limit")
            if any("vbaproject" in i.filename.lower() or "externallinks/" in i.filename.lower() for i in entries):raise ValueError("active/external workbook")
        book=load_workbook(io.BytesIO(data),read_only=True,data_only=False,keep_links=False)
        try:
            if len(book.sheetnames)!=1:raise ValueError("one sheet only")
            sheet=book.active
            if sheet.max_row is None or sheet.max_column!=3 or sheet.max_row>1001:raise ValueError("sheet limit")
            iterator=sheet.iter_rows()
            if tuple(c.value for c in next(iterator,()))!=HEADERS:raise ValueError("header mismatch")
            rows=[]
            for cells in iterator:
                if len(cells)!=3 or any(c.data_type=="f" for c in cells):raise ValueError("formula/column")
                customer,day,amount=(c.value for c in cells)
                if not isinstance(customer,str) or not 1<=len(customer)<=100 or customer.startswith(("=","+","-","@","\t","\r")):raise ValueError("customer")
                if not isinstance(day,str) or date.fromisoformat(day).isoformat()!=day:raise ValueError("ISO day")
                if type(amount) is not int or not 0<=amount<=10**12:raise ValueError("amount")
                rows.append((tenant,customer,day,amount))
            if not rows:raise ValueError("no data")
            with self.db:self.db.executemany("INSERT INTO orders(tenant,customer,day,amount_minor) VALUES(?,?,?,?)",rows)
            return {"imported":len(rows)}
        finally:book.close()

def filters(query):
    p=parse_qs(query,keep_blank_values=True)
    if any(len(v)!=1 for v in p.values()) or set(p)-{"q","sort","direction","page","size"}:raise ValueError("query")
    return {"q":p.get("q",[""])[0],"sort":p.get("sort",["id"])[0],"direction":p.get("direction",["asc"])[0],
            "page":int(p.get("page",["1"])[0]),"size":int(p.get("size",["25"])[0])}

def advanced_filters(query):
    p=parse_qs(query,keep_blank_values=True,max_num_fields=35)
    allowed={"q","customer","start","end","page","size","sort","direction","mode"}
    if set(p)-allowed or any(len(v)!=1 for k,v in p.items() if k!="customer"):
        raise ValueError("query")
    first=lambda key,default:p.get(key,[default])[0]
    return {"q":first("q",""),"customers":tuple(p.get("customer",[])),"start":first("start",""),
            "end":first("end",""),"page":int(first("page","1")),"size":int(first("size","25")),
            "sort":first("sort","id"),"direction":first("direction","asc"),"mode":first("mode","sql")}

def multipart(handler):
    length=int(handler.headers.get("Content-Length","0"))
    if not 0<length<=MAX_FILE+8192:raise ValueError("request size")
    ct=handler.headers.get("Content-Type","")
    if not ct.startswith("multipart/form-data"):raise ValueError("multipart required")
    body=handler.rfile.read(length)
    message=BytesParser(policy=policy.default).parsebytes(b"Content-Type: "+ct.encode("ascii")+b"\r\nMIME-Version: 1.0\r\n\r\n"+body)
    if not message.is_multipart():raise ValueError("multipart invalid")
    parts=list(message.iter_parts())
    if len(parts)!=1:raise ValueError("one file part required")
    part=parts[0]
    if part.get_param("name",header="content-disposition")!="file" or not part.get_filename():raise ValueError("file field")
    return part.get_filename(),part.get_payload(decode=True)

class Handler(BaseHTTPRequestHandler):
    def output(self,status,data,ctype="application/json",filename=None):
        if ctype=="application/json":data=json.dumps(data).encode()
        self.send_response(status);self.send_header("Content-Type",ctype)
        self.send_header("Content-Length",str(len(data)));self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Cache-Control","no-store")
        if filename:self.send_header("Content-Disposition",f'attachment; filename="{filename}"')
        self.end_headers();self.wfile.write(data)

    def do_GET(self):
        url=urlsplit(self.path);store=self.server.store;tenant="a"  # fixed local synthetic principal
        try:
            if url.path=="/api/orders":self.output(200,store.search(tenant,**filters(url.query)))
            elif url.path=="/api/search":self.output(200,store.advanced_search(tenant,**advanced_filters(url.query)))
            elif url.path=="/api/orders/export":self.output(200,store.export(tenant,**filters(url.query)),XLSX,"orders.xlsx")
            elif re.fullmatch(r"/api/reports/[0-9a-f-]{36}",url.path):
                self.output(200,store.reports.status(tenant,url.path.split("/")[-1]))
            elif re.fullmatch(r"/api/reports/[0-9a-f-]{36}/content",url.path):
                self.output(200,store.reports.download(tenant,url.path.split("/")[-2]),XLSX,"report.xlsx")
            elif re.fullmatch(r"/api/orders/\d+",url.path):self.output(200,store.detail(tenant,int(url.path.rsplit("/",1)[1])))
            elif re.fullmatch(r"/api/documents/[0-9a-f-]{36}/content",url.path):
                name,data=store.download(tenant,url.path.split("/")[-2]);self.output(200,data,"application/octet-stream",name)
            else:self.output(404,{"error":"not found"})
        except NotImplementedError:self.output(501,{"error":"search engine not configured"})
        except LookupError:self.output(404,{"error":"not found"})
        except ReportConflict:self.output(409,{"error":"report not ready"})
        except (ValueError,OverflowError):self.output(400,{"error":"invalid query"})

    def do_POST(self):
        # Local test server; reject explicit non-local browser Origins.
        origin=self.headers.get("Origin")
        allowed={f"http://127.0.0.1:{self.server.server_port}","http://127.0.0.1:5173","http://127.0.0.1:4200"}
        if origin and origin not in allowed:
            self.output(403,{"error":"origin"});return
        try:
            path=urlsplit(self.path).path
            if path == "/api/reports":
                if self.headers.get_content_type() != "application/json":
                    self.output(415, {"error": "JSON required"})
                    return
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 < length <= 8192:
                    raise ValueError("report JSON size")
                body = json.loads(self.rfile.read(length))
                job = self.server.store.create_report("a", self.headers.get("Idempotency-Key"), body)
                self.output(202, job)
                return
            if path not in ("/api/documents","/api/orders/import"):self.output(404,{"error":"not found"});return
            name,data=multipart(self)
            if path=="/api/documents":self.output(201,self.server.store.upload("a",name,data))
            elif not name.lower().endswith(".xlsx"):self.output(415,{"error":"xlsx required"})
            else:self.output(200,self.server.store.import_xlsx("a",data))
        except ReportConflict:
            self.output(409, {"error": "idempotency conflict"})
        except Exception:
            # Demo intentionally uses generic message; production log classified exception with trace ID.
            self.output(400,{"error":"invalid upload"})

class ScreenServer(HTTPServer):
    def __init__(self,address,directory):
        super().__init__(address,Handler)
        self.store=Store(directory)
    def server_close(self):
        self.store.reports.close()
        self.store.db.close()
        super().server_close()

if __name__=="__main__":
    with tempfile.TemporaryDirectory() as d:
        with ScreenServer(("127.0.0.1",8765),d) as server:
            print("Synthetic screen API on http://127.0.0.1:8765")
            server.serve_forever()
