<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaksi extends Model
{
    use HasFactory;

    public const STATUS_DIPROSES = 'diproses';
    public const STATUS_SELESAI = 'selesai';
    public const STATUS_DIAMBIL = 'diambil';

    protected $fillable = [
        'kode_transaksi',
        'pelanggan_id',
        'paket_id',
        'user_id',
        'berat',
        'harga_per_kg',
        'total_harga',
        'jumlah_bayar',
        'tanggal_masuk',
        'tanggal_selesai',
        'status',
        'catatan',
    ];

    protected function casts(): array
    {
        return [
            'berat' => 'float',
            'harga_per_kg' => 'integer',
            'total_harga' => 'integer',
            'jumlah_bayar' => 'integer',
            'tanggal_masuk' => 'datetime',
            'tanggal_selesai' => 'datetime',
        ];
    }

    public function pelanggan(): BelongsTo
    {
        return $this->belongsTo(Pelanggan::class)->withTrashed();
    }

    public function paket(): BelongsTo
    {
        return $this->belongsTo(Paket::class)->withTrashed();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function nextAllowedStatus(): ?string
    {
        return match ($this->status) {
            self::STATUS_DIPROSES => self::STATUS_SELESAI,
            self::STATUS_SELESAI => self::STATUS_DIAMBIL,
            default => null,
        };
    }

    public function statusLabel(): string
    {
        return match ($this->status) {
            self::STATUS_DIPROSES => 'Diproses',
            self::STATUS_SELESAI => 'Selesai',
            self::STATUS_DIAMBIL => 'Diambil',
            default => ucfirst($this->status),
        };
    }

    public function statusBadgeClass(): string
    {
        return match ($this->status) {
            self::STATUS_DIPROSES => 'bg-warning text-dark',
            self::STATUS_SELESAI => 'bg-info text-dark',
            self::STATUS_DIAMBIL => 'bg-success',
            default => 'bg-secondary',
        };
    }

    public function kembalian(): int
    {
        return max(0, $this->jumlah_bayar - $this->total_harga);
    }

    public static function generateKode(Carbon $tanggal): string
    {
        $prefix = 'LM-' . $tanggal->format('Ymd') . '-';

        $latest = static::where('kode_transaksi', 'like', $prefix . '%')
            ->orderByDesc('kode_transaksi')
            ->value('kode_transaksi');

        $nextNumber = 1;
        if ($latest) {
            $suffix = (int) substr($latest, strlen($prefix));
            $nextNumber = $suffix + 1;
        }

        return $prefix . str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);
    }
}
