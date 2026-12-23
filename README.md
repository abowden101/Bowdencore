# BowdenCore — bowdencore.com

Engineer-led, UniFi-native Managed Network Services for Greater Orlando small businesses, dental & medical practices, legal firms, and CPA offices.

## Site structure

Pure HTML, CSS, and vanilla JavaScript — no build step. Hosted on GitHub Pages at `https://bowdencore.com`.

- `index.html` — Home: value proposition, Orlando SMB verticals, Stage 1 & Stage 2 overview, core technology stack, $97 Network Health Check CTA
- `services.html` — Stage 1 (UniFi Foundation) and Stage 2 (NGFW Security & Compliance) architecture and comparison
- `proof.html` — Orlando SMB architecture playbooks, closet standards, and delivery guarantees
- `about.html` — Founder background, engineering philosophy, education & certification tracks
- `contact.html` — $97 Network Health Check workflow, Calendly scheduler, Formspree contact form, Orlando service area, FAQ
- `privacy.html` & `terms.html` — Privacy Policy and Terms of Service
- `404.html` — Custom branded 404 page
- `style.css`, `main.js` — Shared dark design system and interactive scripts
- `assets/` — Site photography and partner SVG icons
- `favicon.svg`, `og-image.jpg` — Brand and social assets
- `sitemap.xml`, `robots.txt`, `CNAME` — SEO and GitHub Pages custom domain config

## Live integrations

- **Stripe Payment Link ($97 Network Health Check):** Configured via `STRIPE_AUDIT_URL` in `main.js`.
- **Calendly Scheduling:** Embedded on `contact.html` with a direct new-tab fallback button (`CALENDLY_AUDIT_URL` in `main.js`).
- **Formspree Contact Form:** Configured via `FORMSPREE_ID` (`xqpeqgew`) in `main.js`.

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## License

Proprietary — © BowdenCore. All rights reserved.
