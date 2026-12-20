# Flutter Professional — Material·Cupertino·업무 화면

[English](02-screen-implementation.md)

Flutter SDK 설치, flutter doctor, flutter create orders, flutter pub add http. MaterialApp/theme·Scaffold·TextField/TextFormField·Form validators·FilledButton·ListView.builder·DataTable/PaginatedDataTable; iOS CupertinoApp/CupertinoTextField. StatelessWidget 불변 설정, StatefulWidget State·initState·dispose·mounted. HTTP repository, 복잡도별 상태 관리, async Future 오류/로딩. 차트 fl_chart/Syncfusion 등 검토된 서드파티, core SDK 아님. 파일 picker 플러그인·multipart http, 모바일/웹 권한 차이, 승인 위치 저장. API 비밀 금지, TLS·범위 인증. 실기기 widget/integration, HTTP 실패·layout overflow 구분.


## 구현 예제

```dart
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
class Orders extends StatefulWidget {
  const Orders({super.key,required this.endpoint});
  final Uri endpoint;
  @override State<Orders> createState()=>_OrdersState();
}
class _OrdersState extends State<Orders> {
  final client=http.Client();
  late Future<List<dynamic>> rows;
  @override void initState(){super.initState();rows=load();}
  Future<List<dynamic>> load() async {
    final r=await client.get(widget.endpoint).timeout(const Duration(seconds:10));
    if(r.statusCode!=200) throw Exception('HTTP failure');
    return (jsonDecode(r.body) as Map<String,dynamic>)['items'] as List<dynamic>;
  }
  @override void dispose(){client.close();super.dispose();}
  @override Widget build(BuildContext context)=>FutureBuilder<List<dynamic>>(
    future:rows,builder:(context,snapshot){
      if(snapshot.connectionState!=ConnectionState.done) return const CircularProgressIndicator();
      if(snapshot.hasError) return FilledButton(onPressed:()=>setState(()=>rows=load()),child:const Text('Retry'));
      final data=snapshot.data??[];
      return ListView.builder(itemCount:data.length,itemBuilder:(context,i)=>ListTile(
        title:Text(data[i]['id'].toString()),subtitle:Text(data[i]['amountMinor'].toString())));
    });
}
```


## 공식 자료

- https://docs.flutter.dev/ui/widgets
- https://api.flutter.dev/flutter/material/DataTable-class.html
- https://api.flutter.dev/flutter/cupertino/cupertino-library.html
