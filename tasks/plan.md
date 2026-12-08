# Implementation Plan — Hip-Hop Artist Website (V1)

Source of truth: `SPEC.md`

## Slice Checklist
- [x] **Slice 1: Tooling Setup** — Install `lucide-react` + `vitest`, add `vitest.config.ts`, update `package.json` scripts & `.gitignore`. Verify: `npx vitest --version`, `npm run lint`, `npm run build`.
- [ ] **Slice 2: Data Contract + YouTube Utility (TDD)** — `src/types/artist.ts`, `tests/youtube.test.ts`, `src/lib/youtube.ts`. Verify: `npm run test`.
- [ ] **Slice 3: Show-Sorting Utility (TDD)** — `tests/shows.test.ts`, `src/lib/shows.ts`. Verify: `npm run test`.
- [ ] **Slice 4: Design System & Base Shell** — Fonts (Anton, Epilogue, JetBrains Mono), monochrome tokens, film grain, `Navbar`, `Footer`. Verify: dev server renders cleanly.
- [ ] **Slice 5: Placeholder Data Layer + Hero** — `src/data/artist.ts`, `Hero.tsx`, `page.tsx`. Verify: 390px mobile + 1440px desktop, zero overflow.
- [ ] **Slice 6: Discography + YouTube Facade Modal** — `src/data/tracks.ts`, `TrackRow`, `YouTubeModal`, `DiscographySection`. Verify: 0 iframes on initial load; click plays; Escape/backdrop closes.
- [ ] **Slice 7: Shows Spotlight & Upcoming Drops** — `src/data/shows.ts`, `NextShowBanner`, `ShowsList`, `UpcomingProjects`. Verify: next show highlighted; empty state handled.
- [ ] **Slice 8: Artist History Timeline + Polish + Security Pass** — `src/data/history.ts`, `EraTimeline`, `ArtistBio`, reduced-motion + keyboard audit. Verify: `npm run test`, `npm run lint`, `npm run build`.