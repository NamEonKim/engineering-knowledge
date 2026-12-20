# Database Professional Guide

관계형 데이터베이스를 처음 설치·접속하는 방법부터 SQL 작성, 프로시저, 성능 점검, 마이그레이션과 운영까지 실무에서 반복되는 기본 작업을 정리합니다. 예시는 Oracle Database, PostgreSQL, MySQL, MariaDB, Microsoft SQL Server를 대상으로 합니다.

> **용어 메모:** 요청의 “orange”는 문맥상 **Oracle**을 뜻하는 것으로 해석했습니다. DB 클라이언트인 **Orange for Oracle**을 지칭한 것일 수도 있어 도구 비교에도 함께 적었습니다. Orange 제품의 기능·지원 DB·라이선스는 제품 버전과 에디션별로 확인하세요.
>
> **버전과 운영 주의:** 설치 옵션, SQL 문법, 에디션별 기능은 버전·운영체제·클라우드 서비스에 따라 다릅니다. 아래 예시는 학습과 개발의 출발점이지, 운영 서버에 그대로 적용할 배포 스크립트가 아닙니다. 실제 작업 전에는 대상 버전의 공식 문서와 변경 승인 절차를 확인하세요.

## 1. 데이터베이스와 도구 선택

### 주요 제품 한눈에 보기

| 제품 | 흔한 사용 환경 | 설치·시작점 | 알아둘 특성 |
|---|---|---|---|
| Oracle Database | 대규모 기업 업무, 기존 Oracle 시스템 | Oracle Database 설치 가이드 또는 승인된 관리형 서비스 | 스키마가 사용자와 강하게 연결되고, 시퀀스·PL/SQL·옵티마이저 힌트 등 Oracle 고유 기능이 많음 |
| PostgreSQL | 범용 업무 시스템, 복잡한 SQL, 오픈소스 기반 서비스 | PostgreSQL 설치 가이드와 지원 버전 정책 | 표준 SQL과 확장성이 강점. 스키마는 데이터베이스 안의 이름 공간이며 MVCC를 사용 |
| MySQL | 웹 서비스, 콘텐츠·트랜잭션 시스템 | MySQL Community Server 설치 가이드 또는 관리형 서비스 | InnoDB, SQL mode, 복제 및 버전별 기본값을 확인 |
| MariaDB | MySQL에서 파생된 별도 오픈소스 관계형 DB 환경 | MariaDB Server 설치 가이드 또는 관리형 서비스 | MySQL과 호환되는 부분이 많지만 별도 제품임. 버전별 기능·기본값·드라이버를 따로 확인 |
| Microsoft SQL Server | Windows 중심 업무 시스템, Microsoft 생태계 | SQL Server 설치 가이드와 SQL Server Management Studio(SSMS) | T-SQL, `IDENTITY`, `TOP`, Query Store 등 Microsoft 고유 기능이 있음. 에디션별 제한 확인 |

로컬 학습에는 공식 배포판이나 로컬 전용 컨테이너를 고려할 수 있습니다. Oracle AI Database Free는 CPU·메모리·데이터 저장량 제한(현재 안내 기준 최대 2 CPU, RAM 2 GB, 사용자 데이터 12 GB)이 있으므로 실제 사용 전 라이선스와 최신 제한을 확인합니다. SQL Server Developer는 개발·테스트 전용이며 운영용이 아닙니다. 설치 후에는 서버가 외부에 불필요하게 노출되지 않도록 바인딩 주소, 방화벽, 계정과 인증을 점검합니다.

### DB 클라이언트 선택

| 도구 | 적합한 경우 | 주의할 점 |
|---|---|---|
| DBeaver | 한 화면에서 여러 DB를 다루려는 경우. JDBC 기반 드라이버와 에디션별 지원 범위를 확인 | Community와 상용 에디션의 기능 및 드라이버 지원 차이를 확인 |
| Oracle SQL Developer | Oracle SQL/PL/SQL 개발, 데이터 사전 탐색, Oracle 관리 작업 | Oracle 중심 도구. 다른 DB 지원 기능과 이관 기능은 버전별 안내 확인 |
| Toad | Quest의 제품군 중 대상 DB에 맞는 도구와 관리 기능이 필요한 팀 | Oracle용, SQL Server용 등 제품이 나뉘므로 이름만 보고 기능을 가정하지 말고 에디션·라이선스 확인 |
| Orange for Oracle | 조직에서 Oracle용 Orange 제품을 사용 중인 경우 | Oracle 전용인지, 접속 드라이버·서버 버전·OS가 지원되는지 제품 설명서 확인 |
| pgAdmin / MySQL Workbench / MariaDB용 클라이언트 / SSMS | 각각 PostgreSQL / MySQL / MariaDB / SQL Server 전용 관리가 필요한 경우 | 제품별 권한·운영 기능이 달라 여러 DB를 함께 다루는 환경에서는 공통 클라이언트와 병행 가능 |

**선택 기준:** 이기종 DB를 함께 다루면 DBeaver 같은 범용 도구가 편리하고, 특정 제품의 관리·개발 기능이 중요하면 해당 제조사의 전용 도구를 병행합니다. 팀이 사용하는 DB 버전과 인증 방식으로 연결 테스트를 해보고, 비밀번호 저장·내보내기·쿼리 기록 정책도 확인하세요.

## 2. 설치 후 첫 SQL

DB 서버 설치는 제품별 설치 프로그램, 패키지, 컨테이너, 클라우드 관리형 서비스 중 운영체제와 조직 표준에 맞는 방법을 선택합니다. 설치 프로그램이나 컨테이너 명령은 버전 및 배포 방식에 의존하므로 해당 제품의 공식 설치 가이드를 사용하세요. DB 설치와 SQL 실행은 별개의 단계입니다.

1. **개발/운영 환경과 서버 주소를 확인합니다.** 운영 DB에 실수로 접속하지 않도록 연결 이름, 색상, 사용자 권한을 환경별로 구분합니다.
2. **드라이버를 설치하거나 갱신합니다.** 클라이언트가 제공하는 공식 드라이버 저장소 또는 DB 제조사 배포본을 사용합니다.
3. **접속 정보를 입력합니다.** 호스트, 포트, 데이터베이스/서비스명, 사용자, TLS 설정을 DBA 또는 플랫폼 설정과 대조합니다. 기본 포트(Oracle listener 1521, PostgreSQL 5432, MySQL/MariaDB 3306, SQL Server 1433)는 바뀔 수 있으므로 방화벽을 열기 전에 실제 설정을 확인합니다.
4. **연결을 테스트하고 권한을 확인합니다.** 접속이 된다고 해서 모든 스키마를 읽거나 변경할 권한이 있어야 하는 것은 아닙니다. 업무에 필요한 최소 권한만 요청합니다.
5. **트랜잭션 동작을 이해한 다음 변경 SQL을 실행합니다.** 먼저 개발 데이터로 검증하고, 중요한 변경은 승인된 배포 파이프라인으로 적용합니다.

### 제품별 설치 후 접속과 간단한 시작

