import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, UserPlus, X } from 'lucide-react';
import type { Paket, Pelanggan, Transaksi } from '../../types/laundry';
import { formatDateShort, formatRupiah, hitungTotalHarga, validateIndonesianPhone } from '../../utils/format';

interface KasirTransaksiBaruPageProps {
  pelangganList: Pelanggan[];
  paketList: Paket[];
  preselectedPelangganId?: number | null;
  onQuickAddPelanggan: (data: { nama: string; noHp: string; alamat: string }) => {
    pelanggan?: Pelanggan;
    error?: string;
  };
  onSubmitTransaksi: (data: {
    pelangganId: number;
    paketId: number;
    berat: number;
    jumlahBayar: number;
    catatan: string | null;
  }) => { transaksi?: Transaksi; error?: string };
}

export function KasirTransaksiBaruPage({
  pelangganList,
  paketList,
  preselectedPelangganId,
  onQuickAddPelanggan,
  onSubmitTransaksi,
}: KasirTransaksiBaruPageProps) {
  const activePelanggan = useMemo(
    () => pelangganList.filter((p) => !p.deletedAt).sort((a, b) => a.nama.localeCompare(b.nama)),
    [pelangganList]
  );
  const activePaket = useMemo(
    () => paketList.filter((p) => !p.deletedAt).sort((a, b) => a.durasiHari - b.durasiHari),
    [paketList]
  );

  const [pelangganId, setPelangganId] = useState<string>(
    preselectedPelangganId ? String(preselectedPelangganId) : ''
  );
  const [paketId, setPaketId] = useState<number>(activePaket[0]?.id ?? 0);
  const [berat, setBerat] = useState<string>('2.0');
  const [jumlahBayar, setJumlahBayar] = useState<string>('');
  const [catatan, setCatatan] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  // Modal Tambah Pelanggan Cepat
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [qpNama, setQpNama] = useState('');
  const [qpHp, setQpHp] = useState('');
  const [qpAlamat, setQpAlamat] = useState('');
  const [qpError, setQpError] = useState<string | null>(null);

  const selectedPaket = activePaket.find((p) => p.id === paketId) ?? activePaket[0];
  const beratNum = Math.max(0, parseFloat(berat) || 0);
  const hargaPerKg = selectedPaket?.hargaPerKg ?? 0;
  const totalHarga = hitungTotalHarga(beratNum, hargaPerKg);
  const bayarNum = parseFloat(jumlahBayar) || 0;
  const kembalian = Math.max(0, bayarNum - totalHarga);

  const estimasiSelesai = useMemo(() => {
    if (!selectedPaket) return '-';
    const d = new Date();
    d.setDate(d.getDate() + selectedPaket.durasiHari);
    return formatDateShort(d.toISOString());
  }, [selectedPaket]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!pelangganId) {
      setFormError('Silakan pilih pelanggan terlebih dahulu.');
      return;
    }
    if (!selectedPaket) {
      setFormError('Paket laundry tidak tersedia.');
      return;
    }
    if (Number.isNaN(beratNum) || beratNum < 0.1) {
      setFormError('Berat timbangan minimal adalah 0.1 kg.');
      return;
    }
    if (bayarNum < totalHarga) {
      setFormError(`Uang diterima kurang dari total tagihan (${formatRupiah(totalHarga)}).`);
      return;
    }

    const res = onSubmitTransaksi({
      pelangganId: Number(pelangganId),
      paketId: selectedPaket.id,
      berat: beratNum,
      jumlahBayar: bayarNum,
      catatan: catatan.trim() || null,
    });

    if (res.error) {
      setFormError(res.error);
      return;
    }

    setBerat('1.0');
    setJumlahBayar('');
    setCatatan('');
  };

  const handleQuickSave = (e: FormEvent) => {
    e.preventDefault();
    setQpError(null);

    if (!qpNama.trim() || !qpAlamat.trim()) {
      setQpError('Nama dan alamat wajib diisi.');
      return;
    }
    if (!validateIndonesianPhone(qpHp)) {
      setQpError('Nomor HP harus format Indonesia (08xxxxxxxxxx, 10–15 digit).');
      return;
    }

    const res = onQuickAddPelanggan({
      nama: qpNama.trim(),
      noHp: qpHp.trim(),
      alamat: qpAlamat.trim(),
    });

    if (res.error) {
      setQpError(res.error);
      return;
    }

    if (res.pelanggan) {
      setPelangganId(String(res.pelanggan.id));
    }
    setQpNama('');
    setQpHp('');
    setQpAlamat('');
    setQuickModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[18px] font-bold">Transaksi Baru</h2>
        <p className="text-[13px] opacity-70">Pelanggan membayar langsung di awal saat cucian diterima</p>
      </div>

      {formError && (
        <div className="px-4 py-2.5 rounded-[12px] bg-[#FF453A]/15 border border-[#FF453A]/30 text-[#FF453A] text-[13px] font-medium">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 mac-glass-card p-4 sm:p-5 space-y-4">
          {/* Pelanggan */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="trx-pelanggan" className="text-[13px] font-semibold">
                Pelanggan
              </label>
              <button
                type="button"
                onClick={() => setQuickModalOpen(true)}
                className="btn-mac-secondary px-3 py-1 text-[12px] inline-flex items-center gap-1 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Tambah Cepat
              </button>
            </div>
            <select
              id="trx-pelanggan"
              value={pelangganId}
              onChange={(e) => setPelangganId(e.target.value)}
              className="mac-input w-full px-3 py-2.5 text-[13.5px]"
              required
            >
              <option value="">-- Pilih Pelanggan --</option>
              {activePelanggan.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama} ({p.noHp})
                </option>
              ))}
            </select>
          </div>

          {/* Segmented Control Paket */}
          <div>
            <div className="text-[13px] font-semibold mb-1.5">Pilih Paket Kiloan</div>
            <div
              role="radiogroup"
              aria-label="Pilih Paket Laundry"
              className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1.5 rounded-[13px] bg-black/8 dark:bg-white/8 border border-black/10 dark:border-white/10"
            >
              {activePaket.map((p) => {
                const selected = selectedPaket?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPaketId(p.id)}
                    className={`px-3 py-2.5 rounded-[9px] text-center transition-all cursor-pointer ${
                      selected
                        ? 'mac-glass-strong text-[#007AFF] dark:text-[#0A84FF] shadow-sm'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="font-semibold text-[13px]">{p.namaPaket}</div>
                    <div className="text-[12px] opacity-75 tabular-nums">{formatRupiah(p.hargaPerKg)}/kg</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Berat & Jumlah Bayar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="trx-berat" className="block text-[13px] font-semibold mb-1.5">
                Berat Timbangan (kg)
              </label>
              <input
                id="trx-berat"
                type="number"
                step="0.1"
                min="0.1"
                value={berat}
                onChange={(e) => setBerat(e.target.value)}
                className="mac-input w-full px-3 py-2.5 text-[14px] tabular-nums"
                required
              />
            </div>

            <div>
              <label htmlFor="trx-bayar" className="block text-[13px] font-semibold mb-1.5">
                Uang Diterima (Rp)
              </label>
              <input
                id="trx-bayar"
                type="number"
                step="500"
                min="0"
                value={jumlahBayar}
                onChange={(e) => setJumlahBayar(e.target.value)}
                placeholder={String(totalHarga)}
                className="mac-input w-full px-3 py-2.5 text-[14px] tabular-nums"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="trx-catatan" className="block text-[13px] font-semibold mb-1.5">
              Catatan Cucian (Opsional)
            </label>
            <textarea
              id="trx-catatan"
              rows={2}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: Pisahkan pakaian putih, jangan disetrika terlalu panas"
              className="mac-input w-full px-3 py-2 text-[13.5px]"
            />
          </div>
        </div>

        {/* Ringkasan Pembayaran */}
        <div className="lg:col-span-5 mac-glass-card p-4 sm:p-5 space-y-3">
          <h3 className="text-[15px] font-bold">Ringkasan Pembayaran</h3>

          <div className="space-y-2 text-[13.5px] tabular-nums">
            <div className="flex justify-between">
              <span className="opacity-70">Harga / Kg</span>
              <span className="font-medium">{formatRupiah(hargaPerKg)}</span>
            </div>
            <div className="flex justify-between">
              <span className="opacity-70">Berat Cucian</span>
              <span className="font-medium">{beratNum.toFixed(2)} kg</span>
            </div>
            <div className="flex justify-between">
              <span className="opacity-70">Estimasi Selesai</span>
              <span className="font-medium">{estimasiSelesai}</span>
            </div>
          </div>

          <div className="border-t border-black/10 dark:border-white/10 pt-3 space-y-2 tabular-nums">
            <div className="flex justify-between items-center">
              <span className="font-semibold">Total Tagihan</span>
              <span className="text-[24px] font-bold text-[#007AFF] dark:text-[#0A84FF]">
                {formatRupiah(totalHarga)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="opacity-70">Kembalian</span>
              <span className="text-[17px] font-semibold">{formatRupiah(kembalian)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setJumlahBayar(String(totalHarga))}
              className="btn-mac-secondary px-3 py-1.5 text-[12px] font-medium cursor-pointer"
            >
              Uang Pas
            </button>
            {[20000, 50000, 100000].map((nom) => (
              <button
                key={nom}
                type="button"
                onClick={() => setJumlahBayar(String(nom))}
                className="btn-mac-secondary px-3 py-1.5 text-[12px] font-medium cursor-pointer tabular-nums"
              >
                Rp{(nom / 1000).toLocaleString('id-ID')}rb
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="btn-mac-primary w-full py-2.5 px-4 text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            Simpan &amp; Cetak Nota
          </button>
        </div>
      </form>

      {/* Modal Tambah Cepat Pelanggan */}
      {quickModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/30 backdrop-blur-[2px]">
          <div className="mac-glass-strong rounded-[16px] w-full max-w-[420px] p-5">
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="text-[16px] font-bold">Tambah Pelanggan Cepat</h3>
              <button type="button" onClick={() => setQuickModalOpen(false)} className="p-1 opacity-70 hover:opacity-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {qpError && (
              <div className="mb-3 px-3 py-2 rounded-[10px] bg-[#FF453A]/15 text-[#FF453A] text-[12.5px] font-medium">
                {qpError}
              </div>
            )}

            <form onSubmit={handleQuickSave} className="space-y-3">
              <div>
                <label className="block text-[12px] font-semibold mb-1">Nama</label>
                <input
                  type="text"
                  value={qpNama}
                  onChange={(e) => setQpNama(e.target.value)}
                  className="mac-input w-full px-3 py-2 text-[13.5px]"
                  required
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">No. HP</label>
                <input
                  type="text"
                  value={qpHp}
                  onChange={(e) => setQpHp(e.target.value)}
                  placeholder="081234567890"
                  className="mac-input w-full px-3 py-2 text-[13.5px] font-mono-data"
                  required
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Alamat</label>
                <textarea
                  rows={2}
                  value={qpAlamat}
                  onChange={(e) => setQpAlamat(e.target.value)}
                  className="mac-input w-full px-3 py-2 text-[13.5px]"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setQuickModalOpen(false)} className="btn-mac-secondary px-4 py-2 text-[13px] cursor-pointer">
                  Batal
                </button>
                <button type="submit" className="btn-mac-primary px-4 py-2 text-[13px] font-medium cursor-pointer">
                  Simpan &amp; Pilih
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
