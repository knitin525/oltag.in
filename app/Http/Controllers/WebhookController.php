<?php

namespace App\Http\Controllers;

use App\Services\Payment\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebhookController extends Controller
{
    public function razorpay(Request $request, PaymentService $payments): JsonResponse
    {
        $rawBody = $request->getContent();
        $signature = (string) $request->header('X-Razorpay-Signature', '');
        $payload = json_decode($rawBody, true) ?? [];
        $eventId = (string) ($request->header('X-Razorpay-Event-Id') ?: data_get($payload, 'event_id') ?: sha1($rawBody));
        $eventType = (string) data_get($payload, 'event', 'unknown');

        $result = $payments->handleWebhook('razorpay', $eventId, $eventType, $payload, $rawBody, $signature);

        return response()->json(['message' => $result['message']], $result['status']);
    }
}
