import { ArrowRight, Printer, Trash2, X } from 'lucide-react';
import type { LaundryStatus, Paket, Pelanggan, Transaksi, UserAccount } from '../types/laundry';
import { formatDateTime, formatRupiah, getNextAllowedStatus, STATUS_LABELS } from '../utils/format';
import { StatusBadge } from './StatusBadge';

interface TransaksiDetailModalProps {
  transaksi: Transaksi | null;
  currentUser: UserAccount;
  pelanggan?: Pelanggan;
  paket?: Paket;
  kasir?: UserAccount;
  onClose: () => void;
  onUpdateStatus: (transaksiId: number, nextStatus: LaundryStatus) => void;
  onPrintNota: (trx: Transaksi) => void;
  onDeleteTransaksi: (transaksiId: number) => void;
}

export function TransaksiDetailModal({
  transaksi,
  currentUser,
  pelanggan,
  paket,
  kasir,
  onClose,
  onUpdateStatus,
  onPrintNota,
  onDeleteTransaksi,
}: TransaksiDetailModalProps) {
  if (!transaksi) return null;

  const isKasirOwner = currentUser.role === 'kasir' && transaksi.userId === currentUser.id;
  const nextStatus = isKasirOwner ? getNextAllowedStatus(transaksi.status) : null;
  const kembalian = Math.max(0, transaksi.jumlahBayar - transaksi.totalHarga);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/35 backdrop-blur-[2px] no-print">
      <div className="mac-glass-strong rounded-[16px] w-full max-w-[540px] p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="font-mono-data text-[16px] font-bold">{transaksi.kodeTransaksi}</div>
            <div className="text-[12.5px] opacity-70 mt-0.5">Detail Transaksi Laundry</div>
          </div>
          <button type="button" onClick={onClose} className="p-1 opacity-70 hover:opacity-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between mb-4">
          <StatusBadge status={transaksi.status} />
          {nextStatus && (
            <button
              type="button"
              onClick={() => onUpdateStatus(transaksi.id, nextStatus)}
              className="btn-mac-primary px-3.5 py-1.5 text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Ubah Status ke {STATUS_LABELS[nextStatus]}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 text-[13px] mb-4">
          <div>
            <div className="text-[11.5px] opacity-65">Pelanggan</div>
            <div className="font-semibold">{pelanggan?.nama ?? '-'}</div>
            <div className="text-[12px] opacity-75 font-mono-data">{pelanggan?.noHp ?? '-'}</div>
          </div>
          <div>
            <div className="text-[11.5px] opacity-65">Kasir Bertugas</div>
            <div className="font-semibold">{kasir?.name ?? '-'}</div>
          </div>
          <div>
            <div className="text-[11.5px] opacity-65">Tanggal Masuk</div>
            <div className="tabular-nums">{formatDateTime(transaksi.tanggalMasuk)}</div>
          </div>
          <div>
            <div className="text-[11.5px] opacity-65">Estimasi Selesai</div>
            <div className="tabular-nums">{formatDateTime(transaksi.tanggalSelesai)}</div>
          </div>
        </div>

        <div className="rounded-[12px] p-3.5 bg-white/40 dark:bg-white/5 border border-black/10 dark:border-white/10 space-y-1.5 text-[13px] mb-4 tabular-nums">
          <div className="flex justify-between">
            <span>Paket</span>
            <span className="font-semibold">{paket?.namaPaket ?? '-'}</span>
          </div>
          <div className="flex justify-between">
            <span>Berat × Harga Snapshot</span>
            <span>
              {transaksi.berat} kg × {formatRupiah(transaksi.hargaPerKg)}
            </span>
          </div>
          <div className="flex justify-between text-[16px] font-bold pt-1 border-t border-black/10 dark:border-white/10">
            <span>Total Harga</span>
            <span>{formatRupiah(transaksi.totalHarga)}</span>
          </div>
          <div className="flex justify-between text-[12.5px] opacity-75">
            <span>Dibayar / Kembalian</span>
            <span>
              {formatRupiah(transaksi.jumlahBayar)} / {formatRupiah(kembalian)}
            </span>
          </div>
          {transaksi.catatan && (
            <div className="pt-2 border-t border-black/10 dark:border-white/10 text-[12.5px]">
              <strong>Catatan:</strong> {transaksi.catatan}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          {isKasirOwner ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onPrintNota(transaksi);
              }}
              className="btn-mac-primary px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak Nota 80mm
            </button>
          ) : currentUser.role === 'admin' ? (
            <button
              type="button"
              onClick={() => {
                onDeleteTransaksi(transaksi.id);
                onClose();
              }}
              className="btn-mac-danger px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Hapus Transaksi
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onClose}
            className="btn-mac-secondary px-4 py-2 text-[13px] cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
