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
