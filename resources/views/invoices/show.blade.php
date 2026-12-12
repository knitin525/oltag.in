<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Invoice {{ $order->order_number }} — Oltag Digital</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 32px; background: #f8fafc; }
        .sheet { max-width: 780px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 36px; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0b1f3a; padding-bottom: 20px; }
        .logo { height: 42px; }
        .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; text-transform: uppercase; background: #dcfce7; color: #15803d; }
        table { width: 100%; border-collapse: collapse; margin-top: 24px; }
        th, td { text-align: left; padding: 12px 8px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
        th { color: #475569; font-size: 12px; text-transform: uppercase; }
        .totals { margin-top: 20px; width: 280px; margin-left: auto; font-size: 14px; }
        .totals div { display: flex; justify-content: space-between; padding: 6px 0; }
        .grand { font-weight: 800; font-size: 16px; border-top: 2px solid #0b1f3a; padding-top: 10px; }
        @media print { body { background: #fff; padding: 0; } .no-print { display: none; } .sheet { border: none; } }
    </style>
</head>
<body>
<div class="sheet">
    <div class="no-print" style="margin-bottom: 16px; text-align: right;">
        <button onclick="window.print()" style="background:#15803d;color:#fff;border:none;padding:8px 16px;border-radius:8px;cursor:pointer;font-weight:600;">Print / Save PDF</button>
    </div>
    <div class="header">
        <div>
            <img src="/images/oltag-logo-light.png" alt="Oltag Digital" class="logo">
            <p style="margin:8px 0 0;font-size:12px;color:#475569;">Oltag Digital &bull; Olltagdigital@gmail.com &bull; +91 8433163311</p>
        </div>
        <div style="text-align:right;">
            <h1 style="margin:0;font-size:22px;color:#0b1f3a;">TAX INVOICE</h1>
            <p style="margin:4px 0;font-size:13px;">#{{ $order->order_number }}</p>
            <span class="badge">{{ strtoupper($order->status) }}</span>
        </div>
    </div>

    <div style="display:flex;justify-content:space-between;margin-top:24px;font-size:13px;">
        <div>
            <strong>Billed To:</strong><br>
            {{ data_get($order->billing_snapshot, 'customer_name', $order->user->name) }}<br>
            {{ data_get($order->billing_snapshot, 'customer_email', $order->user->email) }}
        </div>
        <div style="text-align:right;">
            <strong>Order Date (IST):</strong><br>
            {{ $order->created_at->timezone('Asia/Kolkata')->format('d M Y, h:i A') }}<br>
            <strong>Gateway:</strong> {{ strtoupper($order->payment_gateway) }}
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Item</th>
                <th>Type</th>
                <th>Duration</th>
                <th style="text-align:right;">Amount (INR)</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($order->items as $item)
                <tr>
                    <td>{{ $item->title_snapshot }}</td>
                    <td style="text-transform:capitalize;">{{ str_replace('_', ' ', $item->item_type) }}</td>
                    <td>{{ $item->duration_days_snapshot ? $item->duration_days_snapshot . ' days' : 'Lifetime' }}</td>
                    <td style="text-align:right;">&#8377;{{ number_format($item->unit_price_paise / 100, 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="totals">
        <div><span>Subtotal</span><span>&#8377;{{ number_format($order->subtotal_paise / 100, 2) }}</span></div>
        @if ($order->discount_paise > 0)
            <div><span>Discount</span><span>-&#8377;{{ number_format($order->discount_paise / 100, 2) }}</span></div>
        @endif
        <div><span>Tax</span><span>&#8377;{{ number_format($order->tax_paise / 100, 2) }}</span></div>
        <div class="grand"><span>Total Paid</span><span>&#8377;{{ number_format($order->total_paise / 100, 2) }}</span></div>
    </div>
</div>
</body>
</html>
