import unittest
from screen.store import ScreenStore

class ScreenTests(unittest.TestCase):
    def setUp(self): self.s=ScreenStore()
    def tearDown(self): self.s.db.close()
    def test_page_and_tenant(self):
        self.assertEqual(self.s.grid("a",size=2)["total"],3)
        self.assertEqual([r["id"] for r in self.s.grid("a",size=2)["items"]],[3,2])
        self.assertEqual(self.s.grid("b")["total"],1)
    def test_sort_injection(self):
        with self.assertRaises(ValueError): self.s.grid("a",sort="id; drop table orders")
    def test_report(self):
        self.assertEqual(self.s.summary("a","2026-01-01","2026-01-03"),[("2026-01-01",2,300),("2026-01-02",1,400)])
        self.assertIn("2026-01-01,2,300",self.s.report("a","2026-01-01","2026-01-03"))
    def test_file_flow(self):
        doc=self.s.upload("a","key",b"test")
        self.assertEqual(doc,self.s.upload("a","key",b"test"))
        with self.assertRaises(ValueError): self.s.upload("a","key",b"changed")
        with self.assertRaises(LookupError): self.s.download("a",doc)
        self.s.simulate_scan_pass("a",doc)
        self.assertEqual(self.s.download("a",doc),b"test")
        with self.assertRaises(LookupError): self.s.download("b",doc)
