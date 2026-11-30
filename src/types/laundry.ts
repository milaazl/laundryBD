export type UserRole = 'admin' | 'kasir';

export type LaundryStatus = 'diproses' | 'selesai' | 'diambil';

export interface UserAccount {
  id: number;
  kodeLabel: string; // Misal: "Admin", "Kasir 1", "Kasir 2"
  name: string;
  kode: string; // Kode login, misal: "1010", "2020"
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Pelanggan {
  id: number;
  nama: string;
  noHp: string;
  alamat: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface Paket {
  id: number;
  namaPaket: string;
  durasiHari: number;
  hargaPerKg: number;
  createdAt: string;
  deletedAt: string | null;
}

export interface Transaksi {
  id: number;
  kodeTransaksi: string;
  pelangganId: number;
  paketId: number;
  userId: number;
  berat: number;
  hargaPerKg: number;
  totalHarga: number;
  jumlahBayar: number;
  tanggalMasuk: string;
  tanggalSelesai: string;
  status: LaundryStatus;
  catatan: string | null;
}

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export type AdminRoute = 'dashboard' | 'paket' | 'kasir' | 'transaksi' | 'laporan';
export type KasirRoute = 'dashboard' | 'transaksi-baru' | 'transaksi-list' | 'pelanggan';
