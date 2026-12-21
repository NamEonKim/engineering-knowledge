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
