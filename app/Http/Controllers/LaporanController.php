<?php

namespace App\Http\Controllers;

use App\Models\Transaksi;
use Illuminate\Http\Request;
use Illuminate\View\View;

class LaporanController extends Controller
{
    public function index(Request $request): View
    {
        $startDate = $request->query('start_date', now()->startOfMonth()->toDateString());
        $endDate = $request->query('end_date', now()->toDateString());

        $transaksis = Transaksi::with(['pelanggan', 'paket', 'user'])
            ->when($startDate, fn ($q) => $q->whereDate('tanggal_masuk', '>=', $startDate))
            ->when($endDate, fn ($q) => $q->whereDate('tanggal_masuk', '<=', $endDate))
            ->latest('tanggal_masuk')
            ->get();

        $summary = [
            'count' => $transaksis->count(),
            'berat' => $transaksis->sum('berat'),
            'total' => $transaksis->sum('total_harga'),
        ];

        $rekapHarian = $transaksis
            ->groupBy(fn ($trx) => $trx->tanggal_masuk->format('Y-m-d'))
            ->map(function ($group, $tanggal) {
                return [
                    'tanggal' => $tanggal,
                    'count' => $group->count(),
                    'berat' => $group->sum('berat'),
                    'total' => $group->sum('total_harga'),
                ];
            })
            ->sortKeysDesc()
            ->values();

        $rekapPerKasir = $transaksis
            ->groupBy('user_id')
            ->map(function ($group) {
                $first = $group->first();
                return [
                    'name' => $first->user?->name ?? 'Kasir #' . $first->user_id,
                    'kode_label' => $first->user?->kode_label ?? '-',
                    'count' => $group->count(),
                    'berat' => $group->sum('berat'),
                    'total' => $group->sum('total_harga'),
                ];
            })
            ->sortByDesc('total')
            ->values();

        return view('admin.laporan.index', compact(
            'transaksis',
            'startDate',
            'endDate',
            'summary',
            'rekapHarian',
            'rekapPerKasir'
        ));
    }
}
