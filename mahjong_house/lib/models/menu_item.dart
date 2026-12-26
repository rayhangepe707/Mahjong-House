class MenuItem {
  final String id;
  final String name;
  final String description;
  final int price;
  final String category;
  final String imageUrl;

  const MenuItem({
    required this.id,
    required this.name,
    required this.description,
    required this.price,
    required this.category,
    required this.imageUrl,
  });

  factory MenuItem.fromJson(Map<String, dynamic> json) {
    return MenuItem(
      id: json['id']?.toString() ?? '',
      name: json['name']?.toString() ?? 'Tanpa Nama',
      description: json['description']?.toString() ?? '',
      price: (json['price'] as num?)?.toInt() ?? 0,
      category: json['category']?.toString() ?? 'Minuman',
      imageUrl: json['image']?.toString() ?? json['imageUrl']?.toString() ?? '',
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'price': price,
      'category': category,
      'imageUrl': imageUrl,
    };
  }
}

class SavedOrderItem {
  final int? id;
  final String menuId;
  final String menuName;
  final int price;
  final String tableNumber;
  final String notes;
  final String createdAt;

  const SavedOrderItem({
    this.id,
    required this.menuId,
    required this.menuName,
    required this.price,
    required this.tableNumber,
    required this.notes,
    required this.createdAt,
  });

  factory SavedOrderItem.fromMap(Map<String, dynamic> map) {
    return SavedOrderItem(
      id: map['id'] as int?,
      menuId: map['menuId'] as String,
      menuName: map['menuName'] as String,
      price: map['price'] as int,
      tableNumber: map['tableNumber'] as String,
      notes: map['notes'] as String? ?? '',
      createdAt: map['createdAt'] as String,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      if (id != null) 'id': id,
      'menuId': menuId,
      'menuName': menuName,
      'price': price,
      'tableNumber': tableNumber,
      'notes': notes,
      'createdAt': createdAt,
    };
  }
}
