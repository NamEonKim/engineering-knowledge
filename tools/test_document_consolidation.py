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

class AnnotationMigrationTests(unittest.TestCase):
    def test_comment_only_rejects_changed_executable_code(self):
        from check_docs import annotation_preservation
        import hashlib
        digest=lambda s:hashlib.sha256(s.encode()).hexdigest()
        old="```python\nvalue = 1\nprint(value)\n```"
        new="```python\n# DOC: Set initial value.\nvalue = 1\nprint(value)\n```"
        def record(replacement):
            return [{"old_code":digest(old),"new_code":digest(replacement),
                     "language":"python","kind":"comment_only"}]
        self.assertEqual(annotation_preservation(old,"topic.md",new,{},record(new)),(set(),set()))
        changed=new.replace("value = 1","value = 2")
        self.assertTrue(annotation_preservation(old,"topic.md",changed,{},record(changed))[0])

    def test_format_only_rejects_changed_string_literal(self):
        from check_docs import annotation_preservation
        import hashlib
        digest=lambda s:hashlib.sha256(s.encode()).hexdigest()
        old="```dart\nvoid main(){print('a b');}\n```"
        new="```dart\n// DOC: Entry point.\nvoid main() {\n  print('a b');\n}\n```"
        def record(replacement):
            return [{"old_code":digest(old),"new_code":digest(replacement),
                     "language":"dart","kind":"format_only"}]
        self.assertEqual(annotation_preservation(old,"topic.md",new,{},record(new)),(set(),set()))
        changed=new.replace("'a b'","'ab'")
        self.assertTrue(annotation_preservation(old,"topic.md",changed,{},record(changed))[0])

    def test_annotation_requires_exact_replacement_and_explanation(self):
        from check_docs import annotation_preservation
        import hashlib
        digest=lambda s:hashlib.sha256(s.encode()).hexdigest()
        code="```javascript\nconst x=1;\n```"
        table="| Line | Explanation of the code |\n|---|---|\n| 1 | Define x. |"
        replacement="```javascript\n// Define x.\nconst x = 1;\n```"
        old=code+"\n\n"+table
        m=[{"old_code":digest(code),"old_table":digest(table),"new_code":digest(replacement),"language":"javascript"}]
        self.assertEqual(annotation_preservation(old,"topic.md",replacement,{},m),(set(),set()))
        self.assertTrue(annotation_preservation(old,"topic.md",replacement.replace("Define x.","Wrong."),{},m)[0])
