<?php

use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Laravel\Sanctum\Http\Middleware\AuthenticateSession;

$frontend = parse_url((string) env('FRONTEND_URL', 'http://localhost:5173'));

return [
    /* Only our own storefront may use cookie logins. */
    'stateful' => array_filter([
        ($frontend['host'] ?? '').(isset($frontend['port']) ? ':'.$frontend['port'] : ''),
    ]),

    'guard' => ['web'],

    'expiration' => null,

    'token_prefix' => '',

    'middleware' => [
        'authenticate_session' => AuthenticateSession::class,
        'encrypt_cookies' => EncryptCookies::class,
        'validate_csrf_token' => ValidateCsrfToken::class,
    ],
];
