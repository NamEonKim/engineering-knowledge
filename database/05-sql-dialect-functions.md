# SQL dialect function reference: date, weekday, arithmetic, text and aggregates

[Korean](05-sql-dialect-functions.ko.md) · [Business SQL](03-advanced-sql-business.md) · [JOIN and performance](04-join-and-query-performance.md)

## Scope

Representative function coverage, not every product function. Target Oracle 19c, PostgreSQL 15+, MySQL 8.4, MariaDB 10.11, SQL Server 2022 and Snowflake; check actual versions, SQL mode, locale, time zone, collation and types. In expressions d1/d2 are dates/timestamps, a/b/n numeric, s/t strings, j JSON, g/v grouping and measure columns.

## A. Date, time, week / 날짜·시간·요일

Examples use a date/timestamp column `d`, numeric `n`, strings `s`, `t`, and group columns `g`, `v`. Each cell is an expression, not a complete query. Oracle 19c, PostgreSQL 15+, MySQL 8.4, MariaDB 10.11, SQL Server 2022 and Snowflake are reference targets; verify minor versions and types. MySQL/MariaDB share many functions, but are not interchangeable.

| Task / 목적 | Oracle | PostgreSQL | MySQL / MariaDB | SQL Server | Snowflake |
|---|---|---|---|---|---|
| Current date / 오늘 | `TRUNC(CURRENT_DATE)` | `CURRENT_DATE` | `CURRENT_DATE()` | `CAST(SYSDATETIME() AS date)` | `CURRENT_DATE()` |
| Timestamp / 현재 시각 | `SYSTIMESTAMP` | `CURRENT_TIMESTAMP` | `CURRENT_TIMESTAMP(6)` | `SYSDATETIMEOFFSET()` | `CURRENT_TIMESTAMP()` |
| UTC / UTC 시각 | `SYS_EXTRACT_UTC(SYSTIMESTAMP)` | `CURRENT_TIMESTAMP AT TIME ZONE 'UTC'` | `UTC_TIMESTAMP()` | `SYSUTCDATETIME()` | `CONVERT_TIMEZONE('UTC',CURRENT_TIMESTAMP())` |
| Year / 연도 | `EXTRACT(YEAR FROM d)` | same | `YEAR(d)` | `YEAR(d)` | `YEAR(d)` |
| Month / 월 | `EXTRACT(MONTH FROM d)` | same | `MONTH(d)` | `MONTH(d)` | `MONTH(d)` |
| Day / 일 | `EXTRACT(DAY FROM d)` | same | `DAY(d)` | `DAY(d)` | `DAY(d)` |
| Hour / 시 | `EXTRACT(HOUR FROM CAST(d AS TIMESTAMP))` | `EXTRACT(HOUR FROM d)` | `HOUR(d)` | `DATEPART(hour,d)` | `HOUR(d)` |
| Day start / 일 시작 | `TRUNC(d)` | `date_trunc('day',d)` | `DATE(d)` | `DATETRUNC(day,d)` | `DATE_TRUNC('day',d)` |
| Month start / 월 시작 | `TRUNC(d,'MM')` | `date_trunc('month',d)` | `DATE_SUB(DATE(d),INTERVAL DAY(d)-1 DAY)` | `DATETRUNC(month,d)` | `DATE_TRUNC('month',d)` |
| Month end / 월말 | `LAST_DAY(d)` | `(date_trunc('month',d)+interval '1 month - 1 day')::date` | `LAST_DAY(d)` | `EOMONTH(d)` | `LAST_DAY(d,'month')` |
| ISO Monday / ISO 주 시작 | `TRUNC(d,'IW')` | `date_trunc('week',d)` | `DATE_SUB(DATE(d),INTERVAL WEEKDAY(d) DAY)` | `DATETRUNC(iso_week,d)` | `DATEADD(day,1-DAYOFWEEKISO(d),TO_DATE(d))` |
| ISO weekday 1–7 / 요일 | `TRUNC(d)-TRUNC(d,'IW')+1` | `EXTRACT(ISODOW FROM d)` | `WEEKDAY(d)+1` | `((DATEDIFF(day,'19000101',CAST(d AS date))%7+7)%7)+1` | `DAYOFWEEKISO(d)` |
| ISO week / 주차 | `TO_CHAR(d,'IW')` | `EXTRACT(WEEK FROM d)` | `WEEK(d,3)` | `DATEPART(iso_week,d)` | `WEEKISO(d)` |
| ISO week year / 주차 연도 | `TO_CHAR(d,'IYYY')` | `EXTRACT(ISOYEAR FROM d)` | `YEARWEEK(d,3) DIV 100` | `YEAR(DATEADD(day,3,DATETRUNC(iso_week,d)))` | `YEAROFWEEKISO(d)` |
| Weekday label / 요일명 | `TO_CHAR(d,'DY','NLS_DATE_LANGUAGE=English')` | `to_char(d,'Dy')` | `DAYNAME(d)` | `DATENAME(weekday,d)` | `DAYNAME(d)` |
| Add days / 일 더하기 | `d+7` (DATE) | `d+interval '7 days'` | `DATE_ADD(d,INTERVAL 7 DAY)` | `DATEADD(day,7,d)` | `DATEADD(day,7,d)` |
| Subtract months / 월 빼기 | `ADD_MONTHS(d,-1)` | `d-interval '1 month'` | `DATE_SUB(d,INTERVAL 1 MONTH)` | `DATEADD(month,-1,d)` | `DATEADD(month,-1,d)` |
| Days between / 날짜 차이 | `TRUNC(d2)-TRUNC(d1)` | `d2::date-d1::date` | `DATEDIFF(d2,d1)` | `DATEDIFF(day,d1,d2)` | `DATEDIFF(day,d1,d2)` |
| Format / 출력 | `TO_CHAR(d,'YYYY-MM-DD')` | same | `DATE_FORMAT(d,'%Y-%m-%d')` | `CONVERT(char(10),d,23)` | `TO_CHAR(d,'YYYY-MM-DD')` |
| Parse / 문자열→날짜 | `TO_DATE(s,'YYYY-MM-DD')` | `to_date(s,'YYYY-MM-DD')` | `STR_TO_DATE(s,'%Y-%m-%d')` | `TRY_CONVERT(date,s,23)` | `TRY_TO_DATE(s,'YYYY-MM-DD')` |

