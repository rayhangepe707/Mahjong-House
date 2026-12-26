import React, { useState } from 'react';
import {
  CreditCard,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem } from '../types';
import { formatRupiah } from '../data/menu';

interface CartDrawerProps {
  items: CartItem[];
  tableNumber: string | null;
  onUpdateQty: (index: number, delta: number) => void;
  onRemove: (index: number) => void;
  onOpenScanner: () => void;
  onCheckout: (paymentMethod: 'QRIS' | 'Cashier' | 'GoPay / OVO') => void;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  items,
  tableNumber,
  onUpdateQty,
  onRemove,
  onOpenScanner,
  onCheckout,
  onClose,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<
    'QRIS' | 'Cashier' | 'GoPay / OVO'
  >('QRIS');

  const subtotal = items.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );
  const serviceFee = Math.round(subtotal * 0.05);
  const total = subtotal + serviceFee;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#f8f5ee] rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="p-4 bg-white border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#1b4332]" />
            <h2 className="font-bold text-lg text-[#1f2421]">Keranjang Anda</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1 space-y-4">
          {/* Table Banner */}
          <div className="p-3.5 rounded-2xl bg-white border border-stone-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#1b4332] flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-stone-500 font-medium">
                  Lokasi Meja
                </div>
                <div className="text-sm font-bold text-[#1f2421]">
                  {tableNumber || 'Belum pilih meja'}
                </div>
              </div>
            </div>
            <button
              onClick={onOpenScanner}
              className="text-xs font-bold text-[#1b4332] bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200"
            >
              {tableNumber ? 'Ganti Meja' : 'Scan QR'}
            </button>
          </div>

          {/* Cart Items */}
          {items.length === 0 ? (
            <div className="text-center py-10 text-stone-500 text-sm">
              Keranjang masih kosong. Yuk pilih menu favoritmu!
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((entry, idx) => (
                <div
                  key={`${entry.item.id}-${idx}`}
                  className="p-3 rounded-2xl bg-white border border-stone-200 flex gap-3"
                >
                  <img
                    src={entry.item.image}
                    alt={entry.item.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-[#1f2421] truncate">
                        {entry.item.name}
                      </h4>
                      <button
                        onClick={() => onRemove(idx)}
                        className="text-stone-400 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {(entry.sugarLevel || entry.iceLevel || entry.notes) && (
                      <p className="text-[11px] text-stone-500 mt-0.5 truncate">
                        {[entry.sugarLevel, entry.iceLevel, entry.notes]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-bold text-sm text-[#1b4332]">
                        {formatRupiah(entry.item.price * entry.quantity)}
                      </span>
                      <div className="flex items-center gap-2 bg-stone-100 rounded-lg px-2 py-1">
                        <button
                          onClick={() => onUpdateQty(idx, -1)}
                          className="text-stone-700"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold w-4 text-center">
                          {entry.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQty(idx, 1)}
                          className="text-stone-700"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Payment Method */}
          {items.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                <CreditCard className="w-3.5 h-3.5" />
                <span>Metode Pembayaran</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['QRIS', 'GoPay / OVO', 'Cashier'] as const).map((method) => (
                  <button
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition ${
                      paymentMethod === method
                        ? 'bg-[#1b4332] text-white border-[#1b4332]'
                        : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    {method === 'Cashier' ? 'Bayar Kasir' : method}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 bg-white border-t border-stone-200 space-y-3">
            <div className="space-y-1 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Biaya Layanan (5%)</span>
                <span>{formatRupiah(serviceFee)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#1f2421] pt-1 border-t border-stone-100">
                <span>Total Bayar</span>
                <span className="text-[#1b4332]">{formatRupiah(total)}</span>
              </div>
            </div>
            <button
              onClick={() => {
                if (!tableNumber) {
                  onOpenScanner();
                  return;
                }
                onCheckout(paymentMethod);
              }}
              className="w-full py-3.5 rounded-xl bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold text-sm transition shadow-lg shadow-emerald-900/20"
            >
              {tableNumber
                ? `Pesan Sekarang • ${formatRupiah(total)}`
                : 'Scan QR Meja Dulu'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
