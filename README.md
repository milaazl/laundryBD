# LaundryMate

Aplikasi web sistem informasi manajemen operasional dan kasir laundry berbasis **Laravel 12** dan **MySQL** dengan antarmuka **Bootstrap 5**.

## Deskripsi Aplikasi

LaundryMate dirancang untuk membantu pengelolaan usaha laundry secara terstruktur, mulai dari pencatatan pelanggan, pengelolaan paket layanan, transaksi kasir harian, pelacakan status cucian (`Diproses` → `Selesai` → `Diambil`), cetak nota/struk, hingga laporan pendapatan.

## Fitur Utama

1. **Autentikasi & Hak Akses Berbasis Role (Middleware)**
   - Login menggunakan akun dan kode akses terenkripsi (Admin & Kasir).
   - Pembatasan akses menggunakan middleware `auth` dan `role:admin` / `role:kasir`.
2. **Fitur Admin**
   - **Dashboard**: Ringkasan pendapatan, jumlah transaksi, cucian diproses, dan siap diambil.
   - **CRUD Paket Laundry**: Tambah, ubah, dan hapus paket beserta durasi hari dan tarif per kg.
   - **CRUD Akun Kasir**: Tambah, ubah, aktif/nonaktifkan, dan hapus akun kasir (dengan proteksi riwayat transaksi).
   - **Data Transaksi**: Pencarian, filter status, detail transaksi, nota, dan pembatalan transaksi.
   - **Laporan Pendapatan**: Filter periode tanggal, rekap harian, rekap per kasir, dan cetak laporan.
3. **Fitur Kasir**
   - **Dashboard Kasir**: Ringkasan transaksi dan omzet harian kasir.
   - **Transaksi Baru**: Kalkulasi otomatis total harga dan kembalian, validasi pembayaran, tambah pelanggan cepat, dan generate kode transaksi otomatis (`LM-YYYYMMDD-XXXX`).
   - **Daftar Transaksi**: Update status cucian secara berurutan (`Diproses` → `Selesai` → `Diambil`) dan cetak nota/struk.
   - **CRUD Pelanggan**: Tambah, ubah, hapus, dan lihat riwayat transaksi pelanggan.

## Teknologi yang Digunakan

- **Backend**: PHP 8.3, Laravel 12 (Eloquent ORM, Blade, Validation, Middleware, CSRF Protection)
- **Database**: MySQL 8.4
- **Frontend**: Bootstrap 5.3, Bootstrap Icons, JavaScript

## Cara Menjalankan Aplikasi

1. Clone repository ini:
   ```bash
   git clone <url-repository-github>
   cd laundrymate
   ```
2. Install dependency PHP:
   ```bash
   composer install
   ```
3. Salin file `.env.example` menjadi `.env`, lalu sesuaikan konfigurasi database MySQL (`DB_DATABASE=laundrymate`, `DB_USERNAME=root`, `DB_PASSWORD=`):
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
4. Buat database MySQL bernama `laundrymate`, lalu jalankan migrasi dan seeder:
   ```bash
   php artisan migrate --seed
   ```
5. Jalankan server pengembangan Laravel:
   ```bash
   php artisan serve
   ```
6. Buka `http://127.0.0.1:8000` di browser.

### Akun Demo Default

| Role | Label Akun | Kode Akses |
| :--- | :--- | :--- |
| Admin | `Admin` | `0000` |
| Kasir 1 | `Kasir 1` | `1010` |
| Kasir 2 | `Kasir 2` | `2020` |

