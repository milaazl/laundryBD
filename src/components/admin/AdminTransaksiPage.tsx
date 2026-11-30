import { useMemo, useState } from 'react';
import { Eye, Search, Trash2 } from 'lucide-react';
import type { Paket, Pelanggan, Transaksi, UserAccount } from '../../types/laundry';
import { formatDateTime, formatRupiah, toDateInputKey } from '../../utils/format';
import { ConfirmDialog } from '../ConfirmDialog';
import { StatusBadge } from '../StatusBadge';

interface AdminTransaksiPageProps {
  transaksiList: Transaksi[];
  pelangganList: Pelanggan[];
  paketList: Paket[];
  users: UserAccount[];
  onSelectTransaksi: (trx: Transaksi) => void;
  onDeleteTransaksi: (transaksiId: number) => void;
}

export function AdminTransaksiPage({
  transaksiList,
  pelangganList,
  paketList,
  users,
  onSelectTransaksi,
  onDeleteTransaksi,
}: AdminTransaksiPageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [kasirFilter, setKasirFilter] = useState('');
  const [paketFilter, setPaketFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<Transaksi | null>(null);

  const kasirList = users.filter((u) => u.role === 'kasir');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...transaksiList]
      .sort((a, b) => new Date(b.tanggalMasuk).getTime() - new Date(a.tanggalMasuk).getTime())
      .filter((trx) => {
        const cust = pelangganList.find((p) => p.id === trx.pelangganId);
        if (q) {
          const matchKode = trx.kodeTransaksi.toLowerCase().includes(q);
          const matchNama = cust?.nama.toLowerCase().includes(q) ?? false;
          if (!matchKode && !matchNama) return false;
        }
        if (statusFilter && trx.status !== statusFilter) return false;
        if (kasirFilter && String(trx.userId) !== kasirFilter) return false;
        if (paketFilter && String(trx.paketId) !== paketFilter) return false;

        const key = toDateInputKey(new Date(trx.tanggalMasuk));
        if (startDate && key < startDate) return false;
        if (endDate && key > endDate) return false;

        return true;
      });
  }, [transaksiList, pelangganList, search, statusFilter, kasirFilter, paketFilter, startDate, endDate]);

  const resetFilter = () => {
    setSearch('');
    setStatusFilter('');
    setKasirFilter('');
    setPaketFilter('');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[18px] font-bold">Data Transaksi</h2>
        <p className="text-[13px] opacity-70">Monitoring seluruh transaksi &amp; pembatalan transaksi salah input</p>
      </div>

      {/* Filter Bar */}
      <div className="mac-glass-card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 opacity-50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode LM-... atau nama pelanggan"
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

          <select
            value={kasirFilter}
            onChange={(e) => setKasirFilter(e.target.value)}
            className="mac-input px-3 py-2 text-[13px]"
          >
            <option value="">Semua Kasir</option>
            {kasirList.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>

          <select
            value={paketFilter}
            onChange={(e) => setPaketFilter(e.target.value)}
            className="mac-input px-3 py-2 text-[13px]"
          >
            <option value="">Semua Paket</option>
            {paketList.map((p) => (
              <option key={p.id} value={p.id}>
                {p.namaPaket}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={resetFilter}
            className="btn-mac-secondary px-3 py-2 text-[13px] font-medium cursor-pointer"
          >
            Reset Filter
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-2.5">
          <div>
            <label className="block text-[11px] opacity-65 mb-0.5">Dari Tanggal</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mac-input w-full px-3 py-1.5 text-[12.5px]"
            />
          </div>
          <div>
            <label className="block text-[11px] opacity-65 mb-0.5">Sampai Tanggal</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mac-input w-full px-3 py-1.5 text-[12.5px]"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="mac-glass-card p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[13px] font-semibold">Menampilkan {filtered.length} transaksi</span>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-10 opacity-70 text-[13.5px]">
            Tidak ada transaksi yang cocok dengan filter Anda.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[480px] rounded-[12px] border border-black/10 dark:border-white/10">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead className="sticky top-0 z-10">
                <tr className="bg-[var(--mac-glass-strong)] backdrop-blur-md text-[11.5px] uppercase tracking-wider opacity-80">
                  <th className="py-2.5 px-3.5">Kode</th>
                  <th className="py-2.5 px-3.5">Masuk</th>
                  <th className="py-2.5 px-3.5">Pelanggan</th>
                  <th className="py-2.5 px-3.5">Paket</th>
                  <th className="py-2.5 px-3.5">Kasir</th>
                  <th className="py-2.5 px-3.5 text-right">Total</th>
                  <th className="py-2.5 px-3.5">Status</th>
                  <th className="py-2.5 px-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((trx) => {
                  const cust = pelangganList.find((p) => p.id === trx.pelangganId);
                  const paket = paketList.find((p) => p.id === trx.paketId);
                  const kasir = users.find((u) => u.id === trx.userId);
                  return (
                    <tr key={trx.id} className="border-t border-black/8 dark:border-white/8 hover:bg-[#007AFF]/10">
                      <td className="py-2.5 px-3.5 font-mono-data font-semibold">{trx.kodeTransaksi}</td>
                      <td className="py-2.5 px-3.5 text-[12px] tabular-nums">{formatDateTime(trx.tanggalMasuk)}</td>
                      <td className="py-2.5 px-3.5">{cust?.nama ?? '-'}</td>
                      <td className="py-2.5 px-3.5">
                        {paket?.namaPaket ?? '-'} ({trx.berat} kg)
                      </td>
                      <td className="py-2.5 px-3.5 opacity-80">{kasir?.name ?? '-'}</td>
                      <td className="py-2.5 px-3.5 text-right font-semibold tabular-nums">
                        {formatRupiah(trx.totalHarga)}
                      </td>
                      <td className="py-2.5 px-3.5">
                        <StatusBadge status={trx.status} />
                      </td>
                      <td className="py-2.5 px-3.5 text-right space-x-1 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectTransaksi(trx)}
                          className="btn-mac-secondary px-2.5 py-1 text-[12px] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(trx)}
                          className="btn-mac-danger px-2.5 py-1 text-[12px] inline-flex items-center cursor-pointer"
                          title="Batalkan / Hapus Transaksi"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Batalkan Transaksi?"
        message={`Transaksi ${confirmDelete?.kodeTransaksi} akan dihapus permanen. Lanjutkan?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            onDeleteTransaksi(confirmDelete.id);
            setConfirmDelete(null);
          }
        }}
      />
    </div>
  );
}
