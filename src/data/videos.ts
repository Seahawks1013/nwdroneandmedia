// YouTube videos shown on the site. Edited in the CMS (/keystatic → Videos), which
// saves them to src/cms/videos.json. Paste any YouTube link (or just the video ID).
// On the Portfolio page, a category with 2+ horizontal videos becomes a slider
// with left/right arrows, in the order listed.
import videos from '../cms/videos.json';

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

export const VIDEOS: Video[] = videos.videos
  .filter((v) => v.youtube.trim())
  .map((v) => ({
    id: youtubeId(v.youtube),
    title: v.title,
    subtitle: v.subtitle,
    category: v.category as Category,
    vertical: v.vertical,
    featured: v.featured,
  }));
