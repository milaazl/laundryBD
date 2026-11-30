import type { Paket, Pelanggan, Transaksi, UserAccount } from '../types/laundry';
import { hitungTotalHarga } from '../utils/format';

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 1,
    kodeLabel: 'Admin',
    name: 'Admin LaundryMate',
    kode: '0000',
    role: 'admin',
    isActive: true,
    createdAt: new Date(Date.now() - 40 * 86400000).toISOString(),
  },
  {
    id: 2,
    kodeLabel: 'Kasir 1',
    name: 'Rina Kusuma',
    kode: '1010',
    role: 'kasir',
    isActive: true,
    createdAt: new Date(Date.now() - 35 * 86400000).toISOString(),
  },
  {
    id: 3,
    kodeLabel: 'Kasir 2',
    name: 'Budi Santoso',
    kode: '2020',
    role: 'kasir',
    isActive: true,
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
];

export const INITIAL_PAKET: Paket[] = [
  {
    id: 1,
    namaPaket: '1 Hari (Kilat)',
    durasiHari: 1,
    hargaPerKg: 12000,
    createdAt: new Date(Date.now() - 40 * 86400000).toISOString(),
    deletedAt: null,
  },
  {
    id: 2,
    namaPaket: '2 Hari (Reguler)',
    durasiHari: 2,
    hargaPerKg: 8000,
    createdAt: new Date(Date.now() - 40 * 86400000).toISOString(),
    deletedAt: null,
  },
  {
    id: 3,
    namaPaket: '3 Hari (Hemat)',
    durasiHari: 3,
    hargaPerKg: 5000,
    createdAt: new Date(Date.now() - 40 * 86400000).toISOString(),
    deletedAt: null,
  },
];

export const INITIAL_PELANGGAN: Pelanggan[] = [
  { id: 1, nama: 'Siti Aminah', noHp: '081234567801', alamat: 'Jl. Melati No. 14, Bandung', createdAt: new Date(Date.now() - 28 * 86400000).toISOString(), deletedAt: null },
  { id: 2, nama: 'Andi Wijaya', noHp: '081345678902', alamat: 'Jl. Cempaka Raya No. 8, Bandung', createdAt: new Date(Date.now() - 26 * 86400000).toISOString(), deletedAt: null },
  { id: 3, nama: 'Dewi Lestari', noHp: '085678901203', alamat: 'Komplek Griya Asri Blok B3', createdAt: new Date(Date.now() - 24 * 86400000).toISOString(), deletedAt: null },
  { id: 4, nama: 'Hendra Pratama', noHp: '087890123404', alamat: 'Jl. Kenanga Barat No. 22', createdAt: new Date(Date.now() - 22 * 86400000).toISOString(), deletedAt: null },
  { id: 5, nama: 'Nadia Putri', noHp: '082112345605', alamat: 'Jl. Dago Pojok No. 51', createdAt: new Date(Date.now() - 20 * 86400000).toISOString(), deletedAt: null },
  { id: 6, nama: 'Reza Mahendra', noHp: '081901234506', alamat: 'Jl. Sukajadi No. 103', createdAt: new Date(Date.now() - 18 * 86400000).toISOString(), deletedAt: null },
  { id: 7, nama: 'Maya Anggraini', noHp: '085234567807', alamat: 'Jl. Dipatiukur No. 19', createdAt: new Date(Date.now() - 15 * 86400000).toISOString(), deletedAt: null },
  { id: 8, nama: 'Fajar Nugroho', noHp: '081298765408', alamat: 'Jl. Tubagus Ismail No. 7', createdAt: new Date(Date.now() - 12 * 86400000).toISOString(), deletedAt: null },
  { id: 9, nama: 'Intan Permata', noHp: '085765432109', alamat: 'Jl. Setiabudi No. 88', createdAt: new Date(Date.now() - 10 * 86400000).toISOString(), deletedAt: null },
  { id: 10, nama: 'Dimas Saputra', noHp: '081321098710', alamat: 'Jl. Riau No. 45', createdAt: new Date(Date.now() - 7 * 86400000).toISOString(), deletedAt: null },
];

