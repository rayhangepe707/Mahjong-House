import React, { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { CartItem, MenuItem } from '../types';
import { formatRupiah } from '../data/menu';

interface ItemDetailModalProps {
  item: MenuItem;
  onAdd: (cartItem: CartItem) => void;
  onClose: () => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  onAdd,
  onClose,
}) => {
  const isDrink =
    item.category === 'Kopi & Espresso' || item.category === 'Non-Kopi';

  const [quantity, setQuantity] = useState(1);
  const [sugarLevel, setSugarLevel] = useState<
    'Normal' | 'Less Sugar' | 'No Sugar'
  >('Normal');
  const [iceLevel, setIceLevel] = useState<'Normal' | 'Less Ice' | 'Hot'>(
    'Normal'
  );
  const [notes, setNotes] = useState('');

  const handleConfirm = () => {
    onAdd({
      item,
      quantity,
      sugarLevel: isDrink ? sugarLevel : undefined,
      iceLevel: isDrink ? iceLevel : undefined,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#f8f5ee] rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
        <div className="relative h-52 bg-stone-200">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/70"
          >
            <X className="w-5 h-5" />
          </button>
          {item.tileSymbol && (
            <div className="absolute bottom-3 left-4 px-2.5 py-1 rounded-lg bg-[#f8f5ee]/95 text-[#1b4332] font-bold text-sm shadow">
              {item.tileSymbol} Mahjong Signature
            </div>
          )}
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-xl font-bold text-[#1f2421]">{item.name}</h3>
              <span className="text-lg font-bold text-[#1b4332] shrink-0">
                {formatRupiah(item.price)}
              </span>
            </div>
            <p className="text-sm text-stone-600 mt-1">{item.description}</p>
          </div>

          {isDrink && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  Tingkat Gula
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Normal', 'Less Sugar', 'No Sugar'] as const).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setSugarLevel(opt)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                        sugarLevel === opt
                          ? 'bg-[#1b4332] text-white border-[#1b4332]'
                          : 'bg-white text-stone-700 border-stone-200'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  Suhu / Es
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Normal', 'Less Ice', 'Hot'] as const).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setIceLevel(opt)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                        iceLevel === opt
                          ? 'bg-[#1b4332] text-white border-[#1b4332]'
                          : 'bg-white text-stone-700 border-stone-200'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Jangan terlalu pedas, pisah es..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:border-[#1b4332]"
            />
          </div>
        </div>

        <div className="p-4 bg-white border-t border-stone-200 flex items-center gap-3">
          <div className="flex items-center gap-3 bg-stone-100 rounded-xl px-3 py-2">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-1 text-stone-700 hover:text-[#1b4332]"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-bold text-sm w-5 text-center">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="p-1 text-stone-700 hover:text-[#1b4332]"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={handleConfirm}
            className="flex-1 py-3 rounded-xl bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold text-sm transition"
          >
            Tambah • {formatRupiah(item.price * quantity)}
          </button>
        </div>
      </div>
    </div>
  );
};
