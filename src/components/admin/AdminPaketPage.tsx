import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import type { Paket, Transaksi } from '../../types/laundry';
import { formatRupiah } from '../../utils/format';
import { ConfirmDialog } from '../ConfirmDialog';

interface AdminPaketPageProps {
  paketList: Paket[];
  transaksiList: Transaksi[];
  onSavePaket: (data: { id?: number; namaPaket: string; durasiHari: number; hargaPerKg: number }) => void;
  onDeletePaket: (paketId: number) => void;
}

export function AdminPaketPage({
  paketList,
  transaksiList,
  onSavePaket,
  onDeletePaket,
}: AdminPaketPageProps) {
  const activePaket = paketList.filter((p) => !p.deletedAt).sort((a, b) => a.durasiHari - b.durasiHari);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Paket | null>(null);
  const [namaPaket, setNamaPaket] = useState('');
  const [durasiHari, setDurasiHari] = useState('2');
  const [hargaPerKg, setHargaPerKg] = useState('8000');
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Paket | null>(null);

  const openCreate = () => {
    setEditing(null);
    setNamaPaket('');
    setDurasiHari('2');
    setHargaPerKg('8000');
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (p: Paket) => {
    setEditing(p);
    setNamaPaket(p.namaPaket);
    setDurasiHari(String(p.durasiHari));
    setHargaPerKg(String(p.hargaPerKg));
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const durasi = parseInt(durasiHari, 10);
    const harga = parseFloat(hargaPerKg);

    if (!namaPaket.trim()) {
      setError('Nama paket wajib diisi.');
      return;
    }
    if (Number.isNaN(durasi) || durasi < 1 || durasi > 30) {
      setError('Durasi harus antara 1 sampai 30 hari.');
      return;
    }
    if (Number.isNaN(harga) || harga < 500) {
      setError('Harga per kg minimal Rp500.');
      return;
    }

    onSavePaket({
      id: editing?.id,
      namaPaket: namaPaket.trim(),
      durasiHari: durasi,
      hargaPerKg: harga,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold">Kelola Paket Laundry</h2>
          <p className="text-[13px] opacity-70">Tarif per kilogram yang digunakan kasir saat transaksi baru</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-mac-primary px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Paket
        </button>
      </div>

      <div className="mac-glass-card p-4 sm:p-5">
        <div className="overflow-x-auto rounded-[12px] border border-black/10 dark:border-white/10">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-white/60 dark:bg-white/5 text-[11.5px] uppercase tracking-wider opacity-75">
                <th className="py-2.5 px-3.5">Nama Paket</th>
                <th className="py-2.5 px-3.5">Durasi</th>
                <th className="py-2.5 px-3.5">Harga / Kg</th>
                <th className="py-2.5 px-3.5">Dipakai</th>
                <th className="py-2.5 px-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {activePaket.map((p) => {
                const count = transaksiList.filter((t) => t.paketId === p.id).length;
                return (
                  <tr key={p.id} className="border-t border-black/8 dark:border-white/8 hover:bg-[#007AFF]/10">
                    <td className="py-3 px-3.5 font-semibold">{p.namaPaket}</td>
                    <td className="py-3 px-3.5 tabular-nums">{p.durasiHari} Hari</td>
                    <td className="py-3 px-3.5 font-semibold tabular-nums">{formatRupiah(p.hargaPerKg)}</td>
                    <td className="py-3 px-3.5 tabular-nums">{count} transaksi</td>
                    <td className="py-3 px-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="btn-mac-secondary px-3 py-1 text-[12px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(p)}
                        className="btn-mac-danger px-2.5 py-1 text-[12px] inline-flex items-center cursor-pointer"
                        title="Hapus Paket"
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

      {/* Modal Sheet Tambah / Edit Paket */}
      {modalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/30 backdrop-blur-[2px]">
          <div className="mac-glass-strong rounded-[16px] w-full max-w-[440px] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-bold">{editing ? 'Edit Paket Laundry' : 'Tambah Paket Laundry'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 opacity-70 hover:opacity-100 cursor-pointer">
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
                <label className="block text-[12.5px] font-semibold mb-1">Nama Paket</label>
                <input
                  type="text"
                  value={namaPaket}
                  onChange={(e) => setNamaPaket(e.target.value)}
                  placeholder="Contoh: 1 Hari (Kilat)"
                  className="mac-input w-full px-3 py-2 text-[13.5px]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-semibold mb-1">Durasi (Hari)</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={durasiHari}
                    onChange={(e) => setDurasiHari(e.target.value)}
                    className="mac-input w-full px-3 py-2 text-[13.5px] tabular-nums"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold mb-1">Harga / Kg (Rp)</label>
                  <input
                    type="number"
                    min="500"
                    step="500"
                    value={hargaPerKg}
                    onChange={(e) => setHargaPerKg(e.target.value)}
                    className="mac-input w-full px-3 py-2 text-[13.5px] tabular-nums"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-mac-secondary px-4 py-2 text-[13px] cursor-pointer">
                  Batal
                </button>
                <button type="submit" className="btn-mac-primary px-4 py-2 text-[13px] font-medium cursor-pointer">
                  Simpan Paket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Hapus Paket?"
        message={`Paket "${confirmDelete?.namaPaket}" akan di-soft-delete. Riwayat transaksi lama tetap utuh.`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            onDeletePaket(confirmDelete.id);
            setConfirmDelete(null);
          }
        }}
      />
    </div>
  );
}
