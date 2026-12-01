<?php

namespace App\Http\Controllers;

use App\Models\Paket;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class PaketController extends Controller
{
    public function index(): View
    {
        $pakets = Paket::withCount('transaksis')->orderBy('durasi_hari')->get();

        return view('admin.paket.index', compact('pakets'));
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama_paket' => ['required', 'string', 'max:100'],
            'durasi_hari' => ['required', 'integer', 'min:1', 'max:30'],
            'harga_per_kg' => ['required', 'integer', 'min:500'],
        ]);

        Paket::create($validated);

        return redirect()->route('admin.paket.index')->with('success', 'Paket laundry baru berhasil ditambahkan.');
    }

    public function update(Request $request, Paket $paket): RedirectResponse
    {
        $validated = $request->validate([
            'nama_paket' => ['required', 'string', 'max:100'],
            'durasi_hari' => ['required', 'integer', 'min:1', 'max:30'],
            'harga_per_kg' => ['required', 'integer', 'min:500'],
        ]);

        $paket->update($validated);

        return redirect()->route('admin.paket.index')->with('success', 'Data paket laundry berhasil diperbarui.');
    }

    public function destroy(Paket $paket): RedirectResponse
    {
        $paket->delete();

        return redirect()->route('admin.paket.index')->with('success', 'Paket laundry berhasil dihapus.');
    }
}
