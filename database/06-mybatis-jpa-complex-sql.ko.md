# MyBatis와 JPA로 복잡한 SQL 구현 및 최적화

[English](06-mybatis-jpa-complex-sql.md) · [업무 SQL](03-advanced-sql-business.ko.md) · [JOIN 성능](04-join-and-query-performance.ko.md) · [함수 비교](05-sql-dialect-functions.ko.md)

## 결론과 선택 기준

JPA도 복잡한 쿼리를 구현할 수 있다. JPA는 표준이고 Hibernate는 구현체, Spring Data JPA는 repository 추상화다. MyBatis는 SQL mapper다. JPA의 JPQL만으로 모든 SQL을 표현할 수 있는 것은 아니지만 native query, JDBC, jOOQ, MyBatis 병행으로 DB 기능을 활용할 수 있다.

| 기능 | MyBatis | 표준 JPQL/JPA | Hibernate HQL / native |
|---|---|---|---|
| SELECT/INNER/LEFT JOIN, GROUP BY, HAVING | SQL 직접 | 가능(엔티티 및 연관관계) | 가능 |
| 동적 검색 | if/choose/where/foreach, SQL provider | Criteria/Specification | QueryDSL 또는 native builder |
| CTE/재귀/윈도우/UNION | DB SQL 그대로 | 표준 JPQL은 일반 CTE/window/recursive를 제공하지 않음; Jakarta 3.2의 set operation 지원은 구현 버전 확인 | HQL 6 계열 일부 지원, native |
| MERGE / INSERT SELECT / UPSERT | DB 문법 실행 | EntityManager.merge는 객체 상태 병합이며 SQL MERGE 아님; 표준 JPQL bulk INSERT/MERGE 없음 | native, HQL 일부 INSERT |
| DB별 함수/힌트 | 직접 | FUNCTION 등 가능, DB 이식성 감소 | dialect/native |
| Bulk UPDATE/DELETE | 직접 SQL | 지원, persistence context와 version/callback 주의 | native |
| 엔티티 변경 추적 | 직접 매핑/변경 SQL | dirty checking, flush, 관계 관리 | 지원 |
| 집계 DTO | resultMap/Map/DTO | constructor expression/projection | native projection/mapping |

## 코드 전제

Java 17+ 텍스트 블록, Spring Boot 3 계열/Jakarta Persistence, Spring Data JPA 또는 MyBatis Spring Boot 호환 버전을 가정한다. 실제 annotated entity/id 타입, datasource와 dependency, XML DTD, Flyway migration, repository 선언이 필요하다. 아래는 연결 방식을 설명하는 발췌 코드이며 이번 변경에서 Java 빌드/DB 서버 통합은 실행하지 않았다. SQL 자체는 별도 SQLite/DuckDB fixture로 검증했다.

### Shared model / 공통 데이터 모델

JPA entity names Customer, PurchaseOrder, OrderItem, Inventory map to customer, orders, order_item, inventory; fields use camelCase, with @ManyToOne and @OneToMany associations and @Column mappings. The snippets omit imports, constructors and infrastructure required by a full Spring Boot project. They are reference code, not executed Java integration tests.

```java
// Inventory entity skeleton: jakarta.persistence imports
@Entity @Table(name="inventory")
class Inventory {
  @Id String sku;
  int qty;
  @Version long version;
  protected Inventory() {}
}
```

### JPQL projection / JPQL 집계

```java
// com.example.dto.CustomerPaid(Long customerId, Long paidOrders)
public record CustomerPaid(Long customerId, Long paidOrders) {}
@Query("""
 select new com.example.dto.CustomerPaid(c.id, count(o.id))
 from Customer c left join c.orders o on o.status = :status
 group by c.id order by c.id
 """)
List<CustomerPaid> paidOrders(@Param("status") String status);
```

### MyBatis SQL mapper / SQL 매퍼

```java
@Mapper
interface OrderMapper {
  List<Map<String,Object>> reconciliation(
      @Param("from") Instant from, @Param("to") Instant to);
  int reserve(@Param("sku") String sku, @Param("qty") int qty,
              @Param("version") long version);
  int mergeInventory();
}
```

