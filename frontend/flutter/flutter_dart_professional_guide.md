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
// DOC: Import or declare the named module, namespace or standard-library dependency.
import 'dart:convert';
// DOC: Import or declare the named module, namespace or standard-library dependency.
import 'package:flutter/material.dart';
// DOC: Import or declare the named module, namespace or standard-library dependency.
import 'package:http/http.dart' as http;

// DOC: Declare typed order/request value object; fields define its data contract.
class Orders extends StatefulWidget {
  // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
  const Orders({super.key, required this.endpoint});
  // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
  final Uri endpoint;
  // DOC: Framework/decorator metadata binds class, lifecycle, route or immutable data contract.
  @override
  State<Orders> createState() => _OrdersState();
  // DOC: Close the current class, function or expression scope.
}

// DOC: Define a class/interface; methods and fields belong to this type.
class _OrdersState extends State<Orders> {
  // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
  final client = http.Client();
  // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
  late Future<List<dynamic>> rows;
  // DOC: Framework/decorator metadata binds class, lifecycle, route or immutable data contract.
  @override
  void initState() {
    super.initState();
    rows = load();
  }

  // DOC: Function signature declares inputs and return type/behavior; invocation runs body.
  Future<List<dynamic>> load() async {
    // DOC: Issue asynchronous HTTP request with endpoint and optional cancellation/timeout.
    final r = await client
        .get(widget.endpoint)
        .timeout(const Duration(seconds: 10));
    // DOC: Check HTTP or async error before exposing result to user.
    if (r.statusCode != 200) throw Exception('HTTP failure');
    // DOC: Parse wire JSON into application data; runtime validate shape.
    return (jsonDecode(r.body) as Map<String, dynamic>)['items']
        as List<dynamic>;
    // DOC: Close the current class, function or expression scope.
  }

  // DOC: Framework/decorator metadata binds class, lifecycle, route or immutable data contract.
  @override
  void dispose() {
    client.close();
    super.dispose();
  }

  // DOC: Framework/decorator metadata binds class, lifecycle, route or immutable data contract.
  @override
  Widget build(BuildContext context) => FutureBuilder<List<dynamic>>(
    // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
    future: rows,
    builder: (context, snapshot) {
      // DOC: Conditional guard ensures following action only for valid state.
      if (snapshot.connectionState != ConnectionState.done)
        return const CircularProgressIndicator();
      // DOC: Check HTTP or async error before exposing result to user.
      if (snapshot.hasError)
        return FilledButton(
          onPressed: () => setState(() => rows = load()),
          child: const Text('Retry'),
        );
      // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
      final data = snapshot.data ?? [];
      // DOC: Return computed result or response to caller.
      return ListView.builder(
        itemCount: data.length,
        itemBuilder: (context, i) => ListTile(
          // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
          title: Text(data[i]['id'].toString()),
          subtitle: Text(data[i]['amountMinor'].toString()),
        ),
      );
      // DOC: Close the current class, function or expression scope.
    },
  );
  // DOC: Close the current class, function or expression scope.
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
// DOC: Declare typed order/request value object; fields define its data contract.
class Order {
  // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
  final int id;
  // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
  final int amount;
  // DOC: Declare/assign the named variable using the explicit or inferred type shown; scope and lifetime follow the enclosing block.
  const Order({required this.id, required this.amount});
  // DOC: Close the current class, function or expression scope.
}

// DOC: Executable entry point; initialize and invoke business example here.
void main() {
  // DOC: Convert textual input to numeric ID; check invalid type/range before use.
  final id = int.tryParse('42');
  // DOC: Conditional guard ensures following action only for valid state.
  if (id == null) throw FormatException('bad id');
  // DOC: Initialize ordered collection of order data with declared element shape.
  final rows = <Order>[Order(id: id, amount: 1250)];
  // DOC: Construct key-to-value index for direct lookup rather than repeated linear scans.
  final index = <int, Order>{for (final row in rows) row.id: row};
  // DOC: Reduce rows into aggregate total using numeric type appropriate to amount.
  final total = rows.fold<int>(0, (sum, row) => sum + row.amount);
  // DOC: Look up key existence before reading corresponding value.
  if (index.containsKey(id)) print(total);
  // DOC: Close the current class, function or expression scope.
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
// JSON decoder/encoder from Dart SDK.
import 'dart:convert';
// Uint8List for binary response/file bytes.
import 'dart:typed_data';
// Official Material UI widgets, theme, controller, dialogs.
import 'package:flutter/material.dart';
// HTTP client package with namespace alias.
import 'package:http/http.dart' as http;
// Native file chooser and save dialog plugin.
import 'package:file_picker/file_picker.dart';

// Entry builds Material application; shared typography/colors through ThemeData.
void main() => runApp(
  MaterialApp(
    theme: ThemeData(colorSchemeSeed: Colors.blue, useMaterial3: true),
    home: const Orders(),
  ),
);

// StatefulWidget immutable config, State owns mutable values.
class Orders extends StatefulWidget {
  const Orders({super.key});
  @override
  State<Orders> createState() => _OrdersState();
}

// Private state class (underscore library privacy).
class _OrdersState extends State<Orders> {
  // Persistent client and text controller disposed with widget.
  final client = http.Client();
  final search = TextEditingController();
  // UI state fields, integer paging and double pixel width.
  int page = 1, size = 25, total = 0, epoch = 0;
  double width = 220;
  String sort = 'id', direction = 'asc', doc = '', message = '';
  bool busy = false;
  // List of decoded row maps, dynamic wire data checked before render.
  List<Map<String, dynamic>> rows = [];
  // Positional optional query map; Uri builder encodes parameters.
  Uri url(String path, [Map<String, String>? params]) =>
      Uri.http('127.0.0.1:8765', '/api' + path, params);
  // Getter returns string map expected by Uri query parameters.
  Map<String, String> get filters => {
    'page': '$page',
    'size': '$size',
    'q': search.text,
    'sort': sort,
    'direction': direction,
  };
  // Await typed Future; timeout and check HTTP status before use.
  Future<http.Response> read(Uri uri) async {
    final r = await client.get(uri).timeout(const Duration(seconds: 15));
    if (r.statusCode != 200) throw Exception('HTTP ${r.statusCode}');
    return r;
  }

  // Initial query after state initialization.
  @override
  void initState() {
    super.initState();
    load();
  }

  // Invalidate results, close client and release controller.
  @override
  void dispose() {
    epoch++;
    client.close();
    search.dispose();
    super.dispose();
  }

  // Decode JSON to typed map/list, verify fields, epoch and mounted guard, handle loading/error.
  Future<void> load() async {
    final n = ++epoch;
    setState(() => busy = true);
    try {
      final r = await read(url('/orders', filters));
      final data = jsonDecode(r.body) as Map<String, dynamic>;
      final result = (data['items'] as List)
          .map((x) => Map<String, dynamic>.from(x as Map))
          .toList();
      final count = data['total'] as int;
      if (result.any(
            (x) =>
                x['id'] is! int ||
                x['customer'] is! String ||
                x['amountMinor'] is! int ||
                x['day'] is! String,
          ) ||
          count < 0)
        throw FormatException('invalid response');
      if (mounted && n == epoch)
        setState(() {
          rows = result;
          total = count;
        });
    } catch (e) {
      if (mounted && n == epoch)
        setState(() {
          message = 'Load failed';
          rows = [];
          total = 0;
        });
    } finally {
      if (mounted && n == epoch) setState(() => busy = false);
    }
  }

  // Detail by typed ID, mounted check before BuildContext, official Material modal.
  Future<void> detail(int id) async {
    try {
      final r = await read(url('/orders/$id'));
      final x = jsonDecode(r.body) as Map<String, dynamic>;
      if (!mounted) return;
      await showDialog<void>(
        context: context,
        builder: (ctx) => AlertDialog(
          title: const Text('Order detail'),
          content: Text("${x['customer']} / ${x['amountMinor']}"),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Close'),
            ),
          ],
        ),
      );
    } catch (e) {
      if (mounted) setState(() => message = 'Detail failed');
    }
  }

