<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class InertiaAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_user_can_login_through_the_web_application(): void
    {
        $user = User::factory()->create([
            'password' => 'password123',
        ]);

        $response = $this->withSession(['_token' => 'test-token'])->from('/login')->post('/login', [
            '_token' => 'test-token',
            'email' => $user->email,
            'password' => 'password123',
        ]);

        $response->assertRedirectToRoute('dashboard');
        $this->assertAuthenticatedAs($user);
    }

    public function test_an_authenticated_user_can_open_the_inertia_dashboard(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get('/');

        $response->assertSuccessful()->assertInertia(fn (Assert $page): Assert => $page
            ->where('auth.user.name', $user->name)
            ->where('auth.user.email', $user->email));
    }
}
