<?php

namespace Tests\Feature;

use App\Models\Paket;
use App\Models\Pelanggan;
use App\Models\Transaksi;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LaundryMateTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get('/')->assertRedirect(route('login'));
        $this->get(route('dashboard'))->assertRedirect(route('login'));
        $this->get(route('admin.dashboard'))->assertRedirect(route('login'));
        $this->get(route('kasir.dashboard'))->assertRedirect(route('login'));
    }

    public function test_login_validation_inactive_account_and_logout(): void
    {
        $this->seed(DatabaseSeeder::class);
        $kasir1 = User::where('kode_label', 'Kasir 1')->firstOrFail();

        // Wrong password
        $this->post(route('login.attempt'), [
            'user_id' => $kasir1->id,
            'password' => '9999',
        ])->assertSessionHasErrors('login');
        $this->assertGuest();

        // Inactive user cannot login
        $kasir1->update(['is_active' => false]);
        $this->post(route('login.attempt'), [
            'user_id' => $kasir1->id,
            'password' => '1010',
        ])->assertSessionHasErrors('login');
        $this->assertGuest();

        // Reactivate and login
        $kasir1->update(['is_active' => true]);
        $this->post(route('login.attempt'), [
            'user_id' => $kasir1->id,
            'password' => '1010',
        ])->assertRedirect(route('kasir.dashboard'));
        $this->assertAuthenticatedAs($kasir1);

        // If deactivated mid-session, middleware logs user out on next request
        $kasir1->update(['is_active' => false]);
        $this->app['auth']->forgetGuards();
        $this->get(route('kasir.dashboard'))->assertRedirect(route('login'));
        $this->assertGuest();

        // Reactivate, login, then logout
        $kasir1->update(['is_active' => true]);
        $this->post(route('login.attempt'), [
            'user_id' => $kasir1->id,
            'password' => '1010',
        ]);
        $this->post(route('logout'))->assertRedirect(route('login'));
        $this->assertGuest();
    }

    public function test_admin_paket_crud_and_validation(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::where('role', 'admin')->firstOrFail();
        $this->actingAs($admin);

        // Validation error
        $this->post(route('admin.paket.store'), [
            'nama_paket' => '',
            'durasi_hari' => 0,
            'harga_per_kg' => 100,
        ])->assertSessionHasErrors(['nama_paket', 'durasi_hari', 'harga_per_kg']);

        // Create
        $this->post(route('admin.paket.store'), [
            'nama_paket' => 'Express 6 Jam',
            'durasi_hari' => 1,
            'harga_per_kg' => 15000,
        ])->assertRedirect(route('admin.paket.index'));

        $paket = Paket::where('nama_paket', 'Express 6 Jam')->firstOrFail();

        // Update
        $this->put(route('admin.paket.update', $paket), [
            'nama_paket' => 'Express Super',
            'durasi_hari' => 1,
            'harga_per_kg' => 18000,
        ])->assertRedirect(route('admin.paket.index'));

        $this->assertDatabaseHas('pakets', [
            'id' => $paket->id,
            'nama_paket' => 'Express Super',
            'harga_per_kg' => 18000,
        ]);

        // Soft Delete
        $this->delete(route('admin.paket.destroy', $paket))
            ->assertRedirect(route('admin.paket.index'));
        $this->assertSoftDeleted('pakets', ['id' => $paket->id]);
    }

    public function test_admin_kasir_crud_toggle_and_delete_protection(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::where('role', 'admin')->firstOrFail();
        $kasir1 = User::where('kode_label', 'Kasir 1')->firstOrFail();
        $this->actingAs($admin);

        // Duplicate kode_label rejected
        $this->post(route('admin.kasir.store'), [
            'kode_label' => 'Kasir 1',
            'name' => 'Duplicate',
            'kode' => '3030',
        ])->assertSessionHasErrors('kode_label');

        // Create new kasir without transactions
        $this->post(route('admin.kasir.store'), [
            'kode_label' => 'Kasir 3',
            'name' => 'Dina Sari',
            'kode' => '3030',
            'is_active' => 1,
        ])->assertRedirect(route('admin.kasir.index'));

        $kasir3 = User::where('kode_label', 'Kasir 3')->firstOrFail();

        // Update kasir
        $this->put(route('admin.kasir.update', $kasir3), [
            'kode_label' => 'Kasir 3',
            'name' => 'Dina Updated',
            'is_active' => 1,
        ])->assertRedirect(route('admin.kasir.index'));
        $this->assertEquals('Dina Updated', $kasir3->fresh()->name);

        // Toggle active
        $this->patch(route('admin.kasir.toggle', $kasir3))
            ->assertRedirect(route('admin.kasir.index'));
        $this->assertFalse($kasir3->fresh()->is_active);

        // Delete kasir without transactions succeeds
        $this->delete(route('admin.kasir.destroy', $kasir3))
            ->assertRedirect(route('admin.kasir.index'));
        $this->assertDatabaseMissing('users', ['id' => $kasir3->id]);

        // Delete kasir WITH transactions is blocked
        $this->delete(route('admin.kasir.destroy', $kasir1))
            ->assertRedirect(route('admin.kasir.index'))
            ->assertSessionHas('error');
        $this->assertDatabaseHas('users', ['id' => $kasir1->id]);

        // Cannot toggle or delete admin
        $this->patch(route('admin.kasir.toggle', $admin))->assertSessionHas('error');
        $this->delete(route('admin.kasir.destroy', $admin))->assertSessionHas('error');
    }

    public function test_admin_transaksi_filter_delete_and_laporan(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::where('role', 'admin')->firstOrFail();
        $this->actingAs($admin);

        // Filter & search
        $this->get(route('admin.transaksi.index', ['status' => 'diproses', 'q' => 'LM-']))
            ->assertOk();

        // Laporan with date range
        $this->get(route('admin.laporan.index', [
            'start_date' => now()->subDays(10)->toDateString(),
            'end_date' => now()->toDateString(),
        ]))->assertOk()->assertSee('Laporan Pendapatan')->assertSee('Rekapitulasi Harian');

        // Delete transaction
        $trx = Transaksi::firstOrFail();
        $this->get(route('transaksi.show', $trx))->assertOk()->assertSee($trx->kode_transaksi);
        $this->get(route('transaksi.nota', $trx))->assertOk()->assertSee($trx->kode_transaksi);

        $this->delete(route('admin.transaksi.destroy', $trx))
            ->assertRedirect(route('admin.transaksi.index'));
        $this->assertDatabaseMissing('transaksis', ['id' => $trx->id]);
    }

    public function test_kasir_pelanggan_crud_validation_and_quick_add(): void
    {
        $this->seed(DatabaseSeeder::class);
        $kasir1 = User::where('kode_label', 'Kasir 1')->firstOrFail();
        $this->actingAs($kasir1);

        // Invalid phone format
        $this->post(route('kasir.pelanggan.store'), [
            'nama' => 'Test User',
            'no_hp' => '12345',
            'alamat' => 'Jl. Test',
        ])->assertSessionHasErrors('no_hp');

        // Duplicate phone format
        $existing = Pelanggan::firstOrFail();
        $this->post(route('kasir.pelanggan.store'), [
            'nama' => 'Test Dup',
            'no_hp' => $existing->no_hp,
            'alamat' => 'Jl. Test',
        ])->assertSessionHasErrors('no_hp');

        // Quick-add redirects to transaksi.create with pelanggan_id
        $quickResponse = $this->post(route('kasir.pelanggan.store'), [
            'nama' => 'Pelanggan Cepat',
            'no_hp' => '081299887766',
            'alamat' => 'Jl. Cepat No. 2',
            'redirect_to_transaksi' => 1,
        ]);
        $created = Pelanggan::where('no_hp', '081299887766')->firstOrFail();
        $quickResponse->assertRedirect(route('kasir.transaksi.create', ['pelanggan_id' => $created->id]));

        // Search & Show history
        $this->get(route('kasir.pelanggan.index', ['q' => 'Pelanggan Cepat']))
            ->assertOk()
            ->assertSee('Pelanggan Cepat');
        $this->get(route('kasir.pelanggan.show', $created))
            ->assertOk()
            ->assertSee('Pelanggan Cepat');

        // Update
        $this->put(route('kasir.pelanggan.update', $created), [
            'nama' => 'Pelanggan Updated',
            'no_hp' => '081299887766',
            'alamat' => 'Jl. Baru No. 9',
        ])->assertRedirect(route('kasir.pelanggan.index'));
        $this->assertEquals('Pelanggan Updated', $created->fresh()->nama);

        // Soft delete
        $this->delete(route('kasir.pelanggan.destroy', $created))
            ->assertRedirect(route('kasir.pelanggan.index'));
        $this->assertSoftDeleted('pelanggans', ['id' => $created->id]);
    }

    public function test_kasir_transaksi_creation_status_flow_and_isolation(): void
    {
        $this->seed(DatabaseSeeder::class);
        $kasir1 = User::where('kode_label', 'Kasir 1')->firstOrFail();
        $kasir2 = User::where('kode_label', 'Kasir 2')->firstOrFail();
        $pelanggan = Pelanggan::firstOrFail();
        $paket = Paket::where('harga_per_kg', 12000)->firstOrFail();

        $this->actingAs($kasir1);

        $this->get(route('kasir.transaksi.create'))->assertOk();
        $this->get(route('kasir.transaksi.index'))->assertOk();

        // Underpayment rejected (2.0 * 12000 = 24000, bayar 20000)
        $this->post(route('kasir.transaksi.store'), [
            'pelanggan_id' => $pelanggan->id,
            'paket_id' => $paket->id,
            'berat' => 2.0,
            'jumlah_bayar' => 20000,
        ])->assertSessionHasErrors('jumlah_bayar');

        // Valid creation
        $response = $this->post(route('kasir.transaksi.store'), [
            'pelanggan_id' => $pelanggan->id,
            'paket_id' => $paket->id,
            'berat' => 2.5,
            'jumlah_bayar' => 50000,
            'catatan' => 'Lipat rapi',
        ]);

        $trx = Transaksi::latest('id')->firstOrFail();
        $this->assertEquals(30000, $trx->total_harga);
        $this->assertEquals(20000, $trx->kembalian());
        $this->assertEquals('diproses', $trx->status);
        $response->assertRedirect(route('transaksi.nota', $trx));

        // Invalid jump diproses -> diambil rejected
        $this->patch(route('kasir.transaksi.status', $trx), ['status' => 'diambil'])
            ->assertSessionHas('error');
        $this->assertEquals('diproses', $trx->fresh()->status);

        // Valid sequence: diproses -> selesai -> diambil
        $this->patch(route('kasir.transaksi.status', $trx), ['status' => 'selesai'])
            ->assertSessionHas('success');
        $this->assertEquals('selesai', $trx->fresh()->status);

        $this->patch(route('kasir.transaksi.status', $trx), ['status' => 'diambil'])
            ->assertSessionHas('success');
        $this->assertEquals('diambil', $trx->fresh()->status);

        // Kasir 2 cannot view or update Kasir 1's transaction
        $this->actingAs($kasir2);
        $this->get(route('transaksi.show', $trx))->assertForbidden();
        $this->get(route('transaksi.nota', $trx))->assertForbidden();
        $this->patch(route('kasir.transaksi.status', $trx), ['status' => 'selesai'])
            ->assertSessionHas('error');

        // Role isolation
        $this->get(route('admin.dashboard'))->assertForbidden();
        $this->actingAs(User::where('role', 'admin')->firstOrFail());
        $this->get(route('kasir.dashboard'))->assertForbidden();
    }
}
