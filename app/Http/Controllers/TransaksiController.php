<?php

namespace App\Http\Controllers;

use App\Models\Paket;
use App\Models\Pelanggan;
use App\Models\Transaksi;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

class TransaksiController extends Controller
{
    public function adminIndex(Request $request): View
    {
        $status = $request->query('status', 'all');
        $search = trim((string) $request->query('q', ''));

        $transaksis = Transaksi::with(['pelanggan', 'paket', 'user'])
            ->when(in_array($status, ['diproses', 'selesai', 'diambil'], true), fn ($q) => $q->where('status', $status))
            ->when($search !== '', function ($q) use ($search) {
                $q->where('kode_transaksi', 'like', "%{$search}%")
                    ->orWhereHas('pelanggan', fn ($p) => $p->where('nama', 'like', "%{$search}%"));
            })
            ->latest('tanggal_masuk')
            ->get();

        return view('admin.transaksi.index', compact('transaksis', 'status', 'search'));
    }

    public function kasirIndex(Request $request): View
    {
        $status = $request->query('status', 'all');
        $search = trim((string) $request->query('q', ''));

        $transaksis = Transaksi::with(['pelanggan', 'paket'])
            ->where('user_id', Auth::id())
            ->when(in_array($status, ['diproses', 'selesai', 'diambil'], true), fn ($q) => $q->where('status', $status))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('kode_transaksi', 'like', "%{$search}%")
                        ->orWhereHas('pelanggan', fn ($p) => $p->where('nama', 'like', "%{$search}%"));
                });
            })
            ->latest('tanggal_masuk')
            ->get();

        return view('kasir.transaksi.index', compact('transaksis', 'status', 'search'));
    }

    public function create(Request $request): View
    {
        $pelanggans = Pelanggan::orderBy('nama')->get();
        $pakets = Paket::orderBy('durasi_hari')->get();
        $preselectedPelangganId = $request->query('pelanggan_id');

        return view('kasir.transaksi.create', compact('pelanggans', 'pakets', 'preselectedPelangganId'));
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'pelanggan_id' => ['required', 'integer', 'exists:pelanggans,id'],
            'paket_id' => ['required', 'integer', 'exists:pakets,id'],
            'berat' => ['required', 'numeric', 'min:0.1', 'max:500'],
            'jumlah_bayar' => ['required', 'integer', 'min:0'],
            'catatan' => ['nullable', 'string', 'max:500'],
        ]);

        $paket = Paket::find($validated['paket_id']);
        if (! $paket) {
            return back()->withInput()->withErrors(['paket_id' => 'Paket tidak valid atau sudah dihapus.']);
        }

        $totalHarga = (int) round(((float) $validated['berat']) * $paket->harga_per_kg);
        if ((int) $validated['jumlah_bayar'] < $totalHarga) {
            return back()->withInput()->withErrors([
                'jumlah_bayar' => 'Uang diterima kurang dari total tagihan (Rp' . number_format($totalHarga, 0, ',', '.') . ').',
            ]);
        }

        $now = now();
        $selesai = $now->copy()->addDays($paket->durasi_hari);

        $transaksi = Transaksi::create([
            'kode_transaksi' => Transaksi::generateKode($now),
            'pelanggan_id' => $validated['pelanggan_id'],
            'paket_id' => $paket->id,
            'user_id' => Auth::id(),
            'berat' => (float) $validated['berat'],
            'harga_per_kg' => $paket->harga_per_kg,
            'total_harga' => $totalHarga,
            'jumlah_bayar' => (int) $validated['jumlah_bayar'],
            'tanggal_masuk' => $now,
            'tanggal_selesai' => $selesai,
            'status' => Transaksi::STATUS_DIPROSES,
            'catatan' => $validated['catatan'] ?: null,
        ]);

        return redirect()
            ->route('transaksi.nota', $transaksi)
            ->with('success', "Transaksi {$transaksi->kode_transaksi} berhasil disimpan.");
    }

    public function show(Transaksi $transaksi): View
    {
        $this->authorizeView($transaksi);
        $transaksi->load(['pelanggan', 'paket', 'user']);

        return view('transaksi.show', compact('transaksi'));
    }

    public function nota(Transaksi $transaksi): View
    {
        $this->authorizeView($transaksi);
        $transaksi->load(['pelanggan', 'paket', 'user']);

        return view('transaksi.nota', compact('transaksi'));
    }

    public function updateStatus(Request $request, Transaksi $transaksi): RedirectResponse
    {
        $user = Auth::user();
        if (! $user->isKasir() || $transaksi->user_id !== $user->id) {
            return back()->with('error', 'Anda tidak memiliki izin mengubah transaksi ini.');
        }

        $nextStatus = $transaksi->nextAllowedStatus();
        $requestedStatus = $request->input('status');

        if (! $nextStatus || $requestedStatus !== $nextStatus) {
            return back()->with('error', 'Status hanya dapat maju berurutan dan tidak boleh mundur.');
        }

        $transaksi->update(['status' => $nextStatus]);

        return back()->with('success', "Status {$transaksi->kode_transaksi} diperbarui menjadi " . strtoupper($nextStatus) . '.');
    }

    public function destroy(Transaksi $transaksi): RedirectResponse
    {
        $kode = $transaksi->kode_transaksi;
        $transaksi->delete();

        return redirect()->route('admin.transaksi.index')
            ->with('success', "Transaksi {$kode} berhasil dibatalkan dan dihapus.");
    }

    private function authorizeView(Transaksi $transaksi): void
    {
        $user = Auth::user();
        if ($user->isKasir() && $transaksi->user_id !== $user->id) {
            abort(403, 'Anda tidak memiliki izin melihat transaksi ini.');
        }
    }
}
