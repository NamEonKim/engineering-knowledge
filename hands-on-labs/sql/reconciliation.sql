-- Grain = one row per order. Aggregate both 1:N child tables independently.
WITH item_total AS (
  SELECT order_id, SUM(qty * unit_cents) AS billed
  FROM order_item GROUP BY order_id
), payment_total AS (
  SELECT order_id, SUM(amount_cents) AS settled
  FROM payment WHERE status = 'SETTLED' GROUP BY order_id
)
SELECT o.id, COALESCE(i.billed,0) AS billed, COALESCE(p.settled,0) AS settled,
       COALESCE(i.billed,0)-COALESCE(p.settled,0) AS outstanding
FROM orders o LEFT JOIN item_total i ON i.order_id=o.id
LEFT JOIN payment_total p ON p.order_id=o.id
ORDER BY o.id;
