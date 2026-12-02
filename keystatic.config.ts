// Keystatic CMS: the editor DJ uses at /keystatic to change the site's wording,
// prices, testimonials, FAQ and videos without touching code.
//
// Each section below saves to a JSON file in src/cms/. Saving in the editor commits
// that file to GitHub, and Netlify republishes the site about a minute later.
// Layout and design stay in code, so edits here can't break the page.
//
// Storage: on your computer (`npm run dev`) the editor saves straight to the files
// in this folder. On the live site it uses Keystatic Cloud, which handles logins
// (DJ signs in with his email) and saves to the GitHub repository.
import { config, fields, singleton } from '@keystatic/core';

// Keystatic Cloud project, as "team-name/project-name" (from keystatic.cloud).
const CLOUD_PROJECT = 'nw-drone-and-media/nwdroneandmedia';

const json = { data: 'json' } as const;

const plan = fields.object(
  {
    name: fields.text({ label: 'Package name', validation: { length: { min: 1 } } }),
    label: fields.text({ label: 'Small label above the name', description: 'e.g. "Custom package". Optional.' }),
    price: fields.text({ label: 'Price', description: 'Shown large, e.g. "$400".', validation: { length: { min: 1 } } }),
    priceNote: fields.text({ label: 'Line under the price', description: 'e.g. "Field-work minimum · up to 5 hours".' }),
    includes: fields.array(fields.text({ label: 'Item' }), {
      label: "What's included",
      itemLabel: (props) => props.value || 'New item',
    }),
    addOns: fields.array(fields.text({ label: 'Add-on', description: 'e.g. "Drone +$100".' }), {
      label: 'Add-ons',
      itemLabel: (props) => props.value || 'New add-on',
    }),
    featured: fields.checkbox({
      label: 'Highlight this package',
      description: 'Shows it as the dark card with the gold button. Use on one package per row.',
      defaultValue: false,
    }),
  },
  { label: 'Package' },
);

// One editor page per Portfolio section; each saves to src/cms/videos-<section>.json.
const videoSection = (label: string, file: string) =>
  singleton({
    label,
    path: `src/cms/videos-${file}`,
    format: json,
    schema: {
      videos: fields.array(
        fields.object({
          youtube: fields.text({
            label: 'YouTube link',
            description: 'Paste the link from YouTube (Share → Copy link). Regular videos and Shorts both work.',
            validation: { length: { min: 1 } },
          }),
          title: fields.text({ label: 'Title', validation: { length: { min: 1 } } }),
          subtitle: fields.text({ label: 'Subtitle (optional)', description: 'e.g. "Wedding trailer".' }),
          vertical: fields.checkbox({
            label: 'Vertical video (Shorts / Reels)',
            description: 'Shown as a tall phone-shaped video beside the others.',
            defaultValue: false,
          }),
          featured: fields.checkbox({
            label: 'Feature on the home page',
            description: 'Adds it to "Featured films" on the home page.',
            defaultValue: false,
          }),
        }),
        {
          label: `${label} videos`,
          description: `The "${label}" section of the Portfolio page, in this order. Drag to reorder. 2+ regular videos become a slider with arrows.`,
          itemLabel: (props) =>
            `${props.fields.title.value || 'New video'}${props.fields.vertical.value ? ' · Vertical' : ''}`,
        },
      ),
    },
  });

