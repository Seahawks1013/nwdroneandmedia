# NW Drone & Media

Marketing site for NW Drone & Media, DJ Riley's wedding, event and drone videography business. It was founded in Woodland, WA and serves Portland, Vancouver WA and the surrounding areas. It's built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com), and the design is a faithful port of the original single-file site (`_legacy/index.html`).

## Commands

| Command           | What it does                                      |
| ----------------- | ------------------------------------------------- |
| `npm install`     | Install dependencies                              |
| `npm run dev`     | Start the dev server at http://localhost:4321     |
| `npm run build`   | Build the production site to `dist/`              |
| `npm run preview` | Serve the production build locally                |

## Project structure

```
public/                  Served as-is at the site root
  images/                Photos, referenced as /images/<folder>/<file>
    about/               DJ Riley photos (WebP; dj-riley-portrait.webp is the main photo)
    hero/ gallery/ services/   Drop footage stills here
  videos/                Clips, referenced as /videos/<file>.mp4
  og-default.jpg         Social share image (1200×630), built by scripts/make-logo-assets.mjs
  images/brand/          Logo files (generated from brand/logo-original.jpg)
integrations/prefix-base.mjs         Adds a sub-path to root URLs when BASE_PATH is set (optional)
keystatic.config.ts      CMS editor setup: which fields DJ can edit at /keystatic
netlify.toml             Build settings for the later move to Netlify
src/
  components/
    Header, Footer, Logo     Fixed pill nav (darkens on scroll), footer, brand logo
    Landscape.astro      Media slot: shows an image, or the seeded mountain placeholder
    NotchCard.astro      Rounded card with the cut-out corner + arrow link
    SectionTitle.astro   "*Italic* rest" display headings
    PageHero.astro       Short spruce hero for inner pages
    BookingForm.astro    "Check your date" form
    PricingCard.astro    One pricing plan card
    YouTube.astro        Click-to-play YouTube embed (loads the player only on click)
    SEO.astro            Meta, OpenGraph, Twitter and JSON-LD tags
  cms/                   Content edited in the CMS (JSON, saved by the editor)
    settings.json        Email, phone, social links, Calendly, home intro, About story
    testimonials.json    Testimonials slider on the home page
    faq.json             Home page FAQ
    videos-*.json        YouTube videos per Portfolio section (weddings, events, drone)
    pricing.json         Packages, events note, "Good to know", booking form choices
  data/
    home.ts              Home page copy: stats, what we film, steps (FAQ and reviews come from cms/)
    pricing.ts           Turns cms/pricing.json into plan cards and anchors
    videos.ts            Turns cms/videos-*.json into video IDs; portfolio categories
    media.ts             Photo paths and alt text
  layouts/
    BaseLayout.astro     HTML shell, fonts, nav and footer
    LegalPage.astro      Shared layout for the legal pages
  pages/                 index, about, services (Pricing), portfolio, contact, privacy, terms, flight-safety, 404
  styles/global.css      Theme tokens (spruce, fog, cream, brass, ink) and custom utilities
  consts.ts              Business info, nav/footer/legal links, form endpoint
```

## Logo

The original logo artwork is in `brand/logo-original.jpg`. `node scripts/make-logo-assets.mjs` turns it into transparent gold files in `public/images/brand/`: the full stacked logo (footer), a horizontal version (header), and the diamond mark (header on phones). The same script also builds the browser-tab icons and the social share image. Re-run it whenever the logo changes.

The logo is gold on a transparent background, so only place it on the dark green sections. It disappears on the light fog and cream backgrounds.

## Adding your own media

**Photos.** Put images in `public/images/<folder>/` and always reference them by root path, e.g. `/images/gallery/hannah-ben.jpg`. Never use relative paths; the Pages preview build adds its sub-path automatically.

Every dark mountain tile on the site is a placeholder "media slot". To put a real still in one, add `image` and `alt` to that item in `src/data/home.ts` (or `services.ts`):

```ts
{ c: 'wedding', t: 'Hannah & Ben', l: 'Columbia Gorge', d: '6:41', seed: 2,
  image: '/images/gallery/hannah-ben.jpg', alt: 'Ceremony overlooking the Columbia Gorge' },
```

Files in `public/` are served exactly as they are, with no automatic resizing.

**Replacing a photo? Give it a new filename** (e.g. `dj-riley-portrait-2.webp`) and update the reference. Images are cached by browsers for 7 days, so a same-name replacement can take up to a week to show for returning visitors. Export stills for the web first: WebP about 1600px on the long edge, ideally under 150 KB each (`node scripts/make-about-webp.mjs` converts JPGs dropped into `public/images/about/`).

**Videos.** Astro doesn't transcode video. Export web-ready H.264 MP4s (1080p, around 8–10 Mbps, no audio for background loops) and put them in `public/videos/`. For large libraries, host them on YouTube, Vimeo or a CDN and embed them.

**Social share image.** Replace `public/og-default.jpg` with a 1200×630 photo. A page can use its own image with `<BaseLayout image="/my-image.jpg">`.

## Updating content (Keystatic CMS)

