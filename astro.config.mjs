// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import netlify from '@astrojs/netlify';
import prefixBase from './integrations/prefix-base.mjs';
import securityHeaders from './integrations/security-headers.mjs';

// Where the site is served. Defaults are for the production domain (Netlify or
// any host at a domain root). The GitHub Pages preview workflow overrides both:
//   SITE_URL=https://seahawks1013.github.io  BASE_PATH=/nwdroneandmedia
const site = process.env.SITE_URL || 'https://nwdroneandmedia.com';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  // Every page is still pre-built as static HTML. The adapter only adds a small
  // Netlify function for the CMS editor (/keystatic and /api/keystatic).
  adapter: netlify(),
  integrations: [
    // The thanks page is a form confirmation, not content for search engines.
    sitemap({ filter: (page) => !page.includes('/thanks/') }),
    prefixBase(),
    securityHeaders(),
    // CMS editor at /keystatic (see keystatic.config.ts). React is only used by the editor.
    react(),
    keystatic(),
  ],
  vite: {
    plugins: [tailwindcss()],
    // Dev server only: pre-bundle React's browser entry so the CMS editor loads
    // (otherwise /keystatic is blank in `npm run dev`). Production builds are unaffected.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'],
    },
    build: {
      // Emit every page script as a separate file instead of inlining small ones,
      // so the Content Security Policy can forbid inline scripts entirely.
      assetsInlineLimit: 0,
    },
  },
});