  // Picker bytes bounded; MultipartRequest fields and filename, streamed response, validate status, import reload or save document ID.
  Future<void> selectAndSend(bool excel) async {
    try {
      final picked = await FilePicker.pickFiles(
        type: FileType.custom,
        allowedExtensions: excel ? ['xlsx'] : ['png', 'txt'],
      );
      if (picked.isEmpty) return;
      final f = picked.single;
      final length = await f.length();
      if (length == null || length < 1 || length > 1048576)
        throw FormatException('file size');
      final bytes = await f.readAsBytes();
      if (bytes.isEmpty || bytes.length > 1048576)
        throw FormatException('file size');
      final m = http.MultipartRequest(
        'POST',
        url(excel ? '/orders/import' : '/documents'),
      );
      m.files.add(
        http.MultipartFile.fromBytes('file', bytes, filename: f.name),
      );
      final streamed = await client
          .send(m)
          .timeout(const Duration(seconds: 30));
      final r = await http.Response.fromStream(
        streamed,
      ).timeout(const Duration(seconds: 30));
      if (r.statusCode < 200 || r.statusCode >= 300) throw Exception('upload');
      final result = jsonDecode(r.body) as Map<String, dynamic>;
      if (!mounted) return;
      setState(() {
        if (excel) {
          message = 'Imported ${result['imported']}';
        } else {
          doc = result['id'] as String;
          message = result['status'] as String;
        }
      });
      if (excel) await load();
    } catch (e) {
      if (mounted) setState(() => message = 'Upload failed');
    }
  }

  // Read binary not JSON, picker writes bytes on supported target, handle cancellation.
  Future<void> save(bool excel) async {
    try {
      final uri = excel
          ? url('/orders/export', filters)
          : url('/documents/$doc/content');
      final r = await read(uri);
      final Uint8List bytes = r.bodyBytes;
      final path = await FilePicker.saveFile(
        dialogTitle: 'Save file',
        fileName: excel ? 'orders.xlsx' : 'document',
        bytes: bytes,
      );
      if (mounted)
        setState(() => message = path == null ? 'Cancelled' : 'Saved');
    } catch (e) {
      if (mounted) setState(() => message = 'Download failed');
    }
  }

