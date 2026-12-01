@extends('layouts.app')

@section('title', 'Kelola Akun Kasir')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h2 class="h4 fw-bold mb-0">Kelola Akun Kasir</h2>
        <p class="text-muted small mb-0">Manajemen akun kasir, status aktif, dan kode akses login</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm" data-bs-toggle="modal" data-bs-target="#addKasirModal">
        <i class="bi bi-person-plus me-1"></i> Tambah Kasir
    </button>
</div>

<div class="card border-0 shadow-sm">
    <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th>Label Akun</th>
                    <th>Nama Lengkap</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Transaksi</th>
                    <th class="text-end">Aksi</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($users as $u)
                    <tr>
                        <td class="fw-semibold">{{ $u->kode_label }}</td>
                        <td>{{ $u->name }}</td>
                        <td>
                            <span class="badge {{ $u->isAdmin() ? 'bg-primary' : 'bg-secondary' }}">
                                {{ ucfirst($u->role) }}
                            </span>
                        </td>
                        <td>
                            <span class="badge {{ $u->is_active ? 'bg-success' : 'bg-danger' }}">
                                {{ $u->is_active ? 'Aktif' : 'Nonaktif' }}
                            </span>
                        </td>
                        <td>{{ $u->transaksis_count }} transaksi</td>
                        <td class="text-end">
                            @if (! $u->isAdmin())
                                <button type="button" class="btn btn-outline-primary btn-sm" data-bs-toggle="modal" data-bs-target="#editKasirModal{{ $u->id }}">
                                    <i class="bi bi-pencil"></i> Edit
                                </button>
                                <form action="{{ route('admin.kasir.toggle', $u) }}" method="POST" class="d-inline">
                                    @csrf
                                    @method('PATCH')
                                    <button type="submit" class="btn btn-outline-{{ $u->is_active ? 'warning' : 'success' }} btn-sm">
                                        {{ $u->is_active ? 'Nonaktifkan' : 'Aktifkan' }}
                                    </button>
                                </form>
                                <form action="{{ route('admin.kasir.destroy', $u) }}" method="POST" class="d-inline" onsubmit="return confirm('Hapus akun kasir {{ $u->name }}?')">
                                    @csrf
                                    @method('DELETE')
                                    <button type="submit" class="btn btn-outline-danger btn-sm">
                                        <i class="bi bi-trash"></i>
                                    </button>
                                </form>
                            @else
                                <span class="text-muted small">Akun Utama</span>
                            @endif
                        </td>
                    </tr>

                    @if (! $u->isAdmin())
                        <div class="modal fade" id="editKasirModal{{ $u->id }}" tabindex="-1" aria-hidden="true">
                            <div class="modal-dialog">
                                <form action="{{ route('admin.kasir.update', $u) }}" method="POST" class="modal-content">
                                    @csrf
                                    @method('PUT')
                                    <div class="modal-header">
                                        <h5 class="modal-title fw-bold">Edit Akun Kasir</h5>
                                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                    </div>
                                    <div class="modal-body">
                                        <div class="mb-3">
                                            <label class="form-label fw-semibold small">Label Akun</label>
                                            <input type="text" name="kode_label" class="form-control" value="{{ $u->kode_label }}" required>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label fw-semibold small">Nama Lengkap</label>
                                            <input type="text" name="name" class="form-control" value="{{ $u->name }}" required>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label fw-semibold small">Kode Akses Baru (opsional)</label>
                                            <input type="password" name="kode" class="form-control" placeholder="Kosongkan jika tidak diubah">
                                        </div>
                                        <div class="form-check form-switch">
                                            <input class="form-check-input" type="checkbox" name="is_active" value="1" id="activeSwitch{{ $u->id }}" {{ $u->is_active ? 'checked' : '' }}>
                                            <label class="form-check-label small" for="activeSwitch{{ $u->id }}">Akun Aktif</label>
                                        </div>
                                    </div>
                                    <div class="modal-footer">
                                        <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Batal</button>
                                        <button type="submit" class="btn btn-primary btn-sm">Simpan</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    @endif
                @endforeach
            </tbody>
        </table>
    </div>
</div>

{{-- Modal Tambah Kasir --}}
<div class="modal fade" id="addKasirModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
        <form action="{{ route('admin.kasir.store') }}" method="POST" class="modal-content">
            @csrf
            <div class="modal-header">
                <h5 class="modal-title fw-bold">Tambah Akun Kasir</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                    <label class="form-label fw-semibold small">Label Akun</label>
                    <input type="text" name="kode_label" class="form-control" placeholder="Contoh: Kasir 3" required>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold small">Nama Lengkap</label>
                    <input type="text" name="name" class="form-control" placeholder="Nama kasir" required>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold small">Kode Akses (min. 4 karakter)</label>
                    <input type="password" name="kode" class="form-control" placeholder="Contoh: 3030" minlength="4" required>
                </div>
                <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" name="is_active" value="1" id="newKasirActive" checked>
                    <label class="form-check-label small" for="newKasirActive">Aktifkan akun segera</label>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary btn-sm">Buat Akun</button>
            </div>
        </form>
    </div>
</div>
@endsection
