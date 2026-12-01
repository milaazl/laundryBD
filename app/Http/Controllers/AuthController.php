<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

class AuthController extends Controller
{
    public function showLogin(): View|RedirectResponse
    {
        if (Auth::check()) {
            return redirect()->route(Auth::user()->isAdmin() ? 'admin.dashboard' : 'kasir.dashboard');
        }

        $users = User::orderBy('id')->get();

        return view('auth.login', compact('users'));
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
            'password' => ['required', 'string'],
        ], [
            'user_id.required' => 'Silakan pilih akun terlebih dahulu.',
            'password.required' => 'Kode akses wajib diisi.',
        ]);

        $targetUser = User::find($credentials['user_id']);
        if (! $targetUser || ! $targetUser->is_active) {
            return back()
                ->withInput($request->only('user_id'))
                ->withErrors(['login' => 'Akun ini sedang dinonaktifkan oleh administrator.']);
        }

        if (! Auth::attempt(['id' => $credentials['user_id'], 'password' => $credentials['password']])) {
            return back()
                ->withInput($request->only('user_id'))
                ->withErrors(['login' => "Kode akses untuk {$targetUser->kode_label} tidak sesuai."]);
        }

        $request->session()->regenerate();

        $user = Auth::user();

        return redirect()
            ->intended(route($user->isAdmin() ? 'admin.dashboard' : 'kasir.dashboard'))
            ->with('success', "Selamat datang, {$user->name}.");
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login')->with('info', 'Anda telah keluar dari sistem.');
    }
}
