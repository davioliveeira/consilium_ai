# Consilium AI — Landing Page

Static landing page for Consilium AI, a systematic investment research tool for solo RIAs and boutique advisors (<$250M AUM).

## What it is

Consilium runs eleven analytical layers on any US stock or crypto asset — technical indicators, sentiment, news, fundamentals, two adversarial debates (Bull vs Bear, Aggressive vs Conservative vs Neutral) — and delivers a documented, fiduciary-grade decision in under 60 seconds.

This LP captures qualified leads, delivers 3 sample reports (NVDA, BTC, ETH) via email, and schedules demos via Cal.com.

## Stack

| Layer | Tool |
|---|---|
| Hosting | Cloudflare Pages |
| Forms | Formspark |
| Email | Resend (3 PDFs on submit + D+1 follow-up) |
| Calendar | Cal.com |
| Spam guard | Cloudflare Turnstile |
| Analytics | Plausible |

Zero frameworks. Pure HTML/CSS/JS. Fonts via Google Fonts (Playfair Display + DM Sans + JetBrains Mono).

## Structure

```
consilium_ai/
├── index.html              # Main LP (11 sections)
├── thank-you/
│   └── index.html          # Post-submit confirmation
├── assets/
│   ├── css/
│   │   ├── tokens.css      # Design tokens (amber-700 primary)
│   │   ├── base.css        # Reset + typography
│   │   ├── components.css  # Buttons, cards, forms, pipeline
│   │   └── animations.css  # Keyframes + scroll reveal system
│   ├── js/
│   │   ├── animations.js   # Motion One scroll animations
│   │   ├── form.js         # Formspark submit + validation
│   │   ├── faq.js          # FAQ accordion
│   │   └── analytics.js    # Plausible custom events
│   └── images/
│       └── logo_no_bg_text_black.png
├── _redirects              # Cloudflare Pages routing
├── _headers                # Security headers (CSP, HSTS)
└── robots.txt
```

## Local development

```bash
python3 -m http.server 8765
# → http://localhost:8765
```

No build step. Edit files, refresh browser.

## Deploy

Push to `main` → Cloudflare Pages auto-deploys.

```bash
git push origin main
```

## Integrations to configure before going live

1. **Formspark** — replace `YOUR_FORMSPARK_FORM_ID` in `assets/js/form.js`
2. **Cloudflare Turnstile** — add `data-sitekey` to the Turnstile widget in `index.html`
3. **Resend** — configure API key + email templates (Email 1 with 3 PDFs, Email 2 D+1 follow-up)
4. **Cal.com** — create 20-min "Consilium Demo" event, add link to Email 2 template
5. **Plausible** — verify `data-domain` in the script tag matches your domain

## Design system

Coinbase-inspired with amber-700 (`#b45309`) replacing Coinbase Blue.

- Display font: Playfair Display (weight 400, never bold)
- Body font: DM Sans
- Mono font: JetBrains Mono (all financial numbers)
- CTAs: `border-radius: 100px` (pill geometry)
- Cards: `border-radius: 24px`
- Section padding: 96px desktop / 64px mobile
- Single accent: amber-700 used at ≤2 moments per section

## Legal

All pages include SEC disclaimer:

> Consilium is a research tool. It does not provide personalized investment advice. Reports are not solicitations to buy or sell securities. Users are responsible for their own investment decisions. Past performance does not guarantee future results.

"NOT INVESTMENT ADVICE" badge is visible in the hero.
