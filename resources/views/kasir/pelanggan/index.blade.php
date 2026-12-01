@extends('layouts.app')

@section('title', 'Data Pelanggan')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h2 class="h4 fw-bold mb-0">Data Pelanggan</h2>
        <p class="text-muted small mb-0">Kelola data pelanggan, riwayat cucian, dan buat transaksi cepat</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm" data-bs-toggle="modal" data-bs-target="#addPelangganModal">
        <i class="bi bi-person-plus me-1"></i> Tambah Pelanggan
    </button>
</div>

<div class="card border-0 shadow-sm mb-3">
    <div class="card-body">
        <form action="{{ route('kasir.pelanggan.index') }}" method="GET" class="row g-2">
            <div class="col-md-9">
                <input type="text" name="q" class="form-control form-control-sm" value="{{ $search }}" placeholder="Cari nama, nomor HP, atau alamat pelanggan...">
            </div>
            <div class="col-md-3 d-flex gap-2">
                <button type="submit" class="btn btn-primary btn-sm flex-grow-1">Cari</button>
                <a href="{{ route('kasir.pelanggan.index') }}" class="btn btn-outline-secondary btn-sm">Reset</a>
            </div>
        </form>
    </div>
</div>

<div class="card border-0 shadow-sm">
    <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th>Nama</th>
                    <th>No. HP</th>
                    <th>Alamat</th>
                    <th>Total Order</th>
                    <th class="text-end">Aksi</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($pelanggans as $p)
                    <tr>
                        <td class="fw-semibold">{{ $p->nama }}</td>
                        <td class="font-monospace small">{{ $p->no_hp }}</td>
                        <td class="small">{{ $p->alamat }}</td>
                        <td>{{ $p->transaksis_count }} transaksi</td>
                        <td class="text-end text-nowrap">
                            <a href="{{ route('kasir.transaksi.create', ['pelanggan_id' => $p->id]) }}" class="btn btn-primary btn-sm">
                                <i class="bi bi-plus-circle"></i> Order
                            </a>
                            <a href="{{ route('kasir.pelanggan.show', $p) }}" class="btn btn-outline-secondary btn-sm">Riwayat</a>
                            <button type="button" class="btn btn-outline-primary btn-sm" data-bs-toggle="modal" data-bs-target="#editPelangganModal{{ $p->id }}">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <form action="{{ route('kasir.pelanggan.destroy', $p) }}" method="POST" class="d-inline" onsubmit="return confirm('Hapus pelanggan {{ $p->nama }}?')">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="btn btn-outline-danger btn-sm">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </form>
                        </td>
                    </tr>

                    {{-- Modal Edit Pelanggan --}}
                    <div class="modal fade" id="editPelangganModal{{ $p->id }}" tabindex="-1" aria-hidden="true">
                        <div class="modal-dialog">
                            <form action="{{ route('kasir.pelanggan.update', $p) }}" method="POST" class="modal-content">
                                @csrf
                                @method('PUT')
                                <div class="modal-header">
                                    <h5 class="modal-title fw-bold">Edit Pelanggan</h5>
                                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                </div>
                                <div class="modal-body">
                                    <div class="mb-3">
                                        <label class="form-label fw-semibold small">Nama Lengkap</label>
                                        <input type="text" name="nama" class="form-control" value="{{ $p->nama }}" required>
                                    </div>
                                    <div class="mb-3">
                                        <label class="form-label fw-semibold small">No. HP (08...)</label>
                                        <input type="text" name="no_hp" class="form-control" value="{{ $p->no_hp }}" required>
                                    </div>
                                    <div class="mb-0">
                                        <label class="form-label fw-semibold small">Alamat</label>
                                        <textarea name="alamat" rows="2" class="form-control" required>{{ $p->alamat }}</textarea>
                                    </div>
                                </div>
                                <div class="modal-footer">
                                    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Batal</button>
                                    <button type="submit" class="btn btn-primary btn-sm">Simpan</button>
                                </div>
                            </form>
                        </div>
                    </div>
                @empty
                    <tr>
                        <td colspan="5" class="text-center text-muted py-4">Tidak ada pelanggan ditemukan.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>

{{-- Modal Tambah Pelanggan --}}
<div class="modal fade" id="addPelangganModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
        <form action="{{ route('kasir.pelanggan.store') }}" method="POST" class="modal-content">
            @csrf
            <div class="modal-header">
                <h5 class="modal-title fw-bold">Tambah Pelanggan Baru</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                    <label class="form-label fw-semibold small">Nama Lengkap</label>
                    <input type="text" name="nama" class="form-control" required>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold small">No. HP (08...)</label>
                    <input type="text" name="no_hp" class="form-control" placeholder="081234567890" required>
                </div>
                <div class="mb-0">
                    <label class="form-label fw-semibold small">Alamat</label>
                    <textarea name="alamat" rows="2" class="form-control" required></textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary btn-sm">Simpan</button>
            </div>
        </form>
    </div>
</div>
@endsection
