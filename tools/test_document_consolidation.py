import unittest
from document_consolidation import missing_content, canonical

class ConsolidationTests(unittest.TestCase):
    def setUp(self):
        self.routes={"topic/old.md":"topic/main.md"}
    def test_moved_heading_and_duplicate_prose(self):
        old="# Chapter\n\nUnique text.\n\nUnique text.\n"
        new="# Main\n\n## Chapter\n\nUnique text.\n"
        self.assertEqual(missing_content(old,"topic/old.md",new,"topic/main.md",self.routes),(set(),set()))
    def test_code_change_detected(self):
        old="```python\nprint(1)\n```"
        new="```python\nprint(2)\n```"
        self.assertTrue(missing_content(old,"topic/old.md",new,"topic/main.md",self.routes)[0])
    def test_missing_table_detected(self):
        old="| x |\n|---|\n| 42 |"
        self.assertTrue(missing_content(old,"topic/old.md","", "topic/main.md",self.routes)[0])
    def test_catalog_relabel_and_retarget(self):
        old="## Old\n\n- [Old guide](topic/old.md)\n\nImportant prose."
        new="## New\n\n- [Canonical](topic/main.md)\n\nImportant prose."
        self.assertEqual(missing_content(old,"README.md",new,"README.md",self.routes,True),(set(),set()))
        self.assertTrue(missing_content(old,"README.md","Important prose.","README.md",self.routes,True)[1])
    def test_routing_cycle_rejected(self):
        with self.assertRaises(ValueError):canonical("a",{"a":"b","b":"a"})
