import concurrent.futures
import json
import tempfile
import unittest
import urllib.request
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer
from orders import connect, initialize, place_order, handler

class OrdersTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.path = Path(self.tmp.name) / "orders.sqlite"
        initialize(self.path)

    def counts(self):
        with connect(self.path) as con:
            return tuple(con.execute(q).fetchone()[0] for q in [
                "SELECT qty FROM stock WHERE sku='P001'",
                "SELECT count(*) FROM orders",
                "SELECT count(*) FROM outbox"])

    def test_replay_conflict_and_restart(self):
        status, order = place_order(self.path, "key", "P001", 2)
        self.assertEqual(status, 201)
        initialize(self.path)
        self.assertEqual(place_order(self.path, "key", "P001", 2), (200, order))
        self.assertEqual(place_order(self.path, "key", "P001", 3)[0], 409)
        self.assertEqual(self.counts(), (3, 1, 1))

    def test_concurrent_reservation(self):
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(lambda key: place_order(self.path, key, "P001", 5)[0], ["a", "b"]))
        self.assertEqual(sorted(results), [201, 409])
        self.assertEqual(self.counts(), (0, 1, 1))

    def test_invalid_request(self):
        self.assertEqual(place_order(self.path, "x", "P001", -1)[0], 400)
        self.assertEqual(self.counts(), (5, 0, 0))

    def test_http_roundtrip(self):
        with ThreadingHTTPServer(("127.0.0.1", 0), handler(self.path)) as server:
            worker = Thread(target=server.serve_forever, daemon=True)
            worker.start()
            try:
                url = f"http://127.0.0.1:{server.server_port}"
                with urllib.request.urlopen(url + "/health", timeout=3) as response:
                    self.assertEqual(json.load(response), {"status": "up"})
                request = urllib.request.Request(url + "/orders", data=b'{"sku":"P001","qty":1}', headers={"Content-Type":"application/json","Idempotency-Key":"http-1"})
                with urllib.request.urlopen(request, timeout=3) as response:
                    self.assertEqual(response.status, 201)
                    self.assertIn("id", json.load(response))
            finally:
                server.shutdown()
                worker.join(timeout=3)
        self.assertEqual(self.counts(), (4, 1, 1))

if __name__ == "__main__":
    unittest.main()
