<?php

namespace App\Http\Controllers;

use App\Models\Paket;
use App\Models\Pelanggan;
use App\Models\Transaksi;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function index(): RedirectResponse
    {
        $user = Auth::user();

        return redirect()->route($user->isAdmin() ? 'admin.dashboard' : 'kasir.dashboard');
    }

    public function admin(): View
    {
        $today = now()->toDateString();

        $stats = [
            'total_pendapatan' => Transaksi::sum('total_harga'),
            'pendapatan_hari_ini' => Transaksi::whereDate('tanggal_masuk', $today)->sum('total_harga'),
            'transaksi_hari_ini' => Transaksi::whereDate('tanggal_masuk', $today)->count(),
            'dalam_proses' => Transaksi::where('status', Transaksi::STATUS_DIPROSES)->count(),
            'siap_diambil' => Transaksi::where('status', Transaksi::STATUS_SELESAI)->count(),
            'total_pelanggan' => Pelanggan::count(),
            'total_paket' => Paket::count(),
            'kasir_aktif' => User::where('role', 'kasir')->where('is_active', true)->count(),
        ];

        $recentTransaksis = Transaksi::with(['pelanggan', 'paket', 'user'])
            ->latest('tanggal_masuk')
            ->limit(8)
            ->get();

        return view('admin.dashboard', compact('stats', 'recentTransaksis'));
    }

    public function kasir(): View
    {
        $userId = Auth::id();
        $today = now()->toDateString();

        $stats = [
            'transaksi_hari_ini' => Transaksi::where('user_id', $userId)->whereDate('tanggal_masuk', $today)->count(),
            'omzet_hari_ini' => Transaksi::where('user_id', $userId)->whereDate('tanggal_masuk', $today)->sum('total_harga'),
            'dalam_proses' => Transaksi::where('user_id', $userId)->where('status', Transaksi::STATUS_DIPROSES)->count(),
            'siap_diambil' => Transaksi::where('user_id', $userId)->where('status', Transaksi::STATUS_SELESAI)->count(),
        ];

        $recentTransaksis = Transaksi::with(['pelanggan', 'paket'])
            ->where('user_id', $userId)
            ->latest('tanggal_masuk')
            ->limit(8)
            ->get();

        return view('kasir.dashboard', compact('stats', 'recentTransaksis'));
    }
}
