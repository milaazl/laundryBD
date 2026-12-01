@extends('layouts.app')

@section('title', 'Dashboard Kasir')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h2 class="h4 fw-bold mb-0">Dashboard Kasir</h2>
        <p class="text-muted small mb-0">Halo, {{ auth()->user()->name }} ({{ auth()->user()->kode_label }})</p>
    </div>
    <a href="{{ route('kasir.transaksi.create') }}" class="btn btn-primary btn-sm">
        <i class="bi bi-plus-circle me-1"></i> Transaksi Baru
    </a>
</div>

<div class="row g-3 mb-4">
    <div class="col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
                <div class="text-muted small mb-1">Transaksi Hari Ini</div>
                <div class="h4 fw-bold mb-0">{{ $stats['transaksi_hari_ini'] }}</div>
            </div>
        </div>
    </div>
    <div class="col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
                <div class="text-muted small mb-1">Omzet Hari Ini</div>
                <div class="h4 fw-bold text-primary mb-0">Rp{{ number_format($stats['omzet_hari_ini'], 0, ',', '.') }}</div>
            </div>
        </div>
    </div>
    <div class="col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
                <div class="text-muted small mb-1">Sedang Diproses</div>
                <div class="h4 fw-bold text-warning mb-0">{{ $stats['dalam_proses'] }}</div>
            </div>
        </div>
    </div>
    <div class="col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
                <div class="text-muted small mb-1">Siap Diambil</div>
                <div class="h4 fw-bold text-info mb-0">{{ $stats['siap_diambil'] }}</div>
            </div>
        </div>
    </div>
</div>

<div class="card border-0 shadow-sm">
    <div class="card-header bg-transparent d-flex justify-content-between align-items-center py-3">
        <h5 class="h6 fw-bold mb-0">Transaksi Terakhir Saya</h5>
        <a href="{{ route('kasir.transaksi.index') }}" class="btn btn-outline-primary btn-sm">Lihat Semua</a>
    </div>
    <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th>Kode</th>
                    <th>Pelanggan</th>
                    <th>Paket</th>
                    <th>Berat</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th class="text-end">Aksi</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($recentTransaksis as $trx)
                    <tr>
                        <td class="fw-semibold font-monospace small">{{ $trx->kode_transaksi }}</td>
                        <td>{{ $trx->pelanggan?->nama ?? '-' }}</td>
                        <td>{{ $trx->paket?->nama_paket ?? '-' }}</td>
                        <td>{{ number_format($trx->berat, 1, ',', '.') }} kg</td>
                        <td class="fw-semibold">Rp{{ number_format($trx->total_harga, 0, ',', '.') }}</td>
                        <td><span class="badge {{ $trx->statusBadgeClass() }}">{{ $trx->statusLabel() }}</span></td>
                        <td class="text-end">
                            <a href="{{ route('transaksi.show', $trx) }}" class="btn btn-outline-secondary btn-sm">Detail</a>
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="7" class="text-center text-muted py-4">Belum ada transaksi yang Anda buat.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection
