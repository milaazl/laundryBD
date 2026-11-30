import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Box,
  Gauge,
  PanelLeft,
  PlusCircle,
  Receipt,
  Search,
  ShoppingBasket,
  Users,
  UserSquare2,
} from 'lucide-react';
import type {
  AdminRoute,
  KasirRoute,
  LaundryStatus,
  Paket,
  Pelanggan,
  ToastItem,
  Transaksi,
  UserAccount,
} from './types/laundry';
import {
  buildInitialTransaksi,
  INITIAL_PAKET,
  INITIAL_PELANGGAN,
  INITIAL_USERS,
} from './data/seedData';
import { generateKodeTransaksi, getNextAllowedStatus, hitungTotalHarga } from './utils/format';
import { LoginLockScreen } from './components/LoginLockScreen';
import { MenuBar } from './components/MenuBar';
import { ToastCenter } from './components/ToastCenter';
import { SpotlightModal } from './components/SpotlightModal';
import { NotaStrukModal } from './components/NotaStrukModal';
import { TransaksiDetailModal } from './components/TransaksiDetailModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminPaketPage } from './components/admin/AdminPaketPage';
import { AdminKasirPage } from './components/admin/AdminKasirPage';
import { AdminTransaksiPage } from './components/admin/AdminTransaksiPage';
import { AdminLaporanPage } from './components/admin/AdminLaporanPage';
import { KasirDashboard } from './components/kasir/KasirDashboard';
import { KasirPelangganPage } from './components/kasir/KasirPelangganPage';
import { KasirTransaksiBaruPage } from './components/kasir/KasirTransaksiBaruPage';
import { KasirTransaksiListPage } from './components/kasir/KasirTransaksiListPage';

const STORAGE_KEY = 'laundrymate_state_v2';
const THEME_KEY = 'laundrymate_theme';

interface PersistedState {
  users: UserAccount[];
  pelanggan: Pelanggan[];
  paket: Paket[];
  transaksi: Transaksi[];
  currentUserId: number | null;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed.users?.length && parsed.paket?.length && parsed.users[0]?.kodeLabel) {
        return parsed;
      }
    }
  } catch {
    // Abaikan storage korup
  }
  return {
    users: INITIAL_USERS,
    pelanggan: INITIAL_PELANGGAN,
    paket: INITIAL_PAKET,
    transaksi: buildInitialTransaksi(),
    currentUserId: null,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [adminRoute, setAdminRoute] = useState<AdminRoute>('dashboard');
  const [kasirRoute, setKasirRoute] = useState<KasirRoute>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [detailTransaksiId, setDetailTransaksiId] = useState<number | null>(null);
  const [notaTransaksiId, setNotaTransaksiId] = useState<number | null>(null);
  const [preselectedPelangganId, setPreselectedPelangganId] = useState<number | null>(null);
  const [historyPelangganId, setHistoryPelangganId] = useState<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const currentUser = state.users.find((u) => u.id === state.currentUserId) ?? null;

  useEffect(() => {
    if (!currentUser) return;
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSpotlightOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [currentUser]);

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'success', title = 'LaundryMate') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const handleLogin = (user: UserAccount) => {
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    setAdminRoute('dashboard');
    setKasirRoute('dashboard');
    pushToast(`Selamat datang, ${user.name}.`, 'success', 'Masuk Berhasil');
  };

  const handleLogout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    setDetailTransaksiId(null);
    setNotaTransaksiId(null);
  };

  // ==================== ADMIN HANDLERS ====================
  const handleSavePaket = (data: { id?: number; namaPaket: string; durasiHari: number; hargaPerKg: number }) => {
    if (data.id) {
      setState((prev) => ({
        ...prev,
        paket: prev.paket.map((p) =>
          p.id === data.id
            ? { ...p, namaPaket: data.namaPaket, durasiHari: data.durasiHari, hargaPerKg: data.hargaPerKg }
            : p
        ),
      }));
      pushToast('Data paket laundry berhasil diperbarui.');
    } else {
      const nextId = Math.max(0, ...state.paket.map((p) => p.id)) + 1;
      const newPaket: Paket = {
        id: nextId,
        namaPaket: data.namaPaket,
        durasiHari: data.durasiHari,
        hargaPerKg: data.hargaPerKg,
        createdAt: new Date().toISOString(),
        deletedAt: null,
      };
      setState((prev) => ({ ...prev, paket: [...prev.paket, newPaket] }));
      pushToast('Paket laundry baru berhasil ditambahkan.');
    }
  };

  const handleDeletePaket = (paketId: number) => {
    setState((prev) => ({
      ...prev,
      paket: prev.paket.map((p) => (p.id === paketId ? { ...p, deletedAt: new Date().toISOString() } : p)),
    }));
    pushToast('Paket laundry berhasil dihapus.');
  };

  const handleSaveKasir = (data: {
    id?: number;
    kodeLabel: string;
    name: string;
    kode: string;
    isActive: boolean;
  }): string | null => {
    const labelExists = state.users.some(
      (u) => u.kodeLabel.toLowerCase() === data.kodeLabel.toLowerCase() && u.id !== data.id
    );
    if (labelExists) {
      return 'Label akun sudah digunakan.';
    }

    if (data.id) {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === data.id
            ? {
                ...u,
                kodeLabel: data.kodeLabel,
                name: data.name,
                kode: data.kode,
                isActive: data.isActive,
              }
            : u
        ),
      }));
      pushToast('Data akun kasir berhasil diperbarui.');
    } else {
      const nextId = Math.max(0, ...state.users.map((u) => u.id)) + 1;
      const newKasir: UserAccount = {
        id: nextId,
        kodeLabel: data.kodeLabel,
        name: data.name,
        kode: data.kode,
        role: 'kasir',
        isActive: data.isActive,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, users: [...prev.users, newKasir] }));
      pushToast('Akun kasir baru berhasil dibuat.');
    }
    return null;
  };

  const handleToggleKasirActive = (kasirId: number) => {
    const target = state.users.find((u) => u.id === kasirId);
    if (!target || target.id === currentUser?.id || target.role === 'admin') {
      pushToast('Akun admin tidak dapat dinonaktifkan.', 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === kasirId ? { ...u, isActive: !u.isActive } : u)),
    }));
    pushToast(target.isActive ? `Kasir ${target.name} dinonaktifkan.` : `Kasir ${target.name} diaktifkan.`);
  };

  const handleDeleteKasir = (kasirId: number) => {
    const target = state.users.find((u) => u.id === kasirId);
    if (!target || target.id === currentUser?.id || target.role === 'admin') {
      pushToast('Akun admin tidak dapat dihapus.', 'error');
      return;
    }
    const hasTrx = state.transaksi.some((t) => t.userId === kasirId);
    if (hasTrx) {
      pushToast('Kasir sudah memiliki riwayat transaksi. Nonaktifkan akun sebagai gantinya.', 'error');
      return;
    }
    setState((prev) => ({ ...prev, users: prev.users.filter((u) => u.id !== kasirId) }));
    pushToast('Akun kasir berhasil dihapus.');
  };

  const handleDeleteTransaksi = (transaksiId: number) => {
    if (currentUser?.role !== 'admin') return;
    const target = state.transaksi.find((t) => t.id === transaksiId);
    setState((prev) => ({
      ...prev,
      transaksi: prev.transaksi.filter((t) => t.id !== transaksiId),
    }));
    pushToast(`Transaksi ${target?.kodeTransaksi ?? ''} berhasil dibatalkan dan dihapus.`);
  };

  // ==================== KASIR HANDLERS ====================
  const handleSavePelanggan = (data: {
    id?: number;
    nama: string;
    noHp: string;
    alamat: string;
  }): string | null => {
    const duplicateHp = state.pelanggan.some(
      (p) => p.noHp === data.noHp && p.id !== data.id && !p.deletedAt
    );
    if (duplicateHp) {
      return 'Nomor HP sudah terdaftar pada pelanggan lain.';
    }

    if (data.id) {
      setState((prev) => ({
        ...prev,
        pelanggan: prev.pelanggan.map((p) =>
          p.id === data.id ? { ...p, nama: data.nama, noHp: data.noHp, alamat: data.alamat } : p
        ),
      }));
      pushToast('Data pelanggan berhasil diperbarui.');
    }
    return null;
  };

  const handleQuickAddPelanggan = (data: {
    nama: string;
    noHp: string;
    alamat: string;
  }): { pelanggan?: Pelanggan; error?: string } => {
    const duplicateHp = state.pelanggan.some((p) => p.noHp === data.noHp && !p.deletedAt);
    if (duplicateHp) {
      return { error: 'Nomor HP sudah terdaftar.' };
    }
    const nextId = Math.max(0, ...state.pelanggan.map((p) => p.id)) + 1;
    const created: Pelanggan = {
      id: nextId,
      nama: data.nama,
      noHp: data.noHp,
      alamat: data.alamat,
      createdAt: new Date().toISOString(),
      deletedAt: null,
    };
    setState((prev) => ({ ...prev, pelanggan: [...prev.pelanggan, created] }));
    pushToast(`Pelanggan "${created.nama}" ditambahkan dan langsung dipilih.`);
    return { pelanggan: created };
  };

  const handleDeletePelanggan = (pelangganId: number) => {
    setState((prev) => ({
      ...prev,
      pelanggan: prev.pelanggan.map((p) =>
        p.id === pelangganId ? { ...p, deletedAt: new Date().toISOString() } : p
      ),
    }));
    pushToast('Data pelanggan berhasil dihapus.');
  };

  const handleCreateTransaksi = (data: {
    pelangganId: number;
    paketId: number;
    berat: number;
    jumlahBayar: number;
    catatan: string | null;
  }): { transaksi?: Transaksi; error?: string } => {
    if (!currentUser || currentUser.role !== 'kasir') {
      return { error: 'Hanya kasir yang dapat membuat transaksi.' };
    }
    const paket = state.paket.find((p) => p.id === data.paketId && !p.deletedAt);
    if (!paket) {
      return { error: 'Paket tidak valid atau sudah dihapus.' };
    }

    const totalHarga = hitungTotalHarga(data.berat, paket.hargaPerKg);
    if (data.jumlahBayar < totalHarga) {
      return { error: 'Uang diterima kurang dari total tagihan.' };
    }

    const now = new Date();
    const selesai = new Date(now);
    selesai.setDate(now.getDate() + paket.durasiHari);

    const nextId = Math.max(0, ...state.transaksi.map((t) => t.id)) + 1;
    const created: Transaksi = {
      id: nextId,
      kodeTransaksi: generateKodeTransaksi(state.transaksi, now),
      pelangganId: data.pelangganId,
      paketId: paket.id,
      userId: currentUser.id,
      berat: data.berat,
      hargaPerKg: paket.hargaPerKg,
      totalHarga,
      jumlahBayar: data.jumlahBayar,
      tanggalMasuk: now.toISOString(),
      tanggalSelesai: selesai.toISOString(),
      status: 'diproses',
      catatan: data.catatan,
    };

    setState((prev) => ({ ...prev, transaksi: [created, ...prev.transaksi] }));
    setPreselectedPelangganId(null);
    pushToast(`Transaksi ${created.kodeTransaksi} berhasil disimpan.`);
    setNotaTransaksiId(created.id);
    setKasirRoute('transaksi-list');
    return { transaksi: created };
  };

  const handleUpdateStatus = (transaksiId: number, nextStatus: LaundryStatus) => {
    const trx = state.transaksi.find((t) => t.id === transaksiId);
    if (!trx || !currentUser || currentUser.role !== 'kasir' || trx.userId !== currentUser.id) {
      pushToast('Anda tidak memiliki izin mengubah transaksi ini.', 'error');
      return;
    }

    if (getNextAllowedStatus(trx.status) !== nextStatus) {
      pushToast('Status hanya dapat maju berurutan dan tidak boleh mundur.', 'error');
      return;
    }

    setState((prev) => ({
      ...prev,
      transaksi: prev.transaksi.map((t) => (t.id === transaksiId ? { ...t, status: nextStatus } : t)),
    }));
    pushToast(`Status ${trx.kodeTransaksi} diperbarui menjadi ${nextStatus.toUpperCase()}.`);
  };

  const pageTitle = !currentUser
    ? 'Masuk'
    : currentUser.role === 'admin'
      ? {
          dashboard: 'Dashboard Admin',
          paket: 'Kelola Paket Laundry',
          kasir: 'Kelola Akun Kasir',
          transaksi: 'Data Transaksi',
          laporan: 'Laporan Pendapatan',
        }[adminRoute]
      : {
          dashboard: 'Dashboard Kasir',
          'transaksi-baru': 'Transaksi Baru',
          'transaksi-list': 'Daftar Transaksi Saya',
          pelanggan: 'Data Pelanggan',
        }[kasirRoute];

  const detailTransaksi = state.transaksi.find((t) => t.id === detailTransaksiId) ?? null;
  const notaTransaksi = state.transaksi.find((t) => t.id === notaTransaksiId) ?? null;

  return (
    <div className="min-h-screen relative">
      {/* Wallpaper Gradient Mesh */}
      <div className="mac-wallpaper" aria-hidden="true">
        <div className="mac-blob mac-blob-1" />
        <div className="mac-blob mac-blob-2" />
        <div className="mac-blob mac-blob-3" />
        <div className="mac-blob mac-blob-4" />
      </div>

      <ToastCenter
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      {!currentUser ? (
        <LoginLockScreen
          users={state.users}
          theme={theme}
          onToggleTheme={toggleTheme}
          onLoginSuccess={handleLogin}
        />
      ) : (
        <>
          <MenuBar
            currentUser={currentUser}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenSpotlight={() => setSpotlightOpen(true)}
            onLogout={handleLogout}
          />

          <main className="relative z-10 px-3 sm:px-5 py-4 flex justify-center items-start min-h-[calc(100vh-28px)] no-print">
            <div className="mac-glass rounded-[16px] w-full max-w-[1380px] min-h-[calc(100vh-64px)] flex flex-col overflow-hidden">
              {/* Window Title Bar */}
              <div
                className="h-[46px] px-4 border-b border-black/10 dark:border-white/10 flex items-center justify-between"
                style={{ background: 'var(--mac-glass-subtle)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 group" aria-hidden="true">
                    <span className="w-3 h-3 rounded-full bg-[#FF5F56] inline-flex items-center justify-center text-[9px] font-bold text-transparent group-hover:text-black/60">
                      ×
                    </span>
                    <span className="w-3 h-3 rounded-full bg-[#FFBD2E] inline-flex items-center justify-center text-[9px] font-bold text-transparent group-hover:text-black/60">
                      −
                    </span>
                    <span className="w-3 h-3 rounded-full bg-[#27C93F] inline-flex items-center justify-center text-[9px] font-bold text-transparent group-hover:text-black/60">
                      +
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (window.innerWidth < 1024) {
                        setMobileDrawerOpen((o) => !o);
                      } else {
                        setSidebarCollapsed((c) => !c);
                      }
                    }}
                    className="btn-mac-secondary p-1.5 cursor-pointer"
                    title="Toggle Sidebar"
                  >
                    <PanelLeft className="w-4 h-4" />
                  </button>

                  <span className="font-semibold text-[14px]">{pageTitle}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setSpotlightOpen(true)}
                  className="btn-mac-secondary px-2.5 py-1 text-[12px] inline-flex items-center gap-1.5 cursor-pointer"
                  title="Pencarian Cepat (Ctrl/Cmd + K)"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline opacity-65 font-mono">⌘K</span>
                </button>
              </div>

              {/* Window Body: Finder Sidebar + Main Content */}
              <div className="flex flex-1 min-h-0 relative">
                {mobileDrawerOpen && (
                  <div
                    className="fixed inset-0 z-40 bg-black/25 lg:hidden"
                    onClick={() => setMobileDrawerOpen(false)}
                  />
                )}

                <aside
                  className={`${
                    mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                  } fixed lg:static top-[28px] bottom-0 left-0 z-50 lg:z-auto transition-all duration-200 border-r border-black/10 dark:border-white/10 p-3 flex flex-col gap-1 shrink-0 ${
                    sidebarCollapsed ? 'lg:w-[70px]' : 'w-[244px]'
                  }`}
                  style={{
                    background: 'var(--mac-sidebar-bg)',
                    backdropFilter: 'blur(24px)',
                  }}
                >
                  {currentUser.role === 'admin' ? (
                    <>
                      {!sidebarCollapsed && (
                        <div className="px-2.5 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider opacity-50">
                          Monitoring
                        </div>
                      )}
                      {[
                        { id: 'dashboard' as AdminRoute, label: 'Dashboard', icon: Gauge },
                        { id: 'transaksi' as AdminRoute, label: 'Data Transaksi', icon: Receipt },
                        { id: 'laporan' as AdminRoute, label: 'Laporan', icon: BarChart3 },
                      ].map((item) => {
                        const Icon = item.icon;
                        const active = adminRoute === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setAdminRoute(item.id);
                              setMobileDrawerOpen(false);
                            }}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-full text-[13.5px] font-medium transition-colors cursor-pointer ${
                              sidebarCollapsed ? 'justify-center px-2' : ''
                            } ${
                              active
                                ? 'bg-[#007AFF]/15 dark:bg-[#0A84FF]/25 text-[#007AFF] dark:text-[#0A84FF] font-semibold'
                                : 'hover:bg-black/5 dark:hover:bg-white/8'
                            }`}
                          >
                            <Icon className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF] shrink-0" />
                            {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                          </button>
                        );
                      })}

                      {!sidebarCollapsed && (
                        <div className="px-2.5 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider opacity-50">
                          Master Data
                        </div>
                      )}
                      {[
                        { id: 'paket' as AdminRoute, label: 'Kelola Paket', icon: Box },
                        { id: 'kasir' as AdminRoute, label: 'Kelola Kasir', icon: Users },
                      ].map((item) => {
                        const Icon = item.icon;
                        const active = adminRoute === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setAdminRoute(item.id);
                              setMobileDrawerOpen(false);
                            }}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-full text-[13.5px] font-medium transition-colors cursor-pointer ${
                              sidebarCollapsed ? 'justify-center px-2' : ''
                            } ${
                              active
                                ? 'bg-[#007AFF]/15 dark:bg-[#0A84FF]/25 text-[#007AFF] dark:text-[#0A84FF] font-semibold'
                                : 'hover:bg-black/5 dark:hover:bg-white/8'
                            }`}
                          >
                            <Icon className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF] shrink-0" />
                            {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                          </button>
                        );
                      })}
                    </>
                  ) : (
                    <>
                      {!sidebarCollapsed && (
                        <div className="px-2.5 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider opacity-50">
                          Operasional
                        </div>
                      )}
                      {[
                        { id: 'dashboard' as KasirRoute, label: 'Dashboard', icon: Gauge },
                        { id: 'transaksi-baru' as KasirRoute, label: 'Transaksi Baru', icon: PlusCircle },
                        { id: 'transaksi-list' as KasirRoute, label: 'Daftar Transaksi', icon: ShoppingBasket },
                      ].map((item) => {
                        const Icon = item.icon;
                        const active = kasirRoute === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setKasirRoute(item.id);
                              setMobileDrawerOpen(false);
                            }}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-full text-[13.5px] font-medium transition-colors cursor-pointer ${
                              sidebarCollapsed ? 'justify-center px-2' : ''
                            } ${
                              active
                                ? 'bg-[#007AFF]/15 dark:bg-[#0A84FF]/25 text-[#007AFF] dark:text-[#0A84FF] font-semibold'
                                : 'hover:bg-black/5 dark:hover:bg-white/8'
                            }`}
                          >
                            <Icon className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF] shrink-0" />
                            {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                          </button>
                        );
                      })}

                      {!sidebarCollapsed && (
                        <div className="px-2.5 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider opacity-50">
                          Pelanggan
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setHistoryPelangganId(null);
                          setKasirRoute('pelanggan');
                          setMobileDrawerOpen(false);
                        }}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-full text-[13.5px] font-medium transition-colors cursor-pointer ${
                          sidebarCollapsed ? 'justify-center px-2' : ''
                        } ${
                          kasirRoute === 'pelanggan'
                            ? 'bg-[#007AFF]/15 dark:bg-[#0A84FF]/25 text-[#007AFF] dark:text-[#0A84FF] font-semibold'
                            : 'hover:bg-black/5 dark:hover:bg-white/8'
                        }`}
                      >
                        <UserSquare2 className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF] shrink-0" />
                        {!sidebarCollapsed && <span className="truncate">Data Pelanggan</span>}
                      </button>
                    </>
                  )}
                </aside>

                {/* Main Viewport */}
                <section className="flex-1 min-w-0 p-4 sm:p-6">
                  {currentUser.role === 'admin' ? (
                    <>
                      {adminRoute === 'dashboard' && (
                        <AdminDashboard
                          transaksiList={state.transaksi}
                          pelangganList={state.pelanggan}
                          paketList={state.paket}
                          users={state.users}
                          onViewAllTransaksi={() => setAdminRoute('transaksi')}
                          onSelectTransaksi={(trx) => setDetailTransaksiId(trx.id)}
                        />
                      )}
                      {adminRoute === 'paket' && (
                        <AdminPaketPage
                          paketList={state.paket}
                          transaksiList={state.transaksi}
                          onSavePaket={handleSavePaket}
                          onDeletePaket={handleDeletePaket}
                        />
                      )}
                      {adminRoute === 'kasir' && (
                        <AdminKasirPage
                          users={state.users}
                          currentUserId={currentUser.id}
                          transaksiList={state.transaksi}
                          onSaveKasir={handleSaveKasir}
                          onToggleActive={handleToggleKasirActive}
                          onDeleteKasir={handleDeleteKasir}
                        />
                      )}
                      {adminRoute === 'transaksi' && (
                        <AdminTransaksiPage
                          transaksiList={state.transaksi}
                          pelangganList={state.pelanggan}
                          paketList={state.paket}
                          users={state.users}
                          onSelectTransaksi={(trx) => setDetailTransaksiId(trx.id)}
                          onDeleteTransaksi={handleDeleteTransaksi}
                        />
                      )}
                      {adminRoute === 'laporan' && (
                        <AdminLaporanPage transaksiList={state.transaksi} users={state.users} />
                      )}
                    </>
                  ) : (
                    <>
                      {kasirRoute === 'dashboard' && (
                        <KasirDashboard
                          currentUserId={currentUser.id}
                          transaksiList={state.transaksi}
                          pelangganList={state.pelanggan}
                          paketList={state.paket}
                          onCreateTransaksi={() => setKasirRoute('transaksi-baru')}
                          onSelectTransaksi={(trx) => setDetailTransaksiId(trx.id)}
                        />
                      )}
                      {kasirRoute === 'transaksi-baru' && (
                        <KasirTransaksiBaruPage
                          pelangganList={state.pelanggan}
                          paketList={state.paket}
                          preselectedPelangganId={preselectedPelangganId}
                          onQuickAddPelanggan={handleQuickAddPelanggan}
                          onSubmitTransaksi={handleCreateTransaksi}
                        />
                      )}
                      {kasirRoute === 'transaksi-list' && (
                        <KasirTransaksiListPage
                          currentUserId={currentUser.id}
                          transaksiList={state.transaksi}
                          pelangganList={state.pelanggan}
                          paketList={state.paket}
                          onCreateTransaksi={() => setKasirRoute('transaksi-baru')}
                          onUpdateStatus={handleUpdateStatus}
                          onSelectTransaksi={(trx) => setDetailTransaksiId(trx.id)}
                          onPrintNota={(trx) => setNotaTransaksiId(trx.id)}
                        />
                      )}
                      {kasirRoute === 'pelanggan' && (
                        <KasirPelangganPage
                          currentUserId={currentUser.id}
                          pelangganList={state.pelanggan}
                          transaksiList={state.transaksi}
                          paketList={state.paket}
                          initialSelectedPelangganId={historyPelangganId}
                          onSavePelanggan={handleSavePelanggan}
                          onDeletePelanggan={handleDeletePelanggan}
                          onCreateTransaksiFor={(pid) => {
                            setPreselectedPelangganId(pid);
                            setKasirRoute('transaksi-baru');
                          }}
                        />
                      )}
                    </>
                  )}
                </section>
              </div>
            </div>
          </main>

          <SpotlightModal
            open={spotlightOpen}
            currentUser={currentUser}
            transaksiList={state.transaksi}
            pelangganList={state.pelanggan}
            onClose={() => setSpotlightOpen(false)}
            onSelectTransaksi={(trx) => setDetailTransaksiId(trx.id)}
            onSelectPelanggan={(p) => {
              setHistoryPelangganId(p.id);
              setKasirRoute('pelanggan');
            }}
          />

          <TransaksiDetailModal
            transaksi={detailTransaksi}
            currentUser={currentUser}
            pelanggan={state.pelanggan.find((p) => p.id === detailTransaksi?.pelangganId)}
            paket={state.paket.find((pk) => pk.id === detailTransaksi?.paketId)}
            kasir={state.users.find((u) => u.id === detailTransaksi?.userId)}
            onClose={() => setDetailTransaksiId(null)}
            onUpdateStatus={handleUpdateStatus}
            onPrintNota={(trx) => setNotaTransaksiId(trx.id)}
            onDeleteTransaksi={handleDeleteTransaksi}
          />
        </>
      )}

      <NotaStrukModal
        transaksi={notaTransaksi}
        pelanggan={state.pelanggan.find((p) => p.id === notaTransaksi?.pelangganId)}
        paket={state.paket.find((pk) => pk.id === notaTransaksi?.paketId)}
        kasir={state.users.find((u) => u.id === notaTransaksi?.userId)}
        onClose={() => setNotaTransaksiId(null)}
      />
    </div>
  );
}
