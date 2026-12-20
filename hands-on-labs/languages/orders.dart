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
