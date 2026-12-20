# Database Professional Guide

This guide covers common practical work with relational databases: getting a database installed and connected, writing SQL and procedures, reviewing performance, migrating data, and operating safely. Examples focus on Oracle Database, PostgreSQL, MySQL, MariaDB, and Microsoft SQL Server.

> **Terminology note:** In the original request, “orange” was interpreted as **Oracle**. It could also refer to the **Orange for Oracle** database client, which is included in the tool comparison. Verify Orange product capabilities, supported databases, and licensing for the exact release and edition.
>
> **Version and operational safety:** Installation options, SQL syntax, and edition features vary by version, operating system, and managed service. Examples are starting points for learning and development, not deployment scripts to copy unchanged into production. Check the official documentation for the target version and follow your change-approval process.

## 1. Choosing a Database and Tools

### Major products at a glance

| Product | Common uses | Installation starting point | Characteristics |
|---|---|---|---|
| Oracle Database | Large enterprise workloads and existing Oracle systems | Oracle Database installation guide or an approved managed service | Schemas are closely associated with users; sequences, PL/SQL, and optimizer hints are common Oracle-specific features |
| PostgreSQL | General-purpose applications, complex SQL, and open-source systems | PostgreSQL installation guide and supported-version policy | Strong SQL and extensibility; a schema is a namespace within a database; uses MVCC |
| MySQL | Web services, content platforms, and transactional workloads | MySQL Community Server installation guide or a managed service | Check InnoDB, SQL mode, replication, and version-specific defaults |
| MariaDB | Open-source relational database deployments derived from MySQL | MariaDB Server installation guide or a managed service | Shares substantial syntax with MySQL but is a separate product; check its own versions, defaults, features, and drivers |
| Microsoft SQL Server | Windows-centric business systems and Microsoft environments | SQL Server installation guide and SQL Server Management Studio (SSMS) | Uses T-SQL, `IDENTITY`, `TOP`, Query Store, and other Microsoft-specific features; check edition limits |

For local learning, consider an official distribution or a container bound to the local machine. Oracle AI Database Free has limits on CPU, memory, and user data (the current offering lists up to 2 CPUs, 2 GB RAM, and 12 GB user data); verify the latest limits and terms before use. SQL Server Developer is for development and testing, not production. After installation, check binding addresses, firewalls, accounts, and authentication so the server is not unnecessarily exposed.

### Choosing a database client

| Tool | Good fit | Check before adopting |
|---|---|---|
| DBeaver | Working with several database products in one client; verify JDBC drivers and edition support | Community and commercial editions differ in features and driver support |
| Oracle SQL Developer | Oracle SQL/PL/SQL development, data dictionary browsing, and Oracle administration | Oracle-focused; check version-specific guidance for other database and migration features |
| Toad | Teams needing a Quest tool and administration features for a specific database | Product editions are split by database, including Oracle and SQL Server; verify the exact edition, licensing, and features |
| Orange for Oracle | Organizations already using Orange for Oracle | Confirm supported database/server versions, drivers, operating systems, and licensing |
| pgAdmin / MySQL Workbench / MariaDB client tools / SSMS | Product-specific administration for PostgreSQL, MySQL, MariaDB, or SQL Server | Product permissions and operations differ; a universal client can be used alongside these tools |

**Selection principle:** A multi-database environment may benefit from a general client such as DBeaver; use a vendor or product-specific client where its development or administration features matter. Test against the team's database versions and authentication methods, and review password storage, exports, and query-history policies.

## 2. First SQL After Installation

Install the server using a product installer, package, container, or managed service that matches the operating system and organizational standards. Installation commands depend on product and deployment method; use the relevant official guide. Installing a database server and executing SQL are separate tasks.

1. **Identify the environment and server.** Distinguish development from production using connection names, colors, and user privileges so you do not accidentally connect to production.
2. **Install or update the client driver.** Use the client's official driver repository or a database-vendor distribution.
3. **Enter connection details.** Confirm hostname, port, database/service name, user, and TLS settings with the DBA or platform configuration. Common defaults are Oracle listener 1521, PostgreSQL 5432, MySQL/MariaDB 3306, and SQL Server 1433; these can be changed, so verify the actual configuration before changing firewall rules.
4. **Test connectivity and permissions.** A successful connection does not imply access to every schema or permission to change objects. Request only the privileges needed for the work.
5. **Understand transaction behavior before changing data.** Start with development data and apply important changes through an approved deployment process.

### Installation follow-up and CLI connection by product

