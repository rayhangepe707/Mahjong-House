import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/menu_item.dart';
import '../services/api_service.dart';
import '../services/database_service.dart';

enum LoadState { loading, loaded, empty, error }

class MenuProvider extends ChangeNotifier {
  final MenuApiService _apiService;
  final DatabaseService _dbService;

  MenuProvider({
    MenuApiService? apiService,
    DatabaseService? dbService,
  })  : _apiService = apiService ?? MenuApiService(),
        _dbService = dbService ?? DatabaseService();

  LoadState _state = LoadState.loading;
  List<MenuItem> _menuItems = [];
  List<SavedOrderItem> _savedOrders = [];
  String _errorMessage = '';
  String _selectedCategory = 'Semua';
  String _searchQuery = '';
  bool _isDarkMode = false;
  String _activeTable = 'Meja 01';

  LoadState get state => _state;
  String get errorMessage => _errorMessage;
  String get selectedCategory => _selectedCategory;
  String get searchQuery => _searchQuery;
  bool get isDarkMode => _isDarkMode;
  String get activeTable => _activeTable;
  List<SavedOrderItem> get savedOrders => List.unmodifiable(_savedOrders);

  List<String> get categories => const [
        'Semua',
        'Kopi & Espresso',
        'Non-Kopi',
        'Makanan Berat',
        'Camilan',
      ];

  List<MenuItem> get filteredMenu {
    return _menuItems.where((item) {
      final matchesCategory =
          _selectedCategory == 'Semua' || item.category == _selectedCategory;
      final matchesQuery = _searchQuery.isEmpty ||
          item.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          item.description.toLowerCase().contains(_searchQuery.toLowerCase());
      return matchesCategory && matchesQuery;
    }).toList();
  }

  Future<void> init() async {
    await _loadPreferences();
    await loadSavedOrders();
    await fetchMenu();
  }

  Future<void> _loadPreferences() async {
    final prefs = await SharedPreferences.getInstance();
    _isDarkMode = prefs.getBool('is_dark_mode') ?? false;
    _activeTable = prefs.getString('active_table') ?? 'Meja 01';
    notifyListeners();
  }

  Future<void> toggleDarkMode(bool value) async {
    _isDarkMode = value;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('is_dark_mode', value);
  }

  Future<void> setActiveTable(String table) async {
    _activeTable = table;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('active_table', table);
  }

  void setCategory(String category) {
    _selectedCategory = category;
    notifyListeners();
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  Future<void> fetchMenu() async {
    _state = LoadState.loading;
    _errorMessage = '';
    notifyListeners();

    try {
      final items = await _apiService.fetchMenu();
      _menuItems = items;
      _state = items.isEmpty ? LoadState.empty : LoadState.loaded;
    } catch (e) {
      _errorMessage = e.toString();
      _state = LoadState.error;
    }
    notifyListeners();
  }

  Future<void> loadSavedOrders() async {
    try {
      _savedOrders = await _dbService.getOrders();
      notifyListeners();
    } catch (_) {
      // Ignore DB init error during headless widget tests
    }
  }

  Future<void> addSavedOrder(MenuItem item, {String notes = ''}) async {
    final now = DateTime.now();
    final formattedTime =
        '${now.hour.toString().padLeft(2, '0')}:${now.minute.toString().padLeft(2, '0')}';

    final order = SavedOrderItem(
      menuId: item.id,
      menuName: item.name,
      price: item.price,
      tableNumber: _activeTable,
      notes: notes,
      createdAt: formattedTime,
    );

    final id = await _dbService.insertOrder(order);
    _savedOrders.insert(
      0,
      SavedOrderItem(
        id: id,
        menuId: order.menuId,
        menuName: order.menuName,
        price: order.price,
        tableNumber: order.tableNumber,
        notes: order.notes,
        createdAt: order.createdAt,
      ),
    );
    notifyListeners();
  }

  Future<void> deleteSavedOrder(int id) async {
    await _dbService.deleteOrder(id);
    _savedOrders.removeWhere((order) => order.id == id);
    notifyListeners();
  }
}
