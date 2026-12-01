@extends('layouts.app')

@section('title', 'Laporan Pendapatan')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h2 class="h4 fw-bold mb-0">Laporan Pendapatan</h2>
        <p class="text-muted small mb-0">Periode {{ $startDate ?: '-' }} s/d {{ $endDate ?: '-' }}</p>
    </div>
    <button type="button" onclick="window.print()" class="btn btn-primary btn-sm no-print">
        <i class="bi bi-printer me-1"></i> Cetak Laporan
    </button>
</div>

<div class="card border-0 shadow-sm mb-4 no-print">
    <div class="card-body">
        <form action="{{ route('admin.laporan.index') }}" method="GET" class="row g-3 align-items-end">
            <div class="col-sm-4">
                <label class="form-label small fw-semibold">Dari Tanggal</label>
                <input type="date" name="start_date" class="form-control form-control-sm" value="{{ $startDate }}">
            </div>
            <div class="col-sm-4">
                <label class="form-label small fw-semibold">Sampai Tanggal</label>
                <input type="date" name="end_date" class="form-control form-control-sm" value="{{ $endDate }}">
            </div>
            <div class="col-sm-4 d-flex gap-2">
                <button type="submit" class="btn btn-primary btn-sm flex-grow-1">Tampilkan</button>
                <a href="{{ route('admin.laporan.index') }}" class="btn btn-outline-secondary btn-sm">Bulan Ini</a>
            </div>
        </form>
    </div>
</div>

<div class="row g-3 mb-4">
    <div class="col-md-4">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="text-muted small">Jumlah Transaksi</div>
                <div class="h4 fw-bold mb-0">{{ $summary['count'] }}</div>
            </div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="text-muted small">Total Berat Cucian</div>
                <div class="h4 fw-bold mb-0">{{ number_format($summary['berat'], 1, ',', '.') }} kg</div>
            </div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="text-muted small">Total Pendapatan</div>
                <div class="h4 fw-bold text-primary mb-0">Rp{{ number_format($summary['total'], 0, ',', '.') }}</div>
            </div>
        </div>
    </div>
</div>

<div class="row g-4">
    <div class="col-lg-7">
        <div class="card border-0 shadow-sm h-100">
            <div class="card-header bg-transparent py-3">
                <h5 class="h6 fw-bold mb-0">Rekapitulasi Harian</h5>
            </div>
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead class="table-light">
                        <tr>
                            <th>Tanggal</th>
                            <th>Transaksi</th>
                            <th>Total Berat</th>
                            <th class="text-end">Pendapatan</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse ($rekapHarian as $row)
                            <tr>
                                <td>{{ \Carbon\Carbon::parse($row['tanggal'])->format('d M Y') }}</td>
                                <td>{{ $row['count'] }}</td>
                                <td>{{ number_format($row['berat'], 1, ',', '.') }} kg</td>
                                <td class="text-end fw-semibold">Rp{{ number_format($row['total'], 0, ',', '.') }}</td>
                            </tr>
                        @empty
                            <tr>
                                <td colspan="4" class="text-center text-muted py-4">Tidak ada data pada periode ini.</td>
                            </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <div class="col-lg-5">
        <div class="card border-0 shadow-sm h-100">
            <div class="card-header bg-transparent py-3">
                <h5 class="h6 fw-bold mb-0">Rekap Per Kasir</h5>
            </div>
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead class="table-light">
                        <tr>
                            <th>Kasir</th>
                            <th>Transaksi</th>
                            <th class="text-end">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse ($rekapPerKasir as $row)
                            <tr>
                                <td>
                                    <div class="fw-semibold">{{ $row['name'] }}</div>
                                    <div class="small text-muted">{{ $row['kode_label'] }}</div>
                                </td>
                                <td>{{ $row['count'] }} ({{ number_format($row['berat'], 1, ',', '.') }} kg)</td>
                                <td class="text-end fw-semibold">Rp{{ number_format($row['total'], 0, ',', '.') }}</td>
                            </tr>
                        @empty
                            <tr>
                                <td colspan="3" class="text-center text-muted py-4">Tidak ada data.</td>
                            </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
@endsection