export function buildInitialTransaksi(): Transaksi[] {
  const now = new Date();
  const entries: Array<{
    daysAgo: number;
    hour: number;
    pelangganId: number;
    paketId: number;
    userId: number;
    berat: number;
    status: 'diproses' | 'selesai' | 'diambil';
    catatan: string | null;
  }> = [
    { daysAgo: 0, hour: 9, pelangganId: 1, paketId: 1, userId: 2, berat: 3.2, status: 'diproses', catatan: 'Pisahkan kemeja putih' },
    { daysAgo: 0, hour: 10, pelangganId: 5, paketId: 2, userId: 2, berat: 4.5, status: 'diproses', catatan: null },
    { daysAgo: 0, hour: 11, pelangganId: 8, paketId: 3, userId: 3, berat: 6.0, status: 'diproses', catatan: 'Pewangi lembut' },
    { daysAgo: 0, hour: 12, pelangganId: 2, paketId: 1, userId: 2, berat: 2.0, status: 'selesai', catatan: null },

    { daysAgo: 1, hour: 9, pelangganId: 3, paketId: 1, userId: 2, berat: 3.5, status: 'diproses', catatan: 'Ada jaket denim' },
    { daysAgo: 1, hour: 13, pelangganId: 6, paketId: 2, userId: 3, berat: 5.0, status: 'selesai', catatan: null },
    { daysAgo: 1, hour: 16, pelangganId: 9, paketId: 1, userId: 2, berat: 2.8, status: 'selesai', catatan: null },

    { daysAgo: 2, hour: 10, pelangganId: 4, paketId: 1, userId: 2, berat: 4.0, status: 'diproses', catatan: 'Minta lipat rapi' },
    { daysAgo: 2, hour: 11, pelangganId: 7, paketId: 2, userId: 3, berat: 5.5, status: 'selesai', catatan: null },
    { daysAgo: 2, hour: 15, pelangganId: 10, paketId: 3, userId: 2, berat: 7.2, status: 'diambil', catatan: null },

    { daysAgo: 3, hour: 10, pelangganId: 1, paketId: 2, userId: 2, berat: 3.8, status: 'diambil', catatan: null },
    { daysAgo: 3, hour: 14, pelangganId: 2, paketId: 3, userId: 3, berat: 6.4, status: 'selesai', catatan: null },
    { daysAgo: 3, hour: 17, pelangganId: 5, paketId: 1, userId: 2, berat: 2.5, status: 'diambil', catatan: null },
    { daysAgo: 4, hour: 9, pelangganId: 6, paketId: 2, userId: 3, berat: 4.2, status: 'diambil', catatan: null },
    { daysAgo: 4, hour: 15, pelangganId: 8, paketId: 2, userId: 2, berat: 5.1, status: 'diambil', catatan: 'Tanpa pewangi' },
    { daysAgo: 5, hour: 11, pelangganId: 3, paketId: 1, userId: 2, berat: 3.0, status: 'diambil', catatan: null },
    { daysAgo: 5, hour: 16, pelangganId: 9, paketId: 3, userId: 3, berat: 8.5, status: 'diambil', catatan: null },
    { daysAgo: 6, hour: 10, pelangganId: 4, paketId: 2, userId: 2, berat: 4.6, status: 'diambil', catatan: null },
    { daysAgo: 6, hour: 14, pelangganId: 7, paketId: 1, userId: 3, berat: 2.2, status: 'diambil', catatan: null },

    { daysAgo: 7, hour: 11, pelangganId: 10, paketId: 2, userId: 2, berat: 5.0, status: 'diambil', catatan: null },
    { daysAgo: 8, hour: 13, pelangganId: 1, paketId: 3, userId: 3, berat: 9.0, status: 'diambil', catatan: null },
    { daysAgo: 9, hour: 10, pelangganId: 5, paketId: 2, userId: 2, berat: 3.4, status: 'diambil', catatan: null },
    { daysAgo: 10, hour: 15, pelangganId: 2, paketId: 1, userId: 3, berat: 2.6, status: 'diambil', catatan: null },
    { daysAgo: 11, hour: 12, pelangganId: 6, paketId: 2, userId: 2, berat: 4.8, status: 'diambil', catatan: null },
    { daysAgo: 12, hour: 14, pelangganId: 8, paketId: 3, userId: 3, berat: 6.2, status: 'diambil', catatan: null },
    { daysAgo: 13, hour: 9, pelangganId: 3, paketId: 2, userId: 2, berat: 5.4, status: 'diambil', catatan: null },
    { daysAgo: 14, hour: 16, pelangganId: 9, paketId: 1, userId: 3, berat: 3.1, status: 'diambil', catatan: null },
    { daysAgo: 15, hour: 11, pelangganId: 4, paketId: 3, userId: 2, berat: 7.5, status: 'diambil', catatan: null },
    { daysAgo: 16, hour: 13, pelangganId: 7, paketId: 2, userId: 3, berat: 4.0, status: 'diambil', catatan: null },
    { daysAgo: 18, hour: 10, pelangganId: 10, paketId: 1, userId: 2, berat: 2.9, status: 'diambil', catatan: null },
  ];

  const seqPerDate: Record<string, number> = {};

  return entries.map((e, idx) => {
    const paket = INITIAL_PAKET.find((p) => p.id === e.paketId)!;
    const tanggalMasuk = new Date(now);
    tanggalMasuk.setDate(now.getDate() - e.daysAgo);
    tanggalMasuk.setHours(e.hour, (idx * 15) % 60, 0, 0);

    const tanggalSelesai = new Date(tanggalMasuk);
    tanggalSelesai.setDate(tanggalMasuk.getDate() + paket.durasiHari);

    const y = tanggalMasuk.getFullYear();
    const m = String(tanggalMasuk.getMonth() + 1).padStart(2, '0');
    const d = String(tanggalMasuk.getDate()).padStart(2, '0');
    const dateKey = `${y}${m}${d}`;
    seqPerDate[dateKey] = (seqPerDate[dateKey] || 0) + 1;

    const totalHarga = hitungTotalHarga(e.berat, paket.hargaPerKg);
    const jumlahBayar = idx % 2 === 0 ? totalHarga : Math.ceil(totalHarga / 5000) * 5000;

    return {
      id: idx + 1,
      kodeTransaksi: `LM-${dateKey}-${String(seqPerDate[dateKey]).padStart(4, '0')}`,
      pelangganId: e.pelangganId,
      paketId: e.paketId,
      userId: e.userId,
      berat: e.berat,
      hargaPerKg: paket.hargaPerKg,
      totalHarga,
      jumlahBayar,
      tanggalMasuk: tanggalMasuk.toISOString(),
      tanggalSelesai: tanggalSelesai.toISOString(),
      status: e.status,
      catatan: e.catatan,
    };
  });
}
