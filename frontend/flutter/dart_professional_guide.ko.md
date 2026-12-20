# Dart Professional Guide

[English](dart_professional_guide.md)

## 시작하기와 선수 지식

Dart 또는 Flutter SDK 설치: `dart analyze`, `dart run orders.dart`; 1250. 이 환경 Dart SDK 없음.

## 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `int, double, num, String, bool, Object?, dynamic` | Object? 좁히기, dynamic 검사 해제, null safety. |
| `var x=1; final x=...; const x=...; late T` | final 단일 대입, const 컴파일타임, late 미초기화 오류. |
| `int get id => _id; set id(int v) { ... }` | 라이브러리 private underscore, 접근자 검증. |
| `int.tryParse(String) -> int?; int.parse(String); num.toString()` | null 결과 vs FormatException; 미검증 ! 금지. |
| `List<T>.add(T) -> void; Map<K,V>[K] -> V?; Set<T>.add(T) -> bool` | 동적 리스트, map null 조회, set 유일성; record (int,String). |
| `map<R>(R Function(T)); where(bool Function(T)); fold<R>(R,R Function(R,T))` | toList 전 지연 Iterable, fold 누적. |
| `if, switch, for, for(final item in items), while, do` | switch 패턴 매칭, 컬렉션 if/for. |
| `f({required int id, String? label}); f(int id,[String? label])` | 필수 named vs 선택 positional 매개변수. |
| `Future<T>; Stream<T>; async; await; await for` | Future 단일 결과, Stream 이벤트 시퀀스, 구독 취소. |
| `try/on/catch/finally; throw` | 타입 예외 처리, finally 정리. |

## 코딩 실습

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

## 고급 구현 및 장애 대응

Flutter UI isolate에서 대량 응답 동기 파싱 금지; 플랫폼 지원 CPU 작업 isolates/compute, stream 구독 해제, repository/DTO, 플랫폼 보안저장소 사용. 프레임 시간·네트워크 오류 진단.

## 공식 참조

- https://dart.dev/language
- https://api.dart.dev/