export default config({
  storage: import.meta.env.DEV ? { kind: 'local' } : { kind: 'cloud' },
  cloud: { project: CLOUD_PROJECT },

  ui: {
    brand: { name: 'NW Drone & Media' },
    navigation: {
      'Home page': ['testimonials', 'faq'],
      'Pricing page': ['pricing'],
      'Portfolio videos': ['videosWeddings', 'videosEvents', 'videosDrone'],
      'Site-wide': ['settings'],
    },
  },

  singletons: {
    testimonials: singleton({
      label: 'Testimonials',
      path: 'src/cms/testimonials',
      format: json,
      schema: {
        testimonials: fields.array(
          fields.object({
            quote: fields.text({ label: 'Quote', multiline: true, validation: { length: { min: 1 } } }),
            name: fields.text({ label: 'Name', description: 'e.g. "Caleb O." or "Mr. & Mrs. DeVore-Wright".', validation: { length: { min: 1 } } }),
            detail: fields.text({ label: 'Detail (optional)', description: 'Shown after the name, e.g. "Wedding".' }),
          }),
          {
            label: 'Testimonials',
            description: 'Shown one at a time on the home page, with arrows and five stars. Drag to reorder.',
            itemLabel: (props) => props.fields.name.value || 'New testimonial',
          },
        ),
      },
    }),

    faq: singleton({
      label: 'FAQ',
      path: 'src/cms/faq',
      format: json,
      schema: {
        questions: fields.array(
          fields.object({
            question: fields.text({ label: 'Question', validation: { length: { min: 1 } } }),
            answer: fields.text({ label: 'Answer', multiline: true, validation: { length: { min: 1 } } }),
          }),
          {
            label: 'Questions',
            description: 'Home page FAQ. Drag to reorder.',
            itemLabel: (props) => props.fields.question.value || 'New question',
          },
        ),
      },
    }),

    videosWeddings: videoSection('Weddings', 'weddings'),
    videosEvents: videoSection('Events & local business', 'events'),
    videosDrone: videoSection('Drone footage', 'drone'),

    pricing: singleton({
      label: 'Pricing',
      path: 'src/cms/pricing',
      format: json,
      schema: {
        weddingPlans: fields.array(plan, {
          label: 'Wedding packages',
          itemLabel: (props) => `${props.fields.name.value || 'New package'} · ${props.fields.price.value}`,
        }),
        eventPlans: fields.array(plan, {
          label: 'Special events & drone packages',
          description: 'A package named "Drone shots" keeps the link from the home page working.',
          itemLabel: (props) => `${props.fields.name.value || 'New package'} · ${props.fields.price.value}`,
        }),
        eventsNote: fields.text({
          label: 'Note under the event packages',
          description: 'A link to the wedding packages is added after it automatically. Leave empty to hide.',
          multiline: true,
        }),
        goodToKnow: fields.array(fields.text({ label: 'Point', multiline: true }), {
          label: '"Good to know" list',
          itemLabel: (props) => props.value || 'New point',
        }),
        bookingOptions: fields.array(fields.text({ label: 'Option' }), {
          label: 'Booking form choices',
          description: 'The "What are you booking?" dropdown on the booking form. Update these when prices change.',
          itemLabel: (props) => props.value || 'New option',
        }),
      },
    }),

    settings: singleton({
      label: 'Contact, links & wording',
      path: 'src/cms/settings',
      format: json,
      schema: {
        email: fields.text({ label: 'Email', validation: { length: { min: 3 } } }),
        phone: fields.text({ label: 'Phone (optional)', description: 'e.g. (360) 555-1234. Leave empty to hide the phone number.' }),
        instagram: fields.url({ label: 'Instagram link', validation: { isRequired: true } }),
        youtube: fields.url({ label: 'YouTube channel link', validation: { isRequired: true } }),
        calendly: fields.url({
          label: 'Calendly link',
          description: 'The calendar on the Contact page. Leave empty to hide the "Book a call" section.',
        }),
        homeIntro: fields.text({ label: 'Home page intro', description: 'The paragraph under "Wedding Films" at the top of the home page.', multiline: true }),
        aboutStory: fields.array(fields.text({ label: 'Paragraph', multiline: true }), {
          label: 'About page story',
          description: '"DJ\'s story" on the About page. The first paragraph is shown slightly larger.',
          itemLabel: (props) => (props.value ? `${props.value.slice(0, 60)}…` : 'New paragraph'),
        }),
      },
    }),
  },
});
