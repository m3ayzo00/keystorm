<?php

namespace Tests\Feature;

use App\Models\User;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AuthTest extends TestCase
{
    private const VALID = ['name' => 'Ada Player', 'email' => 'ada@example.test', 'password' => 'secret-pass-1', 'password_confirmation' => 'secret-pass-1'];

    public function test_a_visitor_can_register_and_is_logged_in(): void
    {
        $this->postJson('/api/register', [...self::VALID, 'email' => ' Ada@Example.test '])
            ->assertCreated()
            ->assertJsonPath('data.email', 'ada@example.test')
            ->assertJsonMissingPath('data.password');

        $this->app['auth']->forgetGuards(); // read the user from the session again, like a new request
        $this->getJson('/api/user')->assertOk()->assertJsonPath('data.name', 'Ada Player');
        $this->assertNotSame('secret-pass-1', User::query()->sole()->password);
    }

    /** @param array<string, string> $change */
    #[DataProvider('invalidRegistrations')]
    public function test_registration_explains_what_is_wrong(array $change, string $field): void
    {
        User::factory()->create(['email' => 'taken@example.test']);

        $this->postJson('/api/register', [...self::VALID, ...$change])->assertUnprocessable()->assertJsonValidationErrors($field);
        $this->assertDatabaseCount('users', 1);
    }

    /** @return array<string, array{array<string, string>, string}> */
    public static function invalidRegistrations(): array
    {
        return [
            'no name' => [['name' => ''], 'name'],
            'not an email' => [['email' => 'nope'], 'email'],
            'email in use, other capitals' => [['email' => 'TAKEN@example.test'], 'email'],
            'short password' => [['password' => 'a1', 'password_confirmation' => 'a1'], 'password'],
            'password without a number' => [['password' => 'onlyletters', 'password_confirmation' => 'onlyletters'], 'password'],
            'passwords differ' => [['password_confirmation' => 'something-else-1'], 'password'],
        ];
    }

    public function test_a_customer_can_log_in_and_out(): void
    {
        User::factory()->create(['email' => 'ada@example.test', 'password' => 'secret-pass-1']);

        $this->postJson('/api/login', ['email' => 'ADA@example.test', 'password' => 'secret-pass-1'])->assertOk();
        $this->getJson('/api/user')->assertOk()->assertJsonPath('data.email', 'ada@example.test');

        $this->postJson('/api/logout')->assertNoContent();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/user')->assertOk()->assertExactJson(['data' => null]);
        $this->getJson('/api/orders')->assertUnauthorized();
    }

    public function test_login_does_not_reveal_which_part_is_wrong(): void
    {
        User::factory()->create(['email' => 'ada@example.test', 'password' => 'secret-pass-1']);

        $wrongPassword = $this->postJson('/api/login', ['email' => 'ada@example.test', 'password' => 'wrong'])->assertUnprocessable();
        $unknownEmail = $this->postJson('/api/login', ['email' => 'nobody@example.test', 'password' => 'wrong'])->assertUnprocessable();

        $this->assertSame($wrongPassword->json(), $unknownEmail->json());
    }

    public function test_the_session_id_changes_at_login(): void
    {
        User::factory()->create(['email' => 'ada@example.test', 'password' => 'secret-pass-1']);
        $this->getJson('/api/cart');
        $before = session()->getId();

        $this->postJson('/api/login', ['email' => 'ada@example.test', 'password' => 'secret-pass-1'])->assertOk();

        $this->assertNotSame($before, session()->getId());
    }

    public function test_repeated_login_attempts_are_slowed_down(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/login', ['email' => 'ada@example.test', 'password' => 'wrong'])->assertUnprocessable();
        }

        $this->postJson('/api/login', ['email' => 'ada@example.test', 'password' => 'wrong'])->assertTooManyRequests();
    }

    #[DataProvider('customerOnlyRoutes')]
    public function test_visitors_cannot_use_customer_routes(string $method, string $path): void
    {
        $this->json($method, $path)->assertUnauthorized();
    }

    /** @return array<string, array{string, string}> */
    public static function customerOnlyRoutes(): array
    {
        return [
            'log out' => ['POST', '/api/logout'],
            'checkout' => ['POST', '/api/checkout'],
            'orders' => ['GET', '/api/orders'],
            'one order' => ['GET', '/api/orders/KS-ANYTHING'],
        ];
    }
}
