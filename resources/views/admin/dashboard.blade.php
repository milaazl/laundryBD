@extends('layouts.app')

@section('title', 'Dashboard Admin')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h2 class="h4 fw-bold mb-0">Dashboard Admin</h2>
        <p class="text-muted small mb-0">Ringkasan operasional dan pendapatan LaundryMate</p>
    </div>
    <a href="{{ route('admin.laporan.index') }}" class="btn btn-primary btn-sm">
        <i class="bi bi-bar-chart-line me-1"></i> Lihat Laporan
    </a>
</div>

<div class="row g-3 mb-4">
    <div class="col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
                <div class="text-muted small mb-1">Total Pendapatan</div>
                <div class="h4 fw-bold text-primary mb-1">Rp{{ number_format($stats['total_pendapatan'], 0, ',', '.') }}</div>
                <div class="small text-muted">Hari ini: Rp{{ number_format($stats['pendapatan_hari_ini'], 0, ',', '.') }}</div>
            </div>
        </div>
    </div>
    <div class="col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
                <div class="text-muted small mb-1">Transaksi Hari Ini</div>
                <div class="h4 fw-bold mb-1">{{ $stats['transaksi_hari_ini'] }}</div>
                <div class="small text-muted">Dalam proses: {{ $stats['dalam_proses'] }} | Siap ambil: {{ $stats['siap_diambil'] }}</div>
            </div>
        </div>
    </div>
    <div class="col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
                <div class="text-muted small mb-1">Total Pelanggan</div>
                <div class="h4 fw-bold mb-1">{{ $stats['total_pelanggan'] }}</div>
                <div class="small text-muted">Pelanggan aktif terdaftar</div>
            </div>
        </div>
    </div>
    <div class="col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
                <div class="text-muted small mb-1">Paket & Kasir</div>
                <div class="h4 fw-bold mb-1">{{ $stats['total_paket'] }} Paket</div>
                <div class="small text-muted">{{ $stats['kasir_aktif'] }} kasir aktif</div>
            </div>
        </div>
    </div>
</div>

<div class="card border-0 shadow-sm">
    <div class="card-header bg-transparent d-flex justify-content-between align-items-center py-3">
        <h5 class="card-title h6 fw-bold mb-0">Transaksi Terbaru</h5>
        <a href="{{ route('admin.transaksi.index') }}" class="btn btn-outline-primary btn-sm">Lihat Semua</a>
    </div>
    <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th>Kode</th>
                    <th>Pelanggan</th>
                    <th>Paket</th>
                    <th>Kasir</th>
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
                        <td>{{ $trx->user?->name ?? '-' }}</td>
                        <td>{{ number_format($trx->berat, 1, ',', '.') }} kg</td>
                        <td class="fw-semibold">Rp{{ number_format($trx->total_harga, 0, ',', '.') }}</td>
                        <td><span class="badge {{ $trx->statusBadgeClass() }}">{{ $trx->statusLabel() }}</span></td>
                        <td class="text-end">
                            <a href="{{ route('transaksi.show', $trx) }}" class="btn btn-outline-secondary btn-sm">Detail</a>
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="8" class="text-center text-muted py-4">Belum ada transaksi.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection
