# Implement and optimize complex SQL with MyBatis and JPA

[Korean](06-mybatis-jpa-complex-sql.ko.md) · [Business SQL](03-advanced-sql-business.md) · [JOIN performance](04-join-and-query-performance.md) · [Dialect functions](05-sql-dialect-functions.md)

## Decision

JPA can implement complex business queries. JPA is a standard, Hibernate is an implementation, Spring Data JPA provides repository abstraction, and MyBatis is a SQL mapper. JPQL does not represent every SQL construct; native queries, JDBC, jOOQ and coexistence with MyBatis provide access to database features.

| Feature | MyBatis | Standard JPQL/JPA | Hibernate HQL/native |
|---|---|---|---|
| SELECT/INNER/LEFT JOIN, GROUP BY, HAVING | Explicit SQL | Supported (entities/associations) | Yes |
| Dynamic search | if/choose/where/foreach, provider | Criteria/Specification | QueryDSL or native builder |
| CTE/recursive/window/UNION | DB SQL | No general CTE/window/recursive in standard JPQL; check implementation version for Jakarta 3.2 set operations | Some HQL 6 features, native |
| MERGE / INSERT SELECT / UPSERT | Dialect SQL | EntityManager.merge merges entity state, not SQL MERGE; no standard JPQL bulk INSERT/MERGE | Native, some HQL INSERT |
| Dialect functions/hints | Direct | FUNCTION etc., reduced portability | Dialect/native |
| Bulk UPDATE/DELETE | Direct SQL | Supported; persistence context/version/callback caveats | Native |
| Entity dirty checking | Explicit mapping and writes | Managed state, flush and associations | Supported |
| Aggregate DTO | resultMap/Map/DTO | Constructor expression/projection | Native projection/mapping |

## Code assumptions

Java 17+ text blocks, Spring Boot 3 family/Jakarta Persistence, compatible Spring Data JPA or MyBatis Spring Boot version. Actual annotations/id types, datasource, dependencies, XML DTD, migration and repository declarations are necessary. Snippets demonstrate integration, not a compiled or server-tested Java application. Core SQL is tested separately with SQLite/DuckDB fixtures.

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

## Dynamic queries and SQL injection

MyBatis `#{param}` binds parameters; `${param}` substitutes raw text. Never route external input to the latter. Allowlist sort columns using a server enum/choose branch; explicitly reject or match nothing for empty foreach lists. JPA Specification/Criteria uses bound parameters and allowlisted fields. JPQL FUNCTION('date_trunc',...) may sacrifice portability and needs return type validation. Native pagination needs a correct countQuery/grain; keyset requires explicit ordering and predicates.

## Performance and transactions

- MyBatis SQL can still have N+1 nested selects, resultMap fanout, over-fetching and poor indexes. Define unique id/collection id; page root IDs first then bulk load children.
- JPA LAZY may cause N+1. Fetch join/entity graph can load associations; collection fetch join plus pagination may multiply rows or paginate in memory. Use ID page + bulk IN load or projection, and avoid multiplying two to-many collections.
- save/saveAll and EntityManager.merge are not SQL MERGE. SQL insert/update/select behavior depends on provider/entity state. JDBC batching depends on settings, ID strategy, driver and flush order. Use chunks, flush/clear and replay boundaries. MyBatis ExecutorType.BATCH immediate row count may not represent actual result before flush.
- JPQL bulk/native DML may leave managed entities stale: flush then clear/refresh and assess second-level cache. Do not rely on automatic optimistic locking or callbacks in bulk DML; use version predicate and affected rows.
- JPA + MyBatis need explicit same DataSource, transaction manager and propagation. Flush JPA before MyBatis reads; clear/refresh after MyBatis writes. Multiple DBs need explicit XA/outbox/saga consistency. Avoid remote calls in transactions and endless retries.
- Compare equivalent SQL/binds, data, isolation, plans, round trips, pool wait, mapping, flush, heap, rows/bytes, p95/p99. Neither JPA nor MyBatis is universally faster.

## Adoption failures and acceptance

Mixed persistence boundaries can cause missing transactions, stale caches, exploding query counts, native DTO alias/type errors and dialect failures. Against actual production-equivalent DB versions (e.g. Testcontainers), apply migrations and test reconciliation, replay, MERGE idempotency, zero-row optimistic failure, rollback, N+1 query count and plans. Treat Java examples as references pending integration validation.

## Official references / 공식 문서

[MyBatis mapper XML](https://mybatis.org/mybatis-3/sqlmap-xml.html) · [Dynamic SQL](https://mybatis.org/mybatis-3/dynamic-sql.html) · [Jakarta Persistence 3.2](https://jakarta.ee/specifications/persistence/3.2/) · [Spring Data JPA query methods](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html) · [Hibernate HQL](https://docs.jboss.org/hibernate/orm/6.6/querylanguage/html_single/Hibernate_Query_Language.html)

## Dynamic query implementation comparison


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

Both examples derive customerId from server-side authorization; do not trust caller-supplied identity. Empty status list means no results. Specifications compose predicates; complex aggregate CTEs/windows/MERGE favor native SQL or a mapper. Java snippets require integration/build verification.
