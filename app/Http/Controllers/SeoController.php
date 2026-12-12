<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use App\Models\DigitalAsset;
use App\Models\Tool;
use Illuminate\Http\Response;

class SeoController extends Controller
{
    public function sitemap(): Response
    {
        $base = rtrim((string) config('app.url', 'https://oltagdigital.in'), '/');
        $urls = [
            $base . '/',
            $base . '/tools',
            $base . '/pricing',
            $base . '/assets',
            $base . '/free-tools',
            $base . '/how-it-works',
            $base . '/about',
            $base . '/faq',
            $base . '/contact',
            $base . '/blog',
            $base . '/status',
            $base . '/policies/terms',
            $base . '/policies/privacy',
            $base . '/policies/refund',
            $base . '/policies/acceptable-use',
        ];

        foreach (Tool::published()->pluck('slug') as $slug) {
            $urls[] = $base . '/tools/' . $slug;
        }
        foreach (DigitalAsset::published()->pluck('slug') as $slug) {
            $urls[] = $base . '/assets/' . $slug;
        }
        foreach (BlogPost::query()->where('is_published', true)->pluck('slug') as $slug) {
            $urls[] = $base . '/blog/' . $slug;
        }

        $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
        foreach ($urls as $url) {
            $xml .= '  <url><loc>' . htmlspecialchars($url, ENT_XML1) . "</loc></url>\n";
        }
        $xml .= '</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }

    public function robots(): Response
    {
        $base = rtrim((string) config('app.url', 'https://oltagdigital.in'), '/');
        $content = implode("\n", [
            'User-agent: *',
            'Allow: /',
            'Disallow: /dashboard',
            'Disallow: /admin',
            'Disallow: /checkout',
            'Disallow: /settings',
            'Disallow: /two-factor-challenge',
            "Sitemap: {$base}/sitemap.xml",
            '',
        ]);

        return response($content, 200, ['Content-Type' => 'text/plain']);
    }
}
