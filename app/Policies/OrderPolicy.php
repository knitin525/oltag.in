<?php

namespace App\Policies;

use App\Models\Order;
use App\Models\User;

class OrderPolicy
{
    public function view(User $user, Order $order): bool
    {
        return $user->isStaff() || $order->user_id === $user->id;
    }

    public function refund(User $user, Order $order): bool
    {
        return $user->isAdmin() && $order->status === 'paid';
    }
}