| 제품 | 설치 후 확인 | CLI 접속 예시 |
|---|---|---|
| Oracle | Oracle Database 설치 프로그램/DBCA 또는 승인된 관리형 서비스를 사용합니다. 접속에 필요한 서비스명(PDB 포함 여부), listener, 사용자 스키마를 확인합니다. SQL Developer 또는 SQL*Plus/SQLcl로 접속합니다. | `sqlplus app_user@//<host>:1521/<service_name>` — 암호를 명령행에 쓰지 말고 프롬프트에서 입력합니다. |
| PostgreSQL | 공식 설치본으로 서버와 클러스터를 준비하고, 데이터베이스·스키마·역할을 구분합니다. `psql` 또는 pgAdmin을 사용합니다. | `psql -h <host> -p 5432 -U app_user -d app_db` — 암호 프롬프트나 승인된 인증 구성을 사용합니다. |
| MySQL | MySQL Community Server 또는 관리형 서비스를 준비하고, 계정에 필요한 데이터베이스 권한만 부여합니다. MySQL Workbench 또는 `mysql` 클라이언트를 사용합니다. | `mysql -h <host> -P 3306 -u app_user -p app_db` — `-p` 뒤에 암호를 붙이지 않습니다. |
| MariaDB | MySQL 설치 절차를 그대로 가정하지 말고 해당 버전의 MariaDB Server 설치 가이드와 클라이언트를 사용합니다. 스토리지 엔진·SQL mode·인증 플러그인을 확인합니다. | `mariadb -h <host> -P 3306 -u app_user -p app_db` — `-p` 뒤에 암호를 붙이지 않습니다. |
| SQL Server | SQL Server 설치/구성 후 인스턴스, 인증 방식, DB와 TLS 설정을 확인합니다. SSMS 또는 `sqlcmd`를 사용합니다. | Windows 통합 인증 예: `sqlcmd -S <server> -d <database> -E` — SQL 인증이나 TLS 옵션은 승인된 보안 설정에 맞춥니다. |

위 명령의 자리표시자를 실제 접속 환경에 맞게 바꿉니다. CLI 옵션은 클라이언트 버전에 따라 달라질 수 있습니다. 암호를 셸 기록, 프로세스 목록, 스크립트에 노출하지 말고 OS 통합 인증, 비밀 저장소, 보호된 클라이언트 연결 프로필을 사용합니다. Oracle 접속 주소는 SID가 아니라 서비스명을 사용하는 환경이 일반적이지만 실제 DBA가 제공한 접속 식별자를 따릅니다.

### 제품별 기본 SQL 차이

