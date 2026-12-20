"""Disposable ITSM integration model; no vendor tenant, secrets or network calls."""
import hashlib
import json
import sqlite3

def connect(path=":memory:"):
    db=sqlite3.connect(path)
    db.execute("PRAGMA foreign_keys=ON")
    db.executescript("""
    CREATE TABLE IF NOT EXISTS inbox(
      event_id TEXT PRIMARY KEY, payload_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS changes(
      change_id TEXT PRIMARY KEY, revision INTEGER NOT NULL,
      digest TEXT NOT NULL, state TEXT NOT NULL
      CHECK(state IN ('PENDING','APPROVED','REJECTED'))
    );
    CREATE TABLE IF NOT EXISTS outbox(
      change_id TEXT NOT NULL, revision INTEGER NOT NULL,
      digest TEXT NOT NULL, PRIMARY KEY(change_id,revision)
    );
    """)
    return db

def ingest(db,event):
    """Authenticated/authorized delivery is a prerequisite outside this model."""
    required={"event_id","change_id","revision","digest","state"}
    if set(event)!=required or any(not isinstance(event[k],str) or not event[k] for k in ("event_id","change_id","digest","state")):
        raise ValueError("invalid fields")
    if type(event["revision"]) is not int or event["revision"]<1 or event["state"] not in ("PENDING","APPROVED","REJECTED"):
        raise ValueError("invalid revision/state")
    h=hashlib.sha256(json.dumps(event,sort_keys=True).encode()).hexdigest()
    with db:
        db.execute("BEGIN IMMEDIATE")
        found=db.execute("SELECT payload_hash FROM inbox WHERE event_id=?",(event["event_id"],)).fetchone()
        if found:
            if found[0]!=h: raise ValueError("event id reused with different payload")
            return "duplicate"
        db.execute("INSERT INTO inbox VALUES (?,?)",(event["event_id"],h))
        current=db.execute("SELECT revision,digest,state FROM changes WHERE change_id=?",(event["change_id"],)).fetchone()
        rev=event["revision"]
        if current and rev<current[0]: return "stale"
        if current and rev==current[0]:
            if event["digest"]!=current[1]: raise ValueError("same revision different artifact")
            if current[2] in ("APPROVED","REJECTED") and event["state"]!=current[2]:
                raise ValueError("terminal decision cannot change within revision")
        db.execute("""INSERT INTO changes VALUES (?,?,?,?)
            ON CONFLICT(change_id) DO UPDATE SET revision=excluded.revision,
            digest=excluded.digest,state=excluded.state""",
            (event["change_id"],rev,event["digest"],event["state"]))
    return "accepted"

def queue_deployment(db,change_id,revision,digest):
    """Queue only exact approved revision/artifact, atomically and idempotently."""
    with db:
        db.execute("BEGIN IMMEDIATE")
        current=db.execute("SELECT revision,digest,state FROM changes WHERE change_id=?",(change_id,)).fetchone()
        if current!=(revision,digest,"APPROVED"): return "blocked"
        n=db.execute("INSERT INTO outbox VALUES (?,?,?) ON CONFLICT DO NOTHING",
                     (change_id,revision,digest)).rowcount
        return "queued" if n else "duplicate"

def is_dispatchable(db,change_id,revision,digest):
    """Read guard: worker must recheck authorization, window and change revision.
    Not a distributed transaction or atomic remote deployment guarantee.
    """
    return db.execute("""SELECT 1 FROM outbox o JOIN changes c
      ON c.change_id=o.change_id AND c.revision=o.revision AND c.digest=o.digest
      WHERE o.change_id=? AND o.revision=? AND o.digest=? AND c.state='APPROVED'""",
      (change_id,revision,digest)).fetchone() is not None
