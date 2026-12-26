# LAPORAN PROYEK AKHIR APLIKASI MOBILE
## Warkop Mahjong House — Sistem Pemesanan QR & Aplikasi Mobile Kasir UMKM

---

## 1. Identitas Proyek
| Keterangan | Isi |
|---|---|
| **Nama Aplikasi** | Warkop Mahjong House |
| **Tema Proyek** | Aplikasi Mobile & Pemesanan QR untuk UMKM Kafe/Warkop |
| **Mata Kuliah** | Aplikasi Mobile (DIF61144) & Praktikum Aplikasi Mobile (DIF61145) |
| **Nama Mahasiswa** | Muhammad Rayhan Anugrah |
| **NIM** | 2311533019 |
| **Link Repositori Git** | https://github.com/rayhangepe707/Mahjong-House.git |

---

## 2. Deskripsi Singkat Aplikasi & Target Pengguna
**Warkop Mahjong House** adalah aplikasi digital untuk UMKM warkop/kafe yang memisahkan alur kerja secara praktis:
1. **Pelanggan (Web App via Scan QR Meja — Tanpa Login):** Pelanggan memindai QR Code yang tertempel di meja (`Meja 01` – `Meja 06` atau `Take Away`) menggunakan kamera HP bawaan, langsung melihat 37 menu lengkap beserta harga & foto, mengatur tingkat gula/es/catatan, lalu memesan.
2. **Kasir & Dapur (Aplikasi Mobile Flutter — Perlu Login Firebase):** Staf kasir login menggunakan akun Firebase Authentication, memantau daftar pesanan yang masuk secara otomatis (*real-time polling*), mengubah status pesanan (`Diterima` → `Diproses` → `Siap Disajikan` → `Selesai`), melihat total omzet harian, serta menyimpan catatan pesanan secara lokal menggunakan SQLite.

---

## 3. Peta Halaman & Alur Navigasi
```
[AuthGate (Firebase authStateChanges)]
   ├── Belum Login ──► [LoginPage] (Login / Daftar Email & Password)
   └── Sudah Login ──► [HomePage] (Daftar 37 Menu dari REST API, Search, Filter Kategori)
                          ├── Tap MenuCard (Hero) ──► [DetailPage] (Passing MenuItem, Simpan ke SQLite)
                          ├── Tap Tombol "Pesanan Masuk" ──► [CashierOrdersPage] (Antrean Pesanan Live & Update Status)
                          └── Tap Ikon Profil ──► [ProfilePage] (Mode Gelap, Meja Aktif, SQLite Swipe-to-Delete, Logout)
```

---

## 4. Tabel Pemenuhan Fitur Wajib (W1–W9)
| Kode | Fitur | Implementasi | File Utama |
|---|---|---|---|
| **W1** | Navigasi & Passing Data | 5 halaman (`LoginPage`, `HomePage`, `DetailPage`, `CashierOrdersPage`, `ProfilePage`); `MenuItem` dikirim via constructor ke `DetailPage`. | `lib/pages/home_page.dart`, `lib/pages/detail_page.dart` |
| **W2** | List, Gambar, Aset Lokal & Font | `ListView.builder`, `Image.network` dengan `loadingBuilder` & `errorBuilder`, aset logo lokal `assets/images/logo.jpg`, font kustom `Plus Jakarta Sans`. | `lib/widgets/menu_card.dart`, `lib/main.dart`, `pubspec.yaml` |
| **W3** | State Bersama (`Provider`) | `MenuProvider` (`ChangeNotifier`) digunakan di `MahjongHouseApp`, `HomePage`, `DetailPage`, dan `ProfilePage` memakai `context.watch` & `context.read`. | `lib/providers/menu_provider.dart` |
| **W4** | Integrasi REST API | `MenuItem.fromJson`, `MenuApiService` terpisah dari widget, pengecekan `statusCode`, `timeout(10s)`, serta 4 state: *loading*, *loaded*, *empty*, *error* + tombol **Coba Lagi**. | `lib/models/menu_item.dart`, `lib/services/api_service.dart` |
| **W5** | Penyimpanan Lokal | `shared_preferences` (`is_dark_mode`, `active_table`) dan `sqflite` (`insertOrder`, `getOrders`, `deleteOrder`) yang tetap tersimpan setelah aplikasi ditutup. | `lib/services/database_service.dart`, `lib/providers/menu_provider.dart` |
| **W6** | Animasi & Gesture | `Hero` antarhalaman (`menu-{id}`), `AnimatedContainer` pada tombol filter kategori, `RefreshIndicator` (*pull-to-refresh*), dan `Dismissible` (*swipe-to-delete*). | `lib/widgets/menu_card.dart`, `lib/pages/home_page.dart`, `lib/pages/profile_page.dart` |
| **W7** | Autentikasi Firebase | Registrasi, login, logout Email/Password menggunakan `firebase_auth`, pesan error Bahasa Indonesia, dan proteksi halaman utama via `authStateChanges()`. | `lib/services/auth_service.dart`, `lib/pages/login_page.dart`, `lib/main.dart` |
| **W8** | Pengujian & Analyze | 2 Unit Test (`MenuItem.fromJson`, `MenuApiService` dengan `MockClient`) + 2 Widget Test (`HomePage` data & error state). `flutter analyze`: 0 error. | `test/widget_test.dart` |
| **W9** | APK Rilis | APK release (`app-release.apk`) dengan nama **Mahjong House**, ikon launcher resmi Mahjong House, dan izin `INTERNET` di `AndroidManifest.xml`. | `android/app/src/main/AndroidManifest.xml`, `build/app/outputs/flutter-apk/app-release.apk` |