기본 조회·추가·수정·삭제 예시는 [SQL 문장 종류와 트랜잭션](#3-sql-문장-종류와-트랜잭션)을 참고하세요. 다음은 서로 다른 SQL 문법을 알아둘 때 유용한 예입니다.

| 제품 | 상위 N건 조회 예시 | 현재 날짜/시각 예시 |
|---|---|---|
| Oracle | `SELECT employee_id FROM employees FETCH FIRST 10 ROWS ONLY;` | `SELECT SYSDATE, SYSTIMESTAMP FROM dual;` |
| PostgreSQL | `SELECT employee_id FROM employees LIMIT 10;` | `SELECT CURRENT_DATE, CURRENT_TIMESTAMP;` |
| MySQL | `SELECT employee_id FROM employees LIMIT 10;` | `SELECT CURRENT_DATE(), CURRENT_TIMESTAMP();` |
| MariaDB | `SELECT employee_id FROM employees LIMIT 10;` | `SELECT CURRENT_DATE(), CURRENT_TIMESTAMP();` |
| SQL Server | `SELECT TOP (10) employee_id FROM dbo.employees;` | `SELECT SYSDATETIMEOFFSET();` |

상위 N건을 정렬과 함께 조회할 때는 결과가 결정적이도록 고유한 정렬 키까지 지정합니다. 예를 들어 PostgreSQL/MySQL/MariaDB는 `ORDER BY ... LIMIT`, SQL Server는 `ORDER BY ... OFFSET ... FETCH` 또는 `TOP ... ORDER BY`, Oracle은 `ORDER BY ... FETCH FIRST` 문법을 사용합니다. `LIMIT`, `TOP`, `FETCH FIRST`는 모든 제품에서 같은 문법으로 동작하지 않습니다.

아래는 연결 후 실행하는 세션 정보 조회입니다.

```sql
-- Oracle: 세션 사용자와 현재 시각 확인
SELECT USER, SYSTIMESTAMP FROM dual;

-- PostgreSQL: 현재 DB, 사용자, 서버 버전 확인
SELECT current_database(), current_user, version();

-- MySQL: 현재 DB, 사용자, 서버 버전 확인
SELECT DATABASE(), CURRENT_USER(), VERSION();

-- MariaDB: 현재 DB, 사용자, 서버 버전 확인
SELECT DATABASE(), CURRENT_USER(), VERSION();

-- SQL Server: 현재 DB, 로그인, 서버 버전 확인
SELECT DB_NAME() AS database_name, SUSER_SNAME() AS login_name,
       @@VERSION AS server_version;
```

제품 간 이식이 중요하면 제조사 고유 함수나 자료형 사용을 제한하고, 필요한 경우 각 DB에 맞는 저장소 계층을 둡니다. 단, 이식성을 위해 제품별 차이를 숨기면 성능·운영 기능을 잃을 수 있으므로 실제 요구사항에 따라 선택합니다.

## 3. SQL 문장 종류와 트랜잭션

| 분류 | 목적 | 대표 문장 | 주의사항 |
|---|---|---|---|
| DDL (Data Definition Language) | 스키마·객체 정의 | `CREATE`, `ALTER`, `DROP`, `TRUNCATE` | 객체 구조를 바꾸거나 데이터를 제거할 수 있습니다. 제품에 따라 암시적 커밋 여부가 다릅니다. |
| DML (Data Manipulation Language) | 행 조회·변경 | `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE` | `UPDATE`/`DELETE` 전 대상 행과 건수를 확인하고 트랜잭션·롤백 계획을 준비합니다. |
| DCL (Data Control Language) | 권한 관리 | `GRANT`, `REVOKE` | 권한을 역할 단위로 부여하고 업무에 필요한 최소 범위를 유지합니다. 세부 권한 문법은 제품별로 다릅니다. |
| TCL (Transaction Control Language) | 트랜잭션 제어 | `BEGIN`/`START TRANSACTION`, `COMMIT`, `ROLLBACK`, `SAVEPOINT` | 시작·커밋 구문과 DDL의 트랜잭션 참여 여부가 제품마다 다릅니다. |

### 기본 테이블 및 데이터 변경 예시

키 생성 문법은 표준이 완전히 같지 않으므로 아래처럼 제품별로 지정합니다.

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

-- MySQL: 정확한 버전, SQL mode, 스토리지 엔진을 확인
CREATE TABLE app_user (
    user_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email   VARCHAR(320) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- MariaDB: MySQL과 별도로 대상 버전의 자료형 및 엔진 지원을 확인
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

공통 DML 예시입니다. 애플리케이션에서는 문자열 결합으로 SQL을 만들지 말고 바인드 변수/준비된 문장을 사용합니다.

```sql
INSERT INTO app_user (email) VALUES ('user@example.com');

SELECT user_id, email, created_at
FROM app_user
WHERE email = 'user@example.com';

-- 변경 전 같은 조건의 SELECT로 대상 행을 검증하세요.
UPDATE app_user
SET email = 'new-address@example.com'
WHERE user_id = 123;

-- DELETE는 조건 누락 시 전체 행을 삭제할 수 있습니다.
DELETE FROM app_user
WHERE user_id = 123;
```

권한은 관리자 계정이 아니라 전용 역할에 부여합니다. 아래는 형태를 보여주는 예시이며, DB별 역할 생성 및 스키마 권한 문법은 다릅니다.

```sql
GRANT SELECT ON app_user TO app_reader;
REVOKE SELECT ON app_user FROM app_reader;
```

### 저장 프로시저 작성과 호출

프로시저는 서버 안에서 여러 SQL 문장을 묶어 실행하는 DB 객체입니다. 반복되는 업무 규칙이나 DB 경계에서의 일관성이 필요한 경우 사용하되, 애플리케이션 로직 전체를 무조건 DB로 옮기지는 않습니다. 아래 예시는 기존 `app_user(email)` 테이블에 한 행을 추가합니다. 동일 이메일은 `UNIQUE` 제약에 걸리므로 테스트 데이터로 실행하세요.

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

`/`는 SQL*Plus/SQLcl 같은 스크립트 클라이언트의 블록 실행 구분자이며 서버 SQL 문법 자체는 아닙니다. 다른 GUI 클라이언트에서는 선택 영역 실행 또는 해당 클라이언트의 PL/SQL 실행 방식을 사용합니다. Oracle은 기본적으로 정의자 권한으로 실행하며, 위 예제는 `AUTHID CURRENT_USER`로 호출자 권한을 지정했습니다. 운영에서는 권한 모델을 검토하세요.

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

PostgreSQL 프로시저는 `CALL`로 호출하며 함수는 `SELECT` 등으로 호출하는 별도 객체입니다. 프로시저 내부의 트랜잭션 제어에는 호출 맥락에 따른 제약이 있으므로 기본적으로 트랜잭션 경계는 호출자가 관리하고, 대상 버전의 `CREATE PROCEDURE` 문서를 확인하세요.

#### MySQL Stored Program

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

`DELIMITER`는 MySQL CLI 등의 클라이언트가 문장 끝을 구분하는 명령으로, 서버에 전송되는 SQL이 아닙니다. GUI/마이그레이션 도구에서는 도구의 루틴 생성 기능이나 구분자 설정을 사용하세요. `SQL SECURITY DEFINER`/`INVOKER` 선택은 권한 영향이 있으므로 명시적으로 검토합니다.

#### MariaDB Stored Procedure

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

문법은 MySQL과 닮았지만 기능·기본값·버전 호환성이 동일하다고 가정하지 마세요. MariaDB의 `DELIMITER`도 클라이언트 명령입니다. 정의자/호출자 권한, SQL mode, 저장 엔진 및 루틴의 변경 배포 방식을 대상 MariaDB 버전에서 확인합니다.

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

`CREATE OR ALTER`는 지원 버전(예: SQL Server 2016 SP1 이상)을 확인하고, `GO`는 SSMS/sqlcmd 같은 클라이언트의 배치 구분자이지 T-SQL 문장이 아닙니다. 운영 계정에는 필요한 `EXECUTE` 권한만 부여하고, 트랜잭션을 프로시저 내부와 호출자 중 어디서 관리할지 명확히 정합니다.

프로시저 생성 권한, 실행 권한, 기본 실행 보안 모델은 DB 제품마다 다릅니다. Oracle 정의자/호출자 권한, PostgreSQL `SECURITY DEFINER`, MySQL/MariaDB `SQL SECURITY`, SQL Server의 권한 체인을 별도로 검토하세요. 권한 상승이 필요한 객체에는 소유자, 검색 경로, 동적 SQL, 입력 검증을 함께 점검하고 필요 이상의 관리자 권한을 부여하지 않습니다.

### 트랜잭션과 위험한 변경

애플리케이션은 가능한 한 짧은 트랜잭션을 사용하고, 오류가 나면 명시적으로 롤백합니다. 예를 들어 PostgreSQL은 대부분의 DDL을 트랜잭션에서 실행할 수 있지만 일부 명령은 예외가 있고, Oracle DDL은 실행 전후로 암시적 커밋이 발생할 수 있으며, MySQL 계열은 많은 DDL이 암시적 커밋을 발생시킵니다. SQL Server는 많은 DDL이 트랜잭션에서 실행되지만 명령 종류·기능에 따라 예외가 있습니다. “트랜잭션 안에서 실행했으니 되돌릴 수 있다”고 가정하지 마세요.

```sql
-- 트랜잭션 구문은 제품과 클라이언트에 맞게 조정합니다.
BEGIN TRANSACTION;

UPDATE account
SET balance = balance - 100
WHERE account_id = 10;

UPDATE account
SET balance = balance + 100
WHERE account_id = 20;

-- 검증 후에만 COMMIT; 문제가 있으면 ROLLBACK;
```

> **운영 위험:** `DROP`, `TRUNCATE`, 대량 `UPDATE`/`DELETE`, 권한 변경, 테이블 재생성은 되돌리기 어려울 수 있습니다. 실행 전 대상 DB/스키마, 조건, 예상 행 수, 락·다운타임, 백업/복구 가능성, 승인, 롤백 또는 전진 복구 계획을 확인하세요. 운영에서 무조건적인 `CREATE OR REPLACE`도 기존 객체를 바꾸거나 제거할 수 있으므로 피합니다.

## 4. 힌트와 실행 계획

**힌트(hint)** 는 옵티마이저에 조인 순서, 인덱스, 병렬도 같은 선택을 제안하거나 강제하는 제품별 문법입니다. 힌트는 SQL 표준이 아니며, 다른 DB로 옮길 때 동작하지 않거나 무시·오류 처리될 수 있습니다.

```sql
-- Oracle: 힌트는 SELECT 바로 뒤의 주석에 작성
SELECT /*+ INDEX(e employees_last_name_ix) */
       e.employee_id, e.last_name
FROM employees e
WHERE e.last_name = :last_name;

-- MySQL 8.x 계열 예시: 버전과 힌트별 지원 범위를 확인
SELECT /*+ MAX_EXECUTION_TIME(1000) */
       id, name
FROM customer
WHERE customer_code = ?;

-- SQL Server: 쿼리 힌트 예시. 계획 재컴파일 비용과 효과를 측정
SELECT customer_id, order_date
FROM dbo.orders
WHERE customer_id = @customer_id
OPTION (RECOMPILE);
```

- Oracle 힌트는 문법·별칭·객체명이 맞지 않으면 기대한 효과가 없을 수 있습니다. 실행 계획과 진단 정보를 확인합니다.
- MySQL에는 `/*+ ... */` 옵티마이저 힌트가 있고, MariaDB도 힌트를 지원하지만 신형 힌트는 MariaDB 12.0/12.1부터 추가된 종류가 있습니다. MariaDB와 MySQL 문서를 서로 대체하지 말고 대상 버전의 [MySQL 힌트 문서](https://dev.mysql.com/doc/refman/8.4/en/optimizer-hints.html) 또는 [MariaDB 힌트 문서](https://mariadb.com/docs/server/ha-and-performance/optimization-and-tuning/optimizer-hints)를 확인하세요.
- PostgreSQL에는 코어에 일반적인 SQL 옵티마이저 힌트 문법이 없습니다. 통계·인덱스·쿼리 형태·설정으로 계획을 개선하고, `pg_hint_plan` 같은 확장 기능은 설치 여부와 버전 호환성, 운영 영향까지 검토한 뒤 제한적으로 고려합니다.
- SQL Server의 테이블/조인/쿼리 힌트는 옵티마이저의 선택을 제한할 수 있습니다. Microsoft는 힌트를 마지막 수단으로 사용하도록 안내합니다.
- 힌트는 통계나 데이터 분포가 달라지면 과거의 계획을 고착시켜 성능을 악화시킬 수 있습니다. 배포 전후 대표 매개변수와 데이터량으로 측정하고, 제거·재검토 시점을 기록합니다.

### 실행 계획 읽기와 성능 개선 순서

1. **느린 SQL을 특정합니다.** 평균뿐 아니라 p95/p99 지연, 호출 빈도, 읽기/쓰기량, 타임아웃과 대기 시간을 구분합니다. 애플리케이션의 실제 바인드 값과 실행 환경도 기록합니다.
2. **실행 계획을 봅니다.** 예상/실제 행 수, 전체 스캔, 인덱스 탐색, 조인 알고리즘, 정렬·해시의 메모리/디스크 사용, 반복 루프, I/O와 대기를 확인합니다. 추정 행 수와 실제 행 수 차이는 오래된 통계나 편향된 데이터 분포의 신호일 수 있습니다.
3. **쿼리와 인덱스를 함께 개선합니다.** 필요한 컬럼만 조회하고, 선택도가 낮은 조건을 이해하며, 조인·필터 컬럼과 복합 인덱스의 순서를 실제 쿼리로 검증합니다. 인덱스는 조회를 도울 수 있지만 쓰기 비용, 저장 공간, 잠금·유지보수를 늘립니다.
4. **비용을 재측정합니다.** 실행계획, 동일한 조건의 시간/버퍼/논리 읽기, 동시 부하와 쓰기 지연을 비교합니다. 캐시 효과와 데이터량을 통제하고, 전후 결과를 기록합니다.

일반적인 개선 후보:

- 인덱스 컬럼에 불필요한 함수/형변환을 적용하지 않아 인덱스 활용 가능성을 보존합니다. 단, 표현식/함수 기반 인덱스는 제품별 지원과 유지비를 검토합니다.
- `LIKE '%term'`처럼 앞에 와일드카드가 있는 검색, 큰 `OFFSET`, 불필요한 `DISTINCT`/정렬은 비용이 커질 수 있습니다. 키셋 페이지네이션, 전문 검색, 적절한 자료구조가 더 맞는지 검토합니다.
- N+1 쿼리, 반복 왕복, 과도한 트랜잭션, 지나치게 큰 배치, 필요 이상의 잠금 범위를 줄입니다.
- 최신 통계와 데이터 분포를 확인합니다. 인덱스만 추가하거나 DB 파라미터를 높이는 것이 근본 해결책이라고 가정하지 않습니다.
- 매개변수 편향, 커넥션 풀 고갈, 락 대기, 디스크/메모리 한계, 복제 지연을 SQL 자체의 느림과 구분합니다.
- 애플리케이션과 DB의 타임아웃, 재시도, 격리 수준을 함께 검토합니다. 재시도는 중복 실행에도 안전한 멱등성 및 오류 분류가 있을 때만 사용합니다.

`EXPLAIN ANALYZE`(PostgreSQL 등), Oracle의 실제 커서 계획(`DBMS_XPLAN` 등), SQL Server 실제 실행 계획은 측정 방식과 부하가 다릅니다. 실제 계획은 문장을 실행해 부작용이나 부하를 일으킬 수 있으므로 특히 `INSERT`/`UPDATE`/`DELETE`는 테스트 환경이나 안전한 트랜잭션에서 확인하고, 롤백이 가능한지 사전에 검토하세요. 제품별 읽기 전용 계획 옵션이 있더라도 잠금·권한·부하 영향은 확인해야 합니다.

## 5. DBA의 역할

DBA(Database Administrator)는 단순히 SQL을 실행하는 역할이 아니라 데이터베이스의 가용성, 보안, 성능, 복구 가능성을 관리합니다. 조직 규모에 따라 플랫폼 엔지니어·SRE·애플리케이션 팀과 역할을 나눌 수 있습니다.

- **설계·용량:** 데이터 모델, 스토리지, 연결 한도, 확장·용량 계획, 가용성 구조를 검토합니다.
- **계정·보안:** 역할 기반 최소 권한, 인증·암호화, 감사, 비밀정보 교체, 접근 검토를 운영합니다.
- **운영·성능:** 패치·설정 변경, 백업 상태, 복제·락·세션·스토리지 모니터링, 성능 기준선을 관리합니다.
- **복구·연속성:** 백업 보존, 복구 절차, RPO(허용 데이터 손실 범위)와 RTO(복구 목표 시간), 장애 훈련을 정의하고 검증합니다.
- **변경 관리:** 스키마 배포, 마이그레이션 승인, 점검 시간, 호환성, 롤백/전진 복구 계획을 조율합니다.
- **협업·문서화:** 운영 런북, 인시던트 기록, 데이터 소유권·보존 정책, 개발팀의 SQL 리뷰와 교육을 지원합니다.

모든 환경에서 `SYS`, `SYSTEM`, `sa`, `root`, `postgres` 같은 관리자 계정을 애플리케이션 런타임이나 일반 자동화에 사용하지 않습니다. 클라우드 DB에서는 관리형 서비스의 책임 경계와 제공자별 복구·패치 기능도 함께 확인합니다.

## 6. 스키마 변경과 데이터 마이그레이션

마이그레이션은 스키마 변경(예: 컬럼·인덱스)과 데이터/엔진 이동(예: Oracle에서 PostgreSQL)으로 구분합니다. 단순히 덤프를 복원하는 작업으로 모든 객체·업무 의미가 그대로 이전된다고 가정하지 마세요.

### 권장 절차

1. **범위와 호환성을 조사합니다.** 테이블·뷰·프로시저·트리거·권한·문자 인코딩·정렬 규칙·시간대·시퀀스·대용량 객체·외부 연동과 데이터량을 목록화합니다.
2. **변경을 버전 관리합니다.** 코드 리뷰 가능한 SQL 또는 선언형 변경을 저장소에 두고, Flyway나 Liquibase 같은 마이그레이션 도구를 팀 표준에 맞게 선택합니다. 도구의 잠금·체크섬·실패 복구 방식을 이해합니다.
3. **하위 환경에서 리허설합니다.** 운영과 비슷한 데이터량·버전·권한으로 실행 시간, 잠금, 로그/임시 공간, 애플리케이션 호환성을 확인합니다.
4. **백업과 복구를 검증합니다.** 백업이 최근에 성공했는지뿐 아니라 실제 복구 테스트가 가능한지 확인합니다. 대상 환경의 스냅샷, 복제 또는 시점 복구 기능을 활용할 수 있는지 확인합니다.
5. **호환 가능한 순서로 배포합니다.** 무중단이 필요하면 대체로 expand-contract 방식을 검토합니다: 새 구조를 먼저 추가하고, 구·신 버전을 함께 지원하며, 데이터 backfill과 검증 후 애플리케이션 전환 및 구 구조 제거를 별도 단계로 수행합니다.
6. **검증·모니터링하고 복구합니다.** 행 수만이 아니라 업무 키 기준 누락/중복, 합계·체크섬, 참조 무결성, 지연, 오류율을 비교합니다. 실패 시 단순 역방향 SQL이 가능한지, 수정 배포나 백업 복원 등 전진 복구가 필요한지 사전에 정합니다.

`ROLLBACK`은 이미 커밋한 변경, 외부 시스템으로 전파한 부작용, 모든 DDL을 자동으로 원상복구하지 않습니다. 특히 대용량 데이터 변경과 온라인 스키마 변경은 잠금·복제·로그 증가를 측정하고 중단 기준과 담당자를 정한 뒤 실행합니다.

### 도구와 제품별 이관 기능

- **Flyway / Liquibase:** 애플리케이션 스키마 변경을 반복 가능하게 버전 관리합니다. 자동 생성된 되돌리기 SQL을 무조건 신뢰하지 말고 각 변경의 호환성과 복구 절차를 검토합니다.
- **Oracle:** Data Pump 등 버전·권한·에디션에 맞는 도구를 선택합니다. 객체, 문자셋, 권한, 통계, 데이터베이스 링크와 PL/SQL 호환성을 별도로 확인합니다.
- **PostgreSQL:** `pg_dump`/`pg_restore`는 논리 백업·이관에 널리 쓰입니다. 대상 버전 호환, 소유자·권한 복원, 확장 설치, 인코딩, 대용량 데이터와 복원 시간 계획을 확인합니다.
- **MySQL:** 논리 덤프 또는 검증된 물리/온라인 이관 도구를 선택합니다. 스토리지 엔진, SQL mode, 문자셋·collation, 기본값, 복제 방식을 검증합니다.
- **MariaDB:** MariaDB 버전 간 또는 MySQL과의 이관 경로를 구분하고, 해당 버전의 `mariadb-dump`/복제/온라인 이관 지원 범위를 확인합니다. MySQL 호환을 가정하지 말고 엔진, SQL mode, 문자셋·collation, 루틴과 복제 동작을 검증합니다.
- **SQL Server:** 백업/복원, 복제·가용성 기능 또는 공식 Migration Assistant/이관 서비스 등 시나리오에 맞는 방법을 선택합니다. SQL Server 버전·에디션·운영체제 및 Azure 대상 호환성을 확인합니다.

제품별 이관 도구의 기능과 제한은 릴리스마다 바뀔 수 있습니다. 이기종 DB 이관은 문법 변환보다 데이터형·트랜잭션·잠금·시퀀스/ID 생성·격리 수준·날짜/시간 처리의 의미 차이가 더 큰 위험일 수 있습니다.

## 7. 오류 진단

오류 메시지를 기록만 하고 재시도하기보다 실패 지점을 재현하고 원인을 좁힙니다.

1. **맥락 보존:** 제품/버전, 환경, 시간대, SQL, 바인드 값은 개인정보·비밀을 제거한 형태로 기록하고, 오류 코드·상태·호출 경로·요청 ID를 함께 남깁니다.
2. **오류를 분류:** 문법/객체 없음, 권한, 데이터 무결성, 연결·TLS·인증, 락/교착, 디스크/메모리, 타임아웃, 잘못된 계획 중 어디에 해당하는지 구분합니다.
3. **가장 작은 재현:** 같은 DB 버전과 스키마, 최소 데이터, 동일한 세션 설정에서 재현합니다. 운영 데이터는 안전하게 비식별화하고 무단으로 복사하지 않습니다.
4. **상태를 확인:** 트랜잭션이 실패한 상태인지, 커밋됐는지, 다른 요청이 부분 성공했는지 확인한 후 복구합니다. 결과가 불확실할 때 변경 요청을 맹목적으로 재시도하지 않습니다.
5. **관측 자료 대조:** DB 서버 로그, 애플리케이션 로그, 모니터링, 실행 계획, 잠금/세션 현황, 배포 및 설정 변경 시점을 대조합니다.
6. **수정 후 회귀 검증:** 해결책을 개발/스테이징에서 재현하고 성능 및 데이터 정합성을 확인한 뒤, 원인·영향·재발 방지를 기록합니다.

제품마다 오류 번호와 상태가 다릅니다. Oracle `ORA-` 코드, PostgreSQL SQLSTATE, MySQL/MariaDB 오류 번호와 SQLSTATE, SQL Server 오류 번호와 심각도/상태를 정확한 제품 버전의 공식 설명과 대조하세요. 비밀번호·접속 문자열·개인정보를 지원 요청이나 로그에 그대로 붙여넣지 않습니다.

| 증상 | 확인할 항목 |
|---|---|
| 접속 실패 | 호스트/포트, DNS·방화벽, 서버 상태, TLS 인증서·버전, 계정 잠금, 인증 방식, 허용된 네트워크 |
| 객체 없음/권한 오류 | 현재 사용자·역할, 현재 DB/스키마, 객체 소유자, 대소문자·인용 식별자, 배포 순서 |
| 중복 키/제약 오류 | 입력 데이터 중복, 동시 요청, 제약 조건, 재시도 안전성, 생성 키/시퀀스 상태 |
| 느린 쿼리/타임아웃 | 실제 실행 계획, 바인드 값, 통계·인덱스, 락 대기, I/O, 네트워크, 커넥션 풀 |
| 교착/잠금 대기 | 동시 트랜잭션의 접근 순서, 트랜잭션 길이, 격리 수준, 인덱스, 잠금 범위 |

## 8. 보안과 운영 권장사항

- DB 계정은 개인 계정과 서비스 계정을 분리하고 역할 기반으로 최소 권한을 부여합니다. 운영 서비스에 관리자 권한을 주지 않습니다.
- 비밀번호·토큰·개인 키를 SQL 파일, 저장소, 이미지, 로그, 채팅에 넣지 않습니다. 시크릿 저장소와 교체 절차를 사용하고 연결 문자열을 외부에 노출하지 않습니다.
- 애플리케이션에서 준비된 문장/바인드 변수를 사용해 SQL 삽입을 방지합니다. 식별자(테이블명 등)를 동적으로 구성해야 하면 허용 목록으로 검증합니다.
- 전송 구간 TLS, 저장 시 암호화, 백업 암호화와 접근 제어를 적용하고 인증서 만료를 모니터링합니다.
- 백업 보존 기간, 접근자, 복구 목표(RPO/RTO)를 명시하고 정기적으로 복구 테스트를 합니다. 백업 성공 알림만으로 복구 가능성을 보장하지 않습니다.
- 변경 SQL에는 목적, 대상 환경, 예상 행 수, 락·다운타임, 실행 시간, 검증 쿼리, 중단/복구 계획을 기록합니다. 고위험 작업은 동료 검토와 변경 승인을 거칩니다.
- 스키마 변경은 애플리케이션 배포 순서와 호환되게 설계하고, 대용량 테이블은 기본값 추가·인덱스 생성·backfill의 잠금 및 버전별 동작을 확인합니다.
- 감사 로그와 성능 모니터링은 개인정보 최소화 원칙을 지킵니다. 쿼리 텍스트나 바인드 값이 민감 정보를 포함할 수 있습니다.
- 패치와 지원 종료 일정을 관리합니다. 버전 업그레이드는 확장, 드라이버, 복제, 백업/복구, 실행계획 변화와 애플리케이션 호환성을 함께 리허설합니다.

## 9. 제품별 차이 빠른 참고

| 주제 | Oracle | PostgreSQL | MySQL | MariaDB | SQL Server |
|---|---|---|---|---|---|
| 네임스페이스 | 사용자와 스키마가 밀접하게 연결 | 데이터베이스 안에 스키마 | 데이터베이스와 스키마를 사실상 동의어처럼 사용 | 데이터베이스와 스키마를 사실상 동의어처럼 사용 | 데이터베이스 안에 스키마 |
| 자동 키 | Identity 또는 Sequence | Identity 또는 Sequence | `AUTO_INCREMENT` | `AUTO_INCREMENT` | `IDENTITY` 또는 Sequence |
| 식별자/문자열 | `VARCHAR2`, `NUMBER`, `DATE` 등 | `VARCHAR`, `NUMERIC`, 여러 시간 자료형 | `VARCHAR`, 숫자/시간 자료형, 기본 스토리지 엔진 확인 | `VARCHAR`, 숫자/시간 자료형, 지원 엔진·기본값 확인 | `NVARCHAR`, `DECIMAL`, `DATETIME2` 등 |
| 힌트 | `/*+ ... */` 형태의 optimizer hint | 코어 내 일반 힌트 없음. 확장은 별도 | `/*+ ... */` 형태의 optimizer hint, 버전별 지원 확인 | 옵티마이저 힌트 지원. 신형 힌트는 버전별 도입 시점 확인 | `OPTION (...)`, 테이블/조인 힌트 등 |
| 루틴 | PL/SQL 프로시저, 기본 정의자 권한 | PL/pgSQL 프로시저는 `CALL`, 함수는 별도 객체 | Stored Procedure, `CALL`, SQL SECURITY 확인 | Stored Procedure, `CALL`, SQL SECURITY 확인 | T-SQL 프로시저, `EXEC`/`EXECUTE` |
| 유의점 | DDL 암시적 커밋, `DATE`의 시간 의미, 서비스명/PDB 구성 확인 | MVCC와 vacuum/통계, 확장 및 명령별 DDL 트랜잭션 예외 | InnoDB, SQL mode, 격리 수준 및 암시적 커밋 확인 | MySQL과 별도 릴리스·기본값·지원 기능 확인. MySQL 전용 도구/문법을 그대로 가정하지 않기 | 에디션·Collation·T-SQL 차이, 실행계획/Query Store와 에디션별 기능 확인 |

위 표는 개념적 출발점입니다. 실제 컬럼 자료형·정렬 규칙·날짜/시간대·대소문자 비교·널 정렬·격리 수준·DDL 커밋은 제품과 설정에서 세부 차이가 있으므로 이기종 DB 간 코드를 복사하기 전에 검증합니다.

## 10. 공식 문서와 추가 학습

- [Oracle Database 설치 문서](https://docs.oracle.com/en/database/oracle/oracle-database/26/ladbi/)
- [Oracle AI Database Free](https://www.oracle.com/database/free/)
- [Oracle SQL Language Reference: SQL 주석과 힌트](https://docs.oracle.com/en/database/oracle/oracle-database/26/sqlrf/Comments.html)
- [Oracle SQL Tuning Guide](https://docs.oracle.com/en/database/oracle/oracle-database/26/tgsql/)
- [PostgreSQL 설치 안내](https://www.postgresql.org/download/)
- [PostgreSQL 공식 문서 및 지원 버전](https://www.postgresql.org/docs/current/)
- [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html)
- [MySQL 8.4 설치 문서](https://dev.mysql.com/doc/refman/8.4/en/installing.html)
- [MySQL 8.4 Optimizer Hints](https://dev.mysql.com/doc/refman/8.4/en/optimizer-hints.html)
- [MySQL Stored Procedures](https://dev.mysql.com/doc/refman/8.4/en/create-procedure.html)
- [MariaDB 설치 문서](https://mariadb.com/docs/server/server-management/install-and-upgrade-mariadb/installing-mariadb)
- [MariaDB 공식 문서](https://mariadb.com/docs)
- [MariaDB CREATE PROCEDURE](https://mariadb.com/docs/server/server-usage/stored-routines/stored-procedures/create-procedure)
- [MariaDB Optimizer Hints](https://mariadb.com/docs/server/ha-and-performance/optimization-and-tuning/optimizer-hints)
- [PostgreSQL CREATE PROCEDURE](https://www.postgresql.org/docs/current/sql-createprocedure.html)
- [SQL Server Windows 설치 문서](https://learn.microsoft.com/en-us/sql/database-engine/install-windows/install-sql-server)
- [SQL Server Linux 컨테이너 설치 문서](https://learn.microsoft.com/en-us/sql/linux/install-upgrade/quickstart-install-docker)
- [SQL Server 쿼리 힌트](https://learn.microsoft.com/en-us/sql/t-sql/queries/hints-transact-sql)
- [SQL Server CREATE PROCEDURE](https://learn.microsoft.com/en-us/sql/t-sql/statements/create-procedure-transact-sql)
- [DBeaver 문서](https://dbeaver.com/docs/dbeaver/)
- [Oracle SQL Developer](https://www.oracle.com/database/sqldeveloper/)
- [Quest Toad 제품군](https://www.quest.com/toad/)

설치와 운영 절차는 반드시 대상 버전·에디션의 최신 공식 안내를 확인하세요. 커뮤니티 Q&A와 블로그는 실무 팁을 찾는 데 유용하지만, 운영 명령의 권한·복구·라이선스 기준은 제품 공식 문서와 조직 표준으로 검증해야 합니다.

## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** lock wait·connection pool·복제 지연

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | DB 버전·driver·migration·백업 복원 확인 |
| 개발/통합·운영 진단 | Postgres pg_stat_activity/pg_locks 또는 DB별 동등 view 및 실행 계획 확인 |
| 장애 시 완화·복구 | 긴 transaction 원인 제거, 승인된 rollback/roll-forward; 무작정 kill 금지 |
| 종료 및 검수 | 업무 대사·blocking session·p95·replica lag 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)

## 추가 실무 심화 가이드

- [복잡한 업무 SQL 및 MERGE 실습](03-advanced-sql-business.ko.md)
- [DB별 날짜·요일·계산·집계 함수](05-sql-dialect-functions.ko.md)
- [MyBatis/JPA 복잡한 SQL 구현](06-mybatis-jpa-complex-sql.ko.md)

## DB 실행 계획·락·마이그레이션 심화

[English](database_professional_guide.md)

선수 지식: 관계형 모델, 트랜잭션, 인덱스. 폐기 가능한 PostgreSQL DB에 tenant, created_at, status, PK 테이블을 생성하고 tenant 조건 및 시간순 쿼리에 (tenant_id, created_at) 복합 인덱스 전후를 비교한다. 승인된 환경에서 `EXPLAIN (ANALYZE, BUFFERS) SELECT ...` 실행(실제로 쿼리 실행; 쓰기 쿼리에 무분별 적용 금지). 추정/실제 행, scan 종류, 제거 행, loops, buffer hit/read, sort spill을 비교한다. 넓은 범위에서는 sequential scan이 유리할 수 있고 인덱스는 쓰기·저장·유지비를 추가한다. keyset 페이지네이션은 (created_at,id)처럼 안정적 tie-breaker를 요구하며 offset은 많은 행을 읽고 버릴 수 있다.

### 락 실험

폐기 DB의 A 세션에서 BEGIN 후 한 row를 수정하고 커밋하지 않는다. B에서 동일 row를 수정하면 대기할 수 있다. 승인 권한으로 `pg_stat_activity`, `pg_locks` 조회 후 양쪽 rollback. 락 순서와 거래 길이 단축이 교착 가능성을 낮추지만 적절한 전체 트랜잭션 재시도를 대체하지 않는다. 낙관적 동시성은 version 조건과 영향 행 수를 검증한다.

### Staff/Principal

풀 대기, 거래 시간, 락, dead tuple, 복제 지연, WAL/IO를 측정한다. 제한 백필과 하위 호환 migration으로 배포 실패를 줄인다. 복원 증적과 데이터 담당자를 지정한다. 내구성 커밋/페일오버 정책 검토 없이 복제 lag를 RPO와 동일시하지 않는다. 대표 데이터 및 성장률로 인덱스·파티션을 비교하고 조기 샤딩을 피한다. [용량 설계](../architecture/02-resilience-capacity.ko.md).

### 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** plan regression·deadlock

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 대표 데이터 분포·통계·인덱스 및 isolation baseline |
| 개발/통합·운영 진단 | EXPLAIN (without ANALYZE in production unless approved), pg_locks·deadlock logs |
| 장애 시 완화·복구 | 쿼리/인덱스 변경 검증, transaction lock 순서 정렬·bounded retry |
| 종료 및 검수 | row correctness·p95·deadlock retry·복제 영향 검증 |

### 추가 실무 심화 가이드

## JOIN 종류·실행 알고리즘·SQL 튜닝

[English](database_professional_guide.md) · [실무 SQL](03-advanced-sql-business.ko.md)

### 1. 논리적 JOIN의 결과 차이

왼쪽 A의 키 {1,2}, 오른쪽 B의 키 {2,3}, 각 키 1행씩을 가정한다. NULL과 중복이 실제 데이터에는 존재하므로 행 수를 계약한다.

| 종류 | 예시 결과 (A,B) | 용도·함정 |
|---|---|---|
| INNER | (2,2) | 일치 행; 고아 데이터 누락 |
| LEFT OUTER | (1,NULL),(2,2) | 고객 포함 주문 유무; 오른쪽 조건을 WHERE에 두면 미일치 행 제거 가능 |
| RIGHT OUTER | (2,2),(NULL,3) | 오른쪽 기준; 테이블 교환 LEFT로 표현 가능 |
| FULL OUTER | (1,NULL),(2,2),(NULL,3) | 양측 시스템 대사; MySQL/MariaDB는 일반 FULL OUTER JOIN 미지원 |
| CROSS | (1,2),(1,3),(2,2),(2,3) | 모든 조합; 결과 크기 곱 |
| SELF | A를 두 별칭으로 결합 | 조직/이전 행; 순환·중복 주의 |
| SEMI | A의 2만 반환 | EXISTS; 일치 여러 건도 A 한 행 유지 |
| ANTI | A의 1만 반환 | NOT EXISTS; NOT IN NULL 함정 |
| NON-EQUI | 조건에 따라 | 범위/유효기간/등급 JOIN; overlapping interval 중복 |
| LATERAL/APPLY | A마다 계산 | 고객별 최신 주문 top-N; DB별 문법/버전 |
| NATURAL/USING | 동명 컬럼 / 지정 키 | NATURAL은 schema 변경 시 조인 의미 변할 위험; 명시적 ON 선호 |

```sql
SELECT c.id,COUNT(o.id) AS paid
FROM customer c LEFT JOIN orders o
ON c.id=o.customer_id AND o.status='PAID'
GROUP BY c.id ORDER BY c.id;
-- WHERE o.status='PAID'로 옮기면 주문 없는 고객 소실
SELECT c.id FROM customer c WHERE EXISTS (
 SELECT 1 FROM orders o WHERE o.customer_id=c.id
);
SELECT e.name,m.name AS manager FROM employee e LEFT JOIN employee m ON m.id=e.manager_id;
```

중복 키가 양쪽에서 m, n회 나타나면 m*n행이 된다. COUNT(*)는 left join 미일치에도 1을 센다. COUNT(o.id)로 실제 매칭을 센다. FULL OUTER JOIN 대체: 첫 LEFT JOIN UNION ALL 반대쪽 LEFT JOIN WHERE 상대쪽 non-null PK IS NULL. UNION으로 대체하면 동일 출력값의 실제 중복을 제거할 수 있다.

```sql
-- PostgreSQL LATERAL: each customer gets latest order, if any
SELECT c.id,x.id AS latest_order
FROM customer c LEFT JOIN LATERAL (
 SELECT id FROM orders o WHERE o.customer_id=c.id
 ORDER BY ordered_at DESC,id DESC LIMIT 1
) x ON TRUE;
-- Alternative portable window approach: see advanced SQL guide.
```

SQL Server OUTER APPLY와 TOP(1), Oracle OUTER APPLY와 FETCH FIRST, MySQL 8.0.14+ lateral derived table 등은 각 버전 확인. Snowflake lateral 제약은 별도 확인.

### 2. 물리 실행 알고리즘은 논리 JOIN과 별개

| 알고리즘 | 유리한 경우 | 병목 |
|---|---|---|
| Nested loop | 적은 outer 행 + 인덱스 inner lookup | 반복 lookup/랜덤 I/O, outer 추정 오류 |
| Index nested loop | 선택도 높은 join key와 index | 많은 outer rows이면 반복 탐색 비용 |
| Hash join | 대량 equi-join, 정렬 불필요 | build side 메모리 부족→spill, skew |
| Sort-merge | 양쪽 정렬 또는 기존 순서, 대량 equi/range 지원 엔진 | sort 비용·중복 그룹 |
| Broadcast/distributed hash | 작은 build side를 여러 worker에 분배 | 네트워크·worker 메모리, 큰 테이블 방송 |
| Shuffle/repartition | 양측 대량 분산 JOIN | 네트워크 shuffle, skew hot partition |

INNER JOIN이 항상 LEFT JOIN보다 빠르거나 EXISTS가 항상 IN보다 빠르지 않다. cardinality/selectivity, join order, index, memory, skew, engine이 결정한다. 옵티마이저가 semi-join 또는 decorrelation을 수행할 수 있다. 외부 조인/상관관계는 일부 재배치 제한을 가진다.

### 3. 실행 계획 읽기

| DB | 예상/실제 계획과 측정 |
|---|---|
| PostgreSQL | EXPLAIN; EXPLAIN (ANALYZE, BUFFERS) SELECT ...; rows/loops, scan, hash batches, sort |
| Oracle | EXPLAIN PLAN FOR ...; SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY); 승인된 실행 통계로 DISPLAY_CURSOR(NULL,NULL,'ALLSTATS LAST') |
| MySQL 8.4 | EXPLAIN FORMAT=JSON SELECT ...; EXPLAIN ANALYZE SELECT ...; rows filtered loops |
| MariaDB | EXPLAIN FORMAT=JSON ...; ANALYZE FORMAT=JSON SELECT ...; 버전별 실제 통계 |
| SQL Server | Estimated / Actual Execution Plan(SSMS), SET STATISTICS IO ON; SET STATISTICS TIME ON; actual rows 및 logical reads |
| Snowflake | EXPLAIN USING TEXT SELECT ...; 실행 후 Query Profile, partitions scanned, bytes, spill, warehouse |
| SQLite | EXPLAIN QUERY PLAN; SCAN/SEARCH/temporary B-tree |
| DuckDB | EXPLAIN / EXPLAIN ANALYZE; operator cardinality/time |

ANALYZE/actual plan은 실제 쿼리를 실행할 수 있다. 읽기 승인 범위와 비용을 검토하며 변경 SQL에 무분별 적용하지 않는다. Oracle cursor 통계 수집 설정·권한, SQL Server plan cache, Snowflake warehouse 비용 등 차이 확인.

예상 10행 실제 100만 행이면 먼저 stale 통계, 상관 컬럼, skew, implicit conversion, parameter-sensitive plan 가설을 검증한다. estimated cost는 엔진 내부 단위이지 ms가 아니다. 병렬 plan의 전체 시간과 노드 시간을 단순 합산하지 않는다.

### 4. 인덱스·SARGable·페이지네이션

```sql
CREATE INDEX orders_customer_time ON orders(customer_id,ordered_at DESC,id DESC);
-- Good: equality prefix then range, deterministic sort
SELECT id,ordered_at FROM orders
WHERE customer_id=1 AND ordered_at>='2026-01-01'
AND ordered_at<'2026-02-01' ORDER BY ordered_at DESC,id DESC;
-- Often poor: function on indexed column (unless matching expression index)
-- WHERE DATE(ordered_at)='2026-01-01'
-- Keyset next page (expanded portable predicate)
SELECT id,ordered_at FROM orders WHERE customer_id=1
AND (ordered_at<'2026-01-02 09:00:00'
 OR (ordered_at='2026-01-02 09:00:00' AND id<102))
ORDER BY ordered_at DESC,id DESC;
```

B-tree는 equality/range/order에 유용하며 복합 키 순서·방향·selectivity에 의존한다. covering/INCLUDE 지원은 DB마다 다르다. function-based/expression index, PostgreSQL partial index, SQL Server filtered index, bitmap/GIN/GiST 및 columnstore는 workload 맞춤. SELECT *는 네트워크·heap lookup·메모리를 높일 수 있다. LIKE 'abc%'와 '%abc%'는 일반 B-tree 활용이 다르며 collation 영향을 받는다. 문자열-숫자 implicit cast, OR, leading wildcard, 함수/산술 적용은 plan에서 확인한다. 인덱스는 write amplification, WAL/redo, disk, vacuum/maintenance 비용이 생긴다. 대량 조회에는 full scan이 나을 수 있다.

OFFSET 페이지가 커지면 읽고 버리는 비용 증가; keyset은 안정적 정렬·고유 tie-breaker 및 snapshot 요구. 실시간 변경 중에는 조회 일관성 계약이 필요하다. partition pruning과 index는 별개이며 파티션 키 접근과 skew를 확인한다. CTE inline/materialize는 엔진/버전에 따라 달라 CTE가 항상 빠르거나 느리지 않다.

### 5. 12만 행 벤치마크

```bash
python hands-on-labs/sql_benchmark.py
```

동일 결과 50행, 25회 warm 실행을 확인하며 full scan+temp sort와 composite index search를 비교한다. median·p95를 표시하되 CI 시간 통과 기준은 두지 않는다. 데이터 skew, cache cold/warm, concurrent sessions, selectivity, index build/write overhead, DB memory/IO, pool wait를 별도 측정해야 운영에 의미가 있다. 실행계획과 결과 정합성을 먼저 확인한다.

### 6. 장애·동시성과 Staff/Principal 판단

- 긴 거래·deadlock: 일정한 lock order, 짧은 transaction, 제한된 retry(전체 transaction), 비즈니스 키 idempotency. lock timeout은 원인 제거가 아니다.
- 대량 DML: chunk + checkpoint, 데이터 대사, replication lag/WAL, row count, staging 검증. 스키마 expand/contract가 rollback 가능성을 높인다.
- 느린 화면: API trace로 DB 시간/connection wait/ORM serialization/N+1 분리, source query fingerprint와 대표 바인드값(민감값 제거) 수집.
- plan regression: 동일 파라미터/환경의 이전 계획과 비교, 통계 갱신·인덱스·SQL rewrite를 각각 시험. 강제 힌트는 버전·데이터 변화 근거와 제거 계획 필요.
- 수천 건을 애플리케이션 반복 query 대신 집합 처리하되, 대량 결과를 무제한 메모리로 가져오지 않는다. batch/streaming/fetch-size와 DB 동시성 예산을 실측한다.
- 운영 검수: 업무 결과 및 ACL 동일, p95/p99·logical reads·spill·lock wait·CPU·쓰기 비용 개선/허용 범위, rollback 계획 및 owner 기록.

참조: [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html), [MySQL EXPLAIN](https://dev.mysql.com/doc/refman/8.4/en/explain.html), [SQLite EQP](https://sqlite.org/eqp.html).
