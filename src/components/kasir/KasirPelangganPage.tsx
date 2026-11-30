import { useMemo, useState, type FormEvent } from 'react';
import { History, Pencil, Search, Trash2, X } from 'lucide-react';
import type { Paket, Pelanggan, Transaksi } from '../../types/laundry';
import { formatDateTime, formatRupiah, validateIndonesianPhone } from '../../utils/format';
import { ConfirmDialog } from '../ConfirmDialog';
import { StatusBadge } from '../StatusBadge';

interface KasirPelangganPageProps {
  currentUserId: number;
  pelangganList: Pelanggan[];
  transaksiList: Transaksi[];
  paketList: Paket[];
  initialSelectedPelangganId?: number | null;
  onSavePelanggan: (data: { id?: number; nama: string; noHp: string; alamat: string }) => string | null;
  onDeletePelanggan: (id: number) => void;
  onCreateTransaksiFor: (pelangganId: number) => void;
}

export function KasirPelangganPage({
  currentUserId,
  pelangganList,
  transaksiList,
  paketList,
  initialSelectedPelangganId,
  onSavePelanggan,
  onDeletePelanggan,
  onCreateTransaksiFor,
}: KasirPelangganPageProps) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Pelanggan | null>(null);
  const [nama, setNama] = useState('');
  const [noHp, setNoHp] = useState('');
  const [alamat, setAlamat] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [historyTarget, setHistoryTarget] = useState<Pelanggan | null>(() =>
    initialSelectedPelangganId
      ? pelangganList.find((p) => p.id === initialSelectedPelangganId) ?? null
      : null
  );
  const [confirmDelete, setConfirmDelete] = useState<Pelanggan | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pelangganList
      .filter((p) => !p.deletedAt)
      .filter((p) => !q || p.nama.toLowerCase().includes(q) || p.noHp.includes(q));
  }, [pelangganList, search]);

  const openEdit = (p: Pelanggan) => {
    setEditing(p);
    setNama(p.nama);
    setNoHp(p.noHp);
    setAlamat(p.alamat);
    setError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError(null);

    if (!nama.trim() || !alamat.trim()) {
      setError('Nama dan alamat pelanggan wajib diisi.');
      return;
    }

    if (!validateIndonesianPhone(noHp)) {
      setError('Format nomor HP harus diawali 08 dan terdiri dari 10–15 digit angka.');
      return;
    }

    const errMsg = onSavePelanggan({
      id: editing.id,
      nama: nama.trim(),
      noHp: noHp.trim(),
      alamat: alamat.trim(),
    });

    if (errMsg) {
      setError(errMsg);
      return;
    }

    setEditing(null);
  };

  const historyList = useMemo(() => {
    if (!historyTarget) return [];
    return transaksiList
      .filter((t) => t.pelangganId === historyTarget.id && t.userId === currentUserId)
      .sort((a, b) => new Date(b.tanggalMasuk).getTime() - new Date(a.tanggalMasuk).getTime());
  }, [historyTarget, transaksiList, currentUserId]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[18px] font-bold">Data Pelanggan</h2>
        <p className="text-[13px] opacity-70">Daftar pelanggan dan riwayat transaksi (penambahan pelanggan baru dilakukan melalui Transaksi Baru)</p>
      </div>

      <div className="mac-glass-card p-3.5">
        <div className="relative">
          <Search className="w-4 h-4 opacity-50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau nomor HP pelanggan..."
            className="mac-input w-full pl-9 pr-3 py-2 text-[13px]"
          />
        </div>
      </div>

      <div className="mac-glass-card p-4 sm:p-5">
        <div className="overflow-x-auto rounded-[12px] border border-black/10 dark:border-white/10">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-white/60 dark:bg-white/5 text-[11.5px] uppercase tracking-wider opacity-75">
                <th className="py-2.5 px-3.5">Nama</th>
                <th className="py-2.5 px-3.5">No. HP</th>
                <th className="py-2.5 px-3.5">Alamat</th>
                <th className="py-2.5 px-3.5">Order</th>
                <th className="py-2.5 px-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const count = transaksiList.filter((t) => t.pelangganId === p.id).length;
                return (
                  <tr key={p.id} className="border-t border-black/8 dark:border-white/8 hover:bg-[#007AFF]/10">
                    <td className="py-2.5 px-3.5 font-semibold">{p.nama}</td>
                    <td className="py-2.5 px-3.5 font-mono-data">{p.noHp}</td>
                    <td className="py-2.5 px-3.5 opacity-75 max-w-[260px] truncate">{p.alamat}</td>
                    <td className="py-2.5 px-3.5 tabular-nums">{count}x</td>
                    <td className="py-2.5 px-3.5 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setHistoryTarget(p)}
                        className="btn-mac-secondary px-2.5 py-1 text-[12px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <History className="w-3.5 h-3.5" />
                        Riwayat
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="btn-mac-secondary px-2.5 py-1 text-[12px] inline-flex items-center cursor-pointer"
                        title="Edit Pelanggan"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(p)}
                        className="btn-mac-danger px-2.5 py-1 text-[12px] inline-flex items-center cursor-pointer"
                        title="Hapus Pelanggan"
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
      </div>

      {/* Modal Edit Pelanggan */}
      {editing && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/30 backdrop-blur-[2px]">
          <div className="mac-glass-strong rounded-[16px] w-full max-w-[440px] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-bold">Edit Pelanggan</h3>
              <button type="button" onClick={() => setEditing(null)} className="p-1 opacity-70 hover:opacity-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="mb-3 px-3 py-2 rounded-[10px] bg-[#FF453A]/15 text-[#FF453A] text-[12.5px] font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[12.5px] font-semibold mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="mac-input w-full px-3 py-2 text-[13.5px]"
                  required
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold mb-1">Nomor HP (Format Indonesia)</label>
                <input
                  type="text"
                  value={noHp}
                  onChange={(e) => setNoHp(e.target.value)}
                  placeholder="081234567890"
                  className="mac-input w-full px-3 py-2 text-[13.5px] font-mono-data"
                  required
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold mb-1">Alamat</label>
                <textarea
                  rows={3}
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  className="mac-input w-full px-3 py-2 text-[13.5px]"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="btn-mac-secondary px-4 py-2 text-[13px] cursor-pointer">
                  Batal
                </button>
                <button type="submit" className="btn-mac-primary px-4 py-2 text-[13px] font-medium cursor-pointer">
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Riwayat Transaksi Pelanggan */}
      {historyTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/30 backdrop-blur-[2px]">
          <div className="mac-glass-strong rounded-[16px] w-full max-w-[640px] p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-[16px] font-bold">{historyTarget.nama}</h3>
                <p className="text-[12.5px] opacity-70">
                  {historyTarget.noHp} · {historyTarget.alamat}
                </p>
              </div>
              <button type="button" onClick={() => setHistoryTarget(null)} className="p-1 opacity-70 hover:opacity-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto max-h-[300px] rounded-[12px] border border-black/10 dark:border-white/10 mb-4">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="bg-white/60 dark:bg-white/5 text-[11px] uppercase opacity-75">
                    <th className="py-2 px-3">Kode</th>
                    <th className="py-2 px-3">Tanggal</th>
                    <th className="py-2 px-3">Paket</th>
                    <th className="py-2 px-3 text-right">Total</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {historyList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-6 opacity-65">
                        Belum ada transaksi yang Anda tangani untuk pelanggan ini.
                      </td>
                    </tr>
                  ) : (
                    historyList.map((trx) => {
                      const paket = paketList.find((pk) => pk.id === trx.paketId);
                      return (
                        <tr key={trx.id} className="border-t border-black/8 dark:border-white/8">
                          <td className="py-2 px-3 font-mono-data font-semibold">{trx.kodeTransaksi}</td>
                          <td className="py-2 px-3 tabular-nums">{formatDateTime(trx.tanggalMasuk)}</td>
                          <td className="py-2 px-3">
                            {paket?.namaPaket ?? '-'} ({trx.berat} kg)
                          </td>
                          <td className="py-2 px-3 text-right font-semibold tabular-nums">
                            {formatRupiah(trx.totalHarga)}
                          </td>
                          <td className="py-2 px-3">
                            <StatusBadge status={trx.status} />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => {
                  const id = historyTarget.id;
                  setHistoryTarget(null);
                  onCreateTransaksiFor(id);
                }}
                className="btn-mac-primary px-4 py-2 text-[13px] font-medium cursor-pointer"
              >
                + Transaksi Baru untuk Pelanggan Ini
              </button>
              <button
                type="button"
                onClick={() => setHistoryTarget(null)}
                className="btn-mac-secondary px-4 py-2 text-[13px] cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Hapus Pelanggan?"
        message={`Data pelanggan "${confirmDelete?.nama}" akan dihapus.`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            onDeletePelanggan(confirmDelete.id);
            setConfirmDelete(null);
          }
        }}
      />
    </div>
  );
}