```xml
<!-- Mapper body; namespace matches Java interface -->
<mapper namespace="com.example.OrderMapper">
  <select id="reconciliation" resultType="map">
    WITH item_total AS (
      SELECT order_id,SUM(qty*unit_cents) AS billed
      FROM order_item GROUP BY order_id
    ), payment_total AS (
      SELECT order_id,SUM(amount_cents) AS settled
      FROM payment WHERE status='SETTLED' GROUP BY order_id
    )
    SELECT o.id,COALESCE(i.billed,0) AS billed,
           COALESCE(p.settled,0) AS settled,
           COALESCE(i.billed,0)-COALESCE(p.settled,0) AS outstanding
    FROM orders o
    LEFT JOIN item_total i ON i.order_id=o.id
    LEFT JOIN payment_total p ON p.order_id=o.id
    WHERE o.ordered_at &gt;= #{from} AND o.ordered_at &lt; #{to}
    ORDER BY o.id
  </select>
  <update id="reserve">
    UPDATE inventory SET qty=qty-#{qty},version=version+1
    WHERE sku=#{sku} AND version=#{version} AND qty &gt;= #{qty}
  </update>
  <!-- PostgreSQL 15+ MERGE, use databaseId/alternative mapper for other dialects -->
  <update id="mergeInventory">
    MERGE INTO inventory AS t
    USING (
      SELECT sku,qty,version FROM (
        SELECT sku,qty,version,ROW_NUMBER() OVER
          (PARTITION BY sku ORDER BY version DESC,event_id DESC) AS rn
        FROM inventory_stage
      ) x WHERE rn=1
    ) AS s ON t.sku=s.sku
    WHEN MATCHED AND s.version &gt; t.version THEN
      UPDATE SET qty=s.qty,version=s.version
    WHEN NOT MATCHED THEN
      INSERT(sku,qty,version) VALUES(s.sku,s.qty,s.version)
  </update>
</mapper>
```

### Spring Data JPA native query / Native SQL

```java
interface ReconciliationRow {
  Long getId();
  Long getBilled();
  Long getSettled();
  Long getOutstanding();
}
@Query(value="""
 WITH it AS (
   SELECT order_id,SUM(qty*unit_cents) AS billed
   FROM order_item GROUP BY order_id
 ), pt AS (
   SELECT order_id,SUM(amount_cents) AS settled
   FROM payment WHERE status='SETTLED' GROUP BY order_id
 )
 SELECT o.id AS id,COALESCE(it.billed,0) AS billed,
        COALESCE(pt.settled,0) AS settled,
        COALESCE(it.billed,0)-COALESCE(pt.settled,0) AS outstanding
 FROM orders o LEFT JOIN it ON it.order_id=o.id
 LEFT JOIN pt ON pt.order_id=o.id
 WHERE o.ordered_at>=:from AND o.ordered_at<:to ORDER BY o.id
 """,nativeQuery=true)
List<ReconciliationRow> reconcile(@Param("from") Instant from,
                                  @Param("to") Instant to);

// Atomic conditional change, inside a service transaction:
@Modifying(flushAutomatically=true,clearAutomatically=true)
@Query("""
 update Inventory i set i.qty=i.qty-:qty,i.version=i.version+1
 where i.sku=:sku and i.version=:version and i.qty>=:qty
 """)
int reserve(@Param("sku") String sku,@Param("qty") int qty,
            @Param("version") long version);

// PostgreSQL-specific SQL MERGE; same pattern can use EntityManager native query.
@Modifying(flushAutomatically=true,clearAutomatically=true)
@Query(value="""
 MERGE INTO inventory AS t USING (
   SELECT sku,qty,version FROM (
     SELECT sku,qty,version,ROW_NUMBER() OVER
       (PARTITION BY sku ORDER BY version DESC,event_id DESC) rn
     FROM inventory_stage
   ) x WHERE rn=1
 ) AS s ON t.sku=s.sku
 WHEN MATCHED AND s.version>t.version THEN
   UPDATE SET qty=s.qty,version=s.version
 WHEN NOT MATCHED THEN
   INSERT(sku,qty,version) VALUES(s.sku,s.qty,s.version)
 """,nativeQuery=true)
int mergeInventory();
```

### Service transaction / 서비스 트랜잭션

```java
@Transactional
public void reserveStock(String sku,int qty,long version) {
  if (qty<=0) throw new IllegalArgumentException("qty");
  if (inventoryRepository.reserve(sku,qty,version)!=1)
    throw new IllegalStateException("conflict or insufficient stock");
  // other local transactional writes / outbox; no unbounded remote call
}
```

## 동적 검색과 SQL injection 방지

MyBatis의 `#{param}`은 bind parameter, `${param}`은 문자열 치환: 외부 입력을 후자에 직접 전달하지 않는다. 정렬 컬럼은 서버 enum/choose 분기로 제한하고, foreach의 빈 목록은 명시적으로 false 또는 요청 거부로 처리한다. JPA Specification/Criteria는 파라미터 바인딩과 허용 필드를 사용한다. JPQL FUNCTION('date_trunc',...) 등은 DB 이식성과 반환 타입 확인. Native 쿼리 페이지는 별도 countQuery/grain 검증, keyset은 명시적 조건·정렬 필요.

## 성능과 트랜잭션

