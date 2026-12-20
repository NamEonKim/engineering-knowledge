# Java — 언어·표준 API·기업 코딩

[English](01-language-reference.md)

## 시작하기와 선수 지식

JDK 21 이상, Orders.java 저장 후 `java Orders.java`. 예상 12.50. JVM/JDK/빌드 도구/JDBC 선수 학습.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `int, long, double, boolean, Integer, String, BigDecimal` | 기본형과 박싱 참조 구분; 금액은 문자열 기반 BigDecimal. |
| `static final int LIMIT=10; static int count;` | 클래스 상수와 공유 가변 구분; final 참조는 깊은 불변 아님. |
| `private int id; int getId(); void setId(int id); record Order(...)` | JavaBean getter/setter; record는 id()이며 얕은 불변. |
| `Integer.parseInt(String) -> int; Long.parseLong(String); String.valueOf(Object)` | NumberFormatException 처리; 캐스트 전 범위 확인. |
| `int[]; List<T>; ArrayList<T>.add(T) -> boolean; get(int) -> T` | 배열 고정, ArrayList 분할상환 상수 append·임의 접근. |
| `Map<K,V>; HashMap<K,V>.put(K,V) -> V; getOrDefault(K,V)` | HashMap 순서 없음/null 허용; 동시 접근은 ConcurrentHashMap, null 불가. |
| `Set<T>; HashSet<T>; TreeMap<K,V>; ArrayDeque<T>` | 중복 제거, 정렬 맵 로그시간, 덱. 범용 tuple 대신 record. |
| `Stream<T>.filter(Predicate<T>); map(Function<T,R>); reduce(...)` | 지연 파이프라인 1회성, 병렬 스트림 공유 상태 변경 금지. |
| `Optional<T>.orElseGet(Supplier<T>) -> T` | 부재 및 지연 기본값; 엔티티 필드 기본 타입 아님. |
| `if, switch, for, enhanced for, while, do while` | switch 표현식 yield/arrow, 향상 반복으로 인덱스 오류 방지. |
| `try/catch/finally; try (var resource=...)` | checked/unchecked 예외, AutoCloseable 자원 해제. |
| `CompletableFuture<T>; ExecutorService` | 동시성·문맥 제한; 타임아웃과 취소는 실제 작업 지원 필요. |

## 코딩 실습

```java
import java.util.*;
import java.math.BigDecimal;
class Orders {
  record Order(int id, BigDecimal amount) {}
  public static void main(String[] args) {
    int id = Integer.parseInt("42");
    List<Order> rows = new ArrayList<>();
    rows.add(new Order(id, new BigDecimal("12.50")));
    Map<Integer, Order> index = new HashMap<>();
    for (Order o : rows) index.put(o.id(), o);
    BigDecimal total = rows.stream().map(Order::amount)
        .reduce(BigDecimal.ZERO, BigDecimal::add);
    if (index.containsKey(id)) System.out.println(total);
  }
}
```

## 고급 구현 및 장애 대응

JDBC PreparedStatement, 명시적 트랜잭션 경계, Spring 프록시 및 DTO. projection/entity graph로 N+1 방지. thread dump·JFR·할당 분석으로 교착/지연/힙 진단; executor/연결풀 별도 제한.

## 공식 참조

- https://dev.java/learn/
- https://docs.oracle.com/en/java/javase/21/docs/api/
