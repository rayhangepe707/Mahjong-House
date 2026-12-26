class IncomingOrderItem {
  final String name;
  final int price;
  final int quantity;
  final String? sugarLevel;
  final String? iceLevel;
  final String? notes;

  const IncomingOrderItem({
    required this.name,
    required this.price,
    required this.quantity,
    this.sugarLevel,
    this.iceLevel,
    this.notes,
  });

  factory IncomingOrderItem.fromJson(Map<String, dynamic> json) {
    final item = (json['item'] as Map<String, dynamic>?) ?? {};
    return IncomingOrderItem(
      name: item['name']?.toString() ?? 'Menu',
      price: (item['price'] as num?)?.toInt() ?? 0,
      quantity: (json['quantity'] as num?)?.toInt() ?? 1,
      sugarLevel: json['sugarLevel']?.toString(),
      iceLevel: json['iceLevel']?.toString(),
      notes: json['notes']?.toString(),
    );
  }
}

class IncomingOrder {
  final String id;
  final String tableNumber;
  final List<IncomingOrderItem> items;
  final int total;
  final String paymentMethod;
  final String status;
  final String createdAt;

  const IncomingOrder({
    required this.id,
    required this.tableNumber,
    required this.items,
    required this.total,
    required this.paymentMethod,
    required this.status,
    required this.createdAt,
  });

  factory IncomingOrder.fromJson(Map<String, dynamic> json) {
    final rawItems = (json['items'] as List?) ?? [];
    return IncomingOrder(
      id: json['id']?.toString() ?? '',
      tableNumber: json['tableNumber']?.toString() ?? '-',
      items: rawItems
          .map((e) => IncomingOrderItem.fromJson(e as Map<String, dynamic>))
          .toList(),
      total: (json['total'] as num?)?.toInt() ?? 0,
      paymentMethod: json['paymentMethod']?.toString() ?? 'QRIS',
      status: json['status']?.toString() ?? 'Diterima',
      createdAt: json['createdAt']?.toString() ?? '',
    );
  }
}