- MyBatis 직접 SQL도 N+1 nested select, 1:N resultMap fanout, 과도한 fetch, 잘못된 index로 느려진다. resultMap에는 고유 id와 collection id 지정; joined pagination은 root ID 먼저 조회 후 child bulk load.
- JPA LAZY는 N+1 가능. fetch join 또는 entity graph는 연관 조회에 유용하지만 collection fetch join과 페이지네이션 조합은 SQL row 증가 또는 memory pagination 위험이 있다. ID page → IN bulk fetch 또는 projection, to-many 두 번 join의 곱 주의.
- JPA save/saveAll 및 EntityManager.merge는 SQL MERGE가 아니며, INSERT/UPDATE 호출·select 여부는 provider/entity state에 따름. JDBC batch는 설정·ID 전략·driver·flush 순서에 따라 달라진다. 대량 입력은 chunk, flush/clear, transaction 크기 및 실패 이후 replay 기준. MyBatis ExecutorType.BATCH는 flush 전 즉시 row count가 실제 결과가 아닐 수 있다.
- JPQL bulk DML/native DML는 관리 중인 엔티티의 상태가 stale할 수 있다. flush 후 clear/refresh 및 2차 캐시 영향 검토. bulk는 자동 optimistic locking/엔티티 callback에 의존하지 말고 version 조건과 변경 행 확인.
- JPA + MyBatis는 동일 DataSource와 해당 트랜잭션 매니저/전파를 명확히 설정해야 한다. JPA 쓰기 후 MyBatis 읽기 전 flush, MyBatis 쓰기 후 JPA clear/refresh; 별도 DB면 XA/outbox/saga 등 별도 정합성 설계. 트랜잭션 내 원격 호출과 무한 retry 금지.
- 같은 SQL, bind, data volume, isolation, plan, round trips, pool wait, mapping time, flush, heap, rows/bytes, p95/p99 비교. JPA가 무조건 느리거나 MyBatis가 항상 빠르지 않다.

## 도입 실패 및 검수

ORM 경계가 섞이면 트랜잭션 누락, stale cache, query count 급증, native DTO alias/type 오류, DB dialect 오류가 실무 장애가 된다. 실제 운영 DB 버전(Testcontainers 등)에서 schema migration 후 정산 결과, 중복 처리, 멱등 MERGE, 0 row optimistic failure, rollback, N+1 query count와 plan을 검증한다. Java 예제는 코드 리뷰 후 실행 검수가 필요한 참조로 표시한다.

## Official references / 공식 문서

[MyBatis mapper XML](https://mybatis.org/mybatis-3/sqlmap-xml.html) · [Dynamic SQL](https://mybatis.org/mybatis-3/dynamic-sql.html) · [Jakarta Persistence 3.2](https://jakarta.ee/specifications/persistence/3.2/) · [Spring Data JPA query methods](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html) · [Hibernate HQL](https://docs.jboss.org/hibernate/orm/6.6/querylanguage/html_single/Hibernate_Query_Language.html)

## 동적 SQL 구현 비교 예제


```xml
<select id="findOrders" resultType="map">
 SELECT o.id,o.status,o.ordered_at FROM orders o
 <where>
  o.customer_id=#{customerId}
  <if test="from != null">AND o.ordered_at &gt;= #{from}</if>
  <choose>
   <when test="statuses != null and statuses.size() > 0">
    AND o.status IN
    <foreach collection="statuses" item="status" open="(" separator="," close=")">
     #{status}
    </foreach>
   </when>
   <otherwise>AND 1=0</otherwise>
  </choose>
 </where>
 <choose>
  <when test="sort == 'OLDEST'">ORDER BY o.ordered_at ASC,o.id ASC</when>
  <otherwise>ORDER BY o.ordered_at DESC,o.id DESC</otherwise>
 </choose>
</select>
```

```java
// Spring Data JPA Specification: property/association names are allowlisted
Specification<PurchaseOrder> spec = (root, query, cb) -> {
  var predicates = new ArrayList<Predicate>();
  predicates.add(cb.equal(root.get("customer").get("id"), customerId));
  if (from != null) predicates.add(cb.greaterThanOrEqualTo(
      root.<Instant>get("orderedAt"), from));
  if (statuses == null || statuses.isEmpty()) return cb.disjunction();
  predicates.add(root.get("status").in(statuses));
  return cb.and(predicates.toArray(Predicate[]::new));
};
// repository implements JpaSpecificationExecutor<PurchaseOrder>
// apply controlled Sort and PageRequest at service boundary
```

두 예제 모두 customerId는 서버 인증/인가로 결정하며 사용자 입력을 신뢰하지 않는다. 빈 상태 목록은 결과 없음으로 정의했다. Spring Data Specification은 조건 조합에 적합하나 복잡한 집계 CTE/윈도우/MERGE는 native SQL 또는 SQL mapper로 구현한다. 발췌 예제는 실제 Java 빌드 검증 전제다.
