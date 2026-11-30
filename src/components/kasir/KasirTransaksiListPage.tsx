import { useMemo, useState } from 'react';
import { ArrowRight, Eye, Plus, Printer, Search } from 'lucide-react';
import type { LaundryStatus, Paket, Pelanggan, Transaksi } from '../../types/laundry';
import { formatDateTime, formatRupiah, getNextAllowedStatus, STATUS_LABELS } from '../../utils/format';
import { StatusBadge } from '../StatusBadge';

interface KasirTransaksiListPageProps {
  currentUserId: number;
  transaksiList: Transaksi[];
  pelangganList: Pelanggan[];
  paketList: Paket[];
  onCreateTransaksi: () => void;
  onUpdateStatus: (transaksiId: number, nextStatus: LaundryStatus) => void;
  onSelectTransaksi: (trx: Transaksi) => void;
  onPrintNota: (trx: Transaksi) => void;
}

export function KasirTransaksiListPage({
  currentUserId,
  transaksiList,
  pelangganList,
  paketList,
  onCreateTransaksi,
  onUpdateStatus,
  onSelectTransaksi,
  onPrintNota,
}: KasirTransaksiListPageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transaksiList
      .filter((t) => t.userId === currentUserId)
      .sort((a, b) => new Date(b.tanggalMasuk).getTime() - new Date(a.tanggalMasuk).getTime())
      .filter((trx) => {
        const cust = pelangganList.find((p) => p.id === trx.pelangganId);
        if (q) {
          const matchKode = trx.kodeTransaksi.toLowerCase().includes(q);
          const matchNama = cust?.nama.toLowerCase().includes(q) ?? false;
          if (!matchKode && !matchNama) return false;
        }
        if (statusFilter && trx.status !== statusFilter) return false;
        return true;
      });
  }, [transaksiList, currentUserId, pelangganList, search, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold">Daftar Transaksi Saya</h2>
          <p className="text-[13px] opacity-70">Ubah status cucian berurutan: Diproses → Selesai → Diambil</p>
        </div>
        <button
          type="button"
          onClick={onCreateTransaksi}
          className="btn-mac-primary px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Transaksi Baru
        </button>
      </div>

      {/* Filter Bar */}
      <div className="mac-glass-card p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 opacity-50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode transaksi atau nama pelanggan..."
            className="mac-input w-full pl-9 pr-3 py-2 text-[13px]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="mac-input px-3 py-2 text-[13px]"
        >
          <option value="">Semua Status</option>
          <option value="diproses">Diproses</option>
          <option value="selesai">Selesai</option>
          <option value="diambil">Diambil</option>
        </select>
      </div>

      <div className="mac-glass-card p-4 sm:p-5">
        {filtered.length === 0 ? (
          <div className="text-center py-10 opacity-70 text-[13.5px]">
            Belum ada transaksi yang sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[480px] rounded-[12px] border border-black/10 dark:border-white/10">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead className="sticky top-0 z-10">
                <tr className="bg-[var(--mac-glass-strong)] backdrop-blur-md text-[11.5px] uppercase tracking-wider opacity-80">
                  <th className="py-2.5 px-3.5">Kode</th>
                  <th className="py-2.5 px-3.5">Pelanggan</th>
                  <th className="py-2.5 px-3.5">Paket</th>
                  <th className="py-2.5 px-3.5 text-right">Total</th>
                  <th className="py-2.5 px-3.5">Status</th>
                  <th className="py-2.5 px-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((trx) => {
                  const cust = pelangganList.find((p) => p.id === trx.pelangganId);
                  const paket = paketList.find((p) => p.id === trx.paketId);
                  const nextStatus = getNextAllowedStatus(trx.status);
                  return (
                    <tr key={trx.id} className="border-t border-black/8 dark:border-white/8 hover:bg-[#007AFF]/10">
                      <td className="py-2.5 px-3.5 font-mono-data font-semibold">
                        {trx.kodeTransaksi}
                        <div className="text-[11px] font-sans font-normal opacity-60">
                          {formatDateTime(trx.tanggalMasuk)}
                        </div>
                      </td>
                      <td className="py-2.5 px-3.5">{cust?.nama ?? '-'}</td>
                      <td className="py-2.5 px-3.5">
                        {paket?.namaPaket ?? '-'} ({trx.berat} kg)
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-semibold tabular-nums">
                        {formatRupiah(trx.totalHarga)}
                      </td>
                      <td className="py-2.5 px-3.5">
                        <StatusBadge status={trx.status} />
                      </td>
                      <td className="py-2.5 px-3.5 text-right space-x-1.5 whitespace-nowrap">
                        {nextStatus && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(trx.id, nextStatus)}
                            className="btn-mac-primary px-3 py-1 text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>Tandai {STATUS_LABELS[nextStatus]}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onPrintNota(trx)}
                          className="btn-mac-secondary px-2.5 py-1 text-[12px] inline-flex items-center cursor-pointer"
                          title="Cetak Nota 80mm"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectTransaksi(trx)}
                          className="btn-mac-secondary px-2.5 py-1 text-[12px] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
