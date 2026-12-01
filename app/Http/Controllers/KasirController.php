<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class KasirController extends Controller
{
    public function index(): View
    {
        $users = User::withCount('transaksis')->orderBy('id')->get();

        return view('admin.kasir.index', compact('users'));
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'kode_label' => ['required', 'string', 'max:50', 'unique:users,kode_label'],
            'name' => ['required', 'string', 'max:100'],
            'kode' => ['required', 'string', 'min:4', 'max:20'],
            'is_active' => ['nullable', 'boolean'],
        ], [
            'kode_label.unique' => 'Label akun sudah digunakan.',
            'kode.min' => 'Kode akses minimal 4 karakter.',
        ]);

        $slug = Str::slug($validated['kode_label'], '');
        $email = ($slug ?: 'kasir') . '_' . time() . '@laundrymate.local';

        User::create([
            'kode_label' => $validated['kode_label'],
            'name' => $validated['name'],
            'email' => $email,
            'password' => Hash::make($validated['kode']),
            'role' => 'kasir',
            'is_active' => $request->boolean('is_active', true),
        ]);

        return redirect()->route('admin.kasir.index')->with('success', 'Akun kasir baru berhasil dibuat.');
    }

    public function update(Request $request, User $kasir): RedirectResponse
    {
        if ($kasir->isAdmin()) {
            return redirect()->route('admin.kasir.index')->with('error', 'Akun admin tidak dapat diubah melalui menu ini.');
        }

        $validated = $request->validate([
            'kode_label' => ['required', 'string', 'max:50', Rule::unique('users', 'kode_label')->ignore($kasir->id)],
            'name' => ['required', 'string', 'max:100'],
            'kode' => ['nullable', 'string', 'min:4', 'max:20'],
            'is_active' => ['nullable', 'boolean'],
        ], [
            'kode_label.unique' => 'Label akun sudah digunakan.',
            'kode.min' => 'Kode akses minimal 4 karakter.',
        ]);

        $data = [
            'kode_label' => $validated['kode_label'],
            'name' => $validated['name'],
            'is_active' => $request->boolean('is_active'),
        ];

        if (! empty($validated['kode'])) {
            $data['password'] = Hash::make($validated['kode']);
        }

        $kasir->update($data);

        return redirect()->route('admin.kasir.index')->with('success', 'Data akun kasir berhasil diperbarui.');
    }

    public function toggleActive(User $kasir): RedirectResponse
    {
        if ($kasir->id === Auth::id() || $kasir->isAdmin()) {
            return redirect()->route('admin.kasir.index')->with('error', 'Akun admin tidak dapat dinonaktifkan.');
        }

        $kasir->update(['is_active' => ! $kasir->is_active]);

        $msg = $kasir->is_active
            ? "Kasir {$kasir->name} diaktifkan."
            : "Kasir {$kasir->name} dinonaktifkan.";

        return redirect()->route('admin.kasir.index')->with('success', $msg);
    }

    public function destroy(User $kasir): RedirectResponse
    {
        if ($kasir->id === Auth::id() || $kasir->isAdmin()) {
            return redirect()->route('admin.kasir.index')->with('error', 'Akun admin tidak dapat dihapus.');
        }

        if ($kasir->transaksis()->exists()) {
            return redirect()->route('admin.kasir.index')
                ->with('error', 'Kasir sudah memiliki riwayat transaksi. Nonaktifkan akun sebagai gantinya.');
        }

        $kasir->delete();

        return redirect()->route('admin.kasir.index')->with('success', 'Akun kasir berhasil dihapus.');
    }
}
