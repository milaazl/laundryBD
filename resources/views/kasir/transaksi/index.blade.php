@extends('layouts.app')

@section('title', 'Daftar Transaksi Saya')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h2 class="h4 fw-bold mb-0">Daftar Transaksi Saya</h2>
        <p class="text-muted small mb-0">Kelola status cucian (Diproses → Selesai → Diambil) dan cetak nota</p>
    </div>
    <a href="{{ route('kasir.transaksi.create') }}" class="btn btn-primary btn-sm">
        <i class="bi bi-plus-circle me-1"></i> Transaksi Baru
    </a>
</div>

<div class="card border-0 shadow-sm mb-3">
    <div class="card-body">
        <form action="{{ route('kasir.transaksi.index') }}" method="GET" class="row g-2 align-items-end">
            <div class="col-md-5">
                <label class="form-label small fw-semibold">Cari Kode / Pelanggan</label>
                <input type="text" name="q" class="form-control form-control-sm" value="{{ $search }}" placeholder="Kode transaksi atau nama pelanggan">
            </div>
            <div class="col-md-4">
                <label class="form-label small fw-semibold">Filter Status</label>
                <select name="status" class="form-select form-select-sm">
                    <option value="all" {{ $status === 'all' ? 'selected' : '' }}>Semua Status</option>
                    <option value="diproses" {{ $status === 'diproses' ? 'selected' : '' }}>Diproses</option>
                    <option value="selesai" {{ $status === 'selesai' ? 'selected' : '' }}>Selesai</option>
                    <option value="diambil" {{ $status === 'diambil' ? 'selected' : '' }}>Diambil</option>
                </select>
            </div>
            <div class="col-md-3 d-flex gap-2">
                <button type="submit" class="btn btn-primary btn-sm flex-grow-1">Filter</button>
                <a href="{{ route('kasir.transaksi.index') }}" class="btn btn-outline-secondary btn-sm">Reset</a>
            </div>
        </form>
    </div>
</div>

<div class="card border-0 shadow-sm">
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
                @forelse ($transaksis as $trx)
                    @php($next = $trx->nextAllowedStatus())
                    <tr>
                        <td class="fw-semibold font-monospace small">{{ $trx->kode_transaksi }}</td>
                        <td>{{ $trx->pelanggan?->nama ?? '-' }}</td>
                        <td>{{ $trx->paket?->nama_paket ?? '-' }}</td>
                        <td>{{ number_format($trx->berat, 1, ',', '.') }} kg</td>
                        <td class="fw-semibold">Rp{{ number_format($trx->total_harga, 0, ',', '.') }}</td>
                        <td><span class="badge {{ $trx->statusBadgeClass() }}">{{ $trx->statusLabel() }}</span></td>
                        <td class="text-end text-nowrap">
                            @if ($next)
                                <form action="{{ route('kasir.transaksi.status', $trx) }}" method="POST" class="d-inline">
                                    @csrf
                                    @method('PATCH')
                                    <input type="hidden" name="status" value="{{ $next }}">
                                    <button type="submit" class="btn btn-success btn-sm">
                                        Tandai {{ ucfirst($next) }}
                                    </button>
                                </form>
                            @endif
                            <a href="{{ route('transaksi.show', $trx) }}" class="btn btn-outline-secondary btn-sm">Detail</a>
                            <a href="{{ route('transaksi.nota', $trx) }}" class="btn btn-outline-primary btn-sm">Nota</a>
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="7" class="text-center text-muted py-4">Tidak ada transaksi ditemukan.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection
