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
