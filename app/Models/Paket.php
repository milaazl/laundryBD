<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Paket extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'nama_paket',
        'durasi_hari',
        'harga_per_kg',
    ];

    protected function casts(): array
    {
        return [
            'durasi_hari' => 'integer',
            'harga_per_kg' => 'integer',
        ];
    }

    public function transaksis(): HasMany
    {
        return $this->hasMany(Transaksi::class);
    }
}
