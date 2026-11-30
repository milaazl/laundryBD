import { useEffect, useMemo, useRef, useState } from 'react';
import { Receipt, Search, User } from 'lucide-react';
import type { Pelanggan, Transaksi, UserAccount } from '../types/laundry';
import { StatusBadge } from './StatusBadge';

interface SpotlightModalProps {
  open: boolean;
  currentUser: UserAccount;
  transaksiList: Transaksi[];
  pelangganList: Pelanggan[];
  onClose: () => void;
  onSelectTransaksi: (transaksi: Transaksi) => void;
  onSelectPelanggan: (pelanggan: Pelanggan) => void;
}

export function SpotlightModal({
  open,
  currentUser,
  transaksiList,
  pelangganList,
  onClose,
  onSelectTransaksi,
  onSelectPelanggan,
}: SpotlightModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const pelangganMap = useMemo(() => {
    const map = new Map<number, Pelanggan>();
    pelangganList.forEach((p) => map.set(p.id, p));
    return map;
  }, [pelangganList]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return { transaksi: [] as Transaksi[], pelanggan: [] as Pelanggan[] };

    const visibleTransaksi = currentUser.role === 'admin'
      ? transaksiList
      : transaksiList.filter((t) => t.userId === currentUser.id);

    const transaksi = visibleTransaksi
      .filter((t) => {
        const cust = pelangganMap.get(t.pelangganId);
        return (
          t.kodeTransaksi.toLowerCase().includes(q) ||
          (cust?.nama.toLowerCase().includes(q) ?? false)
        );
      })
      .slice(0, 5);

    const pelanggan = currentUser.role === 'kasir'
      ? pelangganList
          .filter((p) => !p.deletedAt && (p.nama.toLowerCase().includes(q) || p.noHp.includes(q)))
          .slice(0, 5)
      : [];

    return { transaksi, pelanggan };
  }, [query, currentUser, transaksiList, pelangganList, pelangganMap]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-start justify-center pt-[14vh] px-4 bg-black/30 backdrop-blur-[2px] no-print"
      onClick={onClose}
    >
      <div
        className="mac-glass-strong rounded-[16px] w-full max-w-[580px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-black/10 dark:border-white/10">
          <Search className="w-5 h-5 opacity-60 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Spotlight: cari kode transaksi (LM-...) atau nama pelanggan..."
            className="w-full bg-transparent border-0 outline-none text-[14.5px]"
          />
          <span className="text-[11px] opacity-60 font-mono px-1.5 py-0.5 rounded border border-black/15 dark:border-white/15">
            ESC
          </span>
        </div>

        <div className="p-2 max-h-[340px] overflow-y-auto">
          {query.trim().length < 2 ? (
            <div className="text-center py-8 text-[13px] opacity-60">
              Ketik minimal 2 karakter untuk mencari transaksi atau pelanggan...
            </div>
          ) : results.transaksi.length === 0 && results.pelanggan.length === 0 ? (
            <div className="text-center py-8 text-[13px] opacity-60">
              Tidak ada hasil yang cocok untuk &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="space-y-2">
              {results.transaksi.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[11px] font-semibold opacity-50">
                    Transaksi
                  </div>
                  {results.transaksi.map((trx) => {
                    const cust = pelangganMap.get(trx.pelangganId);
                    return (
                      <button
                        key={trx.id}
                        type="button"
                        onClick={() => {
                          onSelectTransaksi(trx);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-[10px] hover:bg-[#007AFF]/15 dark:hover:bg-[#0A84FF]/25 transition-colors text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Receipt className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF] shrink-0" />
                          <span className="font-mono-data font-semibold text-[13px]">{trx.kodeTransaksi}</span>
                          <span className="text-[13px] opacity-75 truncate">{cust?.nama ?? '-'}</span>
                        </div>
                        <StatusBadge status={trx.status} />
                      </button>
                    );
                  })}
                </div>
              )}

              {results.pelanggan.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[11px] font-semibold opacity-50">
                    Pelanggan
                  </div>
                  {results.pelanggan.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectPelanggan(p);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-[10px] hover:bg-[#007AFF]/15 dark:hover:bg-[#0A84FF]/25 transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <User className="w-4 h-4 text-[#30D158] shrink-0" />
                        <span className="font-semibold text-[13px] truncate">{p.nama}</span>
                      </div>
                      <span className="font-mono-data text-[12px] opacity-70">{p.noHp}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
