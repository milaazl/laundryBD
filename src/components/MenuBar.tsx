import { useEffect, useState } from 'react';
import { ChevronDown, Droplets, LogOut, Moon, Search, Sun, User } from 'lucide-react';
import type { UserAccount } from '../types/laundry';

interface MenuBarProps {
  currentUser: UserAccount;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSpotlight: () => void;
  onLogout: () => void;
}

export function MenuBar({
  currentUser,
  theme,
  onToggleTheme,
  onOpenSpotlight,
  onLogout,
}: MenuBarProps) {
  const [now, setNow] = useState(() => new Date());
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);

  const hari = now.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
  const jam = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });

  return (
    <header
      className="sticky top-0 z-40 h-[28px] px-3.5 flex items-center justify-between text-[12.5px] select-none border-b border-white/35 dark:border-white/15 no-print"
      style={{
        background: 'var(--mac-menubar-bg)',
        backdropFilter: 'blur(24px) saturate(180%)',
        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
      }}
    >
      <div className="flex items-center gap-3">
        <span className="font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
          <Droplets className="w-3.5 h-3.5 text-[#007AFF] dark:text-[#0A84FF]" />
          LaundryMate
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenSpotlight}
          className="px-1.5 py-0.5 rounded-md hover:bg-[#007AFF]/15 cursor-pointer inline-flex items-center gap-1"
          title="Pencarian Cepat (Ctrl/Cmd + K)"
        >
          <Search className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="px-1.5 py-0.5 rounded-md hover:bg-[#007AFF]/15 cursor-pointer inline-flex items-center"
          title="Ganti Mode Terang/Gelap"
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        <span className="hidden sm:inline font-medium tabular-nums">
          {hari} {jam}
        </span>

        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((o) => !o)}
            className="px-2 py-0.5 rounded-md hover:bg-[#007AFF]/15 cursor-pointer inline-flex items-center gap-1 font-medium whitespace-nowrap"
          >
            <User className="w-3.5 h-3.5" />
            <span>{currentUser.name}</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 mt-1.5 w-48 mac-glass-strong rounded-[12px] p-1.5 z-50 text-[13px]">
                <div className="px-2.5 py-1 text-[11.5px] opacity-60">
                  {currentUser.kodeLabel} · {currentUser.role === 'admin' ? 'Administrator' : 'Kasir'}
                </div>
                <div className="my-1 border-t border-black/10 dark:border-white/10" />
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] hover:bg-[#FF453A]/15 text-[#FF453A] text-left cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
