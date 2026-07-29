/**
 * Club photos — rotate in the home banner (right side).
 *
 * How to add photos:
 * 1. Drop image files into `public/photos/` (jpg/png/webp)
 * 2. Add an entry below with the filename and a short caption
 *
 * Paths are relative to the site root (works on GitHub Pages).
 */
export interface ClubPhoto {
  /** Filename inside `public/photos/`, e.g. "game-night-1.jpg" */
  file: string;
  alt: string;
  caption?: string;
}

export const clubPhotos: ClubPhoto[] = [
  // Examples — uncomment / replace after you add real files to public/photos/:
  // { file: 'game-night-1.jpg', alt: 'Players around the table', caption: 'Friday night Catan' },
  // { file: 'wingspan-session.jpg', alt: 'Wingspan in progress', caption: 'Wingspan showdown' },
  // { file: 'group-photo.jpg', alt: 'Club group photo', caption: 'The crew' },
];

export function photoUrl(file: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalized = base.endsWith('/') ? base : `${base}/`;
  return `${normalized}photos/${file}`;
}
