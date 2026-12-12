# Oltag Digital Brand & Design Tokens

## Source Assets
- Light-background logo: `public/images/oltag-logo-light.png` (`1024x503`, extracted hexes `#3BC1C6` & `#272827`)
- Dark-background logo: `public/images/logo oltag.in-white.png` (`4171x2052`, extracted hexes `#3BC1C6` & `#FFFFFF`)
- Favicon: `public/images/favicon.png`
- Legacy CSS & HTML references: `../main.css` (`#39A949` green) and `../index.html` (`#0B1F3A` dark navy)

## Centralized CSS Variables (`resources/css/app.css`)
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--oltag-primary` | `#15803d` | Primary buttons, active nav, accessible green text/CTAs on white (WCAG AA >= 5.0:1) |
| `--oltag-primary-hover` | `#166534` | Hover state for primary actions |
| `--oltag-primary-bright` | `#39a949` | Legacy brand green highlight |
| `--oltag-on-primary` | `#ffffff` | Text on primary green buttons |
| `--oltag-logo-teal` | `#3bc1c6` | Exact logo arc & "tag" wordmark accent on dark navy |
| `--oltag-navy` | `#0b1f3a` | Public header, hero, contrast sections, customer sidebar, footer |
| `--oltag-navy-deep` | `#071426` | Admin sidebar & deep contrast panels |
| `--oltag-bg` | `#f8fafc` | Page canvas background |
| `--oltag-surface` | `#ffffff` | Cards, tables, forms, modals |
| `--oltag-border` | `#e2e8f0` | Subtle card & table borders |
| `--oltag-text` | `#0f172a` | Primary body & heading text |
| `--oltag-muted` | `#475569` | Secondary labels & metadata |
| `--oltag-success` | `#15803d` | Active, paid, provisioned states |
| `--oltag-warning` | `#b45309` | Pending, maintenance, requires setup states |
| `--oltag-error` | `#b91c1c` | Failed, refunded, outage states |
