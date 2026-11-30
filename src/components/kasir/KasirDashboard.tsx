import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import type { Paket, Pelanggan, Transaksi } from '../../types/laundry';
import { formatDateTime, formatRupiah, toDateInputKey } from '../../utils/format';
import { StatusBadge } from '../StatusBadge';

interface KasirDashboardProps {
  currentUserId: number;
  transaksiList: Transaksi[];
  pelangganList: Pelanggan[];
  paketList: Paket[];
  onCreateTransaksi: () => void;
  onSelectTransaksi: (trx: Transaksi) => void;
}

export function KasirDashboard({
  currentUserId,
  transaksiList,
  pelangganList,
  paketList,
  onCreateTransaksi,
  onSelectTransaksi,
}: KasirDashboardProps) {
  const myTransaksi = useMemo(
    () => transaksiList.filter((t) => t.userId === currentUserId),
    [transaksiList, currentUserId]
  );

  const summary = useMemo(() => {
    const todayKey = toDateInputKey(new Date());
    const hariIni = myTransaksi.filter((t) => toDateInputKey(new Date(t.tanggalMasuk)) === todayKey);

    return {
      countHariIni: hariIni.length,
      omzetHariIni: hariIni.reduce((sum, t) => sum + t.totalHarga, 0),
      diproses: myTransaksi.filter((t) => t.status === 'diproses').length,
      selesai: myTransaksi.filter((t) => t.status === 'selesai').length,
      diambil: myTransaksi.filter((t) => t.status === 'diambil').length,
    };
  }, [myTransaksi]);

  const jatuhTempo = useMemo(() => {
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    return myTransaksi
      .filter((t) => t.status !== 'diambil' && new Date(t.tanggalSelesai) <= endOfToday)
      .sort((a, b) => new Date(a.tanggalSelesai).getTime() - new Date(b.tanggalSelesai).getTime());
  }, [myTransaksi]);

  const nowMs = Date.now();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold">Dashboard Kasir</h2>
          <p className="text-[13px] opacity-70">Ringkasan operasional cucian yang Anda tangani</p>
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="mac-glass-card p-4">
          <div className="text-[12.5px] opacity-70">Transaksi Saya Hari Ini</div>
          <div className="text-[22px] font-bold mt-1 tabular-nums">{summary.countHariIni} order</div>
          <div className="text-[12px] text-[#007AFF] dark:text-[#0A84FF] font-semibold mt-1 tabular-nums">
            {formatRupiah(summary.omzetHariIni)}
          </div>
        </div>
        <div className="mac-glass-card p-4">
          <div className="text-[12.5px] opacity-70">Sedang Diproses</div>
          <div className="text-[22px] font-bold mt-1 mb-1.5 tabular-nums">{summary.diproses}</div>
          <StatusBadge status="diproses" />
        </div>
        <div className="mac-glass-card p-4">
          <div className="text-[12.5px] opacity-70">Selesai (Siap Diambil)</div>
          <div className="text-[22px] font-bold mt-1 mb-1.5 tabular-nums">{summary.selesai}</div>
          <StatusBadge status="selesai" />
        </div>
        <div className="mac-glass-card p-4">
          <div className="text-[12.5px] opacity-70">Sudah Diambil</div>
          <div className="text-[22px] font-bold mt-1 mb-1.5 tabular-nums">{summary.diambil}</div>
          <StatusBadge status="diambil" />
        </div>
      </div>

      {/* Jatuh Tempo / Terlambat */}
      <div className="mac-glass-card p-4 sm:p-5">
        <div className="mb-3">
          <h3 className="text-[15px] font-semibold">Jatuh Tempo Hari Ini &amp; Terlambat</h3>
          <p className="text-[12.5px] opacity-65">Cucian milik Anda yang perlu segera diselesaikan atau diserahkan</p>
        </div>

        {jatuhTempo.length === 0 ? (
          <div className="text-center py-8 text-[13.5px] opacity-70">
            Semua beres! Tidak ada cucian yang jatuh tempo hari ini atau terlambat.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-black/10 dark:border-white/10">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-white/60 dark:bg-white/5 text-[11.5px] uppercase tracking-wider opacity-75">
                  <th className="py-2.5 px-3.5">Kode</th>
                  <th className="py-2.5 px-3.5">Pelanggan</th>
                  <th className="py-2.5 px-3.5">Paket</th>
                  <th className="py-2.5 px-3.5">Target Selesai</th>
                  <th className="py-2.5 px-3.5">Status</th>
                  <th className="py-2.5 px-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {jatuhTempo.map((trx) => {
                  const cust = pelangganList.find((p) => p.id === trx.pelangganId);
                  const paket = paketList.find((p) => p.id === trx.paketId);
                  const isLate = new Date(trx.tanggalSelesai).getTime() < nowMs;
                  return (
                    <tr key={trx.id} className="border-t border-black/8 dark:border-white/8 hover:bg-[#007AFF]/10">
                      <td className="py-2.5 px-3.5 font-mono-data font-semibold">{trx.kodeTransaksi}</td>
                      <td className="py-2.5 px-3.5">{cust?.nama ?? '-'}</td>
                      <td className="py-2.5 px-3.5">{paket?.namaPaket ?? '-'}</td>
                      <td className={`py-2.5 px-3.5 tabular-nums ${isLate ? 'text-[#FF453A] font-semibold' : ''}`}>
                        {formatDateTime(trx.tanggalSelesai)} {isLate ? '(Terlambat)' : ''}
                      </td>
                      <td className="py-2.5 px-3.5">
                        <StatusBadge status={trx.status} />
                      </td>
                      <td className="py-2.5 px-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectTransaksi(trx)}
                          className="btn-mac-secondary px-3 py-1 text-[12px] cursor-pointer"
                        >
                          Detail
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
