"""Native SQL MERGE regression in DuckDB, not simulated by Python."""
from pathlib import Path
import unittest
import duckdb

SQL = Path(__file__).parent / "sql"

class MergeLab(unittest.TestCase):
    def test_merge_insert_update_stale_replay(self):
        db=duckdb.connect(":memory:")
        self.addCleanup(db.close)
        db.execute((SQL/"schema.sql").read_text())
        merge=(SQL/"inventory_merge.sql").read_text()
        db.execute(merge)
        expected=[('A',14,3),('B',5,2),('C',7,1)]
        self.assertEqual(db.execute("SELECT * FROM inventory ORDER BY sku").fetchall(),expected)
        db.execute(merge)
        self.assertEqual(db.execute("SELECT * FROM inventory ORDER BY sku").fetchall(),expected)
        db.execute("BEGIN")
        db.execute("INSERT INTO inventory_stage VALUES (5,'A',1,4)")
        db.execute(merge)
        self.assertEqual(db.execute("SELECT qty FROM inventory WHERE sku='A'").fetchone(),(1,))
        db.execute("ROLLBACK")
        self.assertEqual(db.execute("SELECT * FROM inventory ORDER BY sku").fetchall(),expected)

if __name__ == "__main__":
    unittest.main(verbosity=2)