  // Material scaffold, padding, vertical layout; responsive screen shell.
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Orders')),
      body: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          children: [
            // Search on submit; typed DropdownButton options and page reset.
            Wrap(
              spacing: 8,
              runSpacing: 8,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                SizedBox(
                  width: 220,
                  child: TextField(
                    controller: search,
                    decoration: const InputDecoration(labelText: 'Search'),
                    onSubmitted: (_) {
                      page = 1;
                      load();
                    },
                  ),
                ),
                DropdownButton<int>(
                  value: size,
                  items: [10, 25, 50]
                      .map((n) => DropdownMenuItem(value: n, child: Text('$n')))
                      .toList(),
                  onChanged: (n) {
                    if (n != null) {
                      size = n;
                      page = 1;
                      load();
                    }
                  },
                ),
                // Width slider and real upload/import/download controls; disable until document ID exists.
                SizedBox(
                  width: 180,
                  child: Slider(
                    value: width,
                    min: 80,
                    max: 600,
                    label: 'Column width',
                    onChanged: (n) => setState(() => width = n),
                  ),
                ),
                FilledButton(
                  onPressed: () => save(true),
                  child: const Text('Export XLSX'),
                ),
                OutlinedButton(
                  onPressed: () => selectAndSend(true),
                  child: const Text('Import XLSX'),
                ),
                OutlinedButton(
                  onPressed: () => selectAndSend(false),
                  child: const Text('Upload file'),
                ),
                OutlinedButton(
                  onPressed: doc.isEmpty ? null : () => save(false),
                  child: const Text('Download'),
                ),
              ],
            ),
            // Material DataTable and two nested scroll views; server sort, width and ellipsis; list map builds cells, detail callback uses row ID.
            Text(busy ? 'Loading' : message),
            Expanded(
              child: SingleChildScrollView(
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: DataTable(
                    columns: [
                      const DataColumn(label: Text('ID')),
                      DataColumn(
                        label: SizedBox(
                          width: width,
                          child: const Text('Customer'),
                        ),
                        onSort: (_, asc) {
                          sort = 'customer';
                          direction = asc ? 'asc' : 'desc';
                          page = 1;
                          load();
                        },
                      ),
                      const DataColumn(label: Text('Day')),
                      const DataColumn(label: Text('Amount')),
                      const DataColumn(label: Text('Detail')),
                    ],
                    sortColumnIndex: sort == 'customer' ? 1 : null,
                    sortAscending: direction == 'asc',
                    rows: rows
                        .map(
                          (r) => DataRow(
                            cells: [
                              DataCell(Text("${r['id']}")),
                              DataCell(
                                SizedBox(
                                  width: width,
                                  child: Text(
                                    "${r['customer']}",
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                              ),
                              DataCell(Text("${r['day']}")),
                              DataCell(Text("${r['amountMinor']}")),
                              DataCell(
                                TextButton(
                                  onPressed: () => detail(r['id'] as int),
                                  child: const Text('Open'),
                                ),
                              ),
                            ],
                          ),
                        )
                        .toList(),
                  ),
                ),
              ),
            ),
            // Count-based paging and null callback disables buttons, ceil last page.
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                TextButton(
                  onPressed: busy || page <= 1
                      ? null
                      : () {
                          page--;
                          load();
                        },
                  child: const Text('Previous'),
                ),
                Text('$page / ${(total / size).ceil().clamp(1, 10000)}'),
                TextButton(
                  onPressed: busy || page * size >= total
                      ? null
                      : () {
                          page++;
                          load();
                        },
                  child: const Text('Next'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  // End state class.
}
```

For very large grids use a virtualized widget instead of DataTable (which lays out all supplied rows). On mobile use platform save/share APIs where picker save bytes is unsupported. Do not disable TLS or send credentials in URL.


## Enterprise grid, chart and UI component ecosystems



### Implementing a table and chart
Define column schema (field/title/type/format/editor), stable row key, empty/loading/error, page size cap, row selection, sort and filter. Client-side mode for bounded dataset; server-side grid for large/permission-filtered datasets. Use virtual scrolling only for DOM cost, not network size. Grouping and pivot may require commercial features. Export all matching rows by async server job, not visible DOM. Accessible grid keyboard/focus/screen-reader, responsive width and column labels.

Example server pagination contract: GET /api/orders?page=1&size=25&sort=created_at&direction=desc returns items, total. For large changing data adopt keyset cursor including unique tie-breaker (created_at,id). Total counts may be expensive; do not claim exact if approximate. Chart endpoint GET /api/orders/summary?from=2026-01-01&to=2026-02-01 returns daily bucket, count and amountMinor; from inclusive/to exclusive. Server aggregates in requested business timezone, zero-fill missing dates explicitly, chart blanks mean unknown not zero. Line trend, bar comparison, stacked composition; avoid pie with many groups. Chart disposal/resize and downsampling.

### Failure handling
Wrong totals: inspect filters/auth conditions and shared API contract; duplicated pages: stable sort and cursor; slow grid: profile DOM and DB separately, query indexes and explain; chart shifts: timezone/bucket; stale request: cancel and generation guard; memory leak: destroy widget, observer and subscriptions. Validate accessibility and exports with same permission filters.




## Document upload, download, report generation and API/DB integration



### Architecture and choices
Web/mobile file picker → FormData or signed upload → API authorization → quarantine object store → checksum/antivirus → metadata transaction → READY → authorized stream or short-lived signed download. Large files use multipart/resumable uploads with part checksums, expiry and cleanup. Store bytes in object storage (small bounded BLOBs may suit transactional requirements); metadata in DB. Never trust filenames, extensions, MIME or client tenant ID. Authorize every object access, sanitize file name and serve untrusted content as attachment. Prevent path traversal, zip bombs, macro malware, SVG active content, CSV formula injection. Audit actor/action/object; no sensitive bytes in logs.

### HTTP contract
| Method/path | Input | Output |
|---|---|---|
| POST /api/documents | multipart file + title, Idempotency-Key | 202: id,status=QUARANTINED |
| GET /api/documents/{id} | authorized principal | metadata, status |
| GET /api/documents/{id}/content | authorized principal, optional Range | 200/206 stream, Content-Type, Content-Disposition |
| DELETE /api/documents/{id} | permission, version | 204 or 409 retention/conflict |
| POST /api/reports | allowed filters, format CSV/XLSX/PDF | 202 job id |
| GET /api/reports/{id} | job owner or permitted role | QUEUED/RUNNING/READY/FAILED |
| GET /api/orders | page,size,sort,direction,q | items,total |
| GET /api/orders/summary | from,to,timezone | grouped items |

State machine: quarantine→scan→ready or rejected; report queued→running→ready/failed, cancellation and retention. Upload idempotency is tenant+key with request fingerprint; same key/different payload conflict. Object store commit and SQL commit not atomic; outbox reconciliation repairs dangling objects/rows. Download Range support only if implemented with correct Content-Range. Stream chunks and set length when known; avoid reading whole file into heap. Protect report jobs with quota, concurrency and export snapshot. Stale reports visibly timestamped. PDF via controlled templates, no arbitrary remote URLs; XLSX via Apache POI/openpyxl or streaming writer, escape formula-capable input; CSV quote using library.

### Backend and DB options
Spring MultipartFile + service + MyBatis mapper/JPA repository; stream InputStream to quarantine, not getBytes for unbounded data. JDBC/JPA native SQL for database-specific aggregation, DTO projections for reads; use @Version or UPDATE WHERE version. Node multipart streaming e.g. busboy + pg; Python FastAPI UploadFile and SQLAlchemy bound params; ASP.NET Core IFormFile with size limits + EF Core; Go multipart reader + database/sql. Set gateway and application body limits, object permissions, async worker timeouts. Use tenant from authenticated identity. No browser direct database access.

Database schema:


### Implementation example

```sql
CREATE TABLE document (
  id varchar(64) PRIMARY KEY, tenant_id varchar(64) NOT NULL,
  object_key varchar(256) NOT NULL UNIQUE, original_name varchar(255) NOT NULL,
  sha256 char(64) NOT NULL, size_bytes bigint NOT NULL CHECK(size_bytes >= 0),
  status varchar(20) NOT NULL CHECK(status IN ('QUARANTINED','READY','REJECTED')),
  version bigint NOT NULL, created_at timestamp NOT NULL
);
CREATE INDEX doc_tenant_status ON document(tenant_id,status,created_at);
-- Bind parameters; tenant comes from authenticated principal.
SELECT object_key, original_name FROM document
WHERE id = :id AND tenant_id = :tenant AND status = 'READY';
-- For grid: allowlist sort field/direction before constructing SQL.
SELECT id, created_at, amount_minor FROM orders
WHERE tenant_id = :tenant
ORDER BY created_at DESC, id DESC
LIMIT :size OFFSET :offset;
-- PostgreSQL example; adapt timestamp and dialect to business timezone contract.
SELECT CAST(created_at AT TIME ZONE 'Asia/Seoul' AS date) AS bucket,
       COUNT(*) AS count, SUM(amount_minor) AS amount_minor
FROM orders
WHERE tenant_id=:tenant AND created_at >= :from AND created_at < :to
GROUP BY 1 ORDER BY 1;
```


### Official resources

- https://swagger.io/specification/
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Disposition
- https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html


### Failure handling and acceptance

413 compare gateway/app limits; 415 examine supported formats and actual signature; 429 quota; long scan wait worker backlog/DLQ; 403/404 per-object tenant/role; partial download Content-Length/Range/proxy timeout; orphan metadata outbox reconciliation; report totals snapshot/timezone/filters. Use synthetic files; test cross-tenant access, duplicate request, retention, huge memory use, network interruption, malicious input and CSV formulas, accessibility. Verify checksums before closure.

### OpenAPI and Swagger UI

Store contract in `openapi.yaml`, publish Swagger UI internally, generate TypeScript/Java client from the pinned schema and run compatibility checks in CI. Swagger UI Try it out uses the caller's test credentials; disable against production mutations or restrict by RBAC. A minimal multipart contract:

```yaml
openapi: 3.0.3
info: {title: Document API, version: 1.0.0}
paths:
  /api/documents:
    post:
      operationId: uploadDocument
      security: [{bearerAuth: []}]
      parameters:
        - in: header
          name: Idempotency-Key
          required: true
          schema: {type: string}
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              required: [file]
              properties:
                file: {type: string, format: binary}
                title: {type: string, maxLength: 255}
      responses:
        '202':
          description: Accepted for scanning
          content:
            application/json:
              schema:
                type: object
                required: [id, status]
                properties:
                  id: {type: string}
                  status: {type: string, enum: [QUARANTINED]}
        '403': {description: Forbidden}
        '409': {description: Idempotency conflict}
        '413': {description: File size exceeds limit}
components:
  securitySchemes:
    bearerAuth: {type: http, scheme: bearer}
```

Map API problem responses (RFC 9457) to field-level UI messages, keep trace ID, test 202 and 409 as distinct states. API versioning is independent of frontend release; add optional fields before requiring them.


## Enterprise screen events: page entry, menu, search and dashboard

Separate route/filter state, data lifecycle, selection, UI-only state and business actions. On page entry parse route ID and URL filter, fetch authorized data, initialize widgets once; on exit cancel requests/timers/listeners/chart. Menu Operations → Orders → Detail: stable IDs, parentId, route and permission key; 2–3 visible levels, breadcrumb, keyboard navigation, collapse and deep-link. Reject menu cycles/orphans; menu visibility is not API authorization.

Local API: GET /api/search?q=Kim&customer=Kim&customer=Lee&start=2026-01-01&end=2026-01-31&page=1&size=25&sort=id&direction=asc&mode=sql. Repeated customer params represent multi-select; dates ISO inclusive business dates in lab. Response items,total,series (day,count,amountMinor),mode. Chart and count use ALL authorized matching rows, not current page. Elastic/vector/hybrid return 501 in lab until provisioned; never fake results.

- SQL exact/prefix: bound tenant and filters, composite B-tree tenant/customer/id or tenant/day/id; prefix collation/index compatibility; contains can scan, consider PostgreSQL trigram/FTS and measure EXPLAIN, p95, count cost.
- Elasticsearch: server bool.filter tenant/date + multi_match fields, analyzer/mapping for Korean, refresh lag, PIT + search_after deep paging; no index credentials in browser.
- Vector DB: backend embed query with same model/dimension and metric; topK and tenant metadata filtering; return ranked hits, score and source; not SQL total.
- Hybrid: combine lexical and vector ranks (RRF), bounded topK plus reranking, tenant filter on both paths; explicit deadline/degraded mode.
- Autocomplete: minimum length, IME guard, debounce 250–400ms, abort+epoch, cache by tenant/filter/version, invalidate on writes. Indexed SQL, Elastic cursor and vector topK have different paging semantics.
- Dashboard: KPI cards from aggregate API, bar comparisons, line trends, chart click updates filter, independent errors/loading, timezone and snapshot timestamp; never sum current DOM page. ResizeObserver or framework size hooks, scroll throttle, virtualization, chart point caps, accessible keyboard and labels.
- Report: POST /api/reports → 202 job id, GET /api/reports/{id} poll with backoff until READY, cancel on exit, authorized binary URL. Preserve common filter model, metadata and audit; private bucket and no browser DB credentials.
Official: https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-multi-match-query · https://www.elastic.co/docs/reference/query-languages/querydsl



Use Flutter SDK Material controls (DropdownButton, FilterChip, Autocomplete, showDateRangePicker, DataTable, ScrollController) plus package:http and fl_chart. Install flutter pub add http fl_chart. Route entry initState, didUpdateWidget on parameter change, dispose on exit; Navigator.pushNamed or go_router for nested page routes. Official SDK widgets are Material/Cupertino; fl_chart is external.


### Flutter StatefulWidget: page entry, callbacks, calendars, grid and chart

```dart
// JSON parse from Dart SDK.
import 'dart:convert';
// Timer for debounce.
import 'dart:async';
// Official Material component library.
import 'package:flutter/material.dart';
// HTTP client package.
import 'package:http/http.dart' as http;
// External chart widgets; lock verified dependency version.
import 'package:fl_chart/fl_chart.dart';

// Stateful page widget owns route-independent mutable state through State.
class AdvancedOrders extends StatefulWidget {
  // Const constructor with widget key.
  const AdvancedOrders({super.key});
  // Factory creates state instance.
  @override
  State<AdvancedOrders> createState() => _AdvancedOrdersState();
  // End widget.
}

// Private State implementation.
class _AdvancedOrdersState extends State<AdvancedOrders> {
  // Persistent HTTP client, close on dispose.
  final http.Client client = http.Client();
  // Search text controller.
  final TextEditingController text = TextEditingController();
  // Own horizontal scroll controller.
  final ScrollController horizontal = ScrollController();
  // Own vertical scroll controller.
  final ScrollController vertical = ScrollController();
  // Set gives uniqueness for multiselect chips.
  final Set<String> customers = {};
  // Screen filter state, enum validate server-side.
  String mode = 'sql',
      combo = '',
      start = '',
      end = '',
      sort = 'id',
      direction = 'asc',
      error = '';
  // One-based page, total, latest request generation.
  int page = 1, size = 25, total = 0, epoch = 0;
  // Column width double pixels.
  double width = 220;
  // Grid and chart DTO list; validate wire shape in production.
  List<Map<String, dynamic>> rows = [], points = [];
  // Nullable debounce timer.
  Timer? timer;
  // Page entry lifecycle.
  @override
  void initState() {
    // Call framework initialization.
    super.initState();
    // Listen horizontal scroll events.
    horizontal.addListener(onScroll);
    // Listen vertical scroll events.
    vertical.addListener(onScroll);
    // Initial search data.
    load();
    // End init.
  }

  // Page exit lifecycle.
  @override
  void dispose() {
    // Cancel scheduled search.
    timer?.cancel();
    // Invalidate in-flight result.
    epoch++;
    // Close HTTP connections.
    client.close();
    // Dispose text controller.
    text.dispose();
    // Dispose scroll controllers and listeners.
    horizontal.dispose();
    vertical.dispose();
    // Call parent lifecycle.
    super.dispose();
    // End dispose.
  }

  // Receive scroll callbacks from both axes.
  void onScroll() {
    // Horizontal offset safe before attachment.
    final x = horizontal.hasClients ? horizontal.offset : 0;
    // Vertical offset safe before attachment.
    final y = vertical.hasClients ? vertical.offset : 0;
    // Ignore negative overscroll for application actions.
    if (x < 0 || y < 0) return;
    // End scroll handler.
  }

  // Format local business date without UTC shift.
  String day(DateTime d) =>
      "${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}";
  // Common filter change callback.
  void changed() {
    // Reset page.
    page = 1;
    // Cancel previous debounce.
    timer?.cancel();
    // Debounce request 300ms.
    timer = Timer(const Duration(milliseconds: 300), load);
    // End filter method.
  }

  // Calendar dialog async, nullable user selection.
  Future<void> chooseDates() async {
    // Official Material date range picker bounds.
    final range = await showDateRangePicker(
      context: context,
      firstDate: DateTime(2020),
      lastDate: DateTime(2035),
    );
    // No state update after disposal or cancellation.
    if (!mounted || range == null) return;
    // Convert both dates to ISO strings.
    setState(() {
      start = day(range.start);
      end = day(range.end);
    });
    // Trigger search.
    changed();
    // End calendar method.
  }

  // Async HTTP page load.
  Future<void> load() async {
    // Remember request generation.
    final n = ++epoch;
    // Uri query supports repeated iterable values for multi-select.
    final p = <String, dynamic>{
      'q': text.text,
      'mode': mode,
      'customer': [...customers, if (combo.isNotEmpty) combo],
      'start': start,
      'end': end,
      'page': '$page',
      'size': '$size',
      'sort': sort,
      'direction': direction,
    };
    // Loopback demo; production HTTPS auth gateway.
    final uri = Uri.http('127.0.0.1:8765', '/api/search', p);
    // Catch network and parse errors.
    try {
      // HTTP request with timeout.
      final response = await client
          .get(uri)
          .timeout(const Duration(seconds: 15));
      // Distinguish HTTP non-success and unavailable engines.
      if (response.statusCode != 200) throw Exception('Search unavailable');
      // Decode JSON map.
      final data = jsonDecode(response.body) as Map<String, dynamic>;
      // Stale generation and mount guard.
      if (!mounted || n != epoch) return;
      // Apply grid and chart data together.
      setState(() {
        // List map converts row maps.
        rows = (data['items'] as List)
            .map((x) => Map<String, dynamic>.from(x as Map))
            .toList();
        // Full aggregate list.
        points = (data['series'] as List)
            .map((x) => Map<String, dynamic>.from(x as Map))
            .toList();
        // Server total and successful status.
        total = data['total'] as int;
        error = '';
        // End setState.
      });
      // Latest failure only.
    } catch (e) {
      if (mounted && n == epoch) setState(() => error = 'Search unavailable');
    }
    // End load.
  }

  // Signed page delta from button callback.
  void nextPage(int delta) {
    // Candidate page.
    final target = page + delta;
    // Enforce server count range.
    if (target < 1 || (target - 1) * size >= total) return;
    // Update page and fetch.
    setState(() => page = target);
    load();
    // End paging method.
  }

  // Gesture delta or slider converted to bounded px.
  void resize(double delta) {
    setState(() => width = (width + delta).clamp(80.0, 600.0).toDouble());
  }

  // Grid row detail callback takes stable ID.
  Future<void> open(int id) async {
    // Read authorized detail from backend.
    final r = await client.get(Uri.http('127.0.0.1:8765', '/api/orders/$id'));
    // Context alive and success guard.
    if (!mounted || r.statusCode != 200) return;
    // Decode detail DTO.
    final value = jsonDecode(r.body) as Map<String, dynamic>;
    // Material popup builder and close context.
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Detail'),
        content: Text("${value['customer']} / ${value['amountMinor']}"),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Close'),
          ),
        ],
      ),
    );
    // End detail method.
  }

  // Widget render function.
  @override
  Widget build(BuildContext context) {
    // AppBar, menu depth ExpansionTile, side drawer.
    return Scaffold(
      appBar: AppBar(title: const Text('Orders')),
      drawer: Drawer(
        child: ListView(
          children: [
            ExpansionTile(
              title: const Text('Operations'),
              children: [
                ListTile(
                  title: const Text('Orders'),
                  onTap: () => Navigator.pop(context),
                ),
              ],
            ),
          ],
        ),
      ),
      body: Column(
        children: [
          // Responsive controls wrapping.
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              // Text input change and submit callbacks.
              SizedBox(
                width: 200,
                child: TextField(
                  controller: text,
                  onChanged: (_) => changed(),
                  onSubmitted: (_) => load(),
                  decoration: const InputDecoration(labelText: 'Search'),
                ),
              ),
              // Typed select items and nullable onChanged argument.
              DropdownButton<String>(
                value: mode,
                items: ['sql', 'elastic', 'vector', 'hybrid']
                    .map((v) => DropdownMenuItem(value: v, child: Text(v)))
                    .toList(),
                onChanged: (v) {
                  if (v != null) {
                    setState(() => mode = v);
                    changed();
                  }
                },
              ),
              // Material multi-select chips with Set add/remove.
              ...['Kim', 'Lee'].map(
                (v) => FilterChip(
                  label: Text(v),
                  selected: customers.contains(v),
                  onSelected: (selected) {
                    setState(
                      () => selected ? customers.add(v) : customers.remove(v),
                    );
                    changed();
                  },
                ),
              ),
              // Autocomplete optionsBuilder receives TextEditingValue; onSelected string.
              SizedBox(
                width: 180,
                child: Autocomplete<String>(
                  optionsBuilder: (v) => ['Kim', 'Lee'].where(
                    (x) => x.toLowerCase().contains(v.text.toLowerCase()),
                  ),
                  onSelected: (v) {
                    setState(() => combo = v);
                    changed();
                  },
                ),
              ),
              // Date range button invokes async picker.
              OutlinedButton(
                onPressed: chooseDates,
                child: Text(start.isEmpty ? 'Calendar' : '$start ~ $end'),
              ),
              // Page size select callback resets page.
              DropdownButton<int>(
                value: size,
                items: [10, 25, 50]
                    .map((v) => DropdownMenuItem(value: v, child: Text('$v')))
                    .toList(),
                onChanged: (v) {
                  if (v != null) {
                    setState(() => size = v);
                    changed();
                  }
                },
              ),
              // Keyboard/touch width slider.
              SizedBox(
                width: 160,
                child: Slider(
                  value: width,
                  min: 80,
                  max: 600,
                  onChanged: (v) => setState(() => width = v),
                ),
              ),
              // Explicit search button.
              FilledButton(onPressed: load, child: const Text('Search')),
              // End toolbar.
            ],
          ),
          // Accessible error text.
          Text(error),
          // Dual-axis independent scroll controllers and DataTable.
          Expanded(
            child: Scrollbar(
              controller: vertical,
              child: SingleChildScrollView(
                controller: vertical,
                child: Scrollbar(
                  controller: horizontal,
                  notificationPredicate: (n) =>
                      n.metrics.axis == Axis.horizontal,
                  child: SingleChildScrollView(
                    controller: horizontal,
                    scrollDirection: Axis.horizontal,
                    child: DataTable(
                      // Current sort indication.
                      sortColumnIndex: sort == 'customer' ? 0 : null,
                      sortAscending: direction == 'asc',
                      // Header drag resize and sort callback parameters index/ascending.
                      columns: [
                        DataColumn(
                          label: GestureDetector(
                            onHorizontalDragUpdate: (d) => resize(d.delta.dx),
                            child: SizedBox(
                              width: width,
                              child: const Text('Customer'),
                            ),
                          ),
                          onSort: (_, asc) {
                            sort = 'customer';
                            direction = asc ? 'asc' : 'desc';
                            changed();
                          },
                        ),
                        const DataColumn(label: Text('Day')),
                        const DataColumn(label: Text('Amount')),
                      ],
                      // DataRow/DataCell conversion and cell detail event.
                      rows: rows
                          .map(
                            (r) => DataRow(
                              cells: [
                                DataCell(
                                  SizedBox(
                                    width: width,
                                    child: Text(
                                      "${r['customer']}",
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                  onTap: () => open(r['id'] as int),
                                ),
                                DataCell(Text("${r['day']}")),
                                DataCell(Text("${r['amountMinor']}")),
                              ],
                            ),
                          )
                          .toList(),
                      // End grid wrappers.
                    ),
                  ),
                ),
              ),
            ),
          ),
          // fl_chart bar groups from daily aggregate; x index mapped to chart label in production.
          SizedBox(
            height: 180,
            child: BarChart(
              BarChartData(
                barGroups: [
                  for (int i = 0; i < points.length; i++)
                    BarChartGroupData(
                      x: i,
                      barRods: [
                        BarChartRodData(
                          toY: (points[i]['count'] as num).toDouble(),
                        ),
                      ],
                    ),
                ],
              ),
            ),
          ),
          // Pagination buttons use server total, null disables button.
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              TextButton(
                onPressed: page > 1 ? () => nextPage(-1) : null,
                child: const Text('Previous'),
              ),
              Text('$page / ${(total / size).ceil()}'),
              TextButton(
                onPressed: page * size < total ? () => nextPage(1) : null,
                child: const Text('Next'),
              ),
            ],
          ),
          // End Scaffold.
        ],
      ),
    );
    // End build.
  }

  // End State class.
}
```


### Event verification checklist

Page entry and exit; rapid route switching; click/double-click; pointerdown/move/up/cancel; Enter/Escape/Tab and focus/blur; compositionstart/end (Korean IME); input/change/submit/reset; checkbox and multi-select; dropdown and combo; date range invalid/empty; pagination first/last; sort ascending/descending; resize min/max; horizontal/vertical scroll and virtualization; loading/error/empty/stale; chart drill-down and resize; upload progress/cancel; download; import/export; dashboard totals and consistent tenant. UI E2E framework/runtime not assumed by API unit tests.


### Flutter menu tree and route event methods

```dart
// Immutable menu DTO class.
class MenuNode {
  // Visible menu label.
  final String label;
  // Nullable leaf route.
  final String? path;
  // Optional permission key.
  final String? permission;
  // Nested menu list.
  final List<MenuNode> children;
  // Named optional constructor parameters and default empty children.
  const MenuNode(
    this.label, {
    this.path,
    this.permission,
    this.children = const [],
  });
  // End DTO.
}

