# Flutter & Dart Professional Guide

[한국어](flutter_dart_professional_guide.ko.md)

## Preserved full advanced guide

## Flutter Senior App Engineer Interview Guide

> A senior-level guide to Flutter's widget/rendering model, Dart concurrency, application architecture, backend integration, platform differences, strengths, trade-offs, and interview questions.

## 1. What Flutter Is

Flutter is a cross-platform UI toolkit, not a web-only JavaScript framework. It uses Dart and a widget-based declarative model to build applications for Android, iOS, web, desktop, and embedded targets. It provides its own rendering pipeline and Material/Cupertino/widget libraries while also supporting integration with native platform APIs. Release compilation and rendering details vary by target. [Flutter Architectural Overview](https://docs.flutter.dev/resources/architectural-overview)

Senior candidates should distinguish:

- **Flutter framework:** widgets, layout, gestures, rendering, navigation integrations, and foundation libraries.
- **Dart language/runtime:** async model, type system, isolates, Futures/Streams, and compilation.
- **Platform integration:** Android/iOS permissions, native plugins, platform channels, lifecycle, signing, and store distribution.
- **Application architecture:** state ownership, repositories, services, persistence, API contracts, and feature boundaries.

## 2. Widget, Element, and Rendering Model

### Widgets describe configuration

Widgets are immutable descriptions of UI configuration. A widget build method can run frequently and should remain fast and side-effect free. Flutter compares new widget configurations with existing elements to determine whether to update, preserve, or replace parts of the UI.

The high-level pipeline:

1. A state change schedules a rebuild.
2. Widgets describe the desired UI configuration.
3. The element tree tracks widget identity and lifecycle.
4. Render objects perform layout, paint, and hit testing where needed.

### State and identity

- `StatelessWidget` is appropriate when output depends only on inputs and inherited dependencies.
- `StatefulWidget` pairs with a `State` object whose lifecycle survives widget configuration rebuilds while identity remains stable.
- `setState` marks the relevant stateful subtree dirty; it should update local state synchronously and keep the rebuilt subtree appropriately small.
- Keys influence identity when siblings are inserted, removed, or reordered. Use stable domain IDs for dynamic lists when state should follow an item; `GlobalKey` is powerful but should be rare due to cost and lifecycle complexity.
- Inherited dependencies (such as themes, localization, and state providers) can trigger rebuilds of dependents. Place providers and consumers at deliberate scopes.

Senior concerns include expensive work in `build`, rebuilding too-large subtrees, unstable list identity, post-frame callbacks used to hide lifecycle errors, and retaining `BuildContext` beyond its valid lifecycle.

### Layout, paint, and performance

Flutter layout follows constraints flowing down and sizes flowing up; a widget's layout must respect the constraints from its parent. Senior engineers should diagnose whether cost is in build, layout, paint, rasterization, image decoding, platform-channel traffic, or network/backend work.

- Use DevTools performance timeline and frame analysis to distinguish UI-thread and raster-thread pressure.
- Use lazy builders for long lists; avoid building all rows eagerly.
- Avoid unnecessary opacity, clipping, expensive effects, and repeated image decoding in hot paths.
- Cache work only with an explicit lifecycle and memory budget.
- Profile in release/profile mode on representative devices; debug mode is not a reliable performance baseline.
- Rebuild optimization should follow profiling; const widgets and narrower state scopes help, but should support a clear ownership model.

## 3. Dart Asynchrony and Concurrency

### Futures, Streams, and the event loop

- A `Future<T>` represents one eventual success value or error.
- A `Stream<T>` represents zero or more asynchronous events over time.
- `async`/`await` makes asynchronous control flow readable; it does not create a new thread.
- Most Dart UI code runs on an isolate with its own event loop and memory. CPU-heavy work can block frame production if performed on the UI isolate.
- Use an isolate for CPU-bound work when profiling shows the UI isolate is blocked and data transfer costs are acceptable. Isolates communicate by messages rather than sharing mutable memory.
- Network I/O is asynchronous and usually does not require an isolate.
- Handle cancellation explicitly. A `Future` itself is not generally cancellable; underlying HTTP clients, subscriptions, and tasks need their own cancellation/disposal strategy.

### Lifecycle and asynchronous UI updates

- Do not call `setState` after a widget is disposed; cancel subscriptions/requests or check `mounted` where necessary.
- Avoid starting requests repeatedly in `build`; initiate them at the correct lifecycle/event boundary and model retry explicitly.
- Decide whether a `StreamSubscription`, animation controller, focus node, or text controller is owned by a widget, view model, or service and dispose it accordingly.
- Surface asynchronous errors instead of allowing unobserved failures or permanent loading states.
- Avoid detached, unowned async work. Track its cancellation, error reporting, and shutdown behavior.

## 4. State Management and Application Architecture

Flutter's architecture guidance recommends separating UI and data layers, with views/view models, repositories, and services; a domain/use-case layer is optional when it simplifies complex or reused business logic. These are guidelines to adapt, not mandatory ceremony. [Flutter App Architecture Guide](https://docs.flutter.dev/app-architecture/guide), [Architecture Recommendations](https://docs.flutter.dev/app-architecture/recommendations)

### Recommended responsibility boundaries

- **View/widget:** renders UI state and forwards user events; contains only simple presentation/layout logic.
- **View model/controller/notifier:** coordinates feature behavior and exposes UI state/commands.
- **Repository:** source of truth for a data type; owns caching, refresh, retry, and mapping remote/local data into domain models.
- **Service/data source:** wraps an external API, platform API, file system, or database and has a narrow interface.
- **Optional use case/domain service:** isolates complex or reused business rules that would otherwise overload a view model or repository.

Do not add layers merely to mirror a diagram. Add them when they define ownership, enable substitution/testing, or encapsulate meaningful logic.

### State categories

- **Ephemeral UI state:** open menu, active tab, animation progress; keep near the widget/view.
- **Feature state:** form submission, selected entities, screen-level loading/error; manage in a view model/controller/state holder.
- **Application session state:** authenticated user, session expiry, app-wide settings; use a clearly owned repository/session service.
- **Server state:** remote records with freshness, pagination, caching, and invalidation; make synchronization and offline behavior explicit.
- **Persistent local state:** database/preferences/files; define schema migration, encryption needs, and source-of-truth rules.

Choose a state-management package/pattern based on team familiarity and application needs (for example, ChangeNotifier, ValueNotifier, Riverpod, Bloc, or another maintained library). Consistency, lifecycle clarity, and testability matter more than package popularity.

## 5. Backend Integration

### Typical app-to-backend flow

```text
Flutter view/widget
  → view model/controller
  → repository
  → API service / HTTP client
  → HTTPS API (REST, GraphQL, RPC gateway)
  → backend service
```

Flutter's networking guidance uses the cross-platform `http` package as a simple HTTP option, with platform-specific network permissions/configuration still required on some targets. [Flutter Networking](https://docs.flutter.dev/data-and-backend/networking)

### API styles and contracts

- **REST:** resource-oriented endpoints, HTTP methods/status codes, pagination, and explicit DTO schemas.
- **GraphQL:** flexible field selection through a schema; apply query-cost controls, authorization, error policy, and caching deliberately.
- **BFF (Backend for Frontend):** can aggregate APIs, reduce mobile round trips, shape responses, and protect service credentials. It adds a service and operational dependency, so design ownership and availability carefully.
- Generate Dart client/DTO types from OpenAPI or GraphQL schemas when this improves consistency. Generated types do not necessarily validate untrusted JSON at runtime; validate boundaries where required.
- Design payloads and pagination for mobile realities: variable network quality, battery use, app backgrounding, retries, and older app versions remaining in use.

### Authentication and security

- Use established OAuth/OIDC flows appropriate for native apps, typically Authorization Code with PKCE through the system browser, rather than embedding a client secret in the app.
- Store refresh/session credentials using platform-backed secure storage; understand backup, device compromise, jailbreak/root, and logout/revocation behavior.
- Access tokens are bearer credentials. Keep them out of logs, analytics, crash reports, and URLs.
- The backend enforces authorization. Hiding UI controls in the app does not protect the API.
- Use TLS with correct certificate validation. Certificate pinning, when justified, needs a rotation/recovery plan to avoid locking users out.
- Treat CORS as a browser concern for Flutter web; it does not protect native mobile API calls or replace authentication.
- Protect sensitive local data, screenshots, deep links, clipboard, and notifications according to the threat model.

### Reliability and offline behavior

- Model loading, success, empty, partial, error, and offline states explicitly.
- Set connect/receive timeouts and bound retries with backoff and jitter; retry only safe/idempotent operations automatically.
- Use idempotency keys for duplicate-sensitive writes such as payments or order creation.
- Define whether data is cache-first, network-first, or stale-while-revalidate; communicate freshness to users when needed.
- Handle app suspension/resumption and token expiry while requests are in flight.
- Avoid unbounded concurrent requests and request waterfalls; batch or paginate intentionally.
- Keep API errors typed enough for UI decisions while preserving safe diagnostic context for logs.

### Platform-specific integration

Flutter can call native APIs through plugins/platform channels and can include platform-specific implementations. Treat those interfaces as boundaries: version them, test them per platform, handle permission/lifecycle differences, and provide graceful fallbacks. [Flutter Platform Integration](https://docs.flutter.dev/platform-integration)

## 6. Testing and Production Operations

- **Unit tests:** business rules, repositories, view models, parsers, and transformations.
- **Widget tests:** UI behavior, semantics, state changes, and interactions.
- **Integration tests:** critical flows running on representative platform targets, including native plugin behavior.
- **Contract tests:** API schemas and serialization/error behavior against a backend or contract fixture.
- **Golden tests:** stable visual components where image comparisons provide value; manage font/platform variability carefully.
- **Performance tests:** profile-mode frame timing, startup, memory, and network behavior on representative devices.
- **Release operations:** crash reporting, privacy-aware telemetry, staged rollout, app-store review, signing, version compatibility, and rollback strategy.

Senior candidates should include accessibility semantics, localization, text scaling, screen sizes, platform navigation conventions, battery/network use, and backward compatibility in their definition of production quality.

## 7. Flutter Strengths and Trade-Offs

### Strengths

- One Dart codebase can share substantial UI and business logic across mobile, web, desktop, and embedded targets.
- Consistent rendering and widget model give teams strong control over cross-platform visual behavior.
- Hot reload supports fast iteration during development.
- Rich composable widget system and official Material/Cupertino libraries.
- Dart async/await, Futures/Streams, static typing, and modern tooling support maintainable client applications.
- Good fit for applications that need a polished custom UI across multiple platforms and can share most product behavior.
- Platform channels and plugins allow access to native capabilities when a pure shared layer is insufficient.

### Trade-Offs

- “One codebase” does not eliminate platform-specific permissions, lifecycle, signing, store distribution, accessibility, or native integration work.
- The app framework/runtime and rendering approach may affect binary size, startup, platform look/feel, and web behavior compared with a platform-native implementation.
- CPU-heavy work on the UI isolate can cause dropped frames; isolate communication has data transfer and lifecycle cost.
- Plugin quality and platform coverage vary; native integration can become a maintenance boundary.
- Maintaining native-like behavior and accessibility across platforms requires deliberate testing on each target.
- Flutter is an application/UI toolkit, not a backend framework; API design, security, persistence, and server operations remain separate concerns.

## 8. Senior-Level Flutter Interview Questions

### Q1. Explain the widget, element, and render-object roles.

**Strong answer:** Widgets are immutable configuration; elements preserve identity and lifecycle as widgets are replaced; render objects perform layout, painting, and hit testing. This explains why rebuilding a widget does not necessarily recreate the entire underlying UI and why keys affect identity.

### Q2. What belongs in a widget's `build` method?

**Strong answer:** A fast, side-effect-free description of UI derived from current inputs/state. Do not perform network calls, mutate shared state, or do expensive synchronous work there. Move logic to an event/lifecycle boundary or state holder and use profiling to identify expensive subtrees.

### Q3. When should you use an isolate?

**Strong answer:** For CPU-bound work that measurably blocks frame production, such as substantial parsing or image/data processing, when the cost of spawning/communicating is justified. Ordinary async network I/O does not need an isolate. Isolates do not share mutable memory, so data transfer and cancellation must be designed.

### Q4. How would you structure an API-backed feature?

**Strong answer:** Keep the widget focused on rendering and events; use a view model/controller for UI state and commands; put caching, retries, and source-of-truth behavior in a repository; isolate HTTP/serialization in a service. Add an optional use case only when business logic is complex or reused. Test each boundary.

### Q5. How do you handle duplicate submissions when the app reconnects?

**Strong answer:** Give the operation a stable idempotency key, persist pending operation identity if it must survive app restart, retry with bounded policy, and have the backend enforce idempotency. UI loading state reduces accidental taps but cannot guarantee exactly-once behavior.

### Q6. How do you prevent a `setState` after dispose error?

**Strong answer:** Own and cancel subscriptions/requests where possible, use lifecycle-aware cancellation, and guard late completions before updating UI. Ensure controllers are disposed by their owner. A `mounted` check is a safety guard, not a substitute for clear ownership and cancellation.

### Q7. How would you diagnose dropped frames?

**Strong answer:** Reproduce in profile mode on target hardware. Use Flutter DevTools to separate UI-thread build/layout work from raster-thread paint/compositing and inspect frame timings. Look at large lists, image decoding, expensive effects, synchronous parsing, and platform-channel work. Change one bottleneck and measure again.

### Q8. How would you secure authentication in a mobile client?

**Strong answer:** Use an established OAuth/OIDC native-app flow with PKCE, no embedded client secret, secure platform storage for refresh credentials, short-lived access tokens, explicit logout/revocation, and careful handling of deep links. Never log tokens. The backend performs resource authorization.

### Q9. How do you decide what to share across platforms?

**Strong answer:** Share domain rules, API contracts, repository logic, and common UI where this improves consistency. Keep platform-specific navigation, accessibility, permissions, payment, and system integrations behind explicit adapters. Test each target rather than assuming shared code means identical behavior.

## 9. Interview Preparation Checklist

- Explain a frame-performance problem from reproduction through profile evidence and fix.
- Describe a state-management choice, including ownership and lifecycle.
- Walk through a request from widget event to backend and back, including errors and cancellation.
- Explain authentication, secure storage, authorization, and duplicate-write protection.
- Discuss one native plugin/platform-channel integration and its failure modes.
- Describe testing across unit, widget, integration, and target-platform levels.
- Explain what you shared across platforms and what remained platform-specific.
- Be clear that Flutter provides the UI/client application layer; the backend remains responsible for authorization, persistence, and business invariants.

## References

- [Flutter Architectural Overview](https://docs.flutter.dev/resources/architectural-overview)
- [Flutter App Architecture Guide](https://docs.flutter.dev/app-architecture/guide)
- [Flutter Architecture Recommendations](https://docs.flutter.dev/app-architecture/recommendations)
- [Flutter Networking](https://docs.flutter.dev/data-and-backend/networking)
- [Flutter Fetch Data Cookbook](https://docs.flutter.dev/cookbook/networking/fetch-data)
- [Flutter Platform Integration](https://docs.flutter.dev/platform-integration)

---

*Prepared as a senior interview study guide. Validate platform behavior against the target Flutter/Dart versions and the Android, iOS, web, or desktop targets in scope.*

## Installation, development, adoption and operational failure modes

**Representative failure mode:** plugin, signing or platform build failure

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify doctor, toolchains and signing rights |
| Development/integration and diagnosis | inspect analysis, tests and first platform build error |
| Mitigation and recovery | restore verified lock and SDK; protect signing keys |
| Exit and acceptance | test permissions, offline and release on devices |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)

## Flutter professional — Material, Cupertino, data screens

Install Flutter SDK, flutter doctor, flutter create orders, flutter pub add http. MaterialApp/theme and Scaffold, TextField/TextFormField, Form validators, FilledButton, ListView.builder, DataTable/PaginatedDataTable; CupertinoApp/CupertinoTextField for iOS style. StatelessWidget immutable config, StatefulWidget mutable State, initState, dispose and mounted. Choose repository for HTTP, state management by complexity; use async Future and error/loading states. For chart use reviewed third-party fl_chart/Syncfusion, not core SDK. Use native file picker plugin and multipart http; permission differs across mobile/web, save to approved destination. Do not expose API keys, use TLS and scoped auth. Test widget and integration on physical platforms, distinguish HTTP failures and layout overflow.

### Implementation example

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

### Official resources

- https://docs.flutter.dev/ui/widgets
- https://api.flutter.dev/flutter/material/DataTable-class.html
- https://api.flutter.dev/flutter/cupertino/cupertino-library.html

## Dart Professional Guide

[한국어](flutter_dart_professional_guide.ko.md)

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


## Flutter/Dart: search, paging, detail, document and XLSX screen

Create flutter create orders_app, run flutter pub add http file_picker:13.6.3, lock tested SDK versions and replace lib/main.dart. This desktop example uses picker saveFile(bytes:...) and loopback; Android emulator uses 10.0.2.2 and requires development network permissions; production HTTPS, platform-specific storage and authentication. Web requires same-origin or explicit CORS and browser-specific save behavior. File picker platform APIs vary; test actual target. ThemeData and layout replace web CSS.

```dart
import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:file_picker/file_picker.dart';
void main()=>runApp(MaterialApp(theme:ThemeData(colorSchemeSeed:Colors.blue,useMaterial3:true),home:const Orders()));
class Orders extends StatefulWidget{const Orders({super.key});@override State<Orders> createState()=>_OrdersState();}
class _OrdersState extends State<Orders>{
 final client=http.Client();final search=TextEditingController();
 int page=1,size=25,total=0,epoch=0;double width=220;String sort='id',direction='asc',doc='',message='';bool busy=false;
 List<Map<String,dynamic>> rows=[];
 Uri url(String path,[Map<String,String>? params])=>Uri.http('127.0.0.1:8765','/api'+path,params);
 Map<String,String> get filters=>{'page':'$page','size':'$size','q':search.text,'sort':sort,'direction':direction};
 Future<http.Response> read(Uri uri) async{final r=await client.get(uri).timeout(const Duration(seconds:15));if(r.statusCode!=200)throw Exception('HTTP ${r.statusCode}');return r;}
 @override void initState(){super.initState();load();}
 @override void dispose(){epoch++;client.close();search.dispose();super.dispose();}
 Future<void> load() async{final n=++epoch;setState(()=>busy=true);try{final r=await read(url('/orders',filters));final data=jsonDecode(r.body) as Map<String,dynamic>;final result=(data['items'] as List).map((x)=>Map<String,dynamic>.from(x as Map)).toList();final count=data['total'] as int;if(result.any((x)=>x['id'] is! int||x['customer'] is! String||x['amountMinor'] is! int||x['day'] is! String)||count<0)throw FormatException('invalid response');if(mounted&&n==epoch)setState((){rows=result;total=count;});}catch(e){if(mounted&&n==epoch)setState((){message='Load failed';rows=[];total=0;});}finally{if(mounted&&n==epoch)setState(()=>busy=false);}}
 Future<void> detail(int id) async{try{final r=await read(url('/orders/$id'));final x=jsonDecode(r.body) as Map<String,dynamic>;if(!mounted)return;await showDialog<void>(context:context,builder:(ctx)=>AlertDialog(title:const Text('Order detail'),content:Text("${x['customer']} / ${x['amountMinor']}"),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Close'))]));}catch(e){if(mounted)setState(()=>message='Detail failed');}}
 Future<void> selectAndSend(bool excel) async{try{final picked=await FilePicker.pickFiles(type:FileType.custom,allowedExtensions:excel?['xlsx']:['png','txt']);if(picked.isEmpty)return;final f=picked.single;final length=await f.length();if(length==null||length<1||length>1048576)throw FormatException('file size');final bytes=await f.readAsBytes();if(bytes.isEmpty||bytes.length>1048576)throw FormatException('file size');final m=http.MultipartRequest('POST',url(excel?'/orders/import':'/documents'));m.files.add(http.MultipartFile.fromBytes('file',bytes,filename:f.name));final streamed=await client.send(m).timeout(const Duration(seconds:30));final r=await http.Response.fromStream(streamed).timeout(const Duration(seconds:30));if(r.statusCode<200||r.statusCode>=300)throw Exception('upload');final result=jsonDecode(r.body) as Map<String,dynamic>;if(!mounted)return;setState((){if(excel){message='Imported ${result['imported']}';}else{doc=result['id'] as String;message=result['status'] as String;}});if(excel)await load();}catch(e){if(mounted)setState(()=>message='Upload failed');}}
 Future<void> save(bool excel) async{try{final uri=excel?url('/orders/export',filters):url('/documents/$doc/content');final r=await read(uri);final Uint8List bytes=r.bodyBytes;final path=await FilePicker.saveFile(dialogTitle:'Save file',fileName:excel?'orders.xlsx':'document',bytes:bytes);if(mounted)setState(()=>message=path==null?'Cancelled':'Saved');}catch(e){if(mounted)setState(()=>message='Download failed');}}
 @override Widget build(BuildContext context){return Scaffold(appBar:AppBar(title:const Text('Orders')),body:Padding(padding:const EdgeInsets.all(12),child:Column(children:[
 Wrap(spacing:8,runSpacing:8,crossAxisAlignment:WrapCrossAlignment.center,children:[SizedBox(width:220,child:TextField(controller:search,decoration:const InputDecoration(labelText:'Search'),onSubmitted:(_){page=1;load();})),DropdownButton<int>(value:size,items:[10,25,50].map((n)=>DropdownMenuItem(value:n,child:Text('$n'))).toList(),onChanged:(n){if(n!=null){size=n;page=1;load();}}),
 SizedBox(width:180,child:Slider(value:width,min:80,max:600,label:'Column width',onChanged:(n)=>setState(()=>width=n))),FilledButton(onPressed:()=>save(true),child:const Text('Export XLSX')),OutlinedButton(onPressed:()=>selectAndSend(true),child:const Text('Import XLSX')),OutlinedButton(onPressed:()=>selectAndSend(false),child:const Text('Upload file')),OutlinedButton(onPressed:doc.isEmpty?null:()=>save(false),child:const Text('Download'))]),
 Text(busy?'Loading':message),Expanded(child:SingleChildScrollView(child:SingleChildScrollView(scrollDirection:Axis.horizontal,child:DataTable(columns:[const DataColumn(label:Text('ID')),DataColumn(label:SizedBox(width:width,child:const Text('Customer')),onSort:(_,asc){sort='customer';direction=asc?'asc':'desc';page=1;load();}),const DataColumn(label:Text('Day')),const DataColumn(label:Text('Amount')),const DataColumn(label:Text('Detail'))],sortColumnIndex:sort=='customer'?1:null,sortAscending:direction=='asc',rows:rows.map((r)=>DataRow(cells:[DataCell(Text("${r['id']}")),DataCell(SizedBox(width:width,child:Text("${r['customer']}",overflow:TextOverflow.ellipsis))),DataCell(Text("${r['day']}")),DataCell(Text("${r['amountMinor']}")),DataCell(TextButton(onPressed:()=>detail(r['id'] as int),child:const Text('Open')))])).toList())))),
 Row(mainAxisAlignment:MainAxisAlignment.center,children:[TextButton(onPressed:busy||page<=1?null:(){page--;load();},child:const Text('Previous')),Text('$page / ${(total/size).ceil().clamp(1,10000)}'),TextButton(onPressed:busy||page*size>=total?null:(){page++;load();},child:const Text('Next'))])])));}
}
```

| Line | Explanation of the code |
|---|---|
| 1 | JSON decoder/encoder from Dart SDK. |
| 2 | Uint8List for binary response/file bytes. |
| 3 | Official Material UI widgets, theme, controller, dialogs. |
| 4 | HTTP client package with namespace alias. |
| 5 | Native file chooser and save dialog plugin. |
| 6 | Entry builds Material application; shared typography/colors through ThemeData. |
| 7 | StatefulWidget immutable config, State owns mutable values. |
| 8 | Private state class (underscore library privacy). |
| 9 | Persistent client and text controller disposed with widget. |
| 10 | UI state fields, integer paging and double pixel width. |
| 11 | List of decoded row maps, dynamic wire data checked before render. |
| 12 | Positional optional query map; Uri builder encodes parameters. |
| 13 | Getter returns string map expected by Uri query parameters. |
| 14 | Await typed Future; timeout and check HTTP status before use. |
| 15 | Initial query after state initialization. |
| 16 | Invalidate results, close client and release controller. |
| 17 | Decode JSON to typed map/list, verify fields, epoch and mounted guard, handle loading/error. |
| 18 | Detail by typed ID, mounted check before BuildContext, official Material modal. |
| 19 | Picker bytes bounded; MultipartRequest fields and filename, streamed response, validate status, import reload or save document ID. |
| 20 | Read binary not JSON, picker writes bytes on supported target, handle cancellation. |
| 21 | Material scaffold, padding, vertical layout; responsive screen shell. |
| 22 | Search on submit; typed DropdownButton options and page reset. |
| 23 | Width slider and real upload/import/download controls; disable until document ID exists. |
| 24 | Material DataTable and two nested scroll views; server sort, width and ellipsis; list map builds cells, detail callback uses row ID. |
| 25 | Count-based paging and null callback disables buttons, ceil last page. |
| 26 | End state class. |

For very large grids use a virtualized widget instead of DataTable (which lays out all supplied rows). On mobile use platform save/share APIs where picker save bytes is unsupported. Do not disable TLS or send credentials in URL.
