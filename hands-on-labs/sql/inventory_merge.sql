-- Actual DuckDB MERGE test; PostgreSQL 15+ compatible subset (not tested on PG here).
-- Deterministically select one newest event per business key; never overwrite newer state.
MERGE INTO inventory AS t
USING (
  SELECT sku, qty, version FROM (
    SELECT sku, qty, version, ROW_NUMBER() OVER (
      PARTITION BY sku ORDER BY version DESC, event_id DESC
    ) AS rn FROM inventory_stage
  ) AS ranked WHERE rn=1
) AS s
ON t.sku=s.sku
WHEN MATCHED AND s.version > t.version THEN
  UPDATE SET qty=s.qty, version=s.version
WHEN NOT MATCHED THEN
  INSERT (sku, qty, version) VALUES (s.sku, s.qty, s.version);
