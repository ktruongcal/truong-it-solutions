# Truong IT Solutions — Website

Marketing website for **Truong IT Solutions**, an independently owned IT services business established in 2024.

Built with React, TypeScript, Vite, Tailwind CSS, Lucide React, and Framer Motion. It is a fully static, frontend-only site: no backend, database, authentication, analytics, or paid APIs. It deploys to any static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages with an SPA fallback).

---

## Quick start

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # local development at http://localhost:5173
npm run build      # type-check and build to ./dist
npm run preview    # serve the production build locally
```

---

## Before you publish (checklist)

All business details live in `src/config/`. Update these first:

| What | File | Field |
|---|---|---|
| Business email (contact form destination) | `src/config/site.ts` | `contact.email` |
| Production domain | `src/config/site.ts` | `url` |
| Phone number (optional, hidden when `null`) | `src/config/site.ts` | `contact.phone` |
| LinkedIn / GitHub links (hidden when empty) | `src/config/site.ts` | `social` |
| Founder bio, education, optional photo | `src/config/site.ts` | `founder` |
| Legal pages "last updated" date | `src/config/site.ts` | `legalLastUpdated` |

Also replace the placeholder domain in `public/robots.txt` and `public/sitemap.xml`. (The build regenerates both files in `dist/` from `site.url`, so this only matters if you serve `public/` directly.)

Review the Privacy Policy and Terms of Service (`src/pages/PrivacyPage.tsx`, `src/pages/TermsPage.tsx`). They describe only how this website works. They are not legal advice; have them reviewed if your business needs formal policies.

---

## Editing content

### Business information
`src/config/site.ts` holds the company name, founding year, region, description, contact details, social links, navigation, and the founder profile. Every component, the footer, the SEO tags in `index.html`, and the JSON-LD structured data read from this file.

### Services
`src/config/services.ts` is the single source for services. Each entry appears automatically in:
- the Services section (a tile with an illustration; the + button opens the full list),
- the footer service links,
- the contact form's "Service category" dropdown,
- the hero's patch panel (one port per service; it fits six in a row on desktop),
- the structured data offer catalog.

To add a service, add an object to the `services` array:

```ts
{
  id: 'data-recovery',               // unique, used for /#service-data-recovery
  title: 'Data Recovery',
  port: 'Recovery',                  // short label printed on the hero's patch-panel port
  tagline: 'Get your files back.',   // one line shown on the service tile
  art: 'repair',                     // tile illustration: repair | network | os | tower | support | maintenance
  summary: 'One or two sentences describing the service.',
  items: ['First item', 'Second item'],
}
```

### Other page copy
`src/config/content.ts` holds the short highlights under the hero, About paragraphs, "Why Choose Us" principles, and FAQ entries.

### Founder photo
Put an image in `public/` (for example `public/kenton.jpg`, square, at least 256×256) and set `founder.photo: '/kenton.jpg'`. With no photo, a monogram is shown.

### Branding
- Colors and fonts: `src/styles/index.css` (`@theme` block). The site is dark by design, in an Apple-inspired style: black canvas, large rounded tiles, short copy, and one blue accent. Text is set in Geist, with Geist Mono for small hardware-style labels.
- Logo component: `src/components/Logo.tsx`. Standalone SVGs: `src/assets/logo.svg`, `src/assets/logo-mark.svg`, `public/logo.svg`.
- Favicon: `public/favicon.svg` (plus `favicon-32.png` and `apple-touch-icon.png`).
- Social sharing image: `public/og-image.png` (1200×630).
- Hero illustration: `src/components/PatchPanel.tsx`, a drawn 1U patch panel whose ports link to each service.
- Contact form frame: `src/components/DesktopMonitor.tsx`, a drawn monitor with a Linux-style desktop (top panel and the visitor's local clock).
- Service illustrations: `src/components/art/`, hand-drawn and interactive (no stock images): a laptop running hardware diagnostics that finds and replaces a failing drive (repair), a live network map you can ping (networking), a typing terminal with a Linux/Windows switch (OS), a build planner where picking a use case (office, gaming, creative, home server) shows current example parts (edit them in `TowerArt.tsx` as the market changes) and updates the drawn PC (custom PC), an animated remote-help session (support), and a dusty fan you can clean (maintenance). All motion pauses for visitors who prefer reduced motion.
- To add art for a new service, create a component there and register it in `art/index.ts` and the `ArtKey` type in `services.ts`.

---

## How the contact form works

There is no server, so the form uses a `mailto:` workflow:

1. The visitor fills in the form. Fields are validated in the browser, with accessible inline errors and an error summary.
2. On submit, the site opens the visitor's email application with a pre-filled message addressed to `contact.email`.
3. The site tells the visitor the message **has not been sent yet** and that they must press Send in their email app. It never claims a successful submission.
4. If no email app opens, the visitor can copy the full inquiry or use the "Open email again" link.

The description is limited to 1,500 characters because some email clients truncate long `mailto:` links.

**Optional upgrade:** if you later want submissions delivered without the visitor's email app, you can switch to a form service (for example Netlify Forms or Formspree). That would require updating the privacy policy, since a third party would then receive the data.

---

## Deployment

The build output is the `dist/` folder.

### GitHub Pages

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

1. Create a **public** repository (Pages on private repositories needs a paid GitHub plan) and push this folder to its `main` branch.
2. In the repository, open Settings > Pages and set Source to **GitHub Actions**.
3. The next push (or Actions > Deploy to GitHub Pages > Run workflow) publishes the site.
4. Add your domain under Settings > Pages > Custom domain, then create the DNS records GitHub lists. Tick **Enforce HTTPS** once the certificate is issued.

The site expects to live at the root of a domain, so use a custom domain rather than `username.github.io/repo-name/`. The build writes `privacy/index.html`, `terms/index.html` and `404.html` so direct links work without server rewrites. `_redirects`, `_headers` and `netlify.toml` are ignored by GitHub Pages.

### Cloudflare Pages
1. Push this project to a GitHub or GitLab repository.
2. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Build settings: Framework preset **Vite** (or None), build command `npm run build`, output directory `dist`.
4. Set environment variable `NODE_VERSION` to `20` (or newer) if the build uses an older default.
5. Deploy. `public/_redirects` and `public/_headers` handle SPA routing (so `/privacy` and `/terms` load directly) and basic security/caching headers.

### Netlify
1. Push to a Git repository and choose **Add new site → Import an existing project**, or drag the `dist/` folder into Netlify's deploy page.
2. `netlify.toml` already sets the build command, publish directory, SPA redirect, and headers.

### Custom domain
After connecting your domain, set `url` in `src/config/site.ts` to it and redeploy so canonical links, Open Graph tags, the sitemap, and structured data use the correct domain.

---

## Project structure

```
public/                 Static files copied as-is (favicon, robots.txt, sitemap.xml, OG image, host config)
src/
  App.tsx               Routes: / (home), /privacy, /terms, 404
  main.tsx              Entry point
  assets/               Standalone logo SVGs
  components/           Reusable UI: Header, Footer, Logo, Button, Reveal, FormField, PatchPanel, ServiceDialog, art/, ...
  config/               site.ts, services.ts, content.ts  ← edit these
  hooks/                Page metadata and active-section tracking
  lib/inquiry.ts        Contact form validation and mailto builder
  pages/                HomePage, PrivacyPage, TermsPage, NotFoundPage
  sections/             Homepage sections: Hero, Services, About, WhyUs, FAQ, Contact
  styles/index.css      Tailwind setup, theme tokens, global styles
index.html              SEO and Open Graph tags (filled from config at build time)
vite.config.ts          Vite config, plus a small plugin that injects metadata/JSON-LD and writes robots.txt and sitemap.xml
```

## Accessibility and performance notes

- Semantic landmarks, a skip link, labelled navigation regions, and one `h1` per page.
- Keyboard-accessible mobile menu (focus moves into the menu, Tab is contained, Escape closes and returns focus).
- FAQ accordion uses buttons with `aria-expanded` and `aria-controls`.
- Service details open in a native `<dialog>` (focus is contained, Escape closes).
- Form fields have labels, `aria-invalid`, and `aria-describedby` for errors and hints; the first invalid field receives focus.
- Animations are subtle and are reduced when the operating system's "reduce motion" setting is on.
- Fonts are self-hosted (`@fontsource-variable/geist` and `geist-mono`), so no third-party font requests are made.
- Framer Motion is loaded with `LazyMotion` to keep the bundle small.

## Structured data

`vite.config.ts` generates a `ProfessionalService` JSON-LD block from the config: name, URL, email, founding year, founder, area served (California), and the service catalog. It intentionally contains no street address, opening hours, ratings, or reviews.
