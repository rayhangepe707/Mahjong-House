import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:http/http.dart' as http;
import '../models/incoming_order.dart';
import '../models/menu_item.dart';

class ApiException implements Exception {
  final String message;
  const ApiException(this.message);

  @override
  String toString() => message;
}

class MenuApiService {
  /// Default server host: localhost untuk Web, IP Wi-Fi laptop untuk HP Android.
  static const String defaultHost = '192.168.1.38:3001';

  final String baseUrl;
  final String ordersUrl;
  final http.Client client;

  MenuApiService({
    String? baseUrl,
    String? ordersUrl,
    http.Client? client,
  })  : baseUrl = baseUrl ??
            (kIsWeb
                ? 'http://localhost:3001/api/menu'
                : 'http://$defaultHost/api/menu'),
        ordersUrl = ordersUrl ??
            (kIsWeb
                ? 'http://localhost:3001/api/orders'
                : 'http://$defaultHost/api/orders'),
        client = client ?? http.Client();

  Future<List<MenuItem>> fetchMenu() async {
    try {
      final response = await client
          .get(Uri.parse(baseUrl))
          .timeout(const Duration(seconds: 10));

      if (response.statusCode == 200) {
        final decoded = jsonDecode(response.body);
        if (decoded is List) {
          return decoded
              .map((item) => MenuItem.fromJson(item as Map<String, dynamic>))
              .toList();
        }
        throw const ApiException('Format data API tidak valid.');
      } else {
        throw ApiException(
          'Gagal memuat menu (Kode status: ${response.statusCode}).',
        );
      }
    } on TimeoutException {
      throw const ApiException(
        'Koneksi timeout. Periksa jaringan Wi-Fi Anda.',
      );
    } catch (e) {
      if (e is ApiException) rethrow;
      throw const ApiException(
        'Tidak dapat terhubung ke server. Pastikan Wi-Fi sama dengan laptop.',
      );
    }
  }

  Future<List<IncomingOrder>> fetchOrders() async {
    try {
      final response = await client
          .get(Uri.parse(ordersUrl))
          .timeout(const Duration(seconds: 8));

      if (response.statusCode == 200) {
        final decoded = jsonDecode(response.body);
        if (decoded is List) {
          return decoded
              .map((o) => IncomingOrder.fromJson(o as Map<String, dynamic>))
              .toList();
        }
        return [];
      }
      throw ApiException('Gagal memuat pesanan (${response.statusCode})');
    } on TimeoutException {
      throw const ApiException('Koneksi timeout saat memuat pesanan.');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw const ApiException('Tidak dapat terhubung ke server pesanan.');
    }
  }

  Future<void> updateOrderStatus(String orderId, String nextStatus) async {
    final response = await client
        .patch(
          Uri.parse('$ordersUrl/$orderId'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({'status': nextStatus}),
        )
        .timeout(const Duration(seconds: 8));

    if (response.statusCode != 200) {
      throw ApiException('Gagal memperbarui status (${response.statusCode})');
    }
  }
}
