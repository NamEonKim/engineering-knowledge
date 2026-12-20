"""Local teaching service; standard library only, not a production HTTP server."""
import argparse
import json
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS stock(sku TEXT PRIMARY KEY, qty INTEGER NOT NULL CHECK(qty >= 0));
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, request_key TEXT UNIQUE NOT NULL,
 sku TEXT NOT NULL, qty INTEGER NOT NULL CHECK(qty > 0));
CREATE TABLE IF NOT EXISTS outbox(event_id INTEGER PRIMARY KEY REFERENCES orders(id),
 payload TEXT NOT NULL);
INSERT OR IGNORE INTO stock(sku, qty) VALUES ('P001', 5);
"""

def connect(path):
    con = sqlite3.connect(path, timeout=5)
    con.execute("PRAGMA foreign_keys=ON")
    return con

def initialize(path):
    with connect(path) as con:
        con.executescript(SCHEMA)

def place_order(path, key, sku, qty):
    if not isinstance(key, str) or not 1 <= len(key) <= 128 or not isinstance(sku, str) or type(qty) is not int or qty <= 0 or qty > 1000:
        return 400, {"error": "invalid request"}
    con = connect(path)
    try:
        con.execute("BEGIN IMMEDIATE")
        existing = con.execute("SELECT id, sku, qty FROM orders WHERE request_key=?", (key,)).fetchone()
        if existing:
            con.rollback()
            if existing[1:] != (sku, qty):
                return 409, {"error": "idempotency key conflict"}
            return 200, {"id": existing[0]}
        updated = con.execute("UPDATE stock SET qty=qty-? WHERE sku=? AND qty>=?", (qty, sku, qty))
        if updated.rowcount != 1:
            con.rollback()
            return 409, {"error": "insufficient stock or unknown sku"}
        cursor = con.execute("INSERT INTO orders(request_key,sku,qty) VALUES (?,?,?)", (key, sku, qty))
        order_id = cursor.lastrowid
        payload = json.dumps({"event_id": order_id, "order_id": order_id, "sku": sku, "qty": qty})
        con.execute("INSERT INTO outbox(event_id,payload) VALUES (?,?)", (order_id, payload))
        con.commit()
        return 201, {"id": order_id}
    except sqlite3.OperationalError:
        con.rollback()
        return 503, {"error": "database unavailable; retry using the same key"}
    finally:
        con.close()

def handler(path):
    class Handler(BaseHTTPRequestHandler):
        def reply(self, status, data):
            body = json.dumps(data).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            self.reply(200, {"status": "up"}) if self.path == "/health" else self.reply(404, {"error": "not found"})

        def do_POST(self):
            if self.path != "/orders":
                return self.reply(404, {"error": "not found"})
            try:
                size = int(self.headers.get("Content-Length", "0"))
                if not 0 < size <= 8192:
                    raise ValueError()
                body = json.loads(self.rfile.read(size))
                if not isinstance(body, dict):
                    raise ValueError()
            except (ValueError, UnicodeError):
                return self.reply(400, {"error": "invalid body"})
            status, data = place_order(path, self.headers.get("Idempotency-Key"), body.get("sku"), body.get("qty"))
            self.reply(status, data)
    return Handler

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--db", type=Path, default=Path("orders-lab.sqlite"))
    parser.add_argument("--port", type=int, default=8080)
    args = parser.parse_args()
    initialize(args.db)
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler(args.db)) as server:
        print(f"Lab running at http://127.0.0.1:{args.port}", flush=True)
        server.serve_forever()
