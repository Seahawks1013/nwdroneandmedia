// Pricing. Edited in the CMS (/keystatic → Pricing), which saves to src/cms/pricing.json;
// the Pricing page and booking form read it through this file.
import pricing from '../cms/pricing.json';

export type Plan = {
  id: string;
  name: string;
  /** Short label above the name, e.g. "Custom package". */
  kicker?: string;
  price: string;
  /** Small line under the price. */
  unit: string;
  includes: string[];
  addOns?: string[];
  featured?: boolean;
};

type CmsPlan = (typeof pricing.weddingPlans)[number];

// Page anchor from the package name, e.g. "Drone shots" -> #drone-shots
// (the home page and footer link to /services/#drone-shots).
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const toPlan = (prefix: string) => (p: CmsPlan): Plan => ({
  id: p.name.toLowerCase().startsWith('drone') ? slug(p.name) : `${prefix}-${slug(p.name)}`,
  name: p.name,
  kicker: p.label || undefined,
  price: p.price,
  unit: p.priceNote,
  includes: p.includes.filter(Boolean),
  addOns: p.addOns.filter(Boolean).length ? p.addOns.filter(Boolean) : undefined,
  featured: p.featured,
});

export const WEDDING_PLANS: Plan[] = pricing.weddingPlans.map(toPlan('wedding'));
export const EVENT_PLANS: Plan[] = pricing.eventPlans.map(toPlan('event'));

/** Small note under the Special events packages. */
export const EVENTS_NOTE = pricing.eventsNote;
/** "Good to know" list on the Pricing page. */
export const GOOD_TO_KNOW = pricing.goodToKnow.filter(Boolean);
// Options for the booking form's "What are you booking?" select.
export const BOOKING_OPTIONS = pricing.bookingOptions.filter(Boolean);