// Recursive widget builder; validate tree cycles before calling.
Widget renderMenu(BuildContext context, MenuNode node, Set<String> granted) {
  // Hide unauthorized menu node; backend still authorizes APIs.
  if (node.permission != null && !granted.contains(node.permission))
    return const SizedBox.shrink();
  // Leaf click navigates named registered route.
  if (node.path != null)
    return ListTile(
      title: Text(node.label),
      onTap: () => Navigator.pushNamed(context, node.path!),
    );
  // Branch widget expands children preserving depth.
  return ExpansionTile(
    title: Text(node.label),
    children: node.children
        .map((c) => renderMenu(context, c, granted))
        .toList(),
  );
  // End recursive menu builder.
}
```


## Report button, asynchronous job status and XLSX download lab

Start `hands-on-labs/professional-screen/server.py`. POST /api/reports captures all authorized matching rows (up to 1,000), returns 202 and an ID; GET /api/reports/{id} returns QUEUED/RUNNING/READY/FAILED. Only READY permits a binary GET /api/reports/{id}/content. Reuse the same Idempotency-Key for the same filter snapshot after an ambiguous failure; a changed request with that key returns 409. Stop local HTTP/polling on navigation without claiming to cancel the server job. This local XLSX-only lab retains at most 16 jobs in process memory and loses them on restart. CSV/PDF, durable workers, real identity/authorization and retention require production integration. Never silently replace external search results with a SQL export.

### Framework component and registration
`report_button.dart`

```dart
import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:file_picker/file_picker.dart';
import 'package:uuid/uuid.dart';

