# Database: learning and implementation entry point

[한국어](database.ko.md) · [All paths](README.md)

## Introduction and prerequisites
SQL, data models, storage/invariants. Start with [foundations](../foundations/README.md) and [system lifecycle](../start-here/01-system-lifecycle.md).

## System connections
Service transaction → database → WAL/replica → CDC/analytics.

## Progression
- Foundation: establish tools, read-only checks and explain core terms.
- Professional: implement a small feature, build/test/run; use the guides below for setup and structure.
- Senior: Use actual query plans, statistics, contention and skew; distinguish isolation anomaly from deadlock. Verify migration and point-in-time recovery.
- Staff/Principal: compare tradeoffs, blast radius, cost and team ownership in an ADR; retain recovery and compatibility test evidence.
- Enterprise Architect: connect business KPI/SLO, security approvals, transition strategy, owners and investment outcomes.

## Complete existing documents (baseline commit)
- [Practical Database Guide](../database/database-practical-guide.md)
- [Snowflake, GitHub, OpenAI Codex, and GitHub Actions](../database/snowflake/github-actions-integration-guide.md)

Next: [testing](../testing/README.md), [lab](../hands-on-labs/README.md), [templates](../templates/README.md).

## Additional advanced guide

- [Query plans and concurrency](../database/02-query-plans-and-concurrency.md)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** performance fix reduces correctness

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define invariants, schema and load baseline |
| Development/integration and diagnosis | compare plan, locks, rows and latency |
| Mitigation and recovery | rollback or roll forward compatible query/index change |
| Exit and acceptance | verify correctness, concurrency and recovery |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)


## Additional practical deep dives

- [Advanced business SQL and MERGE](../database/03-advanced-sql-business.md)
- [JOIN types, execution plans and tuning](../database/04-join-and-query-performance.md)
- [Dialect dates, weekdays, arithmetic and aggregates](../database/05-sql-dialect-functions.md)
- [Complex SQL in MyBatis/JPA](../database/06-mybatis-jpa-complex-sql.md)
