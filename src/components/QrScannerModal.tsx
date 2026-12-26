import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CheckCircle2, QrCode, X, Sparkles } from 'lucide-react';
import { TABLES } from '../data/menu';

interface QrScannerModalProps {
  currentTable: string | null;
  onSelectTable: (tableLabel: string) => void;
  onClose: () => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  currentTable,
  onSelectTable,
  onClose,
}) => {
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // Ignore stop errors
      }
    }
    setScanning(false);
  };

  const startScanner = async () => {
    setCameraError(null);
    try {
      const html5QrCode = new Html5Qrcode('qr-reader');
      scannerRef.current = html5QrCode;
      setScanning(true);

      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          const matched = TABLES.find(
            (t) =>
              decodedText.toUpperCase().includes(t.code) ||
              decodedText.toLowerCase().includes(t.label.toLowerCase())
          );
          const tableLabel = matched ? matched.label : `Meja (${decodedText})`;
          stopScanner();
          onSelectTable(tableLabel);
          onClose();
        },
        () => {
          // Ignore per-frame scan misses
        }
      );
    } catch {
      setScanning(false);
      setCameraError(
        'Kamera tidak tersedia atau izin ditolak. Gunakan simulasi QR meja di bawah.'
      );
    }
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    const matched = TABLES.find(
      (t) => t.code.toLowerCase() === manualCode.trim().toLowerCase()
    );
    onSelectTable(matched ? matched.label : `Meja ${manualCode.trim()}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#f8f5ee] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#1b4332] text-white flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-[#1f2421]">Scan QR Meja</h2>
              <p className="text-xs text-stone-500">
                Arahkan kamera ke QR Code di meja Anda
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopScanner();
              onClose();
            }}
            className="p-2 rounded-full bg-stone-200/70 text-stone-700 hover:bg-stone-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Viewfinder */}
        <div className="relative rounded-2xl overflow-hidden bg-stone-900 mb-4 border-2 border-[#1b4332]/20">
          <div id="qr-reader" className="w-full min-h-[220px]" />
          {!scanning && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-stone-900/90 text-white">
              <Camera className="w-10 h-10 text-emerald-400 mb-2" />
              <p className="text-sm font-medium mb-3">
                Aktifkan kamera untuk scan QR meja
              </p>
              <button
                onClick={startScanner}
                className="px-5 py-2.5 rounded-xl bg-[#1b4332] hover:bg-[#2d6a4f] text-white text-sm font-semibold transition"
              >
                Buka Kamera QR
              </button>
              {cameraError && (
                <p className="text-xs text-amber-300 mt-3 max-w-xs">
                  {cameraError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Quick Simulation for Demo */}
        <div className="mb-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1b4332] uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Simulasi Scan QR Meja (Demo)</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {TABLES.map((table) => {
              const isSelected = currentTable === table.label;
              return (
                <button
                  key={table.code}
                  onClick={() => {
                    stopScanner();
                    onSelectTable(table.label);
                    onClose();
                  }}
                  className={`flex items-center justify-between p-3 rounded-xl border text-left transition ${
                    isSelected
                      ? 'bg-[#1b4332] text-white border-[#1b4332]'
                      : 'bg-white text-stone-800 border-stone-200 hover:border-[#1b4332]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">{table.label}</div>
                    <div
                      className={`text-[10px] ${
                        isSelected ? 'text-emerald-200' : 'text-stone-400'
                      }`}
                    >
                      {table.area}
                    </div>
                  </div>
                  {isSelected && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Manual Code Input */}
        <form onSubmit={handleManualSubmit} className="flex gap-2">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Atau ketik kode meja (mis. MEJA-01)"
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:border-[#1b4332]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-stone-800 text-white text-sm font-semibold hover:bg-stone-700"
          >
            Pilih
          </button>
        </form>
      </div>
    </div>
  );
};
