export type Category =
  | 'Semua'
  | 'Kopi & Espresso'
  | 'Non-Kopi'
  | 'Makanan Berat'
  | 'Camilan';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Exclude<Category, 'Semua'>;
  image: string;
  popular?: boolean;
  tileSymbol?: string;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
  notes?: string;
  sugarLevel?: 'Normal' | 'Less Sugar' | 'No Sugar';
  iceLevel?: 'Normal' | 'Less Ice' | 'Hot';
}

export type OrderStatus = 'Diterima' | 'Diproses' | 'Siap Disajikan' | 'Selesai';

export interface Order {
  id: string;
  tableNumber: string;
  items: CartItem[];
  total: number;
  paymentMethod: 'QRIS' | 'Cashier' | 'GoPay / OVO';
  status: OrderStatus;
  createdAt: string;
}

export type TabType = 'home' | 'menu' | 'scan' | 'orders' | 'profile';
