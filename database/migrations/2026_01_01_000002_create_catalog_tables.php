<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 120)->unique();
            $table->string('description', 500)->nullable();
            $table->string('icon', 64)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('tools', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('categories')->cascadeOnUpdate()->restrictOnDelete();
            $table->string('name', 150);
            $table->string('slug', 160)->unique();
            $table->string('short_description', 400);
            $table->text('intended_use')->nullable();
            $table->json('capabilities')->nullable();
            $table->json('limitations')->nullable();
            $table->string('image_path', 255)->nullable();
            $table->string('access_method', 40)->default('requires_setup');
            $table->string('provider_key', 64)->default('unconfigured');
            $table->string('availability_status', 40)->default('available')->index();
            $table->string('availability_note', 255)->nullable();
            $table->string('usage_limit_label', 150)->nullable();
            $table->unsignedInteger('usage_limit_daily')->nullable();
            $table->boolean('is_featured')->default(false)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamp('archived_at')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('slug', 160)->unique();
            $table->string('type', 32)->default('individual')->index(); // individual | bundle
            $table->text('description')->nullable();
            $table->unsignedInteger('billing_duration_days')->default(30);
            $table->unsignedBigInteger('price_paise');
            $table->char('currency', 3)->default('INR');
            $table->boolean('tax_inclusive')->default(true);
            $table->boolean('auto_renew_supported')->default(false);
            $table->text('refund_rule')->nullable();
            $table->boolean('is_featured')->default(false)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamp('archived_at')->nullable()->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('plan_tool', function (Blueprint $table) {
            $table->id();
            $table->foreignId('plan_id')->constrained('plans')->cascadeOnDelete();
            $table->foreignId('tool_id')->constrained('tools')->cascadeOnDelete();
            $table->string('usage_allowance_label', 150)->nullable();
            $table->unsignedInteger('daily_limit')->nullable();
            $table->timestamps();

            $table->unique(['plan_id', 'tool_id']);
        });

        Schema::create('digital_assets', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->string('slug', 180)->unique();
            $table->string('category', 80)->index();
            $table->text('description')->nullable();
            $table->string('license_type', 120)->default('Standard Commercial License');
            $table->string('preview_image_path', 255)->nullable();
            $table->string('storage_path', 255);
            $table->string('file_name', 180);
            $table->unsignedBigInteger('file_size_bytes')->default(0);
            $table->unsignedBigInteger('price_paise');
            $table->char('currency', 3)->default('INR');
            $table->boolean('is_active')->default(true)->index();
            $table->timestamp('archived_at')->nullable()->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('digital_assets');
        Schema::dropIfExists('plan_tool');
        Schema::dropIfExists('plans');
        Schema::dropIfExists('tools');
        Schema::dropIfExists('categories');
    }
};
