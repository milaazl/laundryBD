@extends('layouts.app')

@section('title', 'Nota ' . $transaksi->kode_transaksi)

@section('content')
<div class="d-flex justify-content-between align-items-center mb-4 no-print">
    <h2 class="h4 fw-bold mb-0">Nota / Struk Transaksi</h2>
    <div class="d-flex gap-2">
        <button type="button" onclick="window.print()" class="btn btn-primary btn-sm">
            <i class="bi bi-printer me-1"></i> Cetak Struk
        </button>
        <a href="{{ auth()->user()->isAdmin() ? route('admin.transaksi.index') : route('kasir.transaksi.index') }}" class="btn btn-outline-secondary btn-sm">
            Kembali
        </a>
    </div>
</div>

<div class="card border-0 shadow-sm mx-auto" style="max-width: 440px;">
    <div class="card-body p-4 font-monospace small">
        <div class="text-center mb-3">
            <div class="fw-bold fs-5">LAUNDRYMATE</div>
            <div class="text-muted">Sistem Manajemen Laundry</div>
            <div class="text-muted">================================</div>
        </div>

        <div class="d-flex justify-content-between mb-1">
            <span>Kode</span>
            <span class="fw-bold">{{ $transaksi->kode_transaksi }}</span>
        </div>
        <div class="d-flex justify-content-between mb-1">
            <span>Masuk</span>
            <span>{{ $transaksi->tanggal_masuk->format('d/m/Y H:i') }}</span>
        </div>
        <div class="d-flex justify-content-between mb-1">
            <span>Est. Selesai</span>
            <span>{{ $transaksi->tanggal_selesai->format('d/m/Y H:i') }}</span>
        </div>
        <div class="d-flex justify-content-between mb-1">
            <span>Kasir</span>
            <span>{{ $transaksi->user?->name ?? '-' }}</span>
        </div>
        <div class="d-flex justify-content-between mb-2">
            <span>Pelanggan</span>
            <span>{{ $transaksi->pelanggan?->nama ?? '-' }}</span>
        </div>

        <div class="border-top border-bottom py-2 my-2">
            <div class="fw-bold">{{ $transaksi->paket?->nama_paket ?? '-' }}</div>
            <div class="d-flex justify-content-between">
                <span>{{ number_format($transaksi->berat, 1, ',', '.') }} kg &times; Rp{{ number_format($transaksi->harga_per_kg, 0, ',', '.') }}</span>
                <span class="fw-bold">Rp{{ number_format($transaksi->total_harga, 0, ',', '.') }}</span>
            </div>
            @if ($transaksi->catatan)
                <div class="text-muted mt-1">Catatan: {{ $transaksi->catatan }}</div>
            @endif
        </div>

        <div class="d-flex justify-content-between mb-1">
            <span>Total</span>
            <span class="fw-bold">Rp{{ number_format($transaksi->total_harga, 0, ',', '.') }}</span>
        </div>
        <div class="d-flex justify-content-between mb-1">
            <span>Bayar</span>
            <span>Rp{{ number_format($transaksi->jumlah_bayar, 0, ',', '.') }}</span>
        </div>
        <div class="d-flex justify-content-between mb-3">
            <span>Kembali</span>
            <span class="fw-bold">Rp{{ number_format($transaksi->kembalian(), 0, ',', '.') }}</span>
        </div>

        <div class="text-center border-top pt-3 text-muted">
            <div>Status: <strong>{{ strtoupper($transaksi->statusLabel()) }}</strong></div>
            <div class="mt-1">Terima kasih telah menggunakan LaundryMate!</div>
        </div>
    </div>
</div>
@endsection
