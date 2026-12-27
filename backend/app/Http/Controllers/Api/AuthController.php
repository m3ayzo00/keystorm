<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

/** Accounts use Laravel's own session login. The browser only holds an HttpOnly cookie. */
class AuthController extends Controller
{
    public function __construct(private readonly CartService $carts) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::query()->create($request->safe(['name', 'email', 'password']));
        Auth::guard('web')->login($user);
        $this->startSession($request, $user);

        return (new UserResource($user))->response()->setStatusCode(201);
    }

    public function login(LoginRequest $request): UserResource
    {
        if (! Auth::guard('web')->attempt($request->safe(['email', 'password']))) {
            // The same message for an unknown email and a wrong password.
            throw ValidationException::withMessages(['email' => 'The email or password is not correct.']);
        }

        /** @var User $user */
        $user = Auth::guard('web')->user();
        $this->startSession($request, $user);

        return new UserResource($user);
    }

    public function logout(Request $request): Response
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    /** Who is logged in? Being a guest is normal, so that answer is null and not an error. */
    public function user(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json(['data' => $user ? new UserResource($user) : null]);
    }

    /** A new session id after login stops an attacker from reusing an old one (session fixation). */
    private function startSession(Request $request, User $user): void
    {
        $request->session()->regenerate();
        $this->carts->moveGuestCartTo($user, $request);
    }
}
