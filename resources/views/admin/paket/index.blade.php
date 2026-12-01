@extends('layouts.app')

@section('title', 'Kelola Paket Laundry')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h2 class="h4 fw-bold mb-0">Kelola Paket Laundry</h2>
        <p class="text-muted small mb-0">Atur jenis paket, estimasi durasi, dan tarif per kilogram</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm" data-bs-toggle="modal" data-bs-target="#addPaketModal">
        <i class="bi bi-plus-lg me-1"></i> Tambah Paket
    </button>
</div>

<div class="card border-0 shadow-sm">
    <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th>Nama Paket</th>
                    <th>Durasi (Hari)</th>
                    <th>Harga / Kg</th>
                    <th>Jumlah Transaksi</th>
                    <th class="text-end">Aksi</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($pakets as $paket)
                    <tr>
                        <td class="fw-semibold">{{ $paket->nama_paket }}</td>
                        <td>{{ $paket->durasi_hari }} hari</td>
                        <td class="fw-semibold text-primary">Rp{{ number_format($paket->harga_per_kg, 0, ',', '.') }}</td>
                        <td>{{ $paket->transaksis_count }} transaksi</td>
                        <td class="text-end">
                            <button type="button" class="btn btn-outline-primary btn-sm" data-bs-toggle="modal" data-bs-target="#editPaketModal{{ $paket->id }}">
                                <i class="bi bi-pencil"></i> Edit
                            </button>
                            <form action="{{ route('admin.paket.destroy', $paket) }}" method="POST" class="d-inline" onsubmit="return confirm('Hapus paket {{ $paket->nama_paket }}?')">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="btn btn-outline-danger btn-sm">
                                    <i class="bi bi-trash"></i> Hapus
                                </button>
                            </form>
                        </td>
                    </tr>

                    {{-- Modal Edit Paket --}}
                    <div class="modal fade" id="editPaketModal{{ $paket->id }}" tabindex="-1" aria-hidden="true">
                        <div class="modal-dialog">
                            <form action="{{ route('admin.paket.update', $paket) }}" method="POST" class="modal-content">
                                @csrf
                                @method('PUT')
                                <div class="modal-header">
                                    <h5 class="modal-title fw-bold">Edit Paket</h5>
                                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                </div>
                                <div class="modal-body">
                                    <div class="mb-3">
                                        <label class="form-label fw-semibold small">Nama Paket</label>
                                        <input type="text" name="nama_paket" class="form-control" value="{{ $paket->nama_paket }}" required>
                                    </div>
                                    <div class="mb-3">
                                        <label class="form-label fw-semibold small">Durasi (Hari)</label>
                                        <input type="number" name="durasi_hari" class="form-control" min="1" max="30" value="{{ $paket->durasi_hari }}" required>
                                    </div>
                                    <div class="mb-0">
                                        <label class="form-label fw-semibold small">Harga per Kg (Rp)</label>
                                        <input type="number" name="harga_per_kg" class="form-control" min="500" step="500" value="{{ $paket->harga_per_kg }}" required>
                                    </div>
                                </div>
                                <div class="modal-footer">
                                    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Batal</button>
                                    <button type="submit" class="btn btn-primary btn-sm">Simpan Perubahan</button>
                                </div>
                            </form>
                        </div>
                    </div>
                @empty
                    <tr>
                        <td colspan="5" class="text-center text-muted py-4">Belum ada paket laundry.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>

{{-- Modal Tambah Paket --}}
<div class="modal fade" id="addPaketModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
        <form action="{{ route('admin.paket.store') }}" method="POST" class="modal-content">
            @csrf
            <div class="modal-header">
                <h5 class="modal-title fw-bold">Tambah Paket Laundry</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                    <label class="form-label fw-semibold small">Nama Paket</label>
                    <input type="text" name="nama_paket" class="form-control" placeholder="Contoh: Express 6 Jam" required>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold small">Durasi (Hari)</label>
                    <input type="number" name="durasi_hari" class="form-control" min="1" max="30" value="1" required>
                </div>
                <div class="mb-0">
                    <label class="form-label fw-semibold small">Harga per Kg (Rp)</label>
                    <input type="number" name="harga_per_kg" class="form-control" min="500" step="500" placeholder="10000" required>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary btn-sm">Simpan Paket</button>
            </div>
        </form>
    </div>
</div>
@endsection
