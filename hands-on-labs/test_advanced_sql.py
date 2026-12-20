"""SQL semantic regression tests using a fresh in-memory SQLite DB per test."""
import sqlite3
from pathlib import Path
import unittest

SQL = Path(__file__).parent / "sql"

class AdvancedSQL(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("PRAGMA foreign_keys=ON")
        self.db.executescript((SQL/"schema.sql").read_text())

    def rows(self, sql, params=()):
        return self.db.execute(sql, params).fetchall()

    def test_inner_left_and_filter_placement(self):
        self.assertEqual(self.rows("SELECT c.id, COUNT(o.id) FROM customer c JOIN orders o ON o.customer_id=c.id GROUP BY c.id ORDER BY c.id"), [(1,2),(2,2)])
        self.assertEqual(self.rows("SELECT c.id, COUNT(o.id) FROM customer c LEFT JOIN orders o ON o.customer_id=c.id AND o.status='PAID' GROUP BY c.id ORDER BY c.id"), [(1,2),(2,1),(3,0),(4,0)])
        self.assertEqual(self.rows("SELECT DISTINCT c.id FROM customer c LEFT JOIN orders o ON o.customer_id=c.id WHERE o.status='PAID' ORDER BY c.id"), [(1,),(2,)])

    def test_semi_anti_and_null(self):
        self.assertEqual(self.rows("SELECT id FROM customer c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.id) ORDER BY id"), [(1,),(2,)])
        self.assertEqual(self.rows("SELECT id FROM customer c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.id) ORDER BY id"), [(3,),(4,)])
        self.assertEqual(self.rows("SELECT id FROM customer WHERE id NOT IN (SELECT manager_id FROM employee)"), [])

    def test_self_cross_and_non_equi(self):
        self.assertEqual(self.rows("SELECT a.name,b.name FROM employee a LEFT JOIN employee b ON a.manager_id=b.id ORDER BY a.id"), [('CEO',None),('Lead','CEO'),('Dev','Lead'),('Ops','CEO')])
        self.assertEqual(self.rows("SELECT COUNT(*) FROM customer CROSS JOIN inventory"), [(8,)])
        self.assertEqual(self.rows("SELECT a.sku,b.sku FROM inventory a JOIN inventory b ON a.qty>b.qty"), [('A','B')])

    def test_full_and_right_join(self):
        # SQLite 3.39+ (the CI Python version supplies a modern SQLite).
        self.assertEqual(self.rows("SELECT a.id,b.id FROM (SELECT 1 AS id UNION ALL SELECT 2) a FULL OUTER JOIN (SELECT 2 AS id UNION ALL SELECT 3) b ON a.id=b.id ORDER BY COALESCE(a.id,b.id)"), [(1,None),(2,2),(None,3)])
        self.assertEqual(self.rows("SELECT a.id,b.id FROM (SELECT 1 AS id UNION ALL SELECT 2) a RIGHT JOIN (SELECT 2 AS id UNION ALL SELECT 3) b ON a.id=b.id ORDER BY b.id"), [(2,2),(None,3)])

    def test_reconciliation_fanout(self):
        naive = self.rows("SELECT SUM(i.qty*i.unit_cents) FROM order_item i JOIN payment p ON p.order_id=i.order_id WHERE i.order_id=101")
        self.assertEqual(naive,[(1000,)])
        self.assertEqual(self.rows((SQL/"reconciliation.sql").read_text()), [(101,500,500,0),(102,100,100,0),(103,300,0,300),(104,300,200,100)])

    def test_group_having_and_conditional_aggregation(self):
        self.assertEqual(self.rows("SELECT customer_id, COUNT(*),SUM(CASE WHEN status='PAID' THEN 1 ELSE 0 END) FROM orders GROUP BY customer_id HAVING COUNT(*)>=2 ORDER BY customer_id"), [(1,2,2),(2,2,1)])

    def test_window_rank_lag_running_total(self):
        self.assertEqual(self.rows("SELECT id FROM (SELECT id, ROW_NUMBER() OVER(PARTITION BY customer_id ORDER BY ordered_at DESC,id DESC) rn FROM orders) x WHERE rn=1 ORDER BY id"), [(102,),(104,)])
        self.assertEqual(self.rows("SELECT id, LAG(id) OVER(PARTITION BY customer_id ORDER BY ordered_at,id) FROM orders ORDER BY id"),[(101,None),(102,101),(103,None),(104,103)])
        self.assertEqual(self.rows("SELECT id,SUM(qty*unit_cents) OVER(ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) FROM order_item ORDER BY id"), [(1,200),(2,500),(3,600),(4,900),(5,1200)])

    def test_recursive_hierarchy(self):
        self.assertEqual(self.rows("WITH RECURSIVE tree(id,depth) AS (SELECT id,0 FROM employee WHERE manager_id IS NULL UNION ALL SELECT e.id,t.depth+1 FROM employee e JOIN tree t ON e.manager_id=t.id WHERE t.depth<10) SELECT id,depth FROM tree ORDER BY id"), [(1,0),(2,1),(3,2),(4,1)])

    def test_set_operations(self):
        self.assertEqual(self.rows("SELECT customer_id FROM orders WHERE status='PAID' UNION SELECT id FROM customer WHERE region='KR' ORDER BY 1"), [(1,),(2,),(3,)])
        self.assertEqual(self.rows("SELECT id FROM customer EXCEPT SELECT customer_id FROM orders ORDER BY 1"), [(3,),(4,)])
        self.assertEqual(self.rows("SELECT id FROM customer INTERSECT SELECT customer_id FROM orders ORDER BY 1"), [(1,),(2,)])
        self.assertEqual(self.rows("SELECT COUNT(*) FROM (SELECT customer_id FROM orders UNION ALL SELECT customer_id FROM orders)"),[(8,)])

    def test_keyset_tiebreaker(self):
        self.db.execute("INSERT INTO orders VALUES (105,1,'2026-01-02 09:00:00','PAID')")
        self.assertEqual(self.rows("SELECT id FROM orders WHERE (ordered_at,id)>(?,?) ORDER BY ordered_at,id LIMIT 2",('2026-01-02 09:00:00',102)),[(105,),(103,)])

    def test_insert_select_upsert_and_replay(self):
        sql="""INSERT INTO daily_sales(day,cents)
        SELECT date(o.ordered_at),SUM(i.qty*i.unit_cents) FROM orders o
        JOIN order_item i ON i.order_id=o.id WHERE o.status='PAID' GROUP BY date(o.ordered_at)
        ON CONFLICT(day) DO UPDATE SET cents=excluded.cents"""
        self.db.execute(sql)
        self.db.execute(sql)
        self.assertEqual(self.rows("SELECT day,cents FROM daily_sales ORDER BY day"), [('2026-01-01',500),('2026-01-02',100),('2026-02-01',300)])

    def test_optimistic_stock_and_rollback(self):
        sql="UPDATE inventory SET qty=qty-?,version=version+1 WHERE sku=? AND version=? AND qty>=?"
        self.assertEqual(self.db.execute(sql,(3,'A',1,3)).rowcount,1)
        self.assertEqual(self.db.execute(sql,(3,'A',1,3)).rowcount,0)
        self.assertEqual(self.db.execute(sql,(50,'A',2,50)).rowcount,0)
        self.db.rollback()
        self.assertEqual(self.rows("SELECT qty,version FROM inventory WHERE sku='A'"),[(10,1)])

    def test_delete_and_rollback(self):
        self.assertEqual(self.db.execute("DELETE FROM inventory_stage WHERE version<2").rowcount,2)
        self.db.rollback()
        self.assertEqual(self.rows("SELECT COUNT(*) FROM inventory_stage"),[(4,)])

    def test_date_boundaries_and_functions(self):
        self.assertEqual(self.rows("SELECT id FROM orders WHERE ordered_at>=? AND ordered_at<? ORDER BY id",('2026-01-01','2026-02-01')),[(101,),(102,),(103,)])
        self.assertEqual(self.rows("SELECT strftime('%w','2026-01-05'), date('2026-01-31','start of month','+1 month','-1 day'), round(10.567,2), coalesce(NULL,0), NULLIF(0,0)"), [('1','2026-01-31',10.57,0,None)])

if __name__ == "__main__":
    unittest.main(verbosity=2)