## B. Arithmetic and NULL / 계산·NULL

| Task / 목적 | Oracle | PostgreSQL | MySQL / MariaDB | SQL Server | Snowflake |
|---|---|---|---|---|---|
| Add/subtract/multiply / 사칙 | `a+b,a-b,a*b` | same | same | same | same |
| Fraction division / 실수·소수 나눗셈 | `CAST(a AS NUMBER(20,4))/NULLIF(b,0)` | `CAST(a AS numeric(20,4))/NULLIF(b,0)` | `CAST(a AS DECIMAL(20,4))/NULLIF(b,0)` | `CAST(a AS decimal(20,4))/NULLIF(b,0)` | `CAST(a AS NUMBER(20,4))/NULLIF(b,0)` |
| Rounding / 반올림 | `ROUND(n,2)` | `ROUND(n::numeric,2)` | `ROUND(n,2)` | `ROUND(n,2)` | `ROUND(n,2)` |
| Truncate / 절삭 | `TRUNC(n,2)` | `TRUNC(n::numeric,2)` | `TRUNCATE(n,2)` | `ROUND(n,2,1)` | `TRUNC(n,2)` |
| Ceiling/floor / 올림·내림 | `CEIL(n),FLOOR(n)` | same | same | `CEILING(n),FLOOR(n)` | `CEIL(n),FLOOR(n)` |
| Absolute/sign / 절댓값·부호 | `ABS(n),SIGN(n)` | same | same | same | same |
| Remainder / 나머지 | `MOD(a,b)` | `MOD(a,b)` | `MOD(a,b)` | `a%b` | `MOD(a,b)` |
| Power/root / 거듭제곱·제곱근 | `POWER(a,b),SQRT(n)` | same | same | same | same |
| Conditional / 조건 | `CASE WHEN ... THEN ... ELSE ... END` | same | same | same | same |
| First non-null / 대체 | `COALESCE(a,b)`, `NVL(a,b)` | `COALESCE(a,b)` | `COALESCE(a,b)`, `IFNULL(a,b)` | `COALESCE(a,b)`, `ISNULL(a,b)` | `COALESCE(a,b)`, `NVL(a,b)` |
| NULL if equal / 동일하면 NULL | `NULLIF(a,b)` | same | same | same | same |
| Max of values / 값 중 최대 | `GREATEST(a,b)` | same | same | `GREATEST(a,b)` (2022+) | same |
| Cast / 자료형 변환 | `CAST(s AS NUMBER)` | `CAST(s AS numeric)` | `CAST(s AS DECIMAL(20,4))` | `TRY_CAST(s AS decimal(20,4))` | `TRY_TO_DECIMAL(s,20,4)` |

