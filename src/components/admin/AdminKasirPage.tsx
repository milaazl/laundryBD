import { useState, type FormEvent } from 'react';
import { Pencil, Trash2, UserPlus, X } from 'lucide-react';
import type { Transaksi, UserAccount } from '../../types/laundry';
import { ConfirmDialog } from '../ConfirmDialog';

interface AdminKasirPageProps {
  users: UserAccount[];
  currentUserId: number;
  transaksiList: Transaksi[];
  onSaveKasir: (data: {
    id?: number;
    kodeLabel: string;
    name: string;
    kode: string;
    isActive: boolean;
  }) => string | null;
  onToggleActive: (kasirId: number) => void;
  onDeleteKasir: (kasirId: number) => void;
}

export function AdminKasirPage({
  users,
  currentUserId,
  transaksiList,
  onSaveKasir,
  onToggleActive,
  onDeleteKasir,
}: AdminKasirPageProps) {
  const kasirList = users.filter((u) => u.role === 'kasir');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UserAccount | null>(null);
  const [kodeLabel, setKodeLabel] = useState('');
  const [name, setName] = useState('');
  const [kode, setKode] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<UserAccount | null>(null);

  const openCreate = () => {
    setEditing(null);
    setKodeLabel(`Kasir ${kasirList.length + 1}`);
    setName('');
    setKode('');
    setIsActive(true);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (k: UserAccount) => {
    setEditing(k);
    setKodeLabel(k.kodeLabel);
    setName(k.name);
    setKode(k.kode);
    setIsActive(k.isActive);
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!kodeLabel.trim() || !name.trim()) {
      setError('Label akun dan nama lengkap wajib diisi.');
      return;
    }

    if (!/^[0-9]{4,8}$/.test(kode.trim())) {
      setError('Kode akses harus berupa 4–8 digit angka.');
      return;
    }

    const errMsg = onSaveKasir({
      id: editing?.id,
      kodeLabel: kodeLabel.trim(),
      name: name.trim(),
      kode: kode.trim(),
      isActive,
    });

    if (errMsg) {
      setError(errMsg);
      return;
    }

    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold">Kelola Akun Kasir</h2>
          <p className="text-[13px] opacity-70">Kasir yang dinonaktifkan tidak dapat masuk ke sistem</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-mac-primary px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Kasir
        </button>
      </div>

      <div className="mac-glass-card p-4 sm:p-5">
        <div className="overflow-x-auto rounded-[12px] border border-black/10 dark:border-white/10">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-white/60 dark:bg-white/5 text-[11.5px] uppercase tracking-wider opacity-75">
                <th className="py-2.5 px-3.5">Akun</th>
                <th className="py-2.5 px-3.5">Nama</th>
                <th className="py-2.5 px-3.5">Kode Akses</th>
                <th className="py-2.5 px-3.5">Transaksi</th>
                <th className="py-2.5 px-3.5">Status Aktif</th>
                <th className="py-2.5 px-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {kasirList.map((k) => {
                const trxCount = transaksiList.filter((t) => t.userId === k.id).length;
                const isSelf = k.id === currentUserId;
                return (
                  <tr key={k.id} className="border-t border-black/8 dark:border-white/8 hover:bg-[#007AFF]/10">
                    <td className="py-3 px-3.5 font-semibold">{k.kodeLabel}</td>
                    <td className="py-3 px-3.5">{k.name}</td>
                    <td className="py-3 px-3.5 font-mono-data">{k.kode}</td>
                    <td className="py-3 px-3.5 tabular-nums">{trxCount} transaksi</td>
                    <td className="py-3 px-3.5">
                      <label className="inline-flex items-center gap-2.5 cursor-pointer">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={k.isActive}
                          disabled={isSelf}
                          onClick={() => onToggleActive(k.id)}
                          className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                            k.isActive ? 'bg-[#30D158]' : 'bg-neutral-400/50'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                              k.isActive ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                        <span className="text-[12.5px] font-medium">
                          {k.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </label>
                    </td>
                    <td className="py-3 px-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(k)}
                        className="btn-mac-secondary px-3 py-1 text-[12px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(k)}
                        className="btn-mac-danger px-2.5 py-1 text-[12px] inline-flex items-center cursor-pointer"
                        title="Hapus Akun Kasir"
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

      {/* Modal Tambah / Edit Kasir */}
      {modalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/30 backdrop-blur-[2px]">
          <div className="mac-glass-strong rounded-[16px] w-full max-w-[440px] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-bold">{editing ? 'Edit Akun Kasir' : 'Tambah Akun Kasir'}</h3>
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
                <label className="block text-[12.5px] font-semibold mb-1">Label Akun</label>
                <input
                  type="text"
                  value={kodeLabel}
                  onChange={(e) => setKodeLabel(e.target.value)}
                  placeholder="Kasir 3"
                  className="mac-input w-full px-3 py-2 text-[13.5px]"
                  required
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mac-input w-full px-3 py-2 text-[13.5px]"
                  required
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold mb-1">Kode Akses (4–8 Digit)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={kode}
                  onChange={(e) => setKode(e.target.value)}
                  placeholder="3030"
                  className="mac-input w-full px-3 py-2 text-[13.5px] font-mono-data"
                  required
                />
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded"
                />
                <span className="text-[13px] font-medium">Akun aktif dan diizinkan masuk</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-mac-secondary px-4 py-2 text-[13px] cursor-pointer">
                  Batal
                </button>
                <button type="submit" className="btn-mac-primary px-4 py-2 text-[13px] font-medium cursor-pointer">
                  Simpan Kasir
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Hapus Akun Kasir?"
        message={`Hapus akun "${confirmDelete?.name}"? Jika kasir sudah memiliki riwayat transaksi, nonaktifkan akun sebagai gantinya.`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            onDeleteKasir(confirmDelete.id);
            setConfirmDelete(null);
          }
        }}
      />
    </div>
  );
}