| Product | Post-install checks | CLI connection example |
|---|---|---|
| Oracle | Use the Oracle Database installer/DBCA or an approved managed service. Confirm the service name (including whether a PDB is involved), listener, and user schema. Connect with SQL Developer or SQL*Plus/SQLcl. | `sqlplus app_user@//<host>:1521/<service_name>` — enter the password at the prompt rather than putting it in the command line. |
| PostgreSQL | Install the server/cluster from an official distribution and distinguish databases, schemas, and roles. Use `psql` or pgAdmin. | `psql -h <host> -p 5432 -U app_user -d app_db` — use a password prompt or approved authentication configuration. |
| MySQL | Set up MySQL Community Server or a managed service; grant the account only the required database privileges. Use MySQL Workbench or `mysql`. | `mysql -h <host> -P 3306 -u app_user -p app_db` — do not append the password after `-p`. |
| MariaDB | Follow the installation guide for the specific MariaDB version rather than assuming the MySQL procedure is identical. Check storage engines, SQL mode, and authentication plugins. | `mariadb -h <host> -P 3306 -u app_user -p app_db` — do not append the password after `-p`. |
| SQL Server | Configure the instance, authentication method, database, and TLS after installation. Use SSMS or `sqlcmd`. | Windows integrated authentication example: `sqlcmd -S <server> -d <database> -E` — configure SQL authentication or TLS according to approved security settings. |

Replace placeholders with values for the actual environment. CLI options vary by client version. Do not expose passwords in shell history, process lists, or scripts; use integrated authentication, a secret store, or a protected client connection profile. Oracle environments commonly connect by service name rather than SID, but use the identifier provided by the DBA.

### Basic SQL differences by product