## C. Text, search and JSON / 문자열·검색·JSON

| Task / 목적 | Oracle | PostgreSQL | MySQL / MariaDB | SQL Server | Snowflake |
|---|---|---|---|---|---|
| Concatenate / 연결 | `s \|\| t` | `s \|\| t` | `CONCAT(s,t)` | `CONCAT(s,t)` | `s \|\| t` |
| Substring / 부분 | `SUBSTR(s,1,3)` | `SUBSTRING(s FROM 1 FOR 3)` | `SUBSTRING(s,1,3)` | `SUBSTRING(s,1,3)` | `SUBSTR(s,1,3)` |
| Length / 길이 | `LENGTH(s)` | `CHAR_LENGTH(s)` | `CHAR_LENGTH(s)` | `LEN(s)` (trailing spaces excluded) | `LENGTH(s)` |
| Trim / 공백 제거 | `TRIM(s)` | same | same | same | same |
| Upper/lower / 대소문자 | `UPPER(s),LOWER(s)` | same | same | same | same |
| Replace / 치환 | `REPLACE(s,'a','b')` | same | same | same | same |
| Search position / 위치 | `INSTR(s,t)` | `POSITION(t IN s)` | `LOCATE(t,s)` | `CHARINDEX(t,s)` | `POSITION(t,s)` |
| Pad / 자리 맞춤 | `LPAD(s,5,'0')` | same | same | `RIGHT(REPLICATE('0',5)+s,5)` (truncates) | `LPAD(s,5,'0')` |
| Regex predicate / 정규식 | `REGEXP_LIKE(s,'^A')` | `s ~ '^A'` | MySQL `REGEXP_LIKE(s,'^A')`; MariaDB `s REGEXP '^A'` | 2022: LIKE/PATINDEX subset, not full regex | `REGEXP_LIKE(s,'A.*')` (implicit anchors) |
| JSON scalar / JSON 값 | `JSON_VALUE(j,'$.key')` | `j->>'key'` (json/jsonb) | `JSON_UNQUOTE(JSON_EXTRACT(j,'$.key'))` | `JSON_VALUE(j,'$.key')` | `j:key::string` (VARIANT) |
| JSON arrays to rows / 배열 펼치기 | `JSON_TABLE` | `jsonb_array_elements` | `JSON_TABLE` (MariaDB 10.6+) | `OPENJSON` | `LATERAL FLATTEN` |

## D. Aggregate, windows and reports / 집계·분석

| Task / 목적 | Oracle | PostgreSQL | MySQL / MariaDB | SQL Server | Snowflake |
|---|---|---|---|---|---|
| Row count / 행 수 | `COUNT(*)` | same | same | `COUNT_BIG(*)` for large counts | `COUNT(*)` |
| Non-null / 값 개수 | `COUNT(v)` | same | same | same | same |
| Distinct count / 고유값 | `COUNT(DISTINCT v)` | same | same | same | same |
| Sum/average / 합계·평균 | `SUM(v),AVG(v)` | same | same | same | same |
| Min/max / 최소·최대 | `MIN(v),MAX(v)` | same | same | same | same |
| Conditional aggregate / 조건 집계 | `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` | same; also `COUNT(*) FILTER(WHERE ...)` | CASE form | CASE form | CASE form or `COUNT_IF(...)` |
| Stddev sample / 표준편차 | `STDDEV_SAMP(v)` | same | same | `STDEV(v)` | `STDDEV_SAMP(v)` |
| Variance sample / 분산 | `VAR_SAMP(v)` | same | same | `VAR(v)` | `VAR_SAMP(v)` |
| Ordered string aggregation / 문자열 집계 | `LISTAGG(v,',') WITHIN GROUP(ORDER BY v)` | `string_agg(v,',' ORDER BY v)` | `GROUP_CONCAT(v ORDER BY v SEPARATOR ',')` | `STRING_AGG(v,',') WITHIN GROUP(ORDER BY v)` | `LISTAGG(v,',') WITHIN GROUP(ORDER BY v)` |
| Rank / 순위 | `ROW_NUMBER(),RANK(),DENSE_RANK()` with OVER | same | same (supported versions) | same | same |
| Previous/next / 이전·다음 | `LAG(v),LEAD(v)` with OVER | same | same | same | same |
| Running sum / 누적 | `SUM(v) OVER(PARTITION BY g ORDER BY d ROWS UNBOUNDED PRECEDING)` | same | same | same | same |
| Median / 중앙값 | `MEDIAN(v)` | `percentile_cont(0.5) WITHIN GROUP(ORDER BY v)` | MariaDB analytic MEDIAN; MySQL window-based emulation | `PERCENTILE_CONT(0.5) WITHIN GROUP(ORDER BY v) OVER(PARTITION BY g)` | `MEDIAN(v)` |
| Rollup / 소계 | `GROUP BY ROLLUP(g,d)` | same | `GROUP BY g,d WITH ROLLUP` | `GROUP BY ROLLUP(g,d)` | same |
| Grouping sets / 다차원 | `GROUP BY GROUPING SETS((g),(d),())` | same | UNION ALL equivalent where unsupported | same | same |
| Pivot / 행→열 | PIVOT or CASE aggregates | CASE aggregates; crosstab extension optional | CASE aggregates | PIVOT or CASE | PIVOT or CASE |

