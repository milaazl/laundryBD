import { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import type { Transaksi, UserAccount } from '../../types/laundry';
import { formatBerat, formatRupiah, toDateInputKey } from '../../utils/format';

interface AdminLaporanPageProps {
  transaksiList: Transaksi[];
  users: UserAccount[];
}

export function AdminLaporanPage({ transaksiList, users }: AdminLaporanPageProps) {
  const now = new Date();
  const firstDay = toDateInputKey(new Date(now.getFullYear(), now.getMonth(), 1));
  const today = toDateInputKey(now);

  const [startDate, setStartDate] = useState(firstDay);
  const [endDate, setEndDate] = useState(today);

  const filtered = useMemo(() => {
    return transaksiList.filter((trx) => {
      const key = toDateInputKey(new Date(trx.tanggalMasuk));
      if (startDate && key < startDate) return false;
      if (endDate && key > endDate) return false;
      return true;
    });
  }, [transaksiList, startDate, endDate]);

  const summary = useMemo(() => {
    return filtered.reduce(
      (acc, trx) => {
        acc.count += 1;
        acc.berat += trx.berat;
        acc.total += trx.totalHarga;
        return acc;
      },
      { count: 0, berat: 0, total: 0 }
    );
  }, [filtered]);

  const rekapHarian = useMemo(() => {
    const map = new Map<string, { tanggal: string; count: number; berat: number; total: number }>();
    for (const trx of filtered) {
      const key = toDateInputKey(new Date(trx.tanggalMasuk));
      const cur = map.get(key) ?? { tanggal: key, count: 0, berat: 0, total: 0 };
      cur.count += 1;
      cur.berat += trx.berat;
      cur.total += trx.totalHarga;
      map.set(key, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [filtered]);

  const rekapPerKasir = useMemo(() => {
    const map = new Map<number, { userId: number; name: string; count: number; berat: number; total: number }>();
    for (const trx of filtered) {
      const u = users.find((x) => x.id === trx.userId);
      const cur = map.get(trx.userId) ?? {
        userId: trx.userId,
        name: u?.name ?? `Kasir #${trx.userId}`,
        count: 0,
        berat: 0,
        total: 0,
      };
      cur.count += 1;
      cur.berat += trx.berat;
      cur.total += trx.totalHarga;
      map.set(trx.userId, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [filtered, users]);

  return (
    <div className="space-y-4 print-only-sheet">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold">Laporan Pendapatan</h2>
          <p className="text-[13px] opacity-70">
            Periode {startDate || '-'} s/d {endDate || '-'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-mac-primary px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer no-print"
        >
          <Printer className="w-4 h-4" />
          Cetak Laporan
        </button>
      </div>

      {/* Filter Periode */}
      <div className="mac-glass-card p-4 no-print">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Dari Tanggal</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mac-input w-full px-3 py-2 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Sampai Tanggal</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mac-input w-full px-3 py-2 text-[13px]"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setStartDate(firstDay);
                setEndDate(today);
              }}
              className="btn-mac-secondary px-4 py-2 text-[13px] cursor-pointer"
            >
              Bulan Ini
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="mac-glass-card p-4">
          <div className="text-[12.5px] opacity-70">Total Pendapatan</div>
          <div className="text-[22px] font-bold mt-1 tabular-nums">{formatRupiah(summary.total)}</div>
        </div>
        <div className="mac-glass-card p-4">
          <div className="text-[12.5px] opacity-70">Total Transaksi</div>
          <div className="text-[22px] font-bold mt-1 tabular-nums">{summary.count} order</div>
        </div>
        <div className="mac-glass-card p-4">
          <div className="text-[12.5px] opacity-70">Total Berat Cucian</div>
          <div className="text-[22px] font-bold mt-1 tabular-nums">{formatBerat(summary.berat)}</div>
        </div>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 mac-glass-card p-4">
          <h3 className="text-[15px] font-semibold mb-3">Rekap Harian</h3>
          <div className="overflow-x-auto rounded-[12px] border border-black/10 dark:border-white/10">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-white/60 dark:bg-white/5 text-[11.5px] uppercase tracking-wider opacity-75">
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Order</th>
                  <th className="py-2.5 px-3">Berat</th>
                  <th className="py-2.5 px-3 text-right">Pendapatan</th>
                </tr>
              </thead>
              <tbody>
                {rekapHarian.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-6 opacity-65">
                      Tidak ada data pada periode ini.
                    </td>
                  </tr>
                ) : (
                  rekapHarian.map((row) => (
                    <tr key={row.tanggal} className="border-t border-black/8 dark:border-white/8">
                      <td className="py-2.5 px-3 tabular-nums">{row.tanggal}</td>
                      <td className="py-2.5 px-3 tabular-nums">{row.count}</td>
                      <td className="py-2.5 px-3 tabular-nums">{formatBerat(row.berat)}</td>
                      <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                        {formatRupiah(row.total)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 mac-glass-card p-4">
          <h3 className="text-[15px] font-semibold mb-3">Rekap Per Kasir</h3>
          <div className="overflow-x-auto rounded-[12px] border border-black/10 dark:border-white/10">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-white/60 dark:bg-white/5 text-[11.5px] uppercase tracking-wider opacity-75">
                  <th className="py-2.5 px-3">Kasir</th>
                  <th className="py-2.5 px-3">Order</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {rekapPerKasir.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="text-center py-6 opacity-65">
                      Belum ada data kasir.
                    </td>
                  </tr>
                ) : (
                  rekapPerKasir.map((row) => (
                    <tr key={row.userId} className="border-t border-black/8 dark:border-white/8">
                      <td className="py-2.5 px-3 font-semibold">{row.name}</td>
                      <td className="py-2.5 px-3 tabular-nums">{row.count}</td>
                      <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                        {formatRupiah(row.total)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
