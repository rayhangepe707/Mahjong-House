import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:mahjong_house/models/menu_item.dart';
import 'package:mahjong_house/pages/home_page.dart';
import 'package:mahjong_house/providers/menu_provider.dart';
import 'package:mahjong_house/services/api_service.dart';

class _FakeMenuApiService extends MenuApiService {
  final List<MenuItem>? items;
  final bool shouldFail;

  _FakeMenuApiService({this.items, this.shouldFail = false});

  @override
  Future<List<MenuItem>> fetchMenu() async {
    if (shouldFail) {
      throw const ApiException('Gagal terhubung ke server');
    }
    return items ?? [];
  }
}

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  test('Unit test: MenuItem.fromJson parses valid JSON', () {
    final json = {
      'id': 'kopi-susu',
      'name': 'Kopi Susu',
      'description': 'Kopi warkop creamy',
      'price': 12000,
      'category': 'Kopi & Espresso',
      'image': 'https://example.com/kopi.jpg',
    };

    final item = MenuItem.fromJson(json);

    expect(item.id, 'kopi-susu');
    expect(item.name, 'Kopi Susu');
    expect(item.price, 12000);
    expect(item.category, 'Kopi & Espresso');
  });

  test('Unit test: MenuApiService handles HTTP 200 and HTTP 500', () async {
    final mockSuccessClient = MockClient((request) async {
      return http.Response(
        jsonEncode([
          {
            'id': 'nasi-goreng-mh',
            'name': 'Nasi Goreng MH',
            'description': 'Nasi goreng spesial',
            'price': 18000,
            'category': 'Makanan Berat',
            'image': '',
          },
        ]),
        200,
      );
    });

    final apiSuccess = MenuApiService(client: mockSuccessClient);
    final result = await apiSuccess.fetchMenu();
    expect(result.length, 1);
    expect(result.first.name, 'Nasi Goreng MH');

    final mockErrorClient = MockClient((request) async {
      return http.Response('Server Error', 500);
    });
    final apiError = MenuApiService(client: mockErrorClient);
    expect(() => apiError.fetchMenu(), throwsA(isA<ApiException>()));
  });

  testWidgets('Widget test: HomePage displays menu items from fake API',
      (tester) async {
    final fakeApi = _FakeMenuApiService(
      items: const [
        MenuItem(
          id: 'kopi-susu',
          name: 'Kopi Susu',
          description: 'Kopi creamy khas warkop',
          price: 12000,
          category: 'Kopi & Espresso',
          imageUrl: '',
        ),
        MenuItem(
          id: 'indomie-double',
          name: 'Indomie Double',
          description: 'Porsi ganda Indomie',
          price: 17000,
          category: 'Makanan Berat',
          imageUrl: '',
        ),
      ],
    );

    await tester.pumpWidget(
      ChangeNotifierProvider(
        create: (_) => MenuProvider(apiService: fakeApi),
        child: const MaterialApp(home: HomePage()),
      ),
    );

    await tester.pumpAndSettle();

    expect(find.text('Kopi Susu'), findsOneWidget);
    expect(find.text('Indomie Double'), findsOneWidget);
  });

  testWidgets('Widget test: HomePage displays error state and retry button',
      (tester) async {
    final fakeApi = _FakeMenuApiService(shouldFail: true);

    await tester.pumpWidget(
      ChangeNotifierProvider(
        create: (_) => MenuProvider(apiService: fakeApi),
        child: const MaterialApp(home: HomePage()),
      ),
    );

    await tester.pumpAndSettle();

    expect(find.text('Coba Lagi'), findsOneWidget);
    expect(find.text('Gagal terhubung ke server'), findsOneWidget);
  });
}
