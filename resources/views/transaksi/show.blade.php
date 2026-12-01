@extends('layouts.app')

@section('title', 'Detail Transaksi ' . $transaksi->kode_transaksi)

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h2 class="h4 fw-bold mb-0">Detail Transaksi</h2>
        <p class="text-muted small mb-0 font-monospace">{{ $transaksi->kode_transaksi }}</p>
    </div>
    <div class="d-flex gap-2">
        <a href="{{ route('transaksi.nota', $transaksi) }}" class="btn btn-primary btn-sm">
            <i class="bi bi-printer me-1"></i> Lihat Nota / Struk
        </a>
        <a href="{{ auth()->user()->isAdmin() ? route('admin.transaksi.index') : route('kasir.transaksi.index') }}" class="btn btn-outline-secondary btn-sm">
            Kembali
        </a>
    </div>
</div>

<div class="row g-4">
    <div class="col-lg-7">
        <div class="card border-0 shadow-sm">
            <div class="card-body p-4">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <span class="text-muted small">Status Cucian</span>
                    <span class="badge {{ $transaksi->statusBadgeClass() }} fs-6">{{ $transaksi->statusLabel() }}</span>
                </div>
                <hr>
                <div class="row g-3 small">
                    <div class="col-6">
                        <div class="text-muted">Pelanggan</div>
                        <div class="fw-semibold">{{ $transaksi->pelanggan?->nama ?? '-' }}</div>
                        <div class="text-muted">{{ $transaksi->pelanggan?->no_hp ?? '' }}</div>
                    </div>
                    <div class="col-6">
                        <div class="text-muted">Kasir</div>
                        <div class="fw-semibold">{{ $transaksi->user?->name ?? '-' }}</div>
                        <div class="text-muted">{{ $transaksi->user?->kode_label ?? '' }}</div>
                    </div>
                    <div class="col-6">
                        <div class="text-muted">Tanggal Masuk</div>
                        <div class="fw-semibold">{{ $transaksi->tanggal_masuk->format('d M Y H:i') }}</div>
                    </div>
                    <div class="col-6">
                        <div class="text-muted">Estimasi Selesai</div>
                        <div class="fw-semibold">{{ $transaksi->tanggal_selesai->format('d M Y H:i') }}</div>
                    </div>
                    <div class="col-6">
                        <div class="text-muted">Paket</div>
                        <div class="fw-semibold">{{ $transaksi->paket?->nama_paket ?? '-' }}</div>
                    </div>
                    <div class="col-6">
                        <div class="text-muted">Berat & Tarif</div>
                        <div class="fw-semibold">{{ number_format($transaksi->berat, 1, ',', '.') }} kg &times; Rp{{ number_format($transaksi->harga_per_kg, 0, ',', '.') }}</div>
                    </div>
                    @if ($transaksi->catatan)
                        <div class="col-12">
                            <div class="text-muted">Catatan</div>
                            <div class="p-2 bg-body-tertiary rounded">{{ $transaksi->catatan }}</div>
                        </div>
                    @endif
                </div>
            </div>
        </div>
    </div>

    <div class="col-lg-5">
        <div class="card border-0 shadow-sm mb-3">
            <div class="card-body p-4">
                <h5 class="h6 fw-bold mb-3">Rincian Pembayaran</h5>
                <div class="d-flex justify-content-between mb-2">
                    <span class="text-muted">Total Tagihan</span>
                    <span class="fw-bold">Rp{{ number_format($transaksi->total_harga, 0, ',', '.') }}</span>
                </div>
                <div class="d-flex justify-content-between mb-2">
                    <span class="text-muted">Uang Diterima</span>
                    <span class="fw-semibold">Rp{{ number_format($transaksi->jumlah_bayar, 0, ',', '.') }}</span>
                </div>
                <hr>
                <div class="d-flex justify-content-between">
                    <span class="fw-semibold">Kembalian</span>
                    <span class="h5 fw-bold text-success mb-0">Rp{{ number_format($transaksi->kembalian(), 0, ',', '.') }}</span>
                </div>
            </div>
        </div>

        @if (auth()->user()->isKasir() && $transaksi->user_id === auth()->id() && $transaksi->nextAllowedStatus())
            @php($next = $transaksi->nextAllowedStatus())
            <form action="{{ route('kasir.transaksi.status', $transaksi) }}" method="POST">
                @csrf
                @method('PATCH')
                <input type="hidden" name="status" value="{{ $next }}">
                <button type="submit" class="btn btn-success w-100 fw-semibold">
                    <i class="bi bi-arrow-right-circle me-1"></i> Perbarui Status ke {{ ucfirst($next) }}
                </button>
            </form>
        @endif

        @if (auth()->user()->isAdmin())
            <form action="{{ route('admin.transaksi.destroy', $transaksi) }}" method="POST" onsubmit="return confirm('Batalkan dan hapus transaksi ini?')">
                @csrf
                @method('DELETE')
                <button type="submit" class="btn btn-outline-danger w-100">
                    <i class="bi bi-trash me-1"></i> Batalkan & Hapus Transaksi
                </button>
            </form>
        @endif
    </div>
</div>
@endsection
