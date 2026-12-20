import java.util.*;
class OrderLayers {
    record Query(int page, int size, String q) {}
    record Money(long minor) {
        Money { if (minor < 0) throw new IllegalArgumentException("negative"); }
    }
    record Row(String tenant, String customer, Money amount) {}
    record Item(String customer, long amountMinor) {}
    record Page(List<Item> items, int total) {}
    interface Repository { List<Row> findByTenant(String tenant); }
    interface Service { Page search(String tenant, Query request); }
    static final class ServiceImpl implements Service {
        private final Repository repo;
        ServiceImpl(Repository repo) { this.repo=Objects.requireNonNull(repo); }
        public Page search(String tenant, Query request) {
            if (request.page()<0 || request.page()>1000 || request.size()<1 || request.size()>100) throw new IllegalArgumentException("page");
            String q=Objects.requireNonNull(request.q()).strip();
            Map<String,Long> totals=new HashMap<>();
            for (Row row:repo.findByTenant(tenant)) {
                if (!row.tenant().equals(tenant) || !row.customer().contains(q)) continue;
                totals.merge(row.customer(),row.amount().minor(),Math::addExact);
            }
            List<Item> ordered=new ArrayList<>();
            for (var e:totals.entrySet()) ordered.add(new Item(e.getKey(),e.getValue()));
            ordered.sort(Comparator.comparing(Item::customer));
            int from=Math.min(ordered.size(),request.page()*request.size());
            int to=Math.min(ordered.size(),from+request.size());
            return new Page(List.copyOf(ordered.subList(from,to)),ordered.size());
        }
    }
    record Controller(Service service) {
        Page get(String principalTenant,int page,int size,String q) {
            return service.search(principalTenant,new Query(page,size,q));
        }
    }
    public static void main(String[] args) {
        Repository repo=t->List.of(new Row("a","Kim",new Money(100)),new Row("a","Kim",new Money(200)),new Row("b","Kim",new Money(999)));
        Page p=new Controller(new ServiceImpl(repo)).get("a",0,10,"Kim");
        if(p.total()!=1||p.items().get(0).amountMinor()!=300) throw new AssertionError(p);
        System.out.println("Java order layers OK");
    }
}
