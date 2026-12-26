import 'package:path/path.dart';
import 'package:sqflite/sqflite.dart';
import '../models/menu_item.dart';

class DatabaseService {
  static Database? _database;
  static const String _tableName = 'saved_orders';

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDatabase();
    return _database!;
  }

  Future<Database> _initDatabase() async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, 'mahjong_house.db');

    return openDatabase(
      path,
      version: 1,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE $_tableName (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            menuId TEXT NOT NULL,
            menuName TEXT NOT NULL,
            price INTEGER NOT NULL,
            tableNumber TEXT NOT NULL,
            notes TEXT,
            createdAt TEXT NOT NULL
          )
        ''');
      },
    );
  }

  Future<int> insertOrder(SavedOrderItem item) async {
    final db = await database;
    return db.insert(_tableName, item.toMap());
  }

  Future<List<SavedOrderItem>> getOrders() async {
    final db = await database;
    final maps = await db.query(_tableName, orderBy: 'id DESC');
    return maps.map((map) => SavedOrderItem.fromMap(map)).toList();
  }

  Future<int> deleteOrder(int id) async {
    final db = await database;
    return db.delete(_tableName, where: 'id = ?', whereArgs: [id]);
  }
}
