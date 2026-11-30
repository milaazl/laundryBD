import type { LaundryStatus, Transaksi } from '../types/laundry';

export function formatRupiah(value: number): string {
  return 'Rp' + Math.round(value).toLocaleString('id-ID');
}

export function formatBerat(value: number): string {
  return `${value.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} kg`;
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatDateShort(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function toDateInputKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function hitungTotalHarga(berat: number, hargaPerKg: number): number {
  return Math.round(berat * hargaPerKg);
}

export function generateKodeTransaksi(existing: Transaksi[], tanggal: Date): string {
  const y = tanggal.getFullYear();
  const m = String(tanggal.getMonth() + 1).padStart(2, '0');
  const d = String(tanggal.getDate()).padStart(2, '0');
  const prefix = `LM-${y}${m}${d}-`;

  let maxUrut = 0;
  for (const t of existing) {
    if (t.kodeTransaksi.startsWith(prefix)) {
      const num = parseInt(t.kodeTransaksi.slice(prefix.length), 10);
      if (!Number.isNaN(num) && num > maxUrut) {
        maxUrut = num;
      }
    }
  }

  return `${prefix}${String(maxUrut + 1).padStart(4, '0')}`;
}

export function getNextAllowedStatus(status: LaundryStatus): LaundryStatus | null {
  if (status === 'diproses') return 'selesai';
  if (status === 'selesai') return 'diambil';
  return null;
}

export const STATUS_LABELS: Record<LaundryStatus, string> = {
  diproses: 'Diproses',
  selesai: 'Selesai',
  diambil: 'Diambil',
};

export function validateIndonesianPhone(noHp: string): boolean {
  return /^08[0-9]{8,13}$/.test(noHp.trim());
}
