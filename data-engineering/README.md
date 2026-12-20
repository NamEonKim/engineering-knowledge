# Data engineering: streaming, batch and contracts

[한국어](README.ko.md) · [Architecture](../architecture/README.md)

Prerequisites: SQL, transactions, event contracts, object storage and networking. OLTP owns authoritative transactions; CDC/outbox flows to a broker and derived warehouse/lake tables. Never treat the analytical copy as the transactional truth.

## Design and lab
Events include event_id, aggregate_id, schema_version, occurred_at and payload. Partition by aggregate when per-aggregate ordering matters; no global ordering guarantee across partitions. Consumers commit output and deduplication state before acknowledging where possible; external side effects need idempotency. Watermarks distinguish event time from processing time; late data needs an explicit correction policy. Batch jobs use immutable input manifests and atomic publication of output partitions. 
For 500 events/s averaging 2 KB, raw throughput is ~1 MB/s, or 86.4 GB/day before compression, replication and overhead. With replication factor 3, raw stored volume would be ~259 GB/day before those adjustments. Measure hot partitions, lag and storage I/O.

## Failure and architecture review
Test schema compatibility, poison messages, delayed/out-of-order records, replay after crashes, duplicate keys and backfills. A replay must not reissue payments or email. DLQ contains reasons and references; classify sensitive payloads. Choose Kafka for durable replay and partition ordering, a simpler queue for work distribution, scheduled batch when freshness permits. For Spark, measure shuffle, skew, spill and task retries; partition count is not a tuning constant.

Senior: monitor freshness, completeness, quality and lineage. Principal: define data product ownership, retention policies, schema evolution gates, migration strategy and cost per pipeline. Connect [Snowflake integration](../database/snowflake/github-actions-integration-guide.md), [RAPIDS](../ai-engineering/nvidia/07-rapids-data-engineering.md), and [transaction lab](../hands-on-labs/README.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** schema evolution breaks downstream

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define registry, compatibility, watermark and replay |
| Development/integration and diagnosis | inspect lag, DLQ, counts and schema checks |
| Mitigation and recovery | restore compatible producer, quarantine and backfill idempotently |
| Exit and acceptance | verify source reconciliation, late events, duplicates and freshness |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
