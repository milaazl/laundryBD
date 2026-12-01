@if (auth()->user()->isAdmin())
    <div class="text-uppercase text-muted small fw-semibold px-2 pt-1 pb-1" style="font-size: 0.72rem;">Monitoring</div>
    <ul class="nav nav-pills flex-column gap-1 mb-3">
        <li class="nav-item">
            <a href="{{ route('admin.dashboard') }}" class="nav-link {{ request()->routeIs('admin.dashboard') ? 'active' : '' }}">
                <i class="bi bi-speedometer2 me-2"></i>Dashboard
            </a>
        </li>
        <li class="nav-item">
            <a href="{{ route('admin.transaksi.index') }}" class="nav-link {{ request()->routeIs('admin.transaksi.*') ? 'active' : '' }}">
                <i class="bi bi-receipt me-2"></i>Data Transaksi
            </a>
        </li>
        <li class="nav-item">
            <a href="{{ route('admin.laporan.index') }}" class="nav-link {{ request()->routeIs('admin.laporan.*') ? 'active' : '' }}">
                <i class="bi bi-bar-chart-line me-2"></i>Laporan Pendapatan
            </a>
        </li>
    </ul>

    <div class="text-uppercase text-muted small fw-semibold px-2 pb-1" style="font-size: 0.72rem;">Master Data</div>
    <ul class="nav nav-pills flex-column gap-1">
        <li class="nav-item">
            <a href="{{ route('admin.paket.index') }}" class="nav-link {{ request()->routeIs('admin.paket.*') ? 'active' : '' }}">
                <i class="bi bi-box-seam me-2"></i>Kelola Paket
            </a>
        </li>
        <li class="nav-item">
            <a href="{{ route('admin.kasir.index') }}" class="nav-link {{ request()->routeIs('admin.kasir.*') ? 'active' : '' }}">
                <i class="bi bi-people me-2"></i>Kelola Kasir
            </a>
        </li>
    </ul>
@else
    <div class="text-uppercase text-muted small fw-semibold px-2 pt-1 pb-1" style="font-size: 0.72rem;">Operasional</div>
    <ul class="nav nav-pills flex-column gap-1 mb-3">
        <li class="nav-item">
            <a href="{{ route('kasir.dashboard') }}" class="nav-link {{ request()->routeIs('kasir.dashboard') ? 'active' : '' }}">
                <i class="bi bi-speedometer2 me-2"></i>Dashboard
            </a>
        </li>
        <li class="nav-item">
            <a href="{{ route('kasir.transaksi.create') }}" class="nav-link {{ request()->routeIs('kasir.transaksi.create') ? 'active' : '' }}">
                <i class="bi bi-plus-circle me-2"></i>Transaksi Baru
            </a>
        </li>
        <li class="nav-item">
            <a href="{{ route('kasir.transaksi.index') }}" class="nav-link {{ request()->routeIs('kasir.transaksi.index') ? 'active' : '' }}">
                <i class="bi bi-basket2 me-2"></i>Daftar Transaksi
            </a>
        </li>
    </ul>

    <div class="text-uppercase text-muted small fw-semibold px-2 pb-1" style="font-size: 0.72rem;">Pelanggan</div>
    <ul class="nav nav-pills flex-column gap-1">
        <li class="nav-item">
            <a href="{{ route('kasir.pelanggan.index') }}" class="nav-link {{ request()->routeIs('kasir.pelanggan.*') ? 'active' : '' }}">
                <i class="bi bi-person-vcard me-2"></i>Data Pelanggan
            </a>
        </li>
    </ul>
@endif
