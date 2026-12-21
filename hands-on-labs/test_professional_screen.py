import io
import json
import sys
import tempfile
import threading
import time
import unittest
from pathlib import Path
from urllib.request import urlopen, Request
from urllib.error import HTTPError
from openpyxl import Workbook, load_workbook
sys.path.insert(0,str(Path(__file__).parent/"professional-screen"))
from server import ScreenServer, Store, HEADERS
from reports import ReportConflict

def xlsx(rows):
    w=Workbook();s=w.active;s.append(HEADERS)
    for row in rows:s.append(row)
    b=io.BytesIO();w.save(b);w.close();return b.getvalue()

class Tests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.s=Store(self.tmp.name)
    def tearDown(self):
        self.s.reports.close()
        self.s.db.close()
        self.tmp.cleanup()
    def test_grid_detail_and_tenant(self):
        self.assertEqual(self.s.search("a",q="Kim",size=1)["total"],1)
        self.assertEqual(self.s.search("a",sort="amountMinor",direction="desc")["items"][0]["amountMinor"],200)
        with self.assertRaises(LookupError):self.s.detail("a",3)
    def test_excel_roundtrip_and_atomic_failure(self):
        data=self.s.export("a",q="Kim")
        w=load_workbook(io.BytesIO(data));self.assertEqual(w.active.max_row,2);w.close()
        self.assertEqual(self.s.import_xlsx("a",data)["imported"],1)
        before=self.s.search("a")["total"]
        with self.assertRaises(ValueError):self.s.import_xlsx("a",xlsx([("A","2026-01-01",1),("=1+1","2026-01-01",2)]))
        self.assertEqual(before,self.s.search("a")["total"])
    def test_file_storage_and_checksum(self):
        doc=self.s.upload("a","../../bad.txt",b"data")
        self.assertEqual(self.s.download("a",doc["id"]),("document.txt",b"data"))
        with self.assertRaises(LookupError):self.s.download("b",doc["id"])
        (self.s.root/doc["id"]).write_bytes(b"bad")
        with self.assertRaises(ValueError):self.s.download("a",doc["id"])
    def test_advanced_search_dashboard(self):
        result=self.s.advanced_search("a",customers=("Kim","Lee"),start="2026-01-01",end="2026-01-02",size=1)
        self.assertEqual(result["total"],2)
        self.assertEqual(len(result["items"]),1)
        self.assertEqual(sum(x["amountMinor"] for x in result["series"]),300)
        self.assertEqual(self.s.advanced_search("a",customers=("Private",))["total"],0)
        self.assertEqual(self.s.advanced_search("a",customers=("Kim') OR 1=1 --",))["total"],0)
        with self.assertRaises(ValueError):self.s.advanced_search("a",start="2026-01-02",end="2026-01-01")
        with self.assertRaises(NotImplementedError):self.s.advanced_search("a",mode="vector")
    def test_report_snapshot_and_idempotency(self):
        request = {"format": "XLSX", "customers": ["Kim", "Lee"]}
        job = self.s.create_report("a", "test-key", request)
        # A newer insert must not change the already accepted report snapshot.
        self.s.import_xlsx("a", xlsx([("Kim", "2026-01-01", 999)]))
        self.assertEqual(self.s.create_report("a", "test-key", request)["id"], job["id"])
        with self.assertRaises(ReportConflict):
            self.s.create_report("a", "test-key", {"format": "XLSX", "q": "Lee"})
        with self.assertRaises(LookupError):
            self.s.reports.status("b", job["id"])
        with self.assertRaises(LookupError):
            self.s.reports.download("b", job["id"])
        self.s.reports.close()
        self.assertEqual(self.s.reports.status("a", job["id"])["status"], "READY")
        book = load_workbook(io.BytesIO(self.s.reports.download("a", job["id"])))
        try:
            self.assertEqual(list(book.active.values)[1:], [
                ("Kim", "2026-01-01", 100), ("Lee", "2026-01-02", 200)
            ])
        finally:
            book.close()
    def test_http(self):
        # construct SQLite and run requests on same server thread
        ready=threading.Event(); holder={}
        def serve():
            with ScreenServer(("127.0.0.1",0),self.tmp.name) as srv:
                holder["srv"]=srv;ready.set();srv.serve_forever()
        thread=threading.Thread(target=serve);thread.start();ready.wait(5)
        srv=holder["srv"];base=f"http://127.0.0.1:{srv.server_port}"
        def post(path,name,content):
            boundary="test-boundary"
            body=(f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{name}"\r\nContent-Type: application/octet-stream\r\n\r\n'.encode()+content+f"\r\n--{boundary}--\r\n".encode())
            return urlopen(Request(base+path,body,{"Content-Type":f"multipart/form-data; boundary={boundary}"}))
        try:
            with urlopen(base+"/api/orders?page=1&size=1") as r:self.assertEqual(json.load(r)["total"],2)
            with urlopen(base+"/api/search?customer=Kim&customer=Lee&size=1") as r:
                data=json.load(r);self.assertEqual(data["total"],2);self.assertEqual(len(data["series"]),2)
            with self.assertRaises(HTTPError) as e:urlopen(base+"/api/search?mode=elastic")
            self.assertEqual(e.exception.code,501)
            with self.assertRaises(HTTPError) as e:urlopen(base+"/api/search?sort=id&sort=customer")
            self.assertEqual(e.exception.code,400)
            report_request = Request(
                base+"/api/reports",
                json.dumps({"format":"XLSX", "q":"Kim"}).encode(),
                {"Content-Type":"application/json","Idempotency-Key":"http-test-key"},
            )
            with urlopen(report_request) as r:
                self.assertEqual(r.status, 202)
                report = json.load(r)
            report_path = base+"/api/reports/"+report["id"]
            deadline = time.monotonic()+5
            while time.monotonic()<deadline:
                with urlopen(report_path) as r:
                    state = json.load(r)["status"]
                if state == "READY":
                    break
                time.sleep(0.05)
            self.assertEqual(state, "READY")
            with urlopen(report_path+"/content") as r:
                self.assertEqual(r.status, 200)
                workbook=load_workbook(io.BytesIO(r.read()))
            self.assertEqual(workbook.active.max_row, 2)
            workbook.close()
            with post("/api/documents","a.txt",b"abc") as r:doc=json.load(r)
            with urlopen(base+"/api/documents/"+doc["id"]+"/content") as r:self.assertEqual(r.read(),b"abc")
            with urlopen(base+"/api/orders/export?q=Kim") as r:download=r.read()
            with post("/api/orders/import","orders.xlsx",download) as r:self.assertEqual(json.load(r)["imported"],1)
            with self.assertRaises(HTTPError):urlopen(base+"/api/orders?sort=DROP")
        finally:srv.shutdown();thread.join(5)
