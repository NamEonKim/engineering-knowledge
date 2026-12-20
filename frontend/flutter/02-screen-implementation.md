# Flutter professional — Material, Cupertino, data screens

[한국어](02-screen-implementation.ko.md)

Install Flutter SDK, flutter doctor, flutter create orders, flutter pub add http. MaterialApp/theme and Scaffold, TextField/TextFormField, Form validators, FilledButton, ListView.builder, DataTable/PaginatedDataTable; CupertinoApp/CupertinoTextField for iOS style. StatelessWidget immutable config, StatefulWidget mutable State, initState, dispose and mounted. Choose repository for HTTP, state management by complexity; use async Future and error/loading states. For chart use reviewed third-party fl_chart/Syncfusion, not core SDK. Use native file picker plugin and multipart http; permission differs across mobile/web, save to approved destination. Do not expose API keys, use TLS and scoped auth. Test widget and integration on physical platforms, distinguish HTTP failures and layout overflow.


## Implementation example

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


## Official resources

- https://docs.flutter.dev/ui/widgets
- https://api.flutter.dev/flutter/material/DataTable-class.html
- https://api.flutter.dev/flutter/cupertino/cupertino-library.html
