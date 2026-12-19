<?php

return [
    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'razorpay' => [
        'key_id' => env('RAZORPAY_KEY_ID'),
        'key_secret' => env('RAZORPAY_KEY_SECRET'),
        'webhook_secret' => env('RAZORPAY_WEBHOOK_SECRET'),
    ],

    'app_oltagdigital' => [
        'url' => env('APP_OLTAG_URL', 'https://app.oltagdigital.in'),
        'api_key' => env('APP_OLTAG_API_KEY'),
        'default_product_id' => env('APP_OLTAG_DEFAULT_PRODUCT_ID'),
        'sso_secret' => env('APP_OLTAG_SSO_SECRET'),
        'redirect_on_login' => env('APP_OLTAG_REDIRECT_ON_LOGIN', true),
    ],
];