## E. Business date and numeric pitfalls

- Oracle DATE includes hours/minutes/seconds; character empty strings may behave as NULL. ADD_MONTHS has end-of-month rules and NLS_CALENDAR dependency.
- PostgreSQL CURRENT_TIMESTAMP is transaction start; clock_timestamp() is wall clock. Distinguish timestamp without time zone and timestamptz.
- MySQL/MariaDB WEEKDAY starts Monday at 0; DAYOFWEEK starts Sunday at 1. Specify WEEK mode, lc_time_names, SQL mode and timezone tables.
- SQL Server DATEPART(weekday,d) depends on DATEFIRST/language; ISO week/year can differ from calendar year. DATETRUNC needs SQL Server 2022+.
- Snowflake distinguishes TIMESTAMP_NTZ/LTZ/TZ, WEEK_START and WEEK_OF_YEAR_POLICY; ISO functions avoid some session dependencies.
- Test leap day, adding a month to January 31, 2021-01-01 (ISO 2020-W53), DST gap/fold and end-of-period time. ADD_MONTHS, DATEADD and interval arithmetic can have different month-end behavior.
- Agree precision, overflow, discount/tax rounding rules. AVG(integer) and integer division differ by return type; avoid accidental floating-point money. NULLIF protects zero divisor; replacing NULL with zero is a business decision. GREATEST/LEAST, CONCAT with NULL and NVL/ISNULL/COALESCE type precedence differ.
- Check character versus byte length, LEN trailing spaces, regex Unicode/collation and string aggregate limits. MySQL GROUP_CONCAT depends on group_concat_max_len; SQL Server STRING_AGG limits depend on input type.

## F. Period aggregation and index

Group by dialect-specific month-start function while the WHERE uses a bound half-open range of the original timestamp.

```sql
-- PostgreSQL
SELECT date_trunc('month',o.ordered_at) AS month_start,
       SUM(i.qty*i.unit_cents) AS cents
FROM orders o JOIN order_item i ON i.order_id=o.id
WHERE o.ordered_at >= TIMESTAMP '2026-01-01 00:00:00'
AND o.ordered_at < TIMESTAMP '2026-02-01 00:00:00'
AND o.status='PAID'
GROUP BY date_trunc('month',o.ordered_at);
```

Use Oracle TRUNC(...,'MM'), MySQL/MariaDB DATE_FORMAT(...,'%Y-%m-01') or date expression, SQL Server DATETRUNC(month,...), Snowflake DATE_TRUNC('month',...). String and date group keys differ. Wrapping indexed columns in WHERE functions may defeat normal range scans; consider matching expression/computed/generated indexes. Use a business calendar table for holidays, not weekday arithmetic alone.

Runnable SQLite/DuckDB tests are in the [business SQL guide](03-advanced-sql-business.md). Reference tables are not evidence of executing each function on all servers.


## Official references / 공식 문서

- [Oracle SQL functions](https://docs.oracle.com/en/database/oracle/oracle-database/19/sqlrf/Functions.html)
- [PostgreSQL date/time](https://www.postgresql.org/docs/18/functions-datetime.html) · [aggregate functions](https://www.postgresql.org/docs/18/functions-aggregate.html)
- [MySQL 8.4 functions](https://dev.mysql.com/doc/refman/8.4/en/functions.html) · [date/time](https://dev.mysql.com/doc/refman/8.4/en/date-and-time-functions.html)
- [MariaDB functions](https://mariadb.com/docs/server/reference/sql-functions)
- [SQL Server functions](https://learn.microsoft.com/en-us/sql/t-sql/functions/functions) · [DATEPART](https://learn.microsoft.com/en-us/sql/t-sql/functions/datepart-transact-sql)
- [Snowflake functions](https://docs.snowflake.com/en/sql-reference/functions-all)
