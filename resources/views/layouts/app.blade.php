<!doctype html>
<html lang="id" data-bs-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'LaundryMate') — Sistem Manajemen Laundry</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <style>
        body {
            min-height: 100vh;
            background-color: var(--bs-tertiary-bg);
        }
        .sidebar-nav {
            width: 250px;
            min-height: calc(100vh - 56px);
        }
        .sidebar-nav .nav-link {
            color: var(--bs-body-color);
            border-radius: 0.5rem;
            padding: 0.55rem 0.85rem;
            font-weight: 500;
        }
        .sidebar-nav .nav-link:hover {
            background-color: var(--bs-secondary-bg);
        }
        .sidebar-nav .nav-link.active {
            background-color: var(--bs-primary);
            color: #fff;
        }
        @media print {
            .no-print { display: none !important; }
            body { background: #fff !important; }
            .card { border: 1px solid #dee2e6 !important; box-shadow: none !important; }
        }
    </style>
    <script>
        (function () {
            const saved = localStorage.getItem('laundrymate_bs_theme');
            if (saved === 'dark' || saved === 'light') {
                document.documentElement.setAttribute('data-bs-theme', saved);
            }
        })();
    </script>
    @stack('styles')
</head>
<body>
@auth
    <nav class="navbar navbar-expand-lg bg-body border-bottom sticky-top no-print">
        <div class="container-fluid">
            <div class="d-flex align-items-center gap-2">
                <button class="btn btn-outline-secondary btn-sm d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileSidebar" aria-controls="mobileSidebar">
                    <i class="bi bi-list"></i>
                </button>
                <a class="navbar-brand fw-bold d-flex align-items-center gap-2 mb-0" href="{{ route('dashboard') }}">
                    <span class="badge bg-primary rounded-3 p-2"><i class="bi bi-droplet-fill"></i></span>
                    <span>LaundryMate</span>
                </a>
            </div>

            <div class="d-flex align-items-center gap-2">
                <button type="button" class="btn btn-outline-secondary btn-sm" id="themeToggleBtn" title="Ganti Tema">
                    <i class="bi bi-moon-stars"></i>
                </button>
                <div class="dropdown">
                    <button class="btn btn-outline-secondary btn-sm dropdown-toggle d-flex align-items-center gap-2" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                        <i class="bi bi-person-circle"></i>
                        <span class="d-none sm-inline">{{ auth()->user()->name }}</span>
                        <span class="badge {{ auth()->user()->isAdmin() ? 'bg-primary' : 'bg-success' }}">
                            {{ auth()->user()->kode_label }}
                        </span>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li class="px-3 py-1 small text-muted">
                            Role: <strong>{{ ucfirst(auth()->user()->role) }}</strong>
                        </li>
                        <li><hr class="dropdown-divider"></li>
                        <li>
                            <form action="{{ route('logout') }}" method="POST">
                                @csrf
                                <button type="submit" class="dropdown-item text-danger">
                                    <i class="bi bi-box-arrow-right me-2"></i>Keluar
                                </button>
                            </form>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    </nav>

    <div class="d-flex">
        {{-- Desktop Sidebar --}}
        <aside class="sidebar-nav bg-body border-end p-3 d-none d-lg-flex flex-column gap-1 no-print flex-shrink-0">
            @include('layouts.sidebar-links')
        </aside>

        {{-- Mobile Offcanvas Sidebar --}}
        <div class="offcanvas offcanvas-start no-print" tabindex="-1" id="mobileSidebar" aria-labelledby="mobileSidebarLabel">
            <div class="offcanvas-header border-bottom">
                <h5 class="offcanvas-title fw-bold" id="mobileSidebarLabel">
                    <i class="bi bi-droplet-fill text-primary me-2"></i>LaundryMate
                </h5>
                <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
            </div>
            <div class="offcanvas-body d-flex flex-column gap-1">
                @include('layouts.sidebar-links')
            </div>
        </div>

        {{-- Main Content --}}
        <main class="flex-grow-1 p-3 p-md-4" style="min-width: 0;">
            @if (session('success'))
                <div class="alert alert-success alert-dismissible fade show no-print" role="alert">
                    <i class="bi bi-check-circle-fill me-2"></i>{{ session('success') }}
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            @endif
            @if (session('error'))
                <div class="alert alert-danger alert-dismissible fade show no-print" role="alert">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ session('error') }}
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            @endif
            @if (session('info'))
                <div class="alert alert-info alert-dismissible fade show no-print" role="alert">
                    <i class="bi bi-info-circle-fill me-2"></i>{{ session('info') }}
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            @endif
            @if ($errors->any())
                <div class="alert alert-danger alert-dismissible fade show no-print" role="alert">
                    <div class="fw-semibold mb-1"><i class="bi bi-exclamation-octagon-fill me-2"></i>Terjadi kesalahan validasi:</div>
                    <ul class="mb-0 small">
                        @foreach ($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            @endif

            @yield('content')
        </main>
    </div>
@else
    @yield('content')
@endauth

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script>
    document.getElementById('themeToggleBtn')?.addEventListener('click', function () {
        const html = document.documentElement;
        const next = html.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-bs-theme', next);
        localStorage.setItem('laundrymate_bs_theme', next);
    });
</script>
@stack('scripts')
</body>
</html>
