@extends('layouts.app')

@section('title', 'Masuk')

@section('content')
<div class="min-vh-100 d-flex flex-column justify-content-center align-items-center p-3">
    <div class="text-center mb-4">
        <div class="display-4 fw-bold" id="liveClock">{{ now()->format('H:i') }}</div>
        <div class="text-muted">{{ now()->translatedFormat('l, d F Y') }}</div>
    </div>

    <div class="card shadow-sm border-0" style="width: 100%; max-width: 420px;">
        <div class="card-body p-4 p-sm-5">
            <div class="text-center mb-4">
                <div class="d-inline-flex align-items-center justify-content-center bg-primary text-white rounded-circle mb-3" style="width: 64px; height: 64px;">
                    <i class="bi bi-droplet-fill fs-2"></i>
                </div>
                <h1 class="h4 fw-bold mb-1">LaundryMate</h1>
                <p class="text-muted small mb-0">Pilih akun lalu masukkan kode akses</p>
            </div>

            @if ($errors->any())
                <div class="alert alert-danger small py-2">
                    {{ $errors->first() }}
                </div>
            @endif
            @if (session('info'))
                <div class="alert alert-info small py-2">
                    {{ session('info') }}
                </div>
            @endif

            <form action="{{ route('login.attempt') }}" method="POST">
                @csrf
                <div class="mb-3">
                    <label for="user_id" class="form-label fw-semibold small">Pilih Akun</label>
                    <select name="user_id" id="user_id" class="form-select @error('user_id') is-invalid @enderror" required>
                        @foreach ($users as $user)
                            <option value="{{ $user->id }}" {{ old('user_id', $users->where('role', 'kasir')->first()?->id ?? $users->first()?->id) == $user->id ? 'selected' : '' }}>
                                {{ $user->kode_label }} — {{ $user->name }} {{ $user->is_active ? '' : '(Nonaktif)' }}
                            </option>
                        @endforeach
                    </select>
                </div>

                <div class="mb-4">
                    <label for="password" class="form-label fw-semibold small">Kode Akses</label>
                    <div class="input-group">
                        <span class="input-group-text"><i class="bi bi-lock"></i></span>
                        <input type="password" name="password" id="password" class="form-control @error('password') is-invalid @enderror" placeholder="Masukkan kode akses" required autofocus>
                    </div>
                </div>

                <button type="submit" class="btn btn-primary w-100 fw-semibold">
                    Masuk ke Sistem <i class="bi bi-arrow-right ms-1"></i>
                </button>
            </form>

            <div class="mt-4 pt-3 border-top small text-muted">
                <div class="fw-semibold mb-1">Akun Demo Default:</div>
                <div class="d-flex justify-content-between"><span>Admin</span><code>0000</code></div>
                <div class="d-flex justify-content-between"><span>Kasir 1 (Rina)</span><code>1010</code></div>
                <div class="d-flex justify-content-between"><span>Kasir 2 (Budi)</span><code>2020</code></div>
            </div>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
    setInterval(function () {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const el = document.getElementById('liveClock');
        if (el) el.textContent = hh + ':' + mm;
    }, 10000);
</script>
@endpush
