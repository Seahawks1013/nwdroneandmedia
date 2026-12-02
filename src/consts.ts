// Single source of truth for business details used across the site.
// Contact details and links are edited in the CMS (/keystatic → Contact & links),
// which saves them to src/cms/settings.json.
import settings from './cms/settings.json';

export const SITE = {
  name: 'NW Drone & Media',
  owner: 'DJ Riley',
  title: 'NW Drone & Media — Wedding films, events & drone footage | Woodland, WA',
  description:
    'Wedding films, event videography and FAA Part 107 licensed drone footage by DJ Riley. Founded in Woodland, WA, serving Portland, Vancouver WA and the surrounding areas.',
  email: settings.email,
  phone: settings.phone, // shown wherever a phone appears once filled in
  city: 'Woodland',
  region: 'WA',
  serviceArea: 'Portland (PDX), Vancouver WA & the surrounding areas',
  ogImage: '/og-default.jpg',
  // Booking form handler. Static site, so a hosted service receives submissions.
  // - 'formspree': create a form at formspree.io and paste its endpoint below.
  // - 'netlify':   after moving to Netlify, switch the provider; no endpoint needed.
  form: {
    provider: 'netlify' as 'formspree' | 'netlify',
    endpoint: 'https://formspree.io/f/your-form-id',
  },
  // Calendly scheduling link, e.g. 'https://calendly.com/your-name/consultation'.
  // When set, the Contact page shows a "Book a call" section with the calendar.
  calendly: settings.calendly,
  social: {
    youtube: settings.youtube,
    instagram: settings.instagram,
  },
  // Umami analytics (cloud.umami.is): the site's Website ID. Empty = no tracking.
  // Only counts visits on the live domain, so local dev and Netlify previews aren't recorded.
  // Booking requests show up as views of the /thanks/ page.
  analytics: {
    umamiWebsiteId: '1fb75f4e-3085-4c29-b4ad-80d78a7adc64',
    domain: 'nwdroneandmedia.com',
  },
};

// Pill links in the top nav (left group shows on large screens only, as in the original).
export const NAV_LEFT = [
  { href: '/portfolio/', label: 'Portfolio' },
  { href: '/services/', label: 'Pricing' },
  { href: '/about/', label: 'About' },
];
export const NAV_RIGHT = { href: '/#process', label: 'How it works' };
export const NAV_CTA = { href: '/contact/', label: 'Book now' };
// Extra header button on phones and tablets, where the nav links are hidden.
export const NAV_CTA_MOBILE = { href: '/services/', label: 'Pricing' };

export const LEGAL_LINKS = [
  { href: '/privacy/', label: 'Privacy' },
  { href: '/terms/', label: 'Terms' },
  { href: '/flight-safety/', label: 'Flight safety & FAA' },
];
export const LEGAL_UPDATED = 'October 1, 2026';

export const FOOTER_COLUMNS: [string, { label: string; href: string }[]][] = [
  [
    'Work',
    [
      { label: 'Portfolio', href: '/portfolio/' },
      { label: 'Weddings', href: '/portfolio/#weddings' },
      { label: 'Events & local business', href: '/portfolio/#events' },
      { label: 'Drone footage', href: '/services/#drone-shots' },
    ],
  ],
  [
    'Booking',
    [
      { label: 'Pricing', href: '/services/' },
      { label: 'How it works', href: '/#process' },
      { label: 'FAQ', href: '/#faq' },
      { label: 'About DJ', href: '/about/' },
      { label: 'Contact', href: '/contact/' },
    ],
  ],
  [
    'Follow',
    [
      { label: 'YouTube', href: SITE.social.youtube },
      { label: 'Instagram', href: SITE.social.instagram },
    ],
  ],
];