Common query/insert/update/delete examples are in [SQL statement types and transactions](#3-sql-statement-types-and-transactions). The following examples highlight syntax that differs between products.

| Product | Example: fetch the first 10 rows | Example: current date/time |
|---|---|---|
| Oracle | `SELECT employee_id FROM employees FETCH FIRST 10 ROWS ONLY;` | `SELECT SYSDATE, SYSTIMESTAMP FROM dual;` |
| PostgreSQL | `SELECT employee_id FROM employees LIMIT 10;` | `SELECT CURRENT_DATE, CURRENT_TIMESTAMP;` |
| MySQL | `SELECT employee_id FROM employees LIMIT 10;` | `SELECT CURRENT_DATE(), CURRENT_TIMESTAMP();` |
| MariaDB | `SELECT employee_id FROM employees LIMIT 10;` | `SELECT CURRENT_DATE(), CURRENT_TIMESTAMP();` |
| SQL Server | `SELECT TOP (10) employee_id FROM dbo.employees;` | `SELECT SYSDATETIMEOFFSET();` |

When fetching the first N rows with ordering, include a unique ordering key so the result is deterministic. For example, PostgreSQL/MySQL/MariaDB use `ORDER BY ... LIMIT`, SQL Server uses `ORDER BY ... OFFSET ... FETCH` or `TOP ... ORDER BY`, and Oracle uses `ORDER BY ... FETCH FIRST`. `LIMIT`, `TOP`, and `FETCH FIRST` are not interchangeable across all products.

The following queries show basic session information:

```sql
-- Oracle: session user and current time
SELECT USER, SYSTIMESTAMP FROM dual;

-- PostgreSQL: current database, user, and server version
SELECT current_database(), current_user, version();

-- MySQL: current database, user, and server version
SELECT DATABASE(), CURRENT_USER(), VERSION();

-- MariaDB: current database, user, and server version
SELECT DATABASE(), CURRENT_USER(), VERSION();

-- SQL Server: current database, login, and server version
SELECT DB_NAME() AS database_name, SUSER_SNAME() AS login_name,
       @@VERSION AS server_version;
```

For portability, you may limit vendor-specific functions or types and add a database-specific persistence layer where needed. Hiding product differences for portability can also give up performance or operational capabilities, so make the choice against actual requirements.

## 3. SQL Statement Types and Transactions

| Category | Purpose | Examples | Caution |
|---|---|---|---|
| DDL (Data Definition Language) | Define schema and objects | `CREATE`, `ALTER`, `DROP`, `TRUNCATE` | Can change object structure or remove data. Implicit-commit behavior differs by product. |
| DML (Data Manipulation Language) | Read and change rows | `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE` | Before `UPDATE`/`DELETE`, inspect target rows and count; prepare transaction and recovery plans. |
| DCL (Data Control Language) | Manage permissions | `GRANT`, `REVOKE` | Grant least privilege through roles. Exact privilege syntax differs by product. |
| TCL (Transaction Control Language) | Control transactions | `BEGIN`/`START TRANSACTION`, `COMMIT`, `ROLLBACK`, `SAVEPOINT` | Start/commit syntax and DDL transaction participation vary by product. |

### Example table and data changes

Identity/key-generation syntax is not fully portable, so use the form for each product:

```sql
-- Oracle
CREATE TABLE app_user (
    user_id NUMBER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    email   VARCHAR2(320) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- PostgreSQL
CREATE TABLE app_user (
    user_id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    email   VARCHAR(320) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- MySQL: check the exact version, SQL mode, and storage engine
CREATE TABLE app_user (
    user_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email   VARCHAR(320) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- MariaDB: check supported types and engines for the target version
CREATE TABLE app_user (
    user_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email   VARCHAR(320) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

-- SQL Server
CREATE TABLE dbo.app_user (
    user_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    email   NVARCHAR(320) NOT NULL UNIQUE,
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
```

Common DML examples follow. Applications should use bind variables/prepared statements rather than building SQL through string concatenation.

```sql
INSERT INTO app_user (email) VALUES ('user@example.com');

SELECT user_id, email, created_at
FROM app_user
WHERE email = 'user@example.com';

-- Verify the target with a SELECT using the same condition first.
UPDATE app_user
SET email = 'new-address@example.com'
WHERE user_id = 123;

-- Without a condition, DELETE can remove every row.
DELETE FROM app_user
WHERE user_id = 123;
```

Grant permissions to a dedicated role, not an administrator account. This example shows the general form; role creation and schema privileges vary by product.

```sql
GRANT SELECT ON app_user TO app_reader;
REVOKE SELECT ON app_user FROM app_reader;
```

### Creating and calling stored procedures

A procedure groups SQL statements on the database server. Use one for repeated database rules or consistency at a database boundary, but do not move all application logic into the database by default. Each example inserts a row into an existing `app_user(email)` table. The unique constraint rejects a repeated email, so use test data.

#### Oracle PL/SQL

```sql
CREATE OR REPLACE PROCEDURE add_app_user (
    p_email IN app_user.email%TYPE
)
AUTHID CURRENT_USER
AS
BEGIN
    INSERT INTO app_user (email) VALUES (p_email);
END;
/

BEGIN
    add_app_user('oracle-user@example.com');
END;
/
```

`/` is a script-client execution delimiter used by SQL*Plus/SQLcl, not server SQL syntax. In another GUI client, use its PL/SQL execution mode or execute the selected block. Oracle defaults to definer rights; this example specifies caller rights with `AUTHID CURRENT_USER`. Review the privilege model for production.

#### PostgreSQL PL/pgSQL

```sql
CREATE OR REPLACE PROCEDURE add_app_user(p_email text)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO app_user (email) VALUES (p_email);
END;
$$;

CALL add_app_user('postgres-user@example.com');
```

PostgreSQL procedures are called with `CALL`; functions are separate objects called with `SELECT` and other expressions. Transaction control inside a procedure has restrictions depending on the call context. By default, let the caller manage transaction boundaries and check `CREATE PROCEDURE` for the target version.

#### MySQL stored procedure

```sql
DELIMITER //
CREATE PROCEDURE add_app_user(IN p_email VARCHAR(320))
SQL SECURITY INVOKER
BEGIN
    INSERT INTO app_user (email) VALUES (p_email);
END//
DELIMITER ;

CALL add_app_user('mysql-user@example.com');
```

`DELIMITER` is a client command used by the MySQL CLI and similar clients; it is not SQL sent to the server. In a GUI or migration tool, use its routine editor or delimiter configuration. Review `SQL SECURITY DEFINER` versus `INVOKER` because it affects permissions.

#### MariaDB stored procedure

```sql
DELIMITER //
CREATE PROCEDURE add_app_user(IN p_email VARCHAR(320))
SQL SECURITY INVOKER
BEGIN
    INSERT INTO app_user (email) VALUES (p_email);
END//
DELIMITER ;

CALL add_app_user('mariadb-user@example.com');
```

The syntax resembles MySQL, but do not assume identical features, defaults, or version compatibility. MariaDB's `DELIMITER` is also a client command. Check definer/invoker privileges, SQL mode, storage engine, and routine deployment behavior against the target MariaDB version.

#### SQL Server T-SQL

```sql
CREATE OR ALTER PROCEDURE dbo.add_app_user
    @email NVARCHAR(320)
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.app_user (email) VALUES (@email);
END;
GO

EXEC dbo.add_app_user @email = N'sqlserver-user@example.com';
```

Check support for `CREATE OR ALTER` (for example, SQL Server 2016 SP1 or later). `GO` is a batch separator in clients such as SSMS/sqlcmd, not a T-SQL statement. Grant runtime accounts only the required `EXECUTE` permission and decide whether the caller or procedure owns the transaction boundary.

Procedure creation permissions, execution permissions, and default execution security differ by product. Review Oracle definer/invoker rights, PostgreSQL `SECURITY DEFINER`, MySQL/MariaDB `SQL SECURITY`, and SQL Server permission chaining. For privilege-elevating objects, examine the owner, search path, dynamic SQL, and input validation; do not grant unnecessary administrator privileges.

### Transactions and risky changes

Keep application transactions short and explicitly roll them back on failure. PostgreSQL supports most DDL in transactions, with exceptions. Oracle DDL can cause implicit commits before and after execution; many MySQL-family DDL statements also cause implicit commits. Much SQL Server DDL can run in a transaction, but behavior depends on the command and feature. Do not assume a statement is reversible just because it ran inside a transaction.

```sql
-- Adjust transaction syntax for the product and client.
BEGIN TRANSACTION;

UPDATE account
SET balance = balance - 100
WHERE account_id = 10;

UPDATE account
SET balance = balance + 100
WHERE account_id = 20;

-- COMMIT only after verification; ROLLBACK if there is a problem.
```

> **Operational risk:** `DROP`, `TRUNCATE`, bulk `UPDATE`/`DELETE`, permission changes, and table recreation can be difficult to reverse. Before execution, verify the target database/schema, conditions, expected row count, locks/downtime, backup/recovery options, approval, and rollback or forward-recovery plan. Avoid unconditional `CREATE OR REPLACE` in production because it can change or remove an existing object.

## 4. Hints and Execution Plans

A **hint** is product-specific syntax that suggests or forces optimizer choices such as join order, index use, or parallelism. Hints are not part of standard SQL; they may be ignored or fail when moved to another database.

```sql
-- Oracle: place the hint comment immediately after SELECT
SELECT /*+ INDEX(e employees_last_name_ix) */
       e.employee_id, e.last_name
FROM employees e
WHERE e.last_name = :last_name;

-- MySQL 8.x example: check support for the exact hint and version
SELECT /*+ MAX_EXECUTION_TIME(1000) */
       id, name
FROM customer
WHERE customer_code = ?;

-- SQL Server query hint example; measure recompilation cost and effect
SELECT customer_id, order_date
FROM dbo.orders
WHERE customer_id = @customer_id
OPTION (RECOMPILE);
```

- Oracle hints may not have the expected effect if syntax, aliases, or object names are wrong. Inspect the execution plan and diagnostics.
- MySQL supports `/*+ ... */` optimizer hints. MariaDB also supports hints, and some newer hint types were introduced in MariaDB 12.0/12.1. Consult the [MySQL hint documentation](https://dev.mysql.com/doc/refman/8.4/en/optimizer-hints.html) or [MariaDB hint documentation](https://mariadb.com/docs/server/ha-and-performance/optimization-and-tuning/optimizer-hints) for the target version.
- PostgreSQL core has no general SQL optimizer-hint syntax. Improve plans through statistics, indexes, query shape, and configuration. Consider extensions such as `pg_hint_plan` only after reviewing installation, version compatibility, and operational effects.
- SQL Server table, join, and query hints can restrict optimizer choices. Microsoft recommends using them only as a last resort.
- A hint can lock in an old plan and hurt performance after statistics or data distribution changes. Measure representative parameters and data volumes before and after deployment, and record when to revisit/remove it.

### Reading plans and tuning performance

1. **Identify the slow SQL.** Separate p95/p99 latency, call frequency, read/write volume, timeouts, and waits. Record actual bind values and execution context.
2. **Inspect the plan.** Check estimated/actual rows, full scans, index access, join algorithms, sort/hash memory and spills, loop counts, I/O, and waits. A large estimate/actual mismatch can indicate stale statistics or skewed data.
3. **Improve the query and indexes together.** Select only needed columns; understand selectivity; test join/filter columns and composite-index order against real queries. Indexes can improve reads but increase write cost, storage, locking, and maintenance.
4. **Measure again.** Compare plans, elapsed time/buffers/logical reads under equivalent conditions, concurrency, and write latency. Control for cache effects and data volume and record results.

Common improvement candidates:

- Avoid unnecessary functions/casts on indexed columns when they prevent index use. Consider expression/function-based indexes only after checking product support and maintenance cost.
- Searches such as `LIKE '%term'`, large `OFFSET`, unnecessary `DISTINCT`, and sorting can be expensive. Consider keyset pagination, full-text search, or a more suitable data structure.
- Reduce N+1 queries, repeated round trips, overly long transactions, oversized batches, and unnecessarily broad lock scopes.
- Check current statistics and data distribution. Do not assume adding an index or raising database parameters is a root-cause fix.
- Distinguish parameter skew, connection-pool exhaustion, lock waits, disk/memory limits, and replication lag from SQL execution time.
- Review application/database timeouts, retries, and isolation levels together. Retry only when operations are idempotent and failures are classified.

`EXPLAIN ANALYZE` (PostgreSQL and others), Oracle actual cursor plans (for example `DBMS_XPLAN`), and SQL Server actual execution plans have product-specific behavior and costs. An actual plan can execute the statement and cause side effects or load. For `INSERT`/`UPDATE`/`DELETE`, use a test environment or a safe transaction and verify rollback behavior first. Even read-only plan options can affect locks, privileges, and load.

## 5. DBA Responsibilities

A Database Administrator (DBA) manages availability, security, performance, and recoverability—not merely SQL execution. Responsibilities may be shared with platform engineering, SRE, and application teams.

- **Design and capacity:** review data models, storage, connection limits, scaling/capacity plans, and availability architecture.
- **Accounts and security:** operate least-privilege roles, authentication/encryption, auditing, secret rotation, and access reviews.
- **Operations and performance:** manage patches/configuration, backup state, replication/locks/sessions/storage monitoring, and performance baselines.
- **Recovery and continuity:** define and test backup retention, recovery procedures, RPO (acceptable data loss) and RTO (recovery time) targets, and failure exercises.
- **Change management:** coordinate schema deployments, migration approvals, maintenance windows, compatibility, and rollback/forward-recovery plans.
- **Collaboration and documentation:** maintain runbooks, incident records, data ownership/retention policies, SQL review, and developer education.

Do not use administrator accounts such as `SYS`, `SYSTEM`, `sa`, `root`, or `postgres` for application runtime or routine automation. For managed cloud databases, understand the provider's responsibility boundary and recovery/patching features.

## 6. Schema Changes and Data Migration

Distinguish schema changes (such as columns/indexes) from data or engine migrations (such as Oracle to PostgreSQL). Do not assume a dump/restore preserves every object or business meaning unchanged.

### Recommended process

1. **Inventory scope and compatibility.** List tables, views, procedures, triggers, privileges, encodings, collations, time zones, sequences, large objects, external integrations, and data volume.
2. **Version the change.** Store reviewable SQL or declarative changes in source control and choose a tool such as Flyway or Liquibase according to team standards. Understand its lock, checksum, and failure-recovery behavior.
3. **Rehearse in a lower environment.** Use production-like data volume, versions, and permissions to check runtime, locks, log/temp space, and application compatibility.
4. **Verify backup and recovery.** Check not just that a backup recently succeeded but that restoration is possible. Determine whether snapshots, replication, or point-in-time recovery are available.
5. **Deploy in a compatible order.** For zero downtime, consider expand-contract: add the new structure first, support old and new application versions, backfill and verify data, then switch the application and remove the old structure in a separate phase.
6. **Validate, monitor, and recover.** Compare missing/duplicate business keys, totals/checksums, referential integrity, lag, and error rates—not only row counts. Decide in advance whether a reverse SQL migration is safe or forward repair/backup restore is required.

`ROLLBACK` does not automatically undo committed changes, side effects sent to external systems, or every DDL operation. For large data changes and online schema changes, measure locks, replication, and log growth and define stop conditions and an owner before execution.

### Tools and product-specific migration features

- **Flyway / Liquibase:** version application schema changes for repeatable deployment. Do not blindly trust generated undo SQL; review compatibility and recovery for each change.
- **Oracle:** choose Data Pump or another tool according to version, privileges, and edition. Check objects, character sets, privileges, statistics, database links, and PL/SQL compatibility separately.
- **PostgreSQL:** `pg_dump`/`pg_restore` are widely used for logical backup/migration. Check target-version compatibility, owner/privilege restoration, extensions, encoding, data size, and restore time.
- **MySQL:** choose logical dump or a validated physical/online migration tool. Validate storage engine, SQL mode, character set/collation, defaults, and replication behavior.
- **MariaDB:** distinguish MariaDB-version migrations from MySQL-to-MariaDB paths and verify the target version's `mariadb-dump`, replication, and online migration support. Do not assume MySQL compatibility; validate engines, SQL mode, character set/collation, routines, and replication.
- **SQL Server:** choose backup/restore, replication/availability features, or an official Migration Assistant/service according to the scenario. Check SQL Server version, edition, OS, and Azure target compatibility.

Migration tool features and limitations change by release. For heterogeneous database moves, semantic differences in types, transactions, locks, sequence/ID generation, isolation, and date/time handling can be riskier than syntax conversion.

## 7. Troubleshooting Errors

Do not just record an error and retry. Reproduce the failure and narrow down its cause.

1. **Preserve context:** record product/version, environment, time zone, SQL, and redacted bind values with the error code/state, call path, and request ID.
2. **Classify the failure:** syntax/missing object, permission, integrity, connection/TLS/authentication, lock/deadlock, disk/memory, timeout, or bad plan.
3. **Create the smallest reproduction:** use the same DB version, schema, minimal data, and session settings. Safely de-identify production data; do not copy it without authorization.
4. **Check transaction state:** determine whether it failed, committed, or partially succeeded elsewhere before recovery. Never blindly retry a change when its outcome is uncertain.
5. **Correlate evidence:** compare DB/application logs, monitoring, plans, lock/session state, deployment, and configuration-change times.
6. **Regression-test the fix:** reproduce it in development/staging, verify performance and data integrity, then record cause, impact, and prevention.

Error codes differ by product. Check Oracle `ORA-` codes, PostgreSQL SQLSTATE, MySQL/MariaDB error numbers and SQLSTATE, or SQL Server error numbers/severity/state against the official documentation for the exact version. Do not paste passwords, connection strings, or personal data into support requests or logs.

| Symptom | Check |
|---|---|
| Connection failure | Host/port, DNS/firewall, server state, TLS certificate/version, locked account, authentication, allowed network |
| Missing object/permission error | Current user/role, current DB/schema, object owner, identifier case/quoting, deployment order |
| Duplicate key/constraint error | Duplicate input, concurrent requests, constraint, retry safety, generated key/sequence state |
| Slow query/timeout | Actual plan, bind values, statistics/indexes, lock waits, I/O, network, connection pool |
| Deadlock/lock wait | Concurrent transaction order, transaction duration, isolation, indexes, lock scope |

## 8. Security and Operational Recommendations

- Separate personal and service accounts and grant least privilege through roles. Do not give production services administrator rights.
- Never put passwords, tokens, or private keys in SQL files, repositories, images, logs, or chat. Use a secret store and rotation process; protect connection strings.
- Use prepared statements/bind variables in applications to prevent SQL injection. Validate dynamic identifiers such as table names against an allowlist.
- Apply TLS in transit, encryption at rest, encrypted backups, and access control; monitor certificate expiry.
- Document backup retention, access, and recovery targets (RPO/RTO), and regularly test restoration. A successful backup alert alone does not prove recoverability.
- Record each change's purpose, target environment, expected row count, locks/downtime, duration, validation query, stop/recovery plan. Use peer review and approval for high-risk changes.
- Design schema changes to remain compatible with application deployment order. Check version-specific locks for defaults, index builds, and backfills on large tables.
- Apply data minimization to audit logs and performance monitoring; query text and bind values may contain sensitive information.
- Track patches and end-of-support dates. Rehearse upgrades with extensions, drivers, replication, backup/recovery, plan changes, and application compatibility.

## 9. Product Differences at a Glance

| Topic | Oracle | PostgreSQL | MySQL | MariaDB | SQL Server |
|---|---|---|---|---|---|
| Namespace | User and schema are closely related | Schemas within a database | Database and schema are effectively synonymous | Database and schema are effectively synonymous | Schemas within a database |
| Generated keys | Identity or sequence | Identity or sequence | `AUTO_INCREMENT` | `AUTO_INCREMENT` | `IDENTITY` or sequence |
| Types/strings | `VARCHAR2`, `NUMBER`, `DATE`, etc. | `VARCHAR`, `NUMERIC`, several time types | `VARCHAR`, numeric/time types; check storage engine | `VARCHAR`, numeric/time types; check supported engines/defaults | `NVARCHAR`, `DECIMAL`, `DATETIME2`, etc. |
| Hints | `/*+ ... */` optimizer hints | No general core SQL hints; extensions are separate | `/*+ ... */` optimizer hints; check version | Optimizer hints; check version for newer hint families | `OPTION (...)`, table/join hints |
| Routines | PL/SQL procedures; definer rights by default | PL/pgSQL procedures use `CALL`; functions are separate | Stored procedures use `CALL`; check SQL security | Stored procedures use `CALL`; check SQL security | T-SQL procedures use `EXEC`/`EXECUTE` |
| Notes | Implicit DDL commit, time in `DATE`, service/PDB setup | MVCC, vacuum/statistics, DDL transaction exceptions | InnoDB, SQL mode, isolation, implicit commits | Separate release/defaults/features from MySQL; do not copy MySQL assumptions | Edition/collation/T-SQL differences; plan/Query Store features may vary by edition |

This table is a conceptual starting point. Verify exact types, collation, time zones, case comparison, NULL ordering, isolation, and DDL commits against product/version settings before porting code between databases.

## 10. Official Documentation and Further Reading

- [Oracle Database Installation Guide](https://docs.oracle.com/en/database/oracle/oracle-database/26/ladbi/)
- [Oracle AI Database Free](https://www.oracle.com/database/free/)
- [Oracle SQL Language Reference: SQL comments and hints](https://docs.oracle.com/en/database/oracle/oracle-database/26/sqlrf/Comments.html)
- [Oracle SQL Tuning Guide](https://docs.oracle.com/en/database/oracle/oracle-database/26/tgsql/)
- [PostgreSQL installation](https://www.postgresql.org/download/)
- [PostgreSQL documentation and supported versions](https://www.postgresql.org/docs/current/)
- [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html)
- [MySQL 8.4 installation](https://dev.mysql.com/doc/refman/8.4/en/installing.html)
- [MySQL 8.4 optimizer hints](https://dev.mysql.com/doc/refman/8.4/en/optimizer-hints.html)
- [MySQL stored procedures](https://dev.mysql.com/doc/refman/8.4/en/create-procedure.html)
- [MariaDB installation](https://mariadb.com/docs/server/server-management/install-and-upgrade-mariadb/installing-mariadb)
- [MariaDB documentation](https://mariadb.com/docs)
- [MariaDB CREATE PROCEDURE](https://mariadb.com/docs/server/server-usage/stored-routines/stored-procedures/create-procedure)
- [MariaDB optimizer hints](https://mariadb.com/docs/server/ha-and-performance/optimization-and-tuning/optimizer-hints)
- [SQL Server installation on Windows](https://learn.microsoft.com/en-us/sql/database-engine/install-windows/install-sql-server)
- [SQL Server containers on Linux](https://learn.microsoft.com/en-us/sql/linux/install-upgrade/quickstart-install-docker)
- [SQL Server query hints](https://learn.microsoft.com/en-us/sql/t-sql/queries/hints-transact-sql)
- [SQL Server CREATE PROCEDURE](https://learn.microsoft.com/en-us/sql/t-sql/statements/create-procedure-transact-sql)
- [DBeaver documentation](https://dbeaver.com/docs/dbeaver/)
- [Oracle SQL Developer](https://www.oracle.com/database/sqldeveloper/)
- [Quest Toad products](https://www.quest.com/toad/)

Always check current official guidance for the target product version and edition. Community Q&A and blogs can provide practical tips, but verify operational commands, recovery, and licensing against official documentation and organizational standards.

## Installation, development, adoption and operational failure modes

**Representative failure mode:** locks, pool exhaustion or replica lag

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check version, driver, migrations and restore |
| Development/integration and diagnosis | inspect PostgreSQL views or engine equivalent and plan |
| Mitigation and recovery | fix long transaction, approved rollback or roll-forward; avoid blind session kill |
| Exit and acceptance | verify reconciliation, blocking, p95 and replica lag |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)

## Additional practical deep dives

- [Advanced business SQL and MERGE](03-advanced-sql-business.md)
- [Dialect dates, weekdays, arithmetic and aggregates](05-sql-dialect-functions.md)
- [Complex SQL in MyBatis/JPA](06-mybatis-jpa-complex-sql.md)

## Database query plans, locks and migration

[한국어](database_professional_guide.ko.md)

Prerequisites: relational algebra, transaction semantics and indexes. In a disposable PostgreSQL DB create a table with tenant, created_at, status and primary key. Compare a query constrained by tenant and ordered by time against a composite (tenant_id, created_at) index. In an approved environment use `EXPLAIN (ANALYZE, BUFFERS) SELECT ...` (runs the query; never use blindly for writes). Compare estimated vs actual rows, scan type, filter removal, loops, buffer hits/reads and sort spill; the optimizer may choose a sequential scan for broad filters. Indexes add writes, storage and maintenance. Keyset pagination needs deterministic tie-breaker: (created_at,id) ordered together; offset can scan/discard many rows.

### Locking experiment

Use two sessions in a disposable DB. Session A begins and updates one row without committing; B tries same row and may wait. Inspect `pg_stat_activity` and `pg_locks` with authorized access; rollback both sessions. A consistent lock order and short transactions reduce deadlock potential, but don't replace retries of complete transactions where appropriate. For optimistic concurrency use a version predicate and check row count.

### Staff / principal

Measure pool wait, transaction duration, locks, dead tuples, replication lag and WAL/IO. Backfills in bounded batches and backward compatible migrations prevent rollout failure. Define restore proof and data owner. Do not equate replica lag with RPO without examining durable commit and failover policy. Compare index and partition choices using representative data and growth; avoid premature sharding. See [capacity](../architecture/02-resilience-capacity.md).

### Installation, development, adoption and operational failure modes

**Representative failure mode:** plan regression or deadlock

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | establish data distributions, statistics, indexes and isolation |
| Development/integration and diagnosis | examine estimated plan, lock view and deadlock logs |
| Mitigation and recovery | validate query/index change and align lock order with bounded retry |
| Exit and acceptance | verify rows, p95, retry and replication impact |

### Additional practical deep dives

## JOIN semantics, execution algorithms and SQL tuning

[Korean](database_professional_guide.ko.md) · [Business SQL](03-advanced-sql-business.md)

### 1. Logical JOIN differences

Assume left A keys {1,2}, right B keys {2,3}, one row per key. Real data may have NULL and duplicates; agree on result grain.

| Type | Result (A,B) | Use and caveat |
|---|---|---|
| INNER | (2,2) | Matches; loses unmatched rows |
| LEFT OUTER | (1,NULL),(2,2) | Keep every customer; right-side WHERE may eliminate unmatched |
| RIGHT OUTER | (2,2),(NULL,3) | Preserve right; can swap tables into LEFT |
| FULL OUTER | (1,NULL),(2,2),(NULL,3) | Cross-system reconciliation; general FULL JOIN absent in MySQL/MariaDB |
| CROSS | (1,2),(1,3),(2,2),(2,3) | Cartesian combinations; multiplicative size |
| SELF | Two aliases of A | Hierarchies, previous rows; cycles and duplicates |
| SEMI | A key 2 only | EXISTS; keeps one left row despite multiple matches |
| ANTI | A key 1 only | NOT EXISTS; NOT IN NULL trap |
| NON-EQUI | Depends on predicate | Range/effective dates; overlapping ranges multiply results |
| LATERAL/APPLY | Calculate per left row | Top-N per customer; engine/version differences |
| NATURAL/USING | Same-name / named keys | NATURAL can silently change with schema; prefer explicit ON |

```sql
SELECT c.id,COUNT(o.id) AS paid
FROM customer c LEFT JOIN orders o
ON c.id=o.customer_id AND o.status='PAID'
GROUP BY c.id ORDER BY c.id;
-- Moving status to WHERE loses customers without orders.
SELECT c.id FROM customer c WHERE EXISTS (
 SELECT 1 FROM orders o WHERE o.customer_id=c.id
);
SELECT e.name,m.name AS manager FROM employee e LEFT JOIN employee m ON m.id=e.manager_id;
```

For m and n repeated keys, a join creates m*n rows. COUNT(*) on unmatched LEFT rows counts one; COUNT(o.id) counts actual matches. Emulate FULL with LEFT JOIN UNION ALL reverse LEFT JOIN restricted to missing non-null PK. UNION can incorrectly remove legitimate duplicate outputs.

```sql
-- PostgreSQL LATERAL
SELECT c.id,x.id AS latest_order
FROM customer c LEFT JOIN LATERAL (
 SELECT id FROM orders o WHERE o.customer_id=c.id
 ORDER BY ordered_at DESC,id DESC LIMIT 1
) x ON TRUE;
```

Check SQL Server OUTER APPLY/TOP(1), Oracle OUTER APPLY/FETCH FIRST, MySQL 8.0.14+ lateral derived tables and Snowflake lateral constraints. The window alternative is in the business guide.

### 2. Physical algorithms are separate from logical joins

| Algorithm | Suitable when | Bottleneck |
|---|---|---|
| Nested loop | Small outer and efficient inner lookup | Repeated lookup/random I/O, bad outer estimate |
| Index nested loop | Selective key with index | Repeated seeks for many outer rows |
| Hash join | Large equi-join, no ordering needed | Build memory/spill, skew |
| Sort-merge | Sorted inputs, large join supported by engine | Sort cost and duplicate groups |
| Broadcast/distributed hash | Small build side across workers | Network and worker memory |
| Shuffle/repartition | Large distributed inputs | Network shuffle, skewed hot partitions |

INNER is not always faster than LEFT; EXISTS is not always faster than IN. Selectivity, cardinality, order, index, memory, skew and engine determine plans. Optimizers may decorrelate and implement semi-joins; outer joins and correlation can constrain reordering.

### 3. Read execution plans

| DB | Estimated/actual plans and evidence |
|---|---|
| PostgreSQL | EXPLAIN; EXPLAIN (ANALYZE, BUFFERS) SELECT ...; rows/loops, scans, hash batches, sort |
| Oracle | EXPLAIN PLAN FOR ...; SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY); with approved runtime stats DISPLAY_CURSOR(NULL,NULL,'ALLSTATS LAST') |
| MySQL 8.4 | EXPLAIN FORMAT=JSON SELECT ...; EXPLAIN ANALYZE SELECT ...; rows, filtered, loops |
| MariaDB | EXPLAIN FORMAT=JSON ...; ANALYZE FORMAT=JSON SELECT ...; version-specific actual stats |
| SQL Server | Estimated/Actual Execution Plan in SSMS, SET STATISTICS IO ON; SET STATISTICS TIME ON; actual rows/logical reads |
| Snowflake | EXPLAIN USING TEXT SELECT ...; Query Profile after execution, partitions/bytes/spill/warehouse |
| SQLite | EXPLAIN QUERY PLAN; SCAN/SEARCH/temp B-tree |
| DuckDB | EXPLAIN / EXPLAIN ANALYZE; operator cardinality/time |

Actual plans/ANALYZE may execute SQL. Approve read scope and cost; do not blindly apply to writes. Check Oracle stats settings and permissions, SQL Server cache and Snowflake warehouse cost.

Estimated 10 vs actual one million rows: investigate statistics, correlated columns, skew, casts and parameter-sensitive plans. Estimated cost is engine-specific, not milliseconds. Do not sum parallel operator times as wall clock.

### 4. Index, SARGability and pagination

```sql
CREATE INDEX orders_customer_time ON orders(customer_id,ordered_at DESC,id DESC);
SELECT id,ordered_at FROM orders
WHERE customer_id=1 AND ordered_at>='2026-01-01'
AND ordered_at<'2026-02-01' ORDER BY ordered_at DESC,id DESC;
-- Often poor: WHERE DATE(ordered_at)='2026-01-01' unless matching expression index
SELECT id,ordered_at FROM orders WHERE customer_id=1
AND (ordered_at<'2026-01-02 09:00:00'
 OR (ordered_at='2026-01-02 09:00:00' AND id<102))
ORDER BY ordered_at DESC,id DESC;
```

B-tree supports equality/range/order depending on key order, direction and selectivity. Covering/INCLUDE vary; expression/function indexes, PG partial, SQL Server filtered, bitmap/GIN/GiST and columnstore serve different workloads. SELECT * can increase network, heap access and memory. Prefix vs leading-wildcard LIKE differs with collation. Check implicit casts, OR, wildcard and column functions in plan. Indexes add write amplification, WAL/redo, space and maintenance. Full scan may win for broad ranges.

Deep OFFSET reads/discards rows; keyset needs stable ordering and unique tie-breaker plus snapshot contract. Partition pruning is separate from indexing and depends on predicates/skew. CTE inlining/materialization vary by version; no universal speed rule.

### 5. Benchmark 120,000 rows

```bash
python hands-on-labs/sql_benchmark.py
```

Verify identical 50 rows, compare full scan/temp sort to composite index search over 25 warm runs. Print median/p95; no timing threshold in CI. Production assessment also measures cold/warm cache, skew, parallel load, selectivity, write/index build overhead, memory/IO and pool wait. Check correctness and plan first.

### 6. Failures, concurrency and Staff/Principal decisions

- Long transactions/deadlocks: consistent lock order, short transactions, bounded whole-transaction retry and business idempotency. Lock timeout alone does not remove cause.
- Bulk DML: chunks/checkpoints, reconciliation, replica lag/WAL, row counts, staging checks. Expand/contract improves rollback options.
- Slow screens: API trace separates DB time, connection wait, ORM serialization and N+1; capture fingerprints and representative redacted bind values.
- Regression: compare previous plan for same parameters/environment; test stats, index and rewrite individually. Hints need version/data evidence and removal plan.
- Prefer set processing to thousands of app queries, but bound returned data with paging/streaming/fetch size and measure concurrency.
- Acceptance: same business result and ACL, p95/p99, reads, spill, locks, CPU and write cost within budget; record rollback and owner.

References: [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html), [MySQL EXPLAIN](https://dev.mysql.com/doc/refman/8.4/en/explain.html), [SQLite EQP](https://sqlite.org/eqp.html).
