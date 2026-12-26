import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/menu_provider.dart';
import '../services/auth_service.dart';

class ProfilePage extends StatelessWidget {
  final AuthService? authService;

  const ProfilePage({super.key, this.authService});

  static const _tables = [
    'Meja 01',
    'Meja 02',
    'Meja 03',
    'Meja 04',
    'Meja 05',
    'Meja 06',
    'Take Away',
  ];

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<MenuProvider>();
    final hasFirebase = Firebase.apps.isNotEmpty;
    final auth = authService ?? (hasFirebase ? AuthService() : null);
    final userEmail = auth?.currentUser?.email ?? 'Tamu Mahjong House';

    return Scaffold(
      appBar: AppBar(
        title: const Text('Profil & Pengaturan'),
        backgroundColor: const Color(0xFF1B4332),
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            tooltip: 'Logout',
            icon: const Icon(Icons.logout),
            onPressed: () async {
              await auth?.signOut();
              if (context.mounted) {
                Navigator.of(context).popUntil((route) => route.isFirst);
              }
            },
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
            ),
            child: ListTile(
              leading: ClipOval(
                child: Container(
                  width: 46,
                  height: 46,
                  color: Colors.white,
                  child: Transform.scale(
                    scale: 1.25,
                    child: Image.asset(
                      'assets/images/logo.jpg',
                      fit: BoxFit.cover,
                    ),
                  ),
                ),
              ),
              title: const Text(
                'Akun Mahjong House',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              subtitle: Text(userEmail),
            ),
          ),
          const SizedBox(height: 12),
          Card(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
            ),
            child: Column(
              children: [
                SwitchListTile(
                  title: const Text('Mode Gelap'),
                  subtitle: const Text('Disimpan di SharedPreferences'),
                  value: provider.isDarkMode,
                  onChanged: (value) =>
                      context.read<MenuProvider>().toggleDarkMode(value),
                ),
                const Divider(height: 1),
                ListTile(
                  title: const Text('Pilih Meja Aktif'),
                  subtitle: Text(provider.activeTable),
                  trailing: DropdownButton<String>(
                    value: _tables.contains(provider.activeTable)
                        ? provider.activeTable
                        : _tables.first,
                    underline: const SizedBox.shrink(),
                    items: _tables
                        .map(
                          (t) => DropdownMenuItem(value: t, child: Text(t)),
                        )
                        .toList(),
                    onChanged: (value) {
                      if (value != null) {
                        context.read<MenuProvider>().setActiveTable(value);
                      }
                    },
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          Text(
            'Pesanan Tersimpan (SQLite) — Geser untuk Hapus',
            style: Theme.of(context).textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
          ),
          const SizedBox(height: 8),
          if (provider.savedOrders.isEmpty)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(20),
                child: Text(
                  'Belum ada pesanan tersimpan. Pilih menu lalu simpan untuk melihatnya di sini.',
                  textAlign: TextAlign.center,
                ),
              ),
            )
          else
            ...provider.savedOrders.map((order) {
              return Dismissible(
                key: ValueKey('order-${order.id}'),
                direction: DismissDirection.endToStart,
                background: Container(
                  margin: const EdgeInsets.symmetric(vertical: 4),
                  padding: const EdgeInsets.only(right: 20),
                  alignment: Alignment.centerRight,
                  decoration: BoxDecoration(
                    color: Colors.red.shade600,
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: const Icon(Icons.delete, color: Colors.white),
                ),
                onDismissed: (_) {
                  if (order.id != null) {
                    context.read<MenuProvider>().deleteSavedOrder(order.id!);
                  }
                },
                child: Card(
                  margin: const EdgeInsets.symmetric(vertical: 4),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: ListTile(
                    title: Text(
                      order.menuName,
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                    subtitle: Text(
                      '${order.tableNumber} • ${order.createdAt}'
                      '${order.notes.isNotEmpty ? ' • ${order.notes}' : ''}',
                    ),
                    trailing: Text(
                      'Rp ${order.price}',
                      style: const TextStyle(
                        fontWeight: FontWeight.bold,
                        color: Color(0xFF1B4332),
                      ),
                    ),
                  ),
                ),
              );
            }),
        ],
      ),
    );
  }
}
