import { useMemo, useState } from 'react';
import type { Paket, Pelanggan, Transaksi, UserAccount } from '../../types/laundry';
import { formatDateTime, formatRupiah, toDateInputKey } from '../../utils/format';
import { StatusBadge } from '../StatusBadge';

interface AdminDashboardProps {
  transaksiList: Transaksi[];
  pelangganList: Pelanggan[];
  paketList: Paket[];
  users: UserAccount[];
  onViewAllTransaksi: () => void;
  onSelectTransaksi: (trx: Transaksi) => void;
}

export function AdminDashboard({
  transaksiList,
  pelangganList,
  paketList,
  users,
  onViewAllTransaksi,
  onSelectTransaksi,
}: AdminDashboardProps) {
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);

  const stats = useMemo(() => {
    const todayKey = toDateInputKey(new Date());
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let pendapatanHariIni = 0;
    let pendapatanBulanIni = 0;

    for (const t of transaksiList) {
      const d = new Date(t.tanggalMasuk);
      if (toDateInputKey(d) === todayKey) pendapatanHariIni += t.totalHarga;
      if (d >= startOfMonth) pendapatanBulanIni += t.totalHarga;
    }

    const totalPelanggan = pelangganList.filter((p) => !p.deletedAt).length;
    const kasirAktif = users.filter((u) => u.role === 'kasir' && u.isActive).length;

    return {
      pendapatanHariIni,
      pendapatanBulanIni,
      totalTransaksi: transaksiList.length,
      totalPelanggan,
      kasirAktif,
    };
  }, [transaksiList, pelangganList, users]);

  // Data grafik garis 7 hari terakhir
  const sevenDayData = useMemo(() => {
    const days: Array<{ label: string; key: string; total: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = toDateInputKey(d);
      const label = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
      const total = transaksiList
        .filter((t) => toDateInputKey(new Date(t.tanggalMasuk)) === key)
        .reduce((acc, cur) => acc + cur.totalHarga, 0);
      days.push({ label, key, total });
    }
    return days;
  }, [transaksiList]);

  // Data donat paket terlaris
  const paketShare = useMemo(() => {
    const counts = new Map<number, number>();
    for (const t of transaksiList) {
      counts.set(t.paketId, (counts.get(t.paketId) ?? 0) + 1);
    }
    const colors = ['#007AFF', '#30D158', '#5E5CE6', '#FFD60A', '#FF453A'];
    const total = transaksiList.length || 1;
    return Array.from(counts.entries())
      .map(([paketId, count], idx) => {
        const paket = paketList.find((p) => p.id === paketId);
        return {
          paketId,
          nama: paket?.namaPaket ?? `Paket #${paketId}`,
          count,
          percent: Math.round((count / total) * 100),
          color: colors[idx % colors.length],
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [transaksiList, paketList]);

  const terbaru = useMemo(
    () =>
      [...transaksiList]
        .sort((a, b) => new Date(b.tanggalMasuk).getTime() - new Date(a.tanggalMasuk).getTime())
        .slice(0, 5),
    [transaksiList]
  );

  // SVG Line Chart koordinat
  const maxVal = Math.max(...sevenDayData.map((d) => d.total), 10000);
  const svgW = 560;
  const svgH = 210;
  const padX = 28;
  const padY = 22;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padY * 2;

  const points = sevenDayData.map((d, idx) => {
    const x = padX + (idx / 6) * plotW;
    const y = padY + plotH - (d.total / maxVal) * plotH;
    return { ...d, x, y };
  });

  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padY + plotH} L ${points[0].x} ${padY + plotH} Z`;

  // SVG Donut Chart segmen
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let accumulatedOffset = 0;

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="mac-glass-card p-4">
          <div className="text-[12.5px] opacity-70">Pendapatan Hari Ini</div>
          <div className="text-[22px] font-bold mt-1 tabular-nums">{formatRupiah(stats.pendapatanHariIni)}</div>
          <div className="text-[12px] text-[#157F35] dark:text-[#30D158] mt-1">Transaksi masuk hari ini</div>
        </div>
        <div className="mac-glass-card p-4">
          <div className="text-[12.5px] opacity-70">Pendapatan Bulan Ini</div>
          <div className="text-[22px] font-bold mt-1 tabular-nums">{formatRupiah(stats.pendapatanBulanIni)}</div>
          <div className="text-[12px] text-[#007AFF] dark:text-[#0A84FF] mt-1">
            {new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
          </div>
        </div>
        <div className="mac-glass-card p-4">
          <div className="text-[12.5px] opacity-70">Total Transaksi</div>
          <div className="text-[22px] font-bold mt-1 tabular-nums">{stats.totalTransaksi} order</div>
          <div className="text-[12px] opacity-65 mt-1">Seluruh riwayat tercatat</div>
        </div>
        <div className="mac-glass-card p-4">
          <div className="text-[12.5px] opacity-70">Pelanggan &amp; Kasir Aktif</div>
          <div className="text-[22px] font-bold mt-1 tabular-nums">
            {stats.totalPelanggan}{' '}
            <span className="text-[14px] font-normal opacity-70">/ {stats.kasirAktif} kasir aktif</span>
          </div>
          <div className="text-[12px] opacity-65 mt-1">Data master aktif</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 mac-glass-card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-[15px] font-semibold">Pendapatan 7 Hari Terakhir</h3>
              <p className="text-[12.5px] opacity-65">Arahkan kursor ke titik untuk detail omzet harian</p>
            </div>
            {hoveredDayIdx !== null && (
              <div className="text-right tabular-nums">
                <div className="text-[11.5px] opacity-65">{points[hoveredDayIdx].label}</div>
                <div className="text-[14px] font-bold text-[#007AFF] dark:text-[#0A84FF]">
                  {formatRupiah(points[hoveredDayIdx].total)}
                </div>
              </div>
            )}
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-[215px]">
              <defs>
                <linearGradient id="omzetFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0A84FF" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0A84FF" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 0.5, 1].map((ratio) => {
                const y = padY + plotH * ratio;
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    y1={y}
                    x2={svgW - padX}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.08"
                    strokeDasharray="4 4"
                  />
                );
              })}

              <path d={areaPath} fill="url(#omzetFill)" />
              <path d={linePath} fill="none" stroke="#0A84FF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

              {points.map((pt, idx) => (
                <g key={pt.key}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredDayIdx === idx ? 6 : 4}
                    fill="#0A84FF"
                    stroke="#fff"
                    strokeWidth="2"
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredDayIdx(idx)}
                    onMouseLeave={() => setHoveredDayIdx(null)}
                  />
                  <text
                    x={pt.x}
                    y={svgH - 4}
                    textAnchor="middle"
                    fill="currentColor"
                    fillOpacity="0.6"
                    fontSize="10.5"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        <div className="mac-glass-card p-4 sm:p-5 flex flex-col">
          <h3 className="text-[15px] font-semibold">Paket Terlaris</h3>
          <p className="text-[12.5px] opacity-65 mb-4">Distribusi order per paket kiloan</p>

          <div className="flex items-center justify-center my-auto py-2">
            <div className="relative w-[156px] h-[156px]">
              <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                {paketShare.map((seg) => {
                  const dash = (seg.count / (transaksiList.length || 1)) * circumference;
                  const dashOffset = -accumulatedOffset;
                  accumulatedOffset += dash;
                  return (
                    <circle
                      key={seg.paketId}
                      cx="80"
                      cy="80"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="22"
                      strokeDasharray={`${dash} ${circumference}`}
                      strokeDashoffset={dashOffset}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[20px] font-bold tabular-nums">{transaksiList.length}</span>
                <span className="text-[11px] opacity-65">Order</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 mt-3">
            {paketShare.map((seg) => (
              <div key={seg.paketId} className="flex items-center justify-between text-[12.5px] tabular-nums">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: seg.color }} />
                  <span className="truncate">{seg.nama}</span>
                </div>
                <span className="font-semibold">
                  {seg.count} ({seg.percent}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5 Transaksi Terbaru */}
      <div className="mac-glass-card p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[15px] font-semibold">5 Transaksi Terbaru</h3>
          <button
            type="button"
            onClick={onViewAllTransaksi}
            className="btn-mac-secondary px-3 py-1 text-[12.5px] font-medium cursor-pointer"
          >
            Lihat Semua
          </button>
        </div>

        <div className="overflow-x-auto rounded-[12px] border border-black/10 dark:border-white/10">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-white/60 dark:bg-white/5 text-[11.5px] uppercase tracking-wider opacity-75">
                <th className="py-2.5 px-3.5">Kode</th>
                <th className="py-2.5 px-3.5">Pelanggan</th>
                <th className="py-2.5 px-3.5">Paket</th>
                <th className="py-2.5 px-3.5">Kasir</th>
                <th className="py-2.5 px-3.5 text-right">Total</th>
                <th className="py-2.5 px-3.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {terbaru.map((trx) => {
                const cust = pelangganList.find((p) => p.id === trx.pelangganId);
                const paket = paketList.find((p) => p.id === trx.paketId);
                const kasir = users.find((u) => u.id === trx.userId);
                return (
                  <tr
                    key={trx.id}
                    onClick={() => onSelectTransaksi(trx)}
                    className="border-t border-black/8 dark:border-white/8 hover:bg-[#007AFF]/10 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-3.5 font-mono-data font-semibold">
                      {trx.kodeTransaksi}
                      <div className="text-[11px] font-sans font-normal opacity-60">
                        {formatDateTime(trx.tanggalMasuk)}
                      </div>
                    </td>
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
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
