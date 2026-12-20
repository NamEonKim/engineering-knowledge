"""Reproducible SQLite index experiment. No timing thresholds or production claims."""
import sqlite3
from statistics import median
from time import perf_counter

def main():
    db=sqlite3.connect(":memory:")
    try:
        db.execute("CREATE TABLE events(id INTEGER PRIMARY KEY,tenant_id INTEGER NOT NULL, created_at INTEGER NOT NULL, amount INTEGER NOT NULL)")
        db.executemany("INSERT INTO events VALUES(?,?,?,?)", ((i,i%100,i, i%500) for i in range(1,120001)))
        query="SELECT id,created_at,amount FROM events WHERE tenant_id=? AND created_at>=? ORDER BY created_at DESC,id DESC LIMIT 50"
        args=(17,60000)
        def trial():
            plan=db.execute("EXPLAIN QUERY PLAN "+query,args).fetchall()
            expected=db.execute(query,args).fetchall()
            times=[]
            for _ in range(25):
                start=perf_counter()
                assert db.execute(query,args).fetchall()==expected
                times.append((perf_counter()-start)*1000)
            return plan,expected,median(times),sorted(times)[23]
        before=trial()
        db.execute("CREATE INDEX events_tenant_time ON events(tenant_id,created_at DESC,id DESC)")
        db.execute("ANALYZE")
        after=trial()
        assert before[1]==after[1] and len(after[1])==50
        assert any('events_tenant_time' in str(x) for x in after[0]),after[0]
        print(f"SQLite {sqlite3.sqlite_version}; 120000 rows; 25 warm executions; same 50 results")
        print(f"before: {before[0]} median={before[2]:.3f}ms p95={before[3]:.3f}ms")
        print(f"after: {after[0]} median={after[2]:.3f}ms p95={after[3]:.3f}ms")
        print("PASS: identical result and indexed plan; time is observational only")
    finally:
        db.close()
if __name__=="__main__":
    main()
