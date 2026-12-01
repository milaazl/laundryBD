<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transaksis', function (Blueprint $table) {
            $table->id();
            $table->string('kode_transaksi', 30)->unique();
            $table->foreignId('pelanggan_id')->constrained('pelanggans')->restrictOnDelete();
            $table->foreignId('paket_id')->constrained('pakets')->restrictOnDelete();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->decimal('berat', 8, 2);
            $table->unsignedInteger('harga_per_kg');
            $table->unsignedInteger('total_harga');
            $table->unsignedInteger('jumlah_bayar');
            $table->dateTime('tanggal_masuk');
            $table->dateTime('tanggal_selesai');
            $table->enum('status', ['diproses', 'selesai', 'diambil'])->default('diproses');
            $table->text('catatan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transaksis');
    }
};
