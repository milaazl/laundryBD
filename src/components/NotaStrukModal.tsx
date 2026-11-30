import { Printer, X } from 'lucide-react';
import type { Paket, Pelanggan, Transaksi, UserAccount } from '../types/laundry';
import { formatDateShort, formatDateTime, formatRupiah } from '../utils/format';

interface NotaStrukModalProps {
  transaksi: Transaksi | null;
  pelanggan?: Pelanggan;
  paket?: Paket;
  kasir?: UserAccount;
  onClose: () => void;
}

export function NotaStrukModal({
  transaksi,
  pelanggan,
  paket,
  kasir,
  onClose,
}: NotaStrukModalProps) {
  if (!transaksi) return null;

  const kembalian = Math.max(0, transaksi.jumlahBayar - transaksi.totalHarga);

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[3px]">
      <div className="mac-glass-strong rounded-[16px] w-full max-w-[380px] overflow-hidden print-only-sheet">
        <div className="flex items-center justify-between px-4 py-3 border-b border-black/10 dark:border-white/10 no-print">
          <span className="font-semibold text-[13.5px]">Preview Struk Thermal 80mm</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-mac-primary px-3 py-1.5 text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Nota
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg opacity-70 hover:opacity-100 cursor-pointer"
              aria-label="Tutup preview nota"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Konten Struk Hitam-Putih 80mm */}
        <div className="p-5 flex justify-center bg-neutral-100 dark:bg-neutral-900/60 print:bg-white print:p-0">
          <div className="w-[74mm] bg-white text-black p-4 rounded-lg shadow-sm print:shadow-none print:rounded-none font-mono text-[11.5px] leading-relaxed">
            <div className="text-center mb-2">
              <div className="font-bold text-[15px] tracking-tight">LAUNDRYMATE</div>
              <div className="text-[11px]">Sistem Laundry Kiloan</div>
            </div>

            <div className="border-t border-dashed border-black my-2" />

            <div className="space-y-0.5 tabular-nums">
              <div className="flex justify-between">
                <span>Kode</span>
                <span className="font-bold">{transaksi.kodeTransaksi}</span>
              </div>
              <div className="flex justify-between">
                <span>Masuk</span>
                <span>{formatDateTime(transaksi.tanggalMasuk)}</span>
              </div>
              <div className="flex justify-between">
                <span>Selesai</span>
                <span>{formatDateShort(transaksi.tanggalSelesai)}</span>
              </div>
              <div className="flex justify-between">
                <span>Kasir</span>
                <span>{kasir?.name ?? '-'}</span>
              </div>
              <div className="flex justify-between">
                <span>Pelanggan</span>
                <span>{pelanggan?.nama ?? '-'}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-black my-2" />

            <div className="font-bold">{paket?.namaPaket ?? '-'}</div>
            <div className="flex justify-between tabular-nums">
              <span>
                {transaksi.berat} kg × {formatRupiah(transaksi.hargaPerKg)}
              </span>
              <span>{formatRupiah(transaksi.totalHarga)}</span>
            </div>

            <div className="border-t border-dashed border-black my-2" />

            <div className="space-y-0.5 tabular-nums">
              <div className="flex justify-between font-bold text-[12.5px]">
                <span>TOTAL</span>
                <span>{formatRupiah(transaksi.totalHarga)}</span>
              </div>
              <div className="flex justify-between">
                <span>BAYAR (LUNAS)</span>
                <span>{formatRupiah(transaksi.jumlahBayar)}</span>
              </div>
              <div className="flex justify-between">
                <span>KEMBALIAN</span>
                <span>{formatRupiah(kembalian)}</span>
              </div>
            </div>

            {transaksi.catatan && (
              <>
                <div className="border-t border-dashed border-black my-2" />
                <div>Catatan: {transaksi.catatan}</div>
              </>
            )}

            <div className="border-t border-dashed border-black my-2.5" />
            <div className="text-center text-[10.5px]">
              Terima kasih telah mempercayakan cucian Anda kepada LaundryMate!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