---

## 5. Arsitektur & Alur Data
```
[Widget UI: HomePage / DetailPage / ProfilePage / CashierOrdersPage]
        │  context.watch / context.read
        ▼
[Provider: MenuProvider (ChangeNotifier)]
        ├──► [MenuApiService] ──► REST API (GET /api/menu, GET /api/orders, PATCH /api/orders/:id)
        ├──► [DatabaseService] ──► SQLite (mahjong_house.db / tabel saved_orders)
        └──► [SharedPreferences] ──► Pengaturan Lokal (is_dark_mode, active_table)

[AuthGate / LoginPage] ──► [AuthService] ──► Firebase Authentication (Email/Password)
```

---

## 6. Dokumentasi Layanan Luar (REST API & Firebase)

### A. REST API (`server/index.js`)
| Endpoint | Metode | Fungsi |
|---|---|---|
| `/api/menu` | `GET` | Mengambil daftar 37 menu Warkop Mahjong House dalam format JSON. |
| `/api/orders` | `GET` | Mengambil seluruh daftar pesanan masuk dari pelanggan. |
| `/api/orders` | `POST` | Menyimpan pesanan baru dari Web App pelanggan ke `server/db.json`. |
| `/api/orders/:id` | `PATCH` | Memperbarui status pesanan dari aplikasi Kasir (`Diterima` → `Diproses` → `Siap Disajikan` → `Selesai`). |

**Contoh Respons JSON `GET /api/menu`:**
```json
[
  {
    "id": "kopi-susu",
    "name": "Kopi Susu",
    "description": "Perpaduan kopi warkop dan susu kental manis yang creamy.",
    "price": 12000,
    "category": "Kopi & Espresso",
    "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80"
  }
]
```

**Penanganan Error API:**
- Status HTTP selain `200` → menampilkan pesan `Gagal memuat menu (Kode status: ...)`.
- `TimeoutException` (> 10 detik) → menampilkan pesan `Koneksi timeout. Periksa jaringan Wi-Fi Anda.` + tombol **Coba Lagi**.
- Offline / server mati → menampilkan ikon `wifi_off`, pesan error ramah pengguna, dan tombol **Coba Lagi**.

### B. Firebase Authentication
- Menggunakan layanan **Firebase Authentication (Email/Password)** pada proyek Firebase `Mahjong-house` (`dev.appmob.mahjong.mahjong_house`).
- Error ditangani dalam Bahasa Indonesia (`user-not-found`, `wrong-password`, `invalid-credential`, `email-already-in-use`, `weak-password`, `network-request-failed`).

---

## 7. Skema Database Lokal & SharedPreferences

### A. Database SQLite (`mahjong_house.db`, versi `1`)
Tabel: **`saved_orders`**
| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | ID unik pesanan lokal |
| `menuId` | `TEXT NOT NULL` | ID menu dari API |
| `menuName` | `TEXT NOT NULL` | Nama menu |
| `price` | `INTEGER NOT NULL` | Harga satuan (Rupiah) |
| `tableNumber` | `TEXT NOT NULL` | Nomor meja saat disimpan |
| `notes` | `TEXT` | Catatan pesanan opsional |
| `createdAt` | `TEXT NOT NULL` | Waktu simpan (`HH:mm`) |

### B. Daftar Key `shared_preferences`
| Key | Tipe | Nilai Default | Fungsi |
|---|---|---|---|
| `is_dark_mode` | `bool` | `false` | Menyimpan preferensi tema gelap/terang |
| `active_table` | `String` | `'Meja 01'` | Menyimpan meja aktif (`Meja 01` – `Meja 06`, `Take Away`) |

---

## 8. Hasil Pengujian (`flutter analyze` & `flutter test`)
```text
$ flutter analyze
Analyzing mahjong_house...
No issues found!

$ flutter test
00:00 +0: Unit test: MenuItem.fromJson parses valid JSON
00:00 +1: Unit test: MenuApiService handles HTTP 200 and HTTP 500
00:00 +2: Widget test: HomePage displays menu items from fake API
00:01 +3: Widget test: HomePage displays error state and retry button
00:01 +4: All tests passed!
```

---

## 9. Penggunaan AI
Asisten AI digunakan selama proses pengembangan untuk:
- Membantu merancang arsitektur `Provider`, service REST API (`api_service.dart`), dan integrasi SQLite (`database_service.dart`).
- Membantu *debugging* konfigurasi Gradle Firebase (`google-services.json`), pemetaan error Firebase Auth, serta pembuatan unit test & widget test dengan `MockClient`.
- Membantu menyusun halaman QR Code siap cetak (`public/qr-meja.html`) dan format dokumentasi laporan ini.

---

## 10. Kendala & Rencana Pengembangan
- **Kendala:** Koneksi antara HP pelanggan/kasir dengan server lokal (`192.168.1.38:3001`) mengharuskan kedua perangkat berada pada jaringan Wi-Fi yang sama.
- **Rencana Pengembangan:** Hosting backend API dan Web App pelanggan ke layanan cloud (seperti Firebase Hosting / Render) agar dapat diakses lewat jaringan seluler (4G/5G) serta integrasi pembayaran QRIS otomatis.
