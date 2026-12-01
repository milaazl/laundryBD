@extends('layouts.app')

@section('title', 'Riwayat Pelanggan')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h2 class="h4 fw-bold mb-0">{{ $pelanggan->nama }}</h2>
        <p class="text-muted small mb-0">{{ $pelanggan->no_hp }} &bull; {{ $pelanggan->alamat }}</p>
    </div>
    <div class="d-flex gap-2">
        <a href="{{ route('kasir.transaksi.create', ['pelanggan_id' => $pelanggan->id]) }}" class="btn btn-primary btn-sm">
            <i class="bi bi-plus-circle me-1"></i> Transaksi Baru
        </a>
        <a href="{{ route('kasir.pelanggan.index') }}" class="btn btn-outline-secondary btn-sm">Kembali</a>
    </div>
</div>

<div class="card border-0 shadow-sm">
    <div class="card-header bg-transparent py-3">
        <h5 class="h6 fw-bold mb-0">Riwayat Transaksi ({{ $pelanggan->transaksis->count() }})</h5>
    </div>
    <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th>Kode</th>
                    <th>Tanggal Masuk</th>
                    <th>Paket</th>
                    <th>Berat</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th class="text-end">Aksi</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($pelanggan->transaksis as $trx)
                    <tr>
                        <td class="fw-semibold font-monospace small">{{ $trx->kode_transaksi }}</td>
                        <td class="small">{{ $trx->tanggal_masuk->format('d M Y H:i') }}</td>
                        <td>{{ $trx->paket?->nama_paket ?? '-' }}</td>
                        <td>{{ number_format($trx->berat, 1, ',', '.') }} kg</td>
                        <td class="fw-semibold">Rp{{ number_format($trx->total_harga, 0, ',', '.') }}</td>
                        <td><span class="badge {{ $trx->statusBadgeClass() }}">{{ $trx->statusLabel() }}</span></td>
                        <td class="text-end">
                            <a href="{{ route('transaksi.show', $trx) }}" class="btn btn-outline-secondary btn-sm">Detail</a>
                            <a href="{{ route('transaksi.nota', $trx) }}" class="btn btn-outline-primary btn-sm">Nota</a>
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="7" class="text-center text-muted py-4">Pelanggan ini belum memiliki riwayat transaksi.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection
