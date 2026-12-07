import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { founder, site } from './src/config/site.ts'
import { services } from './src/config/services.ts'

/**
 * Keeps SEO metadata in sync with src/config:
 *  - fills %PLACEHOLDERS% in index.html
 *  - injects JSON-LD structured data (no address, reviews, or hours)
 *  - writes robots.txt and sitemap.xml with the configured domain on build
 */
function siteMeta(): Plugin {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${site.url}/#business`,
    name: site.name,
    url: `${site.url}/`,
    logo: `${site.url}/logo.svg`,
    image: `${site.url}/og-image.png`,
    description: site.description,
    slogan: site.tagline,
    email: site.contact.email,
    ...(site.contact.phone ? { telephone: site.contact.phone } : {}),
    foundingDate: String(site.founded),
    founder: { '@type': 'Person', name: founder.name },
    areaServed: { '@type': 'State', name: site.region },
    knowsAbout: ['Computer repair', 'Computer hardware', 'Networking', 'Wi-Fi troubleshooting', 'Windows', 'Linux', 'Technical support'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'IT services',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.title, description: s.summary },
      })),
    },
    sameAs: site.social.map((s) => s.url).filter(Boolean),
  }

  const pages = ['/', '/privacy', '/terms']
  let outDir = 'dist'

  return {
    name: 'site-meta',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    transformIndexHtml(html) {
      return html
        .replaceAll('%SITE_NAME%', site.name)
        .replaceAll('%SITE_DESCRIPTION%', site.description)
        .replaceAll('%SITE_URL%', site.url)
        .replaceAll('%SITE_EMAIL%', site.contact.email)
        .replace('%STRUCTURED_DATA%', JSON.stringify(structuredData).replace(/</g, '\\u003c'))
    },
    closeBundle() {
      const today = new Date().toISOString().slice(0, 10)
      writeFileSync(resolve(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`)
      writeFileSync(
        resolve(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
          .map((p) => `  <url>\n    <loc>${site.url}${p === '/' ? '/' : p}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
          .join('\n')}\n</urlset>\n`,
      )
      // Hosts without rewrite rules (GitHub Pages): give each route its own
      // index.html and serve the app for unknown paths so the router can show its 404 page.
      const index = resolve(outDir, 'index.html')
      for (const p of pages.filter((p) => p !== '/')) {
        mkdirSync(resolve(outDir, p.slice(1)), { recursive: true })
        copyFileSync(index, resolve(outDir, p.slice(1), 'index.html'))
      }
      copyFileSync(index, resolve(outDir, '404.html'))
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), siteMeta()],
})
