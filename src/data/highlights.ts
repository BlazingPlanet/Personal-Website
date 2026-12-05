import type { ImageMetadata } from 'astro';

// Items shown in the Highlights section on the Home page, in this order.
// Highlights are photos and short silent looping clips only; longer videos go on project pages.
//
// - Photos: put the file in src/assets/media/, import it above, and add a `photo` entry.
// - Clips: convert to a small .mp4 with ffmpeg into public/media/, plus a poster .jpg (the still
//   shown while it loads). They play silently on repeat, like a GIF. width/height are the clip's
//   pixel size, which reserves the right amount of space before it loads.
// - `project` is a file name from src/content/projects/ (without .md) and adds a link to that page.
//   `section` (optional) jumps to a heading on that page: the heading text in lowercase with
//   dashes, e.g. "Flight Computer" -> 'flight-computer'.
export type Highlight = {
  caption: string;
  project?: string;
  section?: string;
} & (
  | { type: 'photo'; image: ImageMetadata; alt: string }
  | { type: 'clip'; src: string; poster: string; width: number; height: number }
);

export const highlights: Highlight[] = [
  {
    type: 'clip',
    src: '/media/tvc-liftoff-clip.mp4',
    poster: '/media/tvc-liftoff-clip.jpg',
    width: 720,
    height: 1280,
    caption: 'TVC Rocket Liftoff',
    project: 'tvc-rocket-launch-pad',
  },
  {
    type: 'clip',
    src: '/media/static-fire.mp4',
    poster: '/media/static-fire.jpg',
    width: 720,
    height: 1280,
    caption: 'SRM Static Fire',
    project: 'srm-build-test',
  },
  {
    // Turntable render of the KiCad 3D model (the boards are still being manufactured)
    type: 'clip',
    src: '/media/tvc-fc-pcb-spin.mp4',
    poster: '/media/tvc-fc-pcb-spin.jpg',
    width: 720,
    height: 1280,
    caption: 'Custom Flight Computer',
    project: 'tvc-rocket-launch-pad',
    section: 'flight-computer',
  },
];