// Typed widget contract: the parent supplies endpoint and selected filters.
class ReportButton extends StatefulWidget {
  final Uri baseUri;
  final Map<String, dynamic> filters;
  const ReportButton({super.key, required this.baseUri, required this.filters});

  @override
  State<ReportButton> createState() => _ReportButtonState();
}

class _ReportButtonState extends State<ReportButton> {
  http.Client? active;
  String status = '';
  String fingerprint = '';
  String retryKey = '';

  // Only a verified report ID is used to construct the content endpoint.
  Uri endpoint(String path) => widget.baseUri.resolve(path);

  Future<void> start() async {
    if (active != null) return;
    final body = jsonEncode({...widget.filters, 'format': 'XLSX'});
    // Generate one key per logical report request; preserve key when retrying.
    if (fingerprint != body || retryKey.isEmpty) {
      fingerprint = body;
      retryKey = const Uuid().v4();
    }
    final client = http.Client();
    active = client;
    setState(() => status = 'QUEUED');
    try {
      // JSON submission, not a GET of only visible table rows.
      final accepted = await client
          .post(
            endpoint('/api/reports'),
            headers: {
              'Content-Type': 'application/json',
              'Idempotency-Key': retryKey,
            },
            body: body,
          )
          .timeout(const Duration(seconds: 10));
      if (accepted.statusCode != 202) throw StateError('Report rejected');
      final job = jsonDecode(accepted.body) as Map<String, dynamic>;
      final id = job['id'];
      if (id is! String || !RegExp(r'^[0-9a-f-]{36}$').hasMatch(id)) {
        throw FormatException('Invalid report ID');
      }
      final deadline = DateTime.now().add(const Duration(seconds: 60));
      var delay = 250;
      while (mounted &&
          identical(active, client) &&
          DateTime.now().isBefore(deadline)) {
        final response = await client
            .get(endpoint('/api/reports/$id'))
            .timeout(const Duration(seconds: 5));
        if (response.statusCode != 200) throw StateError('Status failed');
        final result = jsonDecode(response.body) as Map<String, dynamic>;
        if (result['id'] != id) throw FormatException('Invalid response ID');
        final state = result['status'];
        if (!['QUEUED', 'RUNNING', 'READY', 'FAILED'].contains(state)) {
          throw FormatException('Invalid report state');
        }
        if (!mounted || !identical(active, client)) return;
        setState(() => status = state as String);
        if (state == 'FAILED') throw StateError('Report failed');
        if (state == 'READY') {
          final binary = await client
              .get(endpoint('/api/reports/$id/content'))
              .timeout(const Duration(seconds: 10));
          if (binary.statusCode != 200 ||
              binary.bodyBytes.length > 1024 * 1024) {
            throw StateError('Invalid report data');
          }
          if (!mounted || !identical(active, client)) return;
          // File picker writes the downloaded XLSX on the supported platform.
          final saved = await FilePicker.saveFile(
            fileName: 'report.xlsx',
            bytes: binary.bodyBytes,
          );
          if (mounted && identical(active, client)) {
            if (saved != null) retryKey = '';
            setState(
              () => status = saved == null ? 'Save cancelled' : 'Report saved',
            );
          }
          return;
        }
        // Bound polling volume; stop on widget disposal or explicit cancel.
        await Future<void>.delayed(Duration(milliseconds: delay));
        delay = (delay * 2).clamp(250, 2000).toInt();
      }
      if (mounted && identical(active, client)) {
        setState(() => status = 'Polling timeout; retry safely');
      }
    } catch (_) {
      if (mounted && identical(active, client)) {
        setState(() => status = 'Report unavailable; retry safely');
      }
    } finally {
      client.close();
      if (mounted && identical(active, client)) {
        setState(() => active = null);
      }
    }
  }