Testimonials, FAQ, videos, pricing, contact details, social links, the home intro and the About story are edited in [Keystatic](https://keystatic.com) at **/keystatic**. DJ's guide is `docs/EDITING-GUIDE.md`. Layout and design stay in code.

- **On the live site** (`https://nwdroneandmedia.com/keystatic`), Keystatic Cloud handles sign-in, and each Save commits the changed `src/cms/*.json` file to `main`. Netlify then redeploys in about a minute, which uses build credits like any push. The cloud project is set in `CLOUD_PROJECT` in `keystatic.config.ts`.
- **Locally** (`npm run dev`, then http://localhost:4321/keystatic), Save writes straight to `src/cms/`. Commit and push as usual.
- You can also edit the JSON files by hand. Keep the same shape, because `npm run build` fails on a bad file.
- To make a new field editable, add it to `keystatic.config.ts`, add the value to the matching JSON file, and read it in the page.
- Only `/keystatic` and `/api/keystatic` run as a Netlify Function (the `@astrojs/netlify` adapter). Every public page is still prerendered static HTML with no React.

## Analytics

[Umami](https://umami.is) (cookieless, so no cookie banner is needed). The Website ID and domain are in `SITE.analytics` in `src/consts.ts`; the script is added in `BaseLayout.astro` on production builds only, and only counts visits on the live domain. Booking requests show up as views of `/thanks/`. To switch providers, change that script and the Umami origins in `src/security.mjs`.

## SEO

- Per-page `title` and `description` props on `BaseLayout` produce the `<title>`, meta description, canonical URL, OpenGraph and Twitter tags (`src/components/SEO.astro`).
- LocalBusiness JSON-LD structured data is generated from `src/consts.ts`.
- `@astrojs/sitemap` writes `sitemap-index.xml` on build. `public/robots.txt` points to it.
- The production domain defaults to `https://nwdroneandmedia.com` in `astro.config.mjs`.
- Legal pages: `/privacy/`, `/terms/` and `/flight-safety/`, linked in the footer. Their "last updated" date is `LEGAL_UPDATED` in `src/consts.ts`.

## Deployment

**Netlify** hosts the live site at https://nwdroneandmedia.com. Every push to `main` deploys automatically (usually within a minute). `netlify.toml` holds the build command, output folder and Node version, and the build writes `dist/_headers` with the security and caching headers.

Each deploy uses Netlify credits, so batch several changes into one push where you can.

**Booking form:** Netlify Forms (form detection must stay enabled under Site configuration → Forms). Submissions appear under **Forms → booking**; set up email alerts in Site configuration → Notifications.

**Hosting under a sub-path (optional).** The site can also be built for a sub-folder host such as GitHub Pages by setting `SITE_URL` and `BASE_PATH` (and `PREVIEW_NOINDEX=true` to hide it from search engines); `integrations/prefix-base.mjs` then adds the sub-path to every root URL. GitHub Pages was used as a preview before launch and has since been turned off.

## Accessibility (WCAG 2.1 AA)

- **Structure:** every page has one `<h1>`, headings never skip a level, and landmarks are in place: a `<header>` (banner) holding the main `<nav>`, `<main>`, a `<footer>`, and labelled navs. A "Skip to content" link comes first in the tab order.
- **Contrast:** small text is at least 4.5:1 against its background, and form field borders are at least 3:1. When adding text, use `text-inkk/70` or darker on light sections, and `text-fog/70` or lighter on dark sections. Lighter tints (`/40`–`/60`) fail.
- **Type:** font sizes use `rem`, so they follow the reader's browser text-size setting.
- **Images:** every `<img>` has `alt` text. Decorative images use `alt=""`. Set alt text for photos in `src/data/media.ts`.
- **Keyboard:** everything is reachable with Tab. The two-tone focus ring (brass outline + dark inner ring) shows on both light and dark sections. Closed FAQ answers are `inert`, so screen readers and Tab skip them.
- **Forms:** every field has a `<label for>`, and required fields are marked visually and with `required`.
- **Motion:** "reduce motion" turns off smooth scrolling, transitions and animations.

## Security

- **No secrets in the code.** The form endpoint is a public URL by design. Never commit API keys; use the host's environment variables if you ever need one.
- **Content Security Policy:** defined once in `src/security.mjs`. Production builds add it as a `<meta>` tag and write `dist/_headers` for Netlify. The CSP and opener policy are attached to each built page by path (not `/*`), so they don't block the CMS editor at `/keystatic`. Netlify sends real HTTP headers: the CSP plus `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`. No inline scripts are allowed, because Astro is set to emit every script as a file. **If you embed a new service** (another video host, analytics, a different form provider), add its origin to the matching directive in `src/security.mjs`, or the browser will block it.
- **Booking form:** submissions go to a hosted provider (`SITE.form` in `src/consts.ts`), which stores and escapes them. The form has a honeypot field for spam, length limits on every field, and `type="email"` validation. It uses Netlify Forms and sends people to the `/thanks/` page.
- **HTTPS:** Netlify serves the site over HTTPS and redirects HTTP automatically. The HSTS header tells browsers to always use HTTPS.
- **Dependencies:** run `npm audit` after updates. `.github/dependabot.yml` opens weekly pull requests for npm and GitHub Actions updates.

## Before launch

- [ ] Set up the booking form: paste a Formspree endpoint into `SITE.form.endpoint`, or set `provider: 'netlify'` after moving to Netlify. Send a test request either way.
- [ ] Add a phone number (optional) in the CMS under Contact, links & wording
- [ ] Replace DJ's story on the About page with his own words (CMS → Contact, links & wording → About page story)
- [ ] Add drone footage in the CMS under Videos (the Drone section shows "coming soon" until then)
- [ ] Have the Privacy, Terms and Flight Safety pages reviewed by an attorney, and confirm the certificate and insurance details
- [ ] Add real stills to the media slots, and update the copy marked `<!-- Replace ... -->` on the About page
- [ ] Update the gear list on the About page to match the actual fleet
- [ ] Confirm the production domain in `astro.config.mjs` and `public/robots.txt`

## Legacy

`_legacy/index.html` is the previous single-file site, kept for reference only. It isn't part of the build.
