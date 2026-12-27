<?php

/* Requests allowed per minute. The end-to-end tests raise these, because all test visitors share one address. */
return [
    'rate_limits' => [
        'api' => (int) env('RATE_LIMIT_API', 240),
        'auth' => (int) env('RATE_LIMIT_AUTH', 10),
        'checkout' => (int) env('RATE_LIMIT_CHECKOUT', 15),
    ],
];
