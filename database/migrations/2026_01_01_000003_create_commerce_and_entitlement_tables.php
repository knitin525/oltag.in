<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('coupons', function (Blueprint $table) {
            $table->id();
            $table->string('code', 64)->unique();
            $table->string('discount_type', 24)->default('percent'); // percent | fixed_paise
            $table->unsignedInteger('discount_value');
            $table->unsignedBigInteger('min_order_paise')->default(0);
            $table->unsignedBigInteger('max_discount_paise')->nullable();
            $table->unsignedInteger('max_uses')->nullable();
            $table->unsignedInteger('uses_count')->default(0);
            $table->unsignedInteger('per_user_limit')->default(1);
            $table->json('applicable_plan_ids')->nullable();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 40)->unique();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('coupon_id')->nullable()->constrained('coupons')->nullOnDelete();
            $table->unsignedBigInteger('subtotal_paise');
            $table->unsignedBigInteger('discount_paise')->default(0);
            $table->unsignedBigInteger('tax_paise')->default(0);
            $table->unsignedBigInteger('total_paise');
            $table->char('currency', 3)->default('INR');
            $table->string('status', 32)->default('pending')->index(); // pending|paid|failed|cancelled|refunded
            $table->string('payment_gateway', 32)->default('razorpay');
            $table->string('gateway_order_id', 120)->nullable()->index();
            $table->json('billing_snapshot')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('refunded_at')->nullable();
            $table->text('refund_reason')->nullable();
            $table->timestamps();
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->string('item_type', 32); // plan | digital_asset
            $table->foreignId('plan_id')->nullable()->constrained('plans')->nullOnDelete();
            $table->foreignId('digital_asset_id')->nullable()->constrained('digital_assets')->nullOnDelete();
            $table->string('title_snapshot', 180);
            $table->unsignedInteger('duration_days_snapshot')->nullable();
            $table->unsignedBigInteger('unit_price_paise');
            $table->unsignedInteger('quantity')->default(1);
            $table->unsignedBigInteger('total_paise');
            $table->json('terms_snapshot')->nullable();
            $table->timestamps();
        });

        Schema::create('payment_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->restrictOnDelete();
            $table->string('gateway', 32);
            $table->string('gateway_order_id', 120)->nullable()->index();
            $table->string('gateway_payment_id', 120)->nullable()->index();
            $table->unsignedBigInteger('amount_paise');
            $table->char('currency', 3)->default('INR');
            $table->string('status', 32)->default('created')->index();
            $table->boolean('signature_verified')->default(false);
            $table->json('raw_payload')->nullable();
            $table->timestamps();
        });

        Schema::create('payment_webhook_events', function (Blueprint $table) {
            $table->id();
            $table->string('gateway', 32);
            $table->string('event_id', 160);
            $table->string('event_type', 80);
            $table->string('gateway_order_id', 120)->nullable()->index();
            $table->string('status', 32)->default('processed');
            $table->json('payload');
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();

            $table->unique(['gateway', 'event_id']);
        });

        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('plan_id')->constrained('plans')->restrictOnDelete();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->string('status', 32)->default('active')->index(); // active|cancelled|expired|refunded
            $table->timestamp('starts_at');
            $table->timestamp('expires_at')->index();
            $table->timestamp('cancelled_at')->nullable();
            $table->boolean('cancel_at_period_end')->default(true);
            $table->boolean('auto_renew')->default(false);
            $table->timestamp('expiry_reminded_at')->nullable();
            $table->timestamps();
        });

        Schema::create('entitlements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('tool_id')->nullable()->constrained('tools')->nullOnDelete();
            $table->foreignId('digital_asset_id')->nullable()->constrained('digital_assets')->nullOnDelete();
            $table->foreignId('subscription_id')->nullable()->constrained('subscriptions')->nullOnDelete();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->string('type', 32)->index(); // tool | digital_asset
            $table->string('status', 32)->default('active')->index(); // active|revoked|expired
            $table->string('provisioning_status', 32)->default('pending')->index(); // pending|provisioned|failed|requires_setup
            $table->string('provisioning_note', 255)->nullable();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->unsignedInteger('usage_count_today')->default(0);
            $table->date('usage_reset_date')->nullable();
            $table->timestamps();
        });

        Schema::create('access_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('entitlement_id')->constrained('entitlements')->cascadeOnDelete();
            $table->foreignId('tool_id')->nullable()->constrained('tools')->nullOnDelete();
            $table->foreignId('digital_asset_id')->nullable()->constrained('digital_assets')->nullOnDelete();
            $table->string('action', 32); // launch | download
            $table->string('status', 32); // granted | denied | failed
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 255)->nullable();
            $table->string('note', 255)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('access_events');
        Schema::dropIfExists('entitlements');
        Schema::dropIfExists('subscriptions');
        Schema::dropIfExists('payment_webhook_events');
        Schema::dropIfExists('payment_transactions');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('coupons');
    }
};
