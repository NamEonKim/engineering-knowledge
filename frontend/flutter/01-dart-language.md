# Dart — language and collections

[한국어](01-dart-language.ko.md)

## Getting started and prerequisites

Install Dart or Flutter SDK: `dart analyze`, `dart run orders.dart`; expect 1250. Local Dart SDK not available here.

## Syntax and standard API reference

| Syntax/API (parameters and return types) | Purpose and pitfalls |
|---|---|
| `int, double, num, String, bool, Object?, dynamic` | Object? requires narrowing, dynamic disables checks; null safety. |
| `var x=1; final x=...; const x=...; late T` | final one assignment, const compile-time, late can throw if uninitialized. |
| `int get id => _id; set id(int v) { ... }` | Library-private underscore; accessor with validation. |
| `int.tryParse(String) -> int?; int.parse(String); num.toString()` | Nullable result vs FormatException; avoid unchecked !. |
| `List<T>.add(T) -> void; Map<K,V>[K] -> V?; Set<T>.add(T) -> bool` | Dynamic list, map nullable lookup, set uniqueness; records (int,String). |
| `map<R>(R Function(T)); where(bool Function(T)); fold<R>(R,R Function(R,T))` | Lazy Iterable until toList; fold accumulates. |
| `if, switch, for, for(final item in items), while, do` | Switch pattern matching, collection if/for. |
| `f({required int id, String? label}); f(int id,[String? label])` | Named required vs optional positional arguments. |
| `Future<T>; Stream<T>; async; await; await for` | Future single result; Stream event sequence; cancel subscriptions. |
| `try/on/catch/finally; throw` | Typed exception handling; cleanup in finally. |

## Coding exercise

```dart
class Order {
  final int id;
  final int amount;
  const Order({required this.id, required this.amount});
}
void main() {
  final id = int.tryParse('42');
  if (id == null) throw FormatException('bad id');
  final rows = <Order>[Order(id:id, amount:1250)];
  final index = <int,Order>{for (final row in rows) row.id:row};
  final total = rows.fold<int>(0,(sum,row) => sum+row.amount);
  if (index.containsKey(id)) print(total);
}
```

## Advanced implementation and failure handling

Flutter UI isolate must not parse huge responses synchronously; use isolates/compute for CPU only where supported, cancel streams, use repository and DTOs, store secrets only via platform-supported secure storage. Profile frame time and network errors.

## Official references

- https://dart.dev/language
- https://api.dart.dev/