  // Closing this client's connection stops local waiting; job may continue.
  void stop() {
    active?.close();
    setState(() {
      active = null;
      status = 'Stopped waiting; server job may continue';
    });
  }

  @override
  void dispose() {
    active?.close();
    active = null;
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(
    children: [
      // Disable duplicate clicks while the current request is being handled.
      FilledButton(
        onPressed: active == null ? start : null,
        child: const Text('Generate report'),
      ),
      TextButton(
        onPressed: active != null ? stop : null,
        child: const Text('Stop waiting'),
      ),
      Semantics(liveRegion: true, child: Text(status)),
    ],
  );
}
```

```dart
// Add http, file_picker and uuid to pubspec and import report_button.dart.
// Insert inside the parent's build() using the current search fields.
ReportButton(
  baseUri: Uri.parse('http://127.0.0.1:8765'),
  filters: {'q': text.text, 'customers': customers.toList(), 'start': start, 'end': end},
)
```

Acceptance: test queued/running/success/failure, retry identity, unmount, tenant isolation and downloaded workbook contents. Flutter SDK build and platform file-saving require separate verification.


### SQL / Elasticsearch / Vector DB search adapter integration

The screen sends the existing mode parameter; the authenticated API server chooses the adapter. SQL binds values and uses indexes; Elasticsearch uses text/keyword/date mapping plus tenant/date filters; the vector service embeds server-side and filters tenant payload before ranking. In production send the assembled Elasticsearch JSON from a trusted backend endpoint/service identity, and encode PIT + search_after in a signed server-owned cursor. The Qdrant example runs against a real in-memory collection with fixed synthetic vectors. Hybrid uses reciprocal-rank fusion, then hydrates and reauthorizes IDs in the source database. No external Elasticsearch cluster or embedding API is configured in this lab; the screen API returns 501 for those unconfigured modes. Do not equate vector top-k or approximate totals with exact SQL counts.

`hands-on-labs/professional-screen/search_adapters.py`

```python
"""Search adapter contracts; SQL screen API stays separate from unconfigured services."""
from datetime import date


def elastic_body(tenant, query, start, end, customers, after=None, size=25):
    # Tenant is derived from authenticated server identity, not a browser parameter.
    if not tenant or len(query) > 100 or not 1 <= size <= 100 or len(customers) > 20:
        raise ValueError("invalid search")
    first = date.fromisoformat(start)
    last = date.fromisoformat(end)
    if first > last or (last-first).days > 365:
        raise ValueError("invalid date range")
    # Mapping contract: tenant_id/customer.keyword are keyword, day is date,
    # order_id is a unique sortable numeric field, customer/body are text.
    filters = [
        {"term": {"tenant_id": tenant}},
        {"range": {"day": {"gte": start, "lte": end}}},
    ]
    if customers:
        filters.append({"terms": {"customer.keyword": list(customers)}})
    must = [{"multi_match": {"query": query, "fields": ["customer", "body"]}}] if query else [
        {"match_all": {}}
    ]
    body = {
        "query": {"bool": {"filter": filters, "must": must}},
        "size": size,
        # Stable tie-breaker for server-owned PIT + search_after cursor.
        "sort": [{"_score": "desc"}, {"order_id": "asc"}],
        "track_total_hits": True,
        "aggs": {"daily": {
            "date_histogram": {"field": "day", "calendar_interval": "day"},
            "aggs": {"amountMinor": {"sum": {"field": "amount_minor"}}},
        }},
    }
    # Decode/validate signed server cursor with PIT, tenant and filter fingerprint first.
    if after is not None:
        if not isinstance(after, list) or len(after) != 2:
            raise ValueError("invalid cursor")
        body["search_after"] = after
    return body


def vector_hits(client, tenant, embedding, customers, top_k=25):
    # The server embeds search text with exactly the indexed model/dimension.
    from qdrant_client import models
    if not tenant or not 1 <= top_k <= 100 or len(customers) > 20:
        raise ValueError("invalid vector search")
    # Apply tenant constraint before nearest-neighbour ranking.
    must = [models.FieldCondition(key="tenant_id", match=models.MatchValue(value=tenant))]
    if customers:
        must.append(models.FieldCondition(key="customer", match=models.MatchAny(any=list(customers))))
    response = client.query_points(
        collection_name="orders",
        query=embedding,
        query_filter=models.Filter(must=must),
        limit=top_k,
        with_payload=True,
    )
    # A vector top-k result is not an exact total of all SQL rows.
    return [point.id for point in response.points]


def reciprocal_rank_fusion(lexical, semantic, top_k=25, k=60):
    # Merge already tenant-filtered lists of IDs; each input is a bounded ranking.
    scores = {}
    for ranking in (lexical, semantic):
        for rank, item in enumerate(dict.fromkeys(ranking), 1):
            scores[item] = scores.get(item, 0.0) + 1.0 / (k + rank)
    # Deterministic tie breaker; re-authorize and hydrate IDs through source database.
    return sorted(scores, key=lambda item: (-scores[item], str(item)))[:top_k]
```
