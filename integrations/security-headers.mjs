// Writes dist/_headers (Netlify's header file) from src/security.mjs at build time,
// so the header policy and the <meta> CSP can never drift apart.
//
// The Content Security Policy (and the opener policy) are attached to each built page by
// path rather than to "/*": the CMS editor (/keystatic) runs its own app that talks to Keystatic Cloud and
// GitHub, and the site's strict policy would block it. Netlify merges every rule that
// matches a path, so a "/*" CSP couldn't be relaxed for the editor.
import { readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { relative, sep } from 'node:path';

// Read src/security.mjs fresh at the end of every build. A static import can be served
// from a cached copy of this file on Netlify, which once shipped an outdated CSP header.
const loadSecurityHeaders = async () =>
  (await import(`${new URL('../src/security.mjs', import.meta.url).href}?t=${Date.now()}`)).SECURITY_HEADERS;

/** All .html files under a directory, as paths relative to it. */
async function htmlFiles(root) {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith('.html'))
    .map((e) => relative(root, `${e.parentPath ?? e.path}${sep}${e.name}`).split(sep).join('/'));
}

export default function securityHeaders() {
  let base = '/';
  return {
    name: 'security-headers',
    hooks: {
      'astro:config:done': ({ config }) => {
        base = config.base.endsWith('/') ? config.base : `${config.base}/`;
      },
      'astro:build:done': async ({ dir, logger }) => {
        const { 'Content-Security-Policy': csp, 'Cross-Origin-Opener-Policy': coop, ...others } = await loadSecurityHeaders();
        // X-Site-Build: when this file was written, to check the live headers come from the latest deploy.
        const stamp = `  X-Site-Build: ${new Date().toISOString()}`;
        const lines = ['/*', ...Object.entries(others).map(([k, v]) => `  ${k}: ${v}`), stamp, ''];

        // Page-only headers on every page: "about/index.html" -> /about/ and /about; "404.html" -> /404.html.
        const pages = await htmlFiles(fileURLToPath(dir));
        for (const file of pages.sort()) {
          const route = file === 'index.html' ? '' : file.endsWith('/index.html') ? file.slice(0, -'index.html'.length) : file;
          const paths = route.endsWith('/') ? [route, route.slice(0, -1)] : [route];
          for (const p of paths) {
            lines.push(`${base}${p}`, `  Content-Security-Policy: ${csp}`, `  Cross-Origin-Opener-Policy: ${coop}`, '');
          }
        }

        // Fingerprinted build assets never change, so they can be cached for a year.
        lines.push(`${base}_astro/*`, '  Cache-Control: public, max-age=31536000, immutable', '');
        // Photos and logos: browsers reuse their copy for 7 days instead of re-checking on
        // every visit. When replacing a photo, give the new file a new name so it shows
        // immediately (same-name replacements can take up to 7 days for repeat visitors).
        lines.push(`${base}images/*`, '  Cache-Control: public, max-age=604800', '');
        await writeFile(new URL('_headers', dir), lines.join('\n'));
        logger.info(`Wrote ${fileURLToPath(new URL('_headers', dir))} (CSP on ${pages.length} pages)`);
      },
    },
  };
}
