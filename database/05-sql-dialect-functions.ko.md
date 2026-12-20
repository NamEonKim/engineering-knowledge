# DB별 SQL 함수 사전: 날짜·요일·계산·문자열·집계

[English](05-sql-dialect-functions.md) · [실무 SQL](03-advanced-sql-business.ko.md) · [JOIN 및 성능](04-join-and-query-performance.ko.md)

## 사용법과 범위

Oracle 19c, PostgreSQL 15+, MySQL 8.4, MariaDB 10.11, SQL Server 2022, Snowflake 기준 대표 함수이며, 모든 제품의 모든 함수 목록은 아니다. MySQL/MariaDB 공통 부분을 표시하고 실제 차이는 따로 표기한다. 표의 d/d1/d2는 날짜 또는 timestamp, a/b/n은 숫자, s/t는 문자열, j는 JSON, g/v는 집계 그룹/값이다. 컬럼/변수 자료형을 실제 DB에 맞게 지정한다. 버전 및 SQL mode, locale, time zone, collation을 먼저 확인한다.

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

## E. 업무 날짜와 숫자의 특이사항

- Oracle DATE는 시·분·초까지 포함한다. Oracle 빈 문자열은 NULL로 취급되는 문자형 문맥에 유의한다. Oracle ADD_MONTHS는 월말에 마지막 날 정책이 적용되고 NLS_CALENDAR 영향이 있다.
- PostgreSQL CURRENT_TIMESTAMP는 transaction 시작 시각이다; clock_timestamp()는 실제 호출 시각. timestamp without time zone과 timestamptz를 구분한다.
- MySQL/MariaDB WEEKDAY는 월요일 0, DAYOFWEEK는 일요일 1; WEEK(d,mode)와 lc_time_names, SQL mode, timezone table을 명확히 한다.
- SQL Server DATEPART(weekday,d)는 DATEFIRST/언어 영향을 받는다. ISO week와 ISO week year가 달력 연도와 다를 수 있다. DATETRUNC는 SQL Server 2022 이상.
- Snowflake TIMESTAMP_NTZ/LTZ/TZ와 WEEK_START/WEEK_OF_YEAR_POLICY를 구분하고 ISO 함수로 세션 차이를 줄인다.
- 윤년 2024-02-29, 2026-01-31에 한 달 추가, 연도 경계 2021-01-01(ISO 2020-W53), DST gap/fold, 월말/일자 종료 시각을 테스트한다. ADD_MONTHS, DATEADD, interval 연산은 월말 규칙이 같지 않을 수 있다.
- SUM/AVG와 소수 정밀도, overflow, 할인·부가세·반올림 단위는 계약한다. AVG(integer)와 정수 나눗셈은 DB별 결과 타입이 다르다. 부동소수점을 금액에 무심코 사용하지 않는다. NULLIF로 0 분모를 보호하되 NULL을 0으로 대체할지는 업무 결정이다. GREATEST/LEAST·CONCAT·NULL 처리와 NVL/ISNULL/COALESCE의 자료형 우선순위도 차이가 있다.
- LENGTH는 문자/byte, LEN은 trailing spaces, regexp의 Unicode/collation, string aggregation의 최대 길이/overflow를 점검한다. MySQL GROUP_CONCAT은 group_concat_max_len 영향, SQL Server STRING_AGG는 입력 타입에 따라 제한이 있으므로 큰 결과는 적절한 타입으로 변환한다.

## F. 날짜별 집계와 인덱스

월별 매출은 DB별 월 시작 함수로 GROUP BY하되 WHERE는 원본 컬럼의 범위를 바인딩한다.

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

Oracle TRUNC(...,'MM'), MySQL/MariaDB DATE_FORMAT(...,'%Y-%m-01') 또는 날짜 표현식, SQL Server DATETRUNC(month,...), Snowflake DATE_TRUNC('month',...)로 그룹 함수만 치환한다. 문자열 그룹 타입이 날짜 타입과 다른 점을 확인한다. WHERE TO_CHAR/DATE_FORMAT로 컬럼을 감싸면 일반 인덱스 range scan이 어려울 수 있다; expression/function index 또는 computed/generated column이 있는 경우 별도 평가한다. 휴일/영업일은 국가·회사별 calendar table로 모델링하고 요일만으로 계산하지 않는다.

SQLite/DuckDB 기반 실제 SQL 실습은 [업무 SQL](03-advanced-sql-business.ko.md)에서 실행한다. 이 함수표는 제품별 참조이며 모든 서버에서 직접 실행한 검증 결과가 아니다.


## Official references / 공식 문서

- [Oracle SQL functions](https://docs.oracle.com/en/database/oracle/oracle-database/19/sqlrf/Functions.html)
- [PostgreSQL date/time](https://www.postgresql.org/docs/18/functions-datetime.html) · [aggregate functions](https://www.postgresql.org/docs/18/functions-aggregate.html)
- [MySQL 8.4 functions](https://dev.mysql.com/doc/refman/8.4/en/functions.html) · [date/time](https://dev.mysql.com/doc/refman/8.4/en/date-and-time-functions.html)
- [MariaDB functions](https://mariadb.com/docs/server/reference/sql-functions)
- [SQL Server functions](https://learn.microsoft.com/en-us/sql/t-sql/functions/functions) · [DATEPART](https://learn.microsoft.com/en-us/sql/t-sql/functions/datepart-transact-sql)
- [Snowflake functions](https://docs.snowflake.com/en/sql-reference/functions-all)
