<?php

namespace App\Http\Controllers;

use App\Models\Pelanggan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class PelangganController extends Controller
{
    public function index(Request $request): View
    {
        $search = trim((string) $request->query('q', ''));

        $pelanggans = Pelanggan::withCount('transaksis')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('nama', 'like', "%{$search}%")
                        ->orWhere('no_hp', 'like', "%{$search}%")
                        ->orWhere('alamat', 'like', "%{$search}%");
                });
            })
            ->orderBy('nama')
            ->get();

        return view('kasir.pelanggan.index', compact('pelanggans', 'search'));
    }

    public function show(Pelanggan $pelanggan): View
    {
        $pelanggan->load(['transaksis' => function ($query) {
            $query->with(['paket', 'user'])->latest('tanggal_masuk');
        }]);

        return view('kasir.pelanggan.show', compact('pelanggan'));
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'no_hp' => [
                'required',
                'regex:/^08[0-9]{8,13}$/',
                Rule::unique('pelanggans', 'no_hp')->whereNull('deleted_at'),
            ],
            'alamat' => ['required', 'string', 'max:255'],
        ], [
            'no_hp.regex' => 'Nomor HP harus diawali 08 dan terdiri dari 10-15 digit angka.',
            'no_hp.unique' => 'Nomor HP sudah terdaftar pada pelanggan lain.',
        ]);

        $pelanggan = Pelanggan::create($validated);

        if ($request->boolean('redirect_to_transaksi')) {
            return redirect()
                ->route('kasir.transaksi.create', ['pelanggan_id' => $pelanggan->id])
                ->with('success', "Pelanggan \"{$pelanggan->nama}\" ditambahkan dan langsung dipilih.");
        }

        return redirect()->route('kasir.pelanggan.index')->with('success', 'Pelanggan baru berhasil ditambahkan.');
    }

    public function update(Request $request, Pelanggan $pelanggan): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'no_hp' => [
                'required',
                'regex:/^08[0-9]{8,13}$/',
                Rule::unique('pelanggans', 'no_hp')
                    ->ignore($pelanggan->id)
                    ->whereNull('deleted_at'),
            ],
            'alamat' => ['required', 'string', 'max:255'],
        ], [
            'no_hp.regex' => 'Nomor HP harus diawali 08 dan terdiri dari 10-15 digit angka.',
            'no_hp.unique' => 'Nomor HP sudah terdaftar pada pelanggan lain.',
        ]);

        $pelanggan->update($validated);

        return redirect()->route('kasir.pelanggan.index')->with('success', 'Data pelanggan berhasil diperbarui.');
    }

    public function destroy(Pelanggan $pelanggan): RedirectResponse
    {
        $pelanggan->delete();

        return redirect()->route('kasir.pelanggan.index')->with('success', 'Data pelanggan berhasil dihapus.');
    }
}
