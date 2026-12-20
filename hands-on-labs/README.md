# Runnable order service lab

[한국어](README.ko.md) · [Architecture](../architecture/README.md)

Python 3.11+ standard library only. Exercise HTTP → order use case → atomic stock decrement, order and outbox in SQLite. Initial stock: 5 units of P001. Production pools, auth, TLS and an event publisher are outside scope. Binds to loopback only; never use as a production server.

## Run
```bash
python -m unittest discover -s hands-on-labs -p 'test_*.py' -v
python hands-on-labs/orders.py --db orders-lab.sqlite --port 8080
# separate terminal (PowerShell: curl.exe)
curl http://127.0.0.1:8080/health
curl -i -X POST http://127.0.0.1:8080/orders -H 'Content-Type: application/json' -H 'Idempotency-Key: demo-1' -d '{"sku":"P001","qty":2}'
```

On a fresh DB expect 201 and an order ID, repeat for 200 and the same ID, or change quantity with the same key for 409. Ctrl+C stops the server. Existing lab DB data persists. Tests use temporary databases only.

## Deepening
BEGIN IMMEDIATE serializes SQLite writers. Conditional UPDATE plus a unique key protect stock and idempotency. The outbox row commits atomically but broker delivery, replay and consumer deduplication remain exercises. Revalidate isolation, locks, pools and query plans when moving to PostgreSQL; test security and recovery in the target platform.

Source files: `hands-on-labs/orders.py`, `hands-on-labs/test_orders.py`.

## Vector database query lab

[Product queries and runnable lab](../ai-engineering/vector-databases/02-vector-db-practical.md)
