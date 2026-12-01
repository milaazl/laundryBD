@extends('layouts.app')

@section('title', 'Data Transaksi')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h2 class="h4 fw-bold mb-0">Data Transaksi</h2>
        <p class="text-muted small mb-0">Seluruh transaksi laundry dari semua kasir</p>
    </div>
</div>

<div class="card border-0 shadow-sm mb-3">
    <div class="card-body">
        <form action="{{ route('admin.transaksi.index') }}" method="GET" class="row g-2 align-items-end">
            <div class="col-md-5">
                <label class="form-label small fw-semibold">Cari Kode / Pelanggan</label>
                <input type="text" name="q" class="form-control form-control-sm" value="{{ $search }}" placeholder="Contoh: LM-2026... atau nama pelanggan">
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
                <button type="submit" class="btn btn-primary btn-sm flex-grow-1">
                    <i class="bi bi-search me-1"></i> Filter
                </button>
                <a href="{{ route('admin.transaksi.index') }}" class="btn btn-outline-secondary btn-sm">Reset</a>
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
                    <th>Tanggal Masuk</th>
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
                @forelse ($transaksis as $trx)
                    <tr>
                        <td class="fw-semibold font-monospace small">{{ $trx->kode_transaksi }}</td>
                        <td class="small">{{ $trx->tanggal_masuk->format('d M Y H:i') }}</td>
                        <td>{{ $trx->pelanggan?->nama ?? '-' }}</td>
                        <td>{{ $trx->paket?->nama_paket ?? '-' }}</td>
                        <td>{{ $trx->user?->name ?? '-' }}</td>
                        <td>{{ number_format($trx->berat, 1, ',', '.') }} kg</td>
                        <td class="fw-semibold">Rp{{ number_format($trx->total_harga, 0, ',', '.') }}</td>
                        <td><span class="badge {{ $trx->statusBadgeClass() }}">{{ $trx->statusLabel() }}</span></td>
                        <td class="text-end text-nowrap">
                            <a href="{{ route('transaksi.show', $trx) }}" class="btn btn-outline-secondary btn-sm">Detail</a>
                            <a href="{{ route('transaksi.nota', $trx) }}" class="btn btn-outline-primary btn-sm">Nota</a>
                            <form action="{{ route('admin.transaksi.destroy', $trx) }}" method="POST" class="d-inline" onsubmit="return confirm('Batalkan dan hapus transaksi {{ $trx->kode_transaksi }}?')">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="btn btn-outline-danger btn-sm">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </form>
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="9" class="text-center text-muted py-4">Tidak ada transaksi ditemukan.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection
