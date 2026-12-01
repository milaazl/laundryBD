@extends('layouts.app')

@section('title', 'Transaksi Baru')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h2 class="h4 fw-bold mb-0">Buat Transaksi Baru</h2>
        <p class="text-muted small mb-0">Pilih pelanggan, paket laundry, berat cucian, dan pembayaran</p>
    </div>
    <button type="button" class="btn btn-outline-primary btn-sm" data-bs-toggle="modal" data-bs-target="#quickAddPelangganModal">
        <i class="bi bi-person-plus me-1"></i> Tambah Pelanggan Cepat
    </button>
</div>

<div class="row g-4">
    <div class="col-lg-8">
        <div class="card border-0 shadow-sm">
            <div class="card-body p-4">
                <form action="{{ route('kasir.transaksi.store') }}" method="POST" id="trxForm">
                    @csrf
                    <div class="mb-3">
                        <label for="pelanggan_id" class="form-label fw-semibold small">Pelanggan</label>
                        <select name="pelanggan_id" id="pelanggan_id" class="form-select @error('pelanggan_id') is-invalid @enderror" required>
                            <option value="">-- Pilih Pelanggan --</option>
                            @foreach ($pelanggans as $p)
                                <option value="{{ $p->id }}" {{ old('pelanggan_id', $preselectedPelangganId) == $p->id ? 'selected' : '' }}>
                                    {{ $p->nama }} ({{ $p->no_hp }})
                                </option>
                            @endforeach
                        </select>
                    </div>

                    <div class="mb-3">
                        <label for="paket_id" class="form-label fw-semibold small">Paket Laundry</label>
                        <select name="paket_id" id="paket_id" class="form-select @error('paket_id') is-invalid @enderror" required>
                            <option value="">-- Pilih Paket --</option>
                            @foreach ($pakets as $pk)
                                <option value="{{ $pk->id }}"
                                        data-harga="{{ $pk->harga_per_kg }}"
                                        data-durasi="{{ $pk->durasi_hari }}"
                                        {{ old('paket_id') == $pk->id ? 'selected' : '' }}>
                                    {{ $pk->nama_paket }} — Rp{{ number_format($pk->harga_per_kg, 0, ',', '.') }}/kg ({{ $pk->durasi_hari }} hari)
                                </option>
                            @endforeach
                        </select>
                    </div>

                    <div class="row g-3 mb-3">
                        <div class="col-sm-6">
                            <label for="berat" class="form-label fw-semibold small">Berat Cucian (kg)</label>
                            <input type="number" step="0.1" min="0.1" max="500" name="berat" id="berat" class="form-control @error('berat') is-invalid @enderror" value="{{ old('berat', '1.0') }}" required>
                        </div>
                        <div class="col-sm-6">
                            <label for="jumlah_bayar" class="form-label fw-semibold small">Uang Diterima (Rp)</label>
                            <input type="number" min="0" step="500" name="jumlah_bayar" id="jumlah_bayar" class="form-control @error('jumlah_bayar') is-invalid @enderror" value="{{ old('jumlah_bayar') }}" placeholder="Contoh: 50000" required>
                        </div>
                    </div>

                    <div class="mb-4">
                        <label for="catatan" class="form-label fw-semibold small">Catatan (Opsional)</label>
                        <textarea name="catatan" id="catatan" rows="2" class="form-control" placeholder="Contoh: Pisahkan pakaian putih, pewangi lembut">{{ old('catatan') }}</textarea>
                    </div>

                    <button type="submit" class="btn btn-primary w-100 fw-semibold">
                        <i class="bi bi-check2-circle me-1"></i> Simpan Transaksi & Cetak Nota
                    </button>
                </form>
            </div>
        </div>
    </div>

    <div class="col-lg-4">
        <div class="card border-0 shadow-sm">
            <div class="card-header bg-transparent py-3">
                <h5 class="h6 fw-bold mb-0">Ringkasan Tagihan</h5>
            </div>
            <div class="card-body">
                <div class="d-flex justify-content-between mb-2 small">
                    <span class="text-muted">Harga / Kg</span>
                    <span class="fw-semibold" id="sumHargaKg">Rp0</span>
                </div>
                <div class="d-flex justify-content-between mb-2 small">
                    <span class="text-muted">Berat</span>
                    <span class="fw-semibold" id="sumBerat">0 kg</span>
                </div>
                <div class="d-flex justify-content-between mb-2 small">
                    <span class="text-muted">Estimasi Selesai</span>
                    <span class="fw-semibold" id="sumDurasi">-</span>
                </div>
                <hr>
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="fw-semibold">Total Tagihan</span>
                    <span class="h5 fw-bold text-primary mb-0" id="sumTotal">Rp0</span>
                </div>
                <div class="d-flex justify-content-between align-items-center small">
                    <span class="text-muted">Kembalian</span>
                    <span class="fw-bold text-success" id="sumKembalian">Rp0</span>
                </div>
            </div>
        </div>
    </div>
</div>

{{-- Modal Tambah Pelanggan Cepat --}}
<div class="modal fade" id="quickAddPelangganModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
        <form action="{{ route('kasir.pelanggan.store') }}" method="POST" class="modal-content">
            @csrf
            <input type="hidden" name="redirect_to_transaksi" value="1">
            <div class="modal-header">
                <h5 class="modal-title fw-bold">Tambah Pelanggan Cepat</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                    <label class="form-label fw-semibold small">Nama Pelanggan</label>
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
                <button type="submit" class="btn btn-primary btn-sm">Simpan & Pilih</button>
            </div>
        </form>
    </div>
</div>
@endsection

@push('scripts')
<script>
    (function () {
        const paketEl = document.getElementById('paket_id');
        const beratEl = document.getElementById('berat');
        const bayarEl = document.getElementById('jumlah_bayar');

        function formatRp(val) {
            return 'Rp' + Math.round(val).toLocaleString('id-ID');
        }

        function recalc() {
            const opt = paketEl.options[paketEl.selectedIndex];
            const harga = opt ? parseInt(opt.getAttribute('data-harga') || '0', 10) : 0;
            const durasi = opt ? parseInt(opt.getAttribute('data-durasi') || '0', 10) : 0;
            const berat = parseFloat(beratEl.value || '0') || 0;
            const bayar = parseInt(bayarEl.value || '0', 10) || 0;

            const total = Math.round(harga * berat);
            const kembalian = Math.max(0, bayar - total);

            document.getElementById('sumHargaKg').textContent = formatRp(harga);
            document.getElementById('sumBerat').textContent = berat.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + ' kg';
            document.getElementById('sumDurasi').textContent = durasi > 0 ? durasi + ' hari' : '-';
            document.getElementById('sumTotal').textContent = formatRp(total);
            document.getElementById('sumKembalian').textContent = formatRp(kembalian);
        }

        paketEl.addEventListener('change', recalc);
        beratEl.addEventListener('input', recalc);
        bayarEl.addEventListener('input', recalc);
        recalc();
    })();
</script>
@endpush
