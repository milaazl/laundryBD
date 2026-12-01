<?php

namespace Database\Seeders;

use App\Models\Paket;
use App\Models\Pelanggan;
use App\Models\Transaksi;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::create([
            'kode_label' => 'Admin',
            'name' => 'Admin LaundryMate',
            'email' => 'admin@laundrymate.local',
            'password' => Hash::make('0000'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $kasir1 = User::create([
            'kode_label' => 'Kasir 1',
            'name' => 'Rina Kusuma',
            'email' => 'kasir1@laundrymate.local',
            'password' => Hash::make('1010'),
            'role' => 'kasir',
            'is_active' => true,
        ]);

        $kasir2 = User::create([
            'kode_label' => 'Kasir 2',
            'name' => 'Budi Santoso',
            'email' => 'kasir2@laundrymate.local',
            'password' => Hash::make('2020'),
            'role' => 'kasir',
            'is_active' => true,
        ]);

        $paketKilat = Paket::create([
            'nama_paket' => '1 Hari (Kilat)',
            'durasi_hari' => 1,
            'harga_per_kg' => 12000,
        ]);

        $paketReguler = Paket::create([
            'nama_paket' => '2 Hari (Reguler)',
            'durasi_hari' => 2,
            'harga_per_kg' => 8000,
        ]);

        $paketHemat = Paket::create([
            'nama_paket' => '3 Hari (Hemat)',
            'durasi_hari' => 3,
            'harga_per_kg' => 5000,
        ]);

        $pelanggans = collect([
            ['nama' => 'Siti Aminah', 'no_hp' => '081234567801', 'alamat' => 'Jl. Melati No. 14, Bandung'],
            ['nama' => 'Andi Wijaya', 'no_hp' => '081345678902', 'alamat' => 'Jl. Cempaka Raya No. 8, Bandung'],
            ['nama' => 'Dewi Lestari', 'no_hp' => '085678901203', 'alamat' => 'Komplek Griya Asri Blok B3'],
            ['nama' => 'Hendra Pratama', 'no_hp' => '087890123404', 'alamat' => 'Jl. Kenanga Barat No. 22'],
            ['nama' => 'Nadia Putri', 'no_hp' => '082112345605', 'alamat' => 'Jl. Dago Pojok No. 51'],
            ['nama' => 'Reza Mahendra', 'no_hp' => '081901234506', 'alamat' => 'Jl. Sukajadi No. 103'],
            ['nama' => 'Maya Anggraini', 'no_hp' => '085234567807', 'alamat' => 'Jl. Dipatiukur No. 19'],
            ['nama' => 'Fajar Nugroho', 'no_hp' => '081298765408', 'alamat' => 'Jl. Tubagus Ismail No. 7'],
            ['nama' => 'Intan Permata', 'no_hp' => '085765432109', 'alamat' => 'Jl. Setiabudi No. 88'],
            ['nama' => 'Dimas Saputra', 'no_hp' => '081321098710', 'alamat' => 'Jl. Riau No. 45'],
        ])->map(fn (array $data) => Pelanggan::create($data));

        $pakets = [1 => $paketKilat, 2 => $paketReguler, 3 => $paketHemat];
        $kasirs = [2 => $kasir1, 3 => $kasir2];

        $entries = [
            ['daysAgo' => 0, 'hour' => 9,  'pelanggan' => 0, 'paket' => 1, 'kasir' => 2, 'berat' => 3.2, 'status' => 'diproses', 'catatan' => 'Pisahkan kemeja putih'],
            ['daysAgo' => 0, 'hour' => 10, 'pelanggan' => 4, 'paket' => 2, 'kasir' => 2, 'berat' => 4.5, 'status' => 'diproses', 'catatan' => null],
            ['daysAgo' => 0, 'hour' => 11, 'pelanggan' => 7, 'paket' => 3, 'kasir' => 3, 'berat' => 6.0, 'status' => 'diproses', 'catatan' => 'Pewangi lembut'],
            ['daysAgo' => 0, 'hour' => 12, 'pelanggan' => 1, 'paket' => 1, 'kasir' => 2, 'berat' => 2.0, 'status' => 'selesai',  'catatan' => null],

            ['daysAgo' => 1, 'hour' => 9,  'pelanggan' => 2, 'paket' => 1, 'kasir' => 2, 'berat' => 3.5, 'status' => 'diproses', 'catatan' => 'Ada jaket denim'],
            ['daysAgo' => 1, 'hour' => 13, 'pelanggan' => 5, 'paket' => 2, 'kasir' => 3, 'berat' => 5.0, 'status' => 'selesai',  'catatan' => null],
            ['daysAgo' => 1, 'hour' => 16, 'pelanggan' => 8, 'paket' => 1, 'kasir' => 2, 'berat' => 2.8, 'status' => 'selesai',  'catatan' => null],

            ['daysAgo' => 2, 'hour' => 10, 'pelanggan' => 3, 'paket' => 1, 'kasir' => 2, 'berat' => 4.0, 'status' => 'diproses', 'catatan' => 'Minta lipat rapi'],
            ['daysAgo' => 2, 'hour' => 11, 'pelanggan' => 6, 'paket' => 2, 'kasir' => 3, 'berat' => 5.5, 'status' => 'selesai',  'catatan' => null],
            ['daysAgo' => 2, 'hour' => 15, 'pelanggan' => 9, 'paket' => 3, 'kasir' => 2, 'berat' => 7.2, 'status' => 'diambil',  'catatan' => null],

            ['daysAgo' => 3, 'hour' => 10, 'pelanggan' => 0, 'paket' => 2, 'kasir' => 2, 'berat' => 3.8, 'status' => 'diambil',  'catatan' => null],
            ['daysAgo' => 3, 'hour' => 14, 'pelanggan' => 1, 'paket' => 3, 'kasir' => 3, 'berat' => 6.4, 'status' => 'selesai',  'catatan' => null],

            ['daysAgo' => 4, 'hour' => 9,  'pelanggan' => 4, 'paket' => 1, 'kasir' => 2, 'berat' => 2.5, 'status' => 'diambil',  'catatan' => null],
            ['daysAgo' => 5, 'hour' => 11, 'pelanggan' => 6, 'paket' => 2, 'kasir' => 3, 'berat' => 4.2, 'status' => 'diambil',  'catatan' => null],
            ['daysAgo' => 6, 'hour' => 16, 'pelanggan' => 8, 'paket' => 3, 'kasir' => 2, 'berat' => 8.0, 'status' => 'diambil',  'catatan' => 'Selimut 1 pcs'],
        ];

        $now = Carbon::now();
        foreach ($entries as $entry) {
            $masuk = $now->copy()->subDays($entry['daysAgo'])->setTime($entry['hour'], 15, 0);
            $paket = $pakets[$entry['paket']];
            $selesai = $masuk->copy()->addDays($paket->durasi_hari);
            $totalHarga = (int) round($entry['berat'] * $paket->harga_per_kg);
            $jumlahBayar = (int) (ceil($totalHarga / 10000) * 10000);

            Transaksi::create([
                'kode_transaksi' => Transaksi::generateKode($masuk),
                'pelanggan_id' => $pelanggans[$entry['pelanggan']]->id,
                'paket_id' => $paket->id,
                'user_id' => $kasirs[$entry['kasir']]->id,
                'berat' => $entry['berat'],
                'harga_per_kg' => $paket->harga_per_kg,
                'total_harga' => $totalHarga,
                'jumlah_bayar' => $jumlahBayar,
                'tanggal_masuk' => $masuk,
                'tanggal_selesai' => $selesai,
                'status' => $entry['status'],
                'catatan' => $entry['catatan'],
            ]);
        }
    }
}
