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
