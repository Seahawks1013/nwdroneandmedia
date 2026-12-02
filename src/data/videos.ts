// YouTube videos shown on the site. Edited in the CMS (/keystatic → Portfolio videos),
// one page per section, saved to src/cms/videos-<section>.json. Any YouTube link (or a
// bare video ID) works. On the Portfolio page, a section with 2+ horizontal videos
// becomes a slider with left/right arrows, in the order listed.
import weddings from '../cms/videos-weddings.json';
import events from '../cms/videos-events.json';
import drone from '../cms/videos-drone.json';

export type Category = 'weddings' | 'events' | 'drone';

export type Video = {
  id: string;
  title: string;
  subtitle: string;
  category: Category;
  vertical?: boolean;
  /** Show in the home page's featured films. */
  featured?: boolean;
};

// `cover`: photo shown in a category that has no videos yet.
export const CATEGORIES: { id: Category; label: string; intro: string; cover?: { src: string; alt: string } }[] = [
  { id: 'weddings', label: 'Weddings', intro: 'Wedding days, cut into trailers and full-length films.' },
  { id: 'events', label: 'Events & local business', intro: 'Community events, socials and the local businesses behind them.' },
  {
    id: 'drone',
    label: 'Drone footage',
    intro: 'FAA Part 107 aerials of venues, properties and events.',
    cover: { src: '/images/work/dji-air-3s-drone.webp', alt: 'DJI Air 3S drone and its controller ready for a flight' },
  },
];

/** Pulls the video ID out of any YouTube link (watch, youtu.be, shorts, embed) or a bare ID. */
export function youtubeId(input: string): string {
  const s = input.trim();
  const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/);
  return m ? m[1] : s;
}

type CmsVideo = (typeof weddings.videos)[number];

const fromCms = (category: Category, list: CmsVideo[]): Video[] =>
  list
    .filter((v) => v.youtube.trim())
    .map((v) => ({
      id: youtubeId(v.youtube),
      title: v.title,
      subtitle: v.subtitle,
      category,
      vertical: v.vertical,
      featured: v.featured,
    }));

export const VIDEOS: Video[] = [
  ...fromCms('weddings', weddings.videos),
  ...fromCms('events', events.videos),
  ...fromCms('drone', drone.videos),
];
