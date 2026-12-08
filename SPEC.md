# Spec: Hip-Hop Artist Official Website — V1

## Objective
Build a fast, mobile-first, black-and-white street-editorial website for a hip-hop artist that showcases:
1. Full discography with YouTube video playback (using a fast click-to-play facade—no slow iframe walls).
2. Next Show spotlight + upcoming tour/show schedule + upcoming project teasers.
3. Artist history / era-by-era timeline and credits.

All artist names, songs, dates, photos, and bio copy will be supplied by the user and stored in clean, strictly typed data files so V2 can swap in a headless CMS or database without rewriting UI components.

## Tech Stack
- Framework: Next.js (App Router) + React + TypeScript (strict mode)
- Styling: Tailwind CSS (zero-radius monochrome design tokens)
- Motion: CSS micro-interactions + Framer Motion (respecting `prefers-reduced-motion`)
- Testing: Vitest (unit tests for pure utility functions only)
- Icons: Lucide React (minimal, consistent stroke icons)

## Commands
- Create project (one-time): `npx create-next-app@latest artist-site --typescript --tailwind --eslint --app --src-dir`
- Dev server: `npm run dev`
- Production build: `npm run build`
- Lint check: `npm run lint`
- Unit tests: `npm run test` (Vitest)

## Project Structure
src/
├── app/
│   ├── layout.tsx          # Root HTML, Google Fonts (Anton, Epilogue, JetBrains Mono), metadata
│   ├── globals.css         # Monochrome CSS tokens, film-grain texture, focus styles
│   └── page.tsx            # Main landing page assembling the 4 vertical sections
├── components/
│   ├── layout/             # Navbar, Hero, Footer
│   ├── music/              # TrackRow, DiscographySection, YouTubeModal (facade player)
│   ├── shows/              # NextShowBanner, ShowsList, UpcomingProjects
│   └── history/            # EraTimeline, ArtistBio
├── data/
│   ├── artist.ts           # Artist profile, tagline, socials (user-supplied)
│   ├── tracks.ts           # Song catalog with YouTube URLs (user-supplied)
│   ├── shows.ts            # Upcoming & past shows (user-supplied)
│   └── history.ts          # Chronological eras & milestones (user-supplied)
├── lib/
│   ├── youtube.ts          # Extracts YouTube Video ID & thumbnail URL from any YT link
│   └── shows.ts            # Splits upcoming vs past shows, sorts chronologically, picks next show
└── types/
    └── artist.ts           # TypeScript interfaces (Track, Show, Project, Era, ArtistProfile)

tests/
├── youtube.test.ts         # Tests all YouTube URL formats + invalid link handling
└── shows.test.ts           # Tests date sorting, past/upcoming split, and empty states

## Code Style
- Strict TypeScript interfaces for every data shape (no `any`).
- Pure functions in `src/lib/` (no React or browser dependencies so they are easy to test).
- Semantic HTML (`<header>`, `<main>`, `<section>`, `<footer>`) with keyboard-accessible controls.

Example (`src/lib/youtube.ts`):
```ts
export function extractYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
}