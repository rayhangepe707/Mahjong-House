import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Coffee,
  Home,
  MapPin,
  Plus,
  QrCode,
  Receipt,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { MENU_ITEMS, TABLES, formatRupiah } from './data/menu';
import type {
  CartItem,
  Category,
  MenuItem,
  Order,
  OrderStatus,
  TabType,
} from './types';
import { QrScannerModal } from './components/QrScannerModal';
import { ItemDetailModal } from './components/ItemDetailModal';
import { CartDrawer } from './components/CartDrawer';

const API_URL = `http://${window.location.hostname}:3001/api`;

const CATEGORIES: Category[] = [
  'Semua',
  'Kopi & Espresso',
  'Non-Kopi',
  'Makanan Berat',
  'Camilan',
];

const STATUS_STEPS: OrderStatus[] = [
  'Diterima',
  'Diproses',
  'Siap Disajikan',
  'Selesai',
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [tableNumber, setTableNumber] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const tableParam = params.get('table');
    if (tableParam) {
      const matched = TABLES.find(
        (t) => t.code.toLowerCase() === tableParam.toLowerCase()
      );
      return matched ? matched.label : tableParam;
    }
    return localStorage.getItem('mahjong_table');
  });
  const [showScanner, setShowScanner] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [isCashierLoggedIn, setIsCashierLoggedIn] = useState<boolean>(
    () => localStorage.getItem('mahjong_cashier_auth') === 'true'
  );
  const [cashierUser, setCashierUser] = useState('');
  const [cashierPass, setCashierPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState<Category>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('mahjong_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('mahjong_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [points, setPoints] = useState<number>(() => {
    const saved = localStorage.getItem('mahjong_points');
    return saved ? Number(saved) : 120;
  });

  useEffect(() => {
    if (tableNumber) localStorage.setItem('mahjong_table', tableNumber);
  }, [tableNumber]);

  useEffect(() => {
    localStorage.setItem('mahjong_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('mahjong_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('mahjong_points', String(points));
  }, [points]);

  useEffect(() => {
    const fetchOrders = () => {
      fetch(`${API_URL}/orders`)
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data: Order[]) => {
          if (Array.isArray(data)) setOrders(data);
        })
        .catch(() => {
          // Fallback to localStorage when backend server is offline
        });
    };
    fetchOrders();
    const timer = setInterval(fetchOrders, 4000);
    return () => clearInterval(timer);
  }, []);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cart.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );

  const filteredMenu = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchCat =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const popularMenu = useMemo(
    () => MENU_ITEMS.filter((item) => item.popular),
    []
  );

  const handleAddToCart = (newEntry: CartItem) => {
    setCart((prev) => [...prev, newEntry]);
  };

  const handleUpdateQty = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry, idx) =>
          idx === index
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveCartItem = (index: number) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleCheckout = (
    paymentMethod: 'QRIS' | 'Cashier' | 'GoPay / OVO'
  ) => {
    if (!tableNumber || cart.length === 0) return;
    const subtotal = totalCartPrice;
    const total = subtotal + Math.round(subtotal * 0.05);

    const newOrder: Order = {
      id: `MH-${Math.floor(1000 + Math.random() * 9000)}`,
      tableNumber,
      items: [...cart],
      total,
      paymentMethod,
      status: 'Diterima',
      createdAt: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setPoints((p) => p + Math.floor(total / 5000));
    setCart([]);
    setShowCart(false);
    setActiveTab('orders');

    fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder),
    }).catch(() => {
      // Saved in localStorage fallback
    });
  };

  const advanceOrderStatus = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    const currentIdx = STATUS_STEPS.indexOf(target.status);
    if (currentIdx >= STATUS_STEPS.length - 1) return;
    const nextStatus = STATUS_STEPS[currentIdx + 1];

    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: nextStatus } : order
      )
    );

    fetch(`${API_URL}/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    }).catch(() => {
      // Saved in localStorage fallback
    });
  };

  return (
    <div className="min-h-screen bg-stone-200 flex justify-center">
      {/* Mobile App Shell */}
      <div className="w-full max-w-md min-h-screen bg-[#f4f1ea] shadow-2xl relative flex flex-col pb-24">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 bg-[#1b4332] text-white px-4 pt-4 pb-3.5 rounded-b-3xl shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white overflow-hidden shadow-inner shrink-0">
                <img
                  src="/logo.jpg"
                  alt="Warkop Mahjong House"
                  className="w-full h-full object-cover scale-125"
                />
              </div>
              <div>
                <h1 className="font-extrabold text-base tracking-tight leading-tight">
                  Warkop Mahjong House
                </h1>
                <p className="text-[11px] text-emerald-200 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {tableNumber ? tableNumber : 'Belum scan QR meja'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowScanner(true)}
              className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-xl text-xs font-semibold backdrop-blur-xs transition"
            >
              <QrCode className="w-4 h-4" />
              <span>{tableNumber ? 'Ganti' : 'Scan QR'}</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 pt-4 space-y-5">
          {/* HOME TAB */}
          {activeTab === 'home' && (
            <>
              {/* Hero Promo Banner */}
              <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#1b4332] via-[#2d6a4f] to-[#1b4332] text-white p-5 shadow-lg">
                <div className="relative z-10 max-w-[78%]">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3 h-3" /> Mahjong Night
                  </span>
                  <h2 className="text-xl font-extrabold leading-snug">
                    Ngopi Santai, Main Mahjong Bareng
                  </h2>
                  <p className="text-xs text-emerald-100 mt-1 mb-3">
                    Scan QR di meja Anda untuk pesan langsung tanpa antre di
                    kasir.
                  </p>
                  <button
                    onClick={() => setActiveTab('menu')}
                    className="px-4 py-2 rounded-xl bg-[#f8f5ee] text-[#1b4332] text-xs font-bold shadow hover:bg-white transition"
                  >
                    Lihat Menu
                  </button>
                </div>
                <div className="absolute -right-4 -bottom-4 text-8xl opacity-15 select-none font-serif">
                  中
                </div>
              </div>

              {/* Quick QR CTA if no table */}
              {!tableNumber && (
                <button
                  onClick={() => setShowScanner(true)}
                  className="w-full p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-stone-800">
                        Duduk di meja mana hari ini?
                      </div>
                      <div className="text-xs text-stone-500">
                        Tap untuk scan QR Code di meja Anda
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-700">Scan →</span>
                </button>
              )}

              {/* Popular Menu */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-extrabold text-base text-[#1f2421]">
                    Menu Favorit Warkop
                  </h3>
                  <button
                    onClick={() => setActiveTab('menu')}
                    className="text-xs font-bold text-[#1b4332]"
                  >
                    Semua →
                  </button>
                </div>
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                  {popularMenu.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className="w-40 shrink-0 bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-xs cursor-pointer active:scale-98 transition"
                    >
                      <div className="h-28 bg-stone-100 relative">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                        {item.tileSymbol && (
                          <span className="absolute top-2 left-2 w-6 h-6 rounded-md bg-[#f8f5ee]/95 text-[#1b4332] text-xs font-bold flex items-center justify-center shadow">
                            {item.tileSymbol}
                          </span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <h4 className="font-bold text-xs text-[#1f2421] truncate">
                          {item.name}
                        </h4>
                        <div className="flex items-center justify-between mt-2">
                          <span className="font-extrabold text-xs text-[#1b4332]">
                            {formatRupiah(item.price)}
                          </span>
                          <span className="w-6 h-6 rounded-lg bg-[#1b4332] text-white flex items-center justify-center">
                            <Plus className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Quick Categories */}
              <section>
                <h3 className="font-extrabold text-base text-[#1f2421] mb-3">
                  Kategori
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    {
                      label: 'Kopi & Espresso',
                      icon: Coffee,
                      count: '9 Menu',
                    },
                    {
                      label: 'Non-Kopi',
                      icon: Sparkles,
                      count: '19 Menu',
                    },
                    {
                      label: 'Makanan Berat',
                      icon: UtensilsCrossed,
                      count: '5 Menu',
                    },
                    {
                      label: 'Camilan',
                      icon: Award,
                      count: '4 Menu',
                    },
                  ].map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.label}
                        onClick={() => {
                          setSelectedCategory(cat.label as Category);
                          setActiveTab('menu');
                        }}
                        className="p-3.5 rounded-2xl bg-white border border-stone-200 flex items-center gap-3 text-left hover:border-[#1b4332] transition"
                      >
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#1b4332] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#1f2421]">
                            {cat.label}
                          </div>
                          <div className="text-[10px] text-stone-400">
                            {cat.count}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* MENU TAB */}
          {activeTab === 'menu' && (
            <>
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kopi, indomie, roti bakar..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-stone-200 text-sm focus:outline-none focus:border-[#1b4332]"
                />
              </div>

              {/* Category Pills */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition ${
                      selectedCategory === cat
                        ? 'bg-[#1b4332] text-white'
                        : 'bg-white text-stone-600 border border-stone-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Menu List */}
              <div className="space-y-3">
                {filteredMenu.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className="p-3 rounded-2xl bg-white border border-stone-200/80 flex gap-3 cursor-pointer active:scale-99 transition"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-[#1f2421] truncate">
                          {item.name}
                        </h4>
                        <p className="text-[11px] text-stone-500 line-clamp-2 mt-0.5">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="font-extrabold text-sm text-[#1b4332]">
                          {formatRupiah(item.price)}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedItem(item);
                          }}
                          className="px-3 py-1 rounded-lg bg-[#1b4332] text-white text-xs font-bold flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Tambah
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-extrabold text-lg text-[#1f2421]">
                Pesanan Saya
              </h2>
              {orders.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-stone-200">
                  <Receipt className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-stone-700">
                    Belum ada pesanan
                  </p>
                  <p className="text-xs text-stone-400 mt-1 mb-4">
                    Scan QR meja dan pesan kopi favoritmu sekarang!
                  </p>
                  <button
                    onClick={() => setActiveTab('menu')}
                    className="px-4 py-2 rounded-xl bg-[#1b4332] text-white text-xs font-bold"
                  >
                    Pesan Sekarang
                  </button>
                </div>
              ) : (
                orders.map((order) => {
                  const stepIdx = STATUS_STEPS.indexOf(order.status);
                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl p-4 border border-stone-200 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-[#1b4332]">
                            {order.id} • {order.tableNumber}
                          </span>
                          <div className="text-[11px] text-stone-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" /> {order.createdAt} •{' '}
                            {order.paymentMethod}
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#1b4332] text-[11px] font-bold">
                          {order.status}
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="grid grid-cols-4 gap-1.5 pt-1">
                        {STATUS_STEPS.map((step, i) => (
                          <div key={step} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full ${
                                i <= stepIdx ? 'bg-[#1b4332]' : 'bg-stone-200'
                              }`}
                            />
                            <div
                              className={`text-[9px] text-center font-semibold ${
                                i <= stepIdx
                                  ? 'text-[#1b4332]'
                                  : 'text-stone-400'
                              }`}
                            >
                              {step}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-stone-100 pt-2.5 space-y-1">
                        {order.items.map((entry, idx) => (
                          <div
                            key={idx}
                            className="flex justify-between text-xs text-stone-600"
                          >
                            <span>
                              {entry.quantity}x {entry.item.name}
                            </span>
                            <span className="font-semibold">
                              {formatRupiah(entry.item.price * entry.quantity)}
                            </span>
                          </div>
                        ))}
                        <div className="flex justify-between text-sm font-bold text-[#1f2421] pt-1.5 border-t border-stone-100">
                          <span>Total</span>
                          <span className="text-[#1b4332]">
                            {formatRupiah(order.total)}
                          </span>
                        </div>
                      </div>

                      {order.status !== 'Selesai' && (
                        <div className="w-full py-2 rounded-xl bg-emerald-50 text-[#1b4332] text-center text-xs font-semibold">
                          Menunggu pembaruan status dari Kasir...
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-[#1b4332] to-[#2d6a4f] text-white rounded-3xl p-5 shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-white overflow-hidden shrink-0">
                    <img
                      src="/logo.jpg"
                      alt="Mahjong House"
                      className="w-full h-full object-cover scale-125"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-base">Member Mahjong Club</h3>
                    <p className="text-xs text-emerald-200">
                      Tamu Warkop Mahjong House
                    </p>
                  </div>
                </div>
                <div className="bg-white/10 rounded-2xl p-3 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-emerald-200">
                      Mahjong Poin
                    </div>
                    <div className="text-xl font-extrabold">{points} Poin</div>
                  </div>
                  <CheckCircle2 className="w-6 h-6 text-amber-300" />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-stone-200 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">Total Pesanan</span>
                  <span className="font-bold">{orders.length} Transaksi</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Meja Aktif</span>
                  <span className="font-bold">
                    {tableNumber || 'Belum dipilih'}
                  </span>
                </div>
              </div>

              {/* Akun Kasir & Dapur (Perlu Login) */}
              <div className="bg-white rounded-2xl p-4 border border-stone-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-[#1f2421]">
                      Akun Kasir & Dapur
                    </h4>
                    <p className="text-[11px] text-stone-500">
                      {isCashierLoggedIn
                        ? 'Login sebagai Kasir Aktif'
                        : 'Perlu login untuk kelola pesanan & omzet'}
                    </p>
                  </div>
                  {isCashierLoggedIn && (
                    <button
                      onClick={() => {
                        setIsCashierLoggedIn(false);
                        localStorage.removeItem('mahjong_cashier_auth');
                      }}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-red-50 text-red-600 border border-red-200"
                    >
                      Logout
                    </button>
                  )}
                </div>

                {!isCashierLoggedIn ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (
                        cashierUser.trim().toLowerCase() === 'kasir' &&
                        cashierPass === '123456'
                      ) {
                        setIsCashierLoggedIn(true);
                        localStorage.setItem('mahjong_cashier_auth', 'true');
                        setLoginError('');
                        setCashierUser('');
                        setCashierPass('');
                      } else {
                        setLoginError(
                          'Username atau password salah (demo: kasir / 123456)'
                        );
                      }
                    }}
                    className="pt-2 border-t border-stone-100 space-y-2.5"
                  >
                    <input
                      type="text"
                      value={cashierUser}
                      onChange={(e) => setCashierUser(e.target.value)}
                      placeholder="Username Kasir (kasir)"
                      className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs focus:outline-none focus:border-[#1b4332]"
                    />
                    <input
                      type="password"
                      value={cashierPass}
                      onChange={(e) => setCashierPass(e.target.value)}
                      placeholder="Password (123456)"
                      className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs focus:outline-none focus:border-[#1b4332]"
                    />
                    {loginError && (
                      <p className="text-[11px] text-red-600 font-medium">
                        {loginError}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-[#1b4332] text-white text-xs font-bold hover:bg-[#2d6a4f] transition"
                    >
                      Login Kasir
                    </button>
                  </form>
                ) : (
                  <div className="pt-3 border-t border-stone-100 space-y-3">
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center">
                      <span className="text-xs font-bold text-[#1b4332]">
                        Total Omzet Hari Ini
                      </span>
                      <span className="text-sm font-extrabold text-[#1b4332]">
                        {formatRupiah(
                          orders.reduce((sum, o) => sum + o.total, 0)
                        )}
                      </span>
                    </div>

                    {orders.length === 0 ? (
                      <p className="text-xs text-stone-400 text-center py-2">
                        Belum ada pesanan masuk.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {orders.map((order) => (
                          <div
                            key={order.id}
                            className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-2"
                          >
                            <div>
                              <div className="text-xs font-bold text-[#1f2421]">
                                {order.id} • {order.tableNumber}
                              </div>
                              <div className="text-[11px] text-stone-500">
                                {order.items.length} item •{' '}
                                {formatRupiah(order.total)}
                              </div>
                            </div>
                            {order.status !== 'Selesai' ? (
                              <button
                                onClick={() => advanceOrderStatus(order.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#1b4332] text-white text-[11px] font-bold shrink-0"
                              >
                                {order.status} →
                              </button>
                            ) : (
                              <span className="text-[11px] font-bold text-emerald-700">
                                Selesai ✓
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        {/* Floating Cart Bar */}
        {totalCartItems > 0 && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-30">
            <button
              onClick={() => setShowCart(true)}
              className="w-full bg-[#1b4332] text-white rounded-2xl px-4 py-3 shadow-xl flex items-center justify-between hover:bg-[#2d6a4f] transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold">
                    {totalCartItems} Item di Keranjang
                  </div>
                  <div className="text-[10px] text-emerald-200">
                    {tableNumber || 'Tap untuk checkout'}
                  </div>
                </div>
              </div>
              <div className="font-extrabold text-sm">
                {formatRupiah(totalCartPrice)}
              </div>
            </button>
          </div>
        )}

        {/* Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-stone-200 px-2 py-2 flex items-center justify-around z-30">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 ${
              activeTab === 'home' ? 'text-[#1b4332]' : 'text-stone-400'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-bold">Beranda</span>
          </button>

          <button
            onClick={() => setActiveTab('menu')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 ${
              activeTab === 'menu' ? 'text-[#1b4332]' : 'text-stone-400'
            }`}
          >
            <Coffee className="w-5 h-5" />
            <span className="text-[10px] font-bold">Menu</span>
          </button>

          {/* Center QR Scan FAB */}
          <button
            onClick={() => setShowScanner(true)}
            className="-mt-6 w-14 h-14 rounded-2xl bg-[#1b4332] text-white shadow-lg shadow-emerald-900/30 flex flex-col items-center justify-center border-4 border-[#f4f1ea] active:scale-95 transition"
          >
            <QrCode className="w-6 h-6" />
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 ${
              activeTab === 'orders' ? 'text-[#1b4332]' : 'text-stone-400'
            }`}
          >
            <Receipt className="w-5 h-5" />
            <span className="text-[10px] font-bold">Pesanan</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 ${
              activeTab === 'profile' ? 'text-[#1b4332]' : 'text-stone-400'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-bold">Profil</span>
          </button>
        </nav>

        {/* Modals */}
        {showScanner && (
          <QrScannerModal
            currentTable={tableNumber}
            onSelectTable={(label) => setTableNumber(label)}
            onClose={() => setShowScanner(false)}
          />
        )}

        {selectedItem && (
          <ItemDetailModal
            item={selectedItem}
            onAdd={handleAddToCart}
            onClose={() => setSelectedItem(null)}
          />
        )}

        {showCart && (
          <CartDrawer
            items={cart}
            tableNumber={tableNumber}
            onUpdateQty={handleUpdateQty}
            onRemove={handleRemoveCartItem}
            onOpenScanner={() => {
              setShowCart(false);
              setShowScanner(true);
            }}
            onCheckout={handleCheckout}
            onClose={() => setShowCart(false)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
