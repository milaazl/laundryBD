import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Droplets, Lock, Moon, Sun, UserCheck } from 'lucide-react';
import type { UserAccount } from '../types/laundry';

interface LoginLockScreenProps {
  users: UserAccount[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLoginSuccess: (user: UserAccount) => void;
}

export function LoginLockScreen({
  users,
  theme,
  onToggleTheme,
  onLoginSuccess,
}: LoginLockScreenProps) {
  const [selectedUserId, setSelectedUserId] = useState<number>(users[1]?.id ?? users[0]?.id ?? 1);
  const [kode, setKode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);

  const jam = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const tanggal = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const selectedUser = users.find((u) => u.id === selectedUserId) ?? users[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedUser) {
      setError('Silakan pilih akun terlebih dahulu.');
      return;
    }

    if (!selectedUser.isActive) {
      setError('Akun ini sedang dinonaktifkan oleh administrator.');
      return;
    }

    if (kode.trim() !== selectedUser.kode) {
      setError(`Kode akses untuk ${selectedUser.kodeLabel} tidak sesuai.`);
      return;
    }

    onLoginSuccess(selectedUser);
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-6">
      <button
        type="button"
        onClick={onToggleTheme}
        className="fixed top-4 right-4 mac-glass rounded-full p-2.5 cursor-pointer hover:scale-105 transition-transform"
        title="Ganti Mode Terang/Gelap"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="text-center mb-6">
        <div className="text-[3.4rem] sm:text-[4.2rem] font-bold tracking-tight leading-none tabular-nums">
          {jam}
        </div>
        <div className="text-[14px] font-medium opacity-75 mt-1.5">{tanggal}</div>
      </div>

      <div className="mac-glass rounded-[20px] w-full max-w-[400px] p-6 sm:p-7">
        <div
          className="w-[68px] h-[68px] rounded-full mx-auto mb-3.5 flex items-center justify-center text-white shadow-lg"
          style={{ background: 'linear-gradient(135deg, var(--mac-accent), #5E5CE6)' }}
        >
          <Droplets className="w-8 h-8" />
        </div>

        <h1 className="text-center text-[20px] font-bold tracking-tight">LaundryMate</h1>
        <p className="text-center text-[13px] opacity-70 mb-5">Pilih akun lalu masukkan kode akses</p>

        {error && (
          <div className="mb-4 px-3 py-2 rounded-[10px] bg-[#FF453A]/15 border border-[#FF453A]/30 text-[#FF453A] text-[12.5px] font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="text-[12px] font-semibold mb-2">Pilih Akun</div>
            <div className="grid grid-cols-3 gap-2">
              {users.map((u) => {
                const isSelected = u.id === selectedUser?.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setSelectedUserId(u.id);
                      setError(null);
                    }}
                    className={`px-2.5 py-2.5 rounded-[12px] text-center transition-all cursor-pointer border ${
                      isSelected
                        ? 'mac-glass-strong border-[#007AFF] dark:border-[#0A84FF] text-[#007AFF] dark:text-[#0A84FF] shadow-sm'
                        : 'border-black/10 dark:border-white/10 hover:bg-white/25 dark:hover:bg-white/10'
                    }`}
                  >
                    <div className="text-[12.5px] font-bold truncate">{u.kodeLabel}</div>
                    <div className="text-[11px] opacity-75 truncate mt-0.5">{u.name}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedUser && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-[10px] bg-black/5 dark:bg-white/5 text-[12.5px]">
              <UserCheck className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF] shrink-0" />
              <span className="font-medium truncate">
                {selectedUser.kodeLabel} · {selectedUser.name}
              </span>
            </div>
          )}

          <div>
            <label htmlFor="login-kode" className="block text-[12px] font-semibold mb-1.5">
              Kode Akses
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 opacity-50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="login-kode"
                type="password"
                inputMode="numeric"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                required
                autoFocus
                placeholder="Masukkan kode"
                className="mac-input w-full pl-9 pr-3 py-2.5 text-[14px] font-mono-data tracking-widest"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-mac-primary w-full py-2.5 px-4 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Masuk</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
