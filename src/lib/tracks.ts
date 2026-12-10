// Pure, hardened real-time track & album search, view sorting, and preview helpers.
// Matches ONLY song title, album/EP/mixtape title, featuring artist, and release year.
// Source: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize
import type { Project, Track } from "@/types/artist";

export type TrackCategoryFilter = "all" | "single" | "project" | "feature";

export const MAX_SEARCH_QUERY_LENGTH = 120;
export const ALL_TRACKS_PREVIEW_LIMITS = {
  mobile: 3,
  tablet: 4,
  desktop: 6,
} as const;
export const ALL_TRACKS_PREVIEW_LIMIT = ALL_TRACKS_PREVIEW_LIMITS.desktop;

const MAX_SEARCH_TOKENS = 12;
const YEAR_TOKEN_PATTERN = /^\d{3,4}$/;
const TABLET_BREAKPOINT_PX = 640;
const DESKTOP_BREAKPOINT_PX = 1024;

export interface VisibleTracksOptions {
  category: TrackCategoryFilter;
  isSearching: boolean;
  showAll: boolean;
  previewLimit?: number;
}

export interface VisibleTracksResult {
  visibleTracks: Track[];
  totalCount: number;
  hiddenCount: number;
  isTruncated: boolean;
  canCollapse: boolean;
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function matchesYearToken(yearString: string, token: string): boolean {
  return YEAR_TOKEN_PATTERN.test(token) && yearString.startsWith(token);
}

function scoreTrackMatch(
  track: Track,
  normalizedQuery: string,
  tokens: readonly string[]
): number {
  const title = normalizeSearchText(track.title);
  const project = track.projectTitle
    ? normalizeSearchText(track.projectTitle)
    : "";
  const featuring = track.featuring?.length
    ? normalizeSearchText(track.featuring.join(" "))
    : "";
  const year = String(track.releaseYear);

  const textFields = `${title} ${project} ${featuring}`;

  for (const token of tokens) {
    const matchedText = textFields.includes(token);
    const matchedYear = matchesYearToken(year, token);
    if (!matchedText && !matchedYear) {
      return 0;
    }
  }

  if (title === normalizedQuery) return 100;
  if (title.startsWith(normalizedQuery)) return 80;
  if (title.includes(normalizedQuery)) return 65;
  if (tokens.every((token) => title.includes(token))) return 60;
  if (
    project &&
    (project.includes(normalizedQuery) ||
      tokens.some((token) => project.includes(token)))
  ) {
    return 40;
  }
  if (
    featuring &&
    (featuring.includes(normalizedQuery) ||
      tokens.some((token) => featuring.includes(token)))
  ) {
    return 25;
  }
  return 10;
}

export function searchTracks(
  tracks: readonly Track[],
  rawQuery: string
): Track[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return [...tracks];
  }

  const capped = trimmed.slice(0, MAX_SEARCH_QUERY_LENGTH);
  const normalizedQuery = normalizeSearchText(capped);
  if (!normalizedQuery) {
    return [];
  }

  const tokens = normalizedQuery.split(" ").slice(0, MAX_SEARCH_TOKENS);
  const scored: { track: Track; score: number; index: number }[] = [];

  for (let index = 0; index < tracks.length; index++) {
    const track = tracks[index];
    const score = scoreTrackMatch(track, normalizedQuery, tokens);
    if (score > 0) {
      scored.push({ track, score, index });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.map((entry) => entry.track);
}

export function searchProjects(
  projects: readonly Project[],
  rawQuery: string
): Project[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return [];
  }

  const capped = trimmed.slice(0, MAX_SEARCH_QUERY_LENGTH);
  const normalizedQuery = normalizeSearchText(capped);
  if (!normalizedQuery) {
    return [];
  }

  const tokens = normalizedQuery.split(" ").slice(0, MAX_SEARCH_TOKENS);

  return projects.filter((project) => {
    const title = normalizeSearchText(project.title);
    const year = normalizeSearchText(project.releaseWindow);

    return tokens.every(
      (token) => title.includes(token) || matchesYearToken(year, token)
    );
  });
}

export function filterTracksByCategory(
  tracks: readonly Track[],
  category: TrackCategoryFilter,
  selectedProject: string | null = null
): Track[] {
  return tracks.filter((track) => {
    if (category === "single") return track.type === "single";
    if (category === "feature") return track.type === "feature";
    if (category === "project") {
      const belongsToProject =
        Boolean(track.projectTitle) ||
        track.type === "ep-track" ||
        track.type === "album-track";
      if (!belongsToProject) return false;
      if (selectedProject) return track.projectTitle === selectedProject;
      return true;
    }
    return true;
  });
}

function getSafeViewCount(track: Track): number {
  return typeof track.viewCount === "number" &&
    Number.isFinite(track.viewCount) &&
    track.viewCount > 0
    ? track.viewCount
    : 0;
}

export function sortTracksByViews(tracks: readonly Track[]): Track[] {
  return tracks
    .map((track, index) => ({
      track,
      views: getSafeViewCount(track),
      index,
    }))
    .sort((a, b) => b.views - a.views || a.index - b.index)
    .map((entry) => entry.track);
}

export function getAllTracksPreviewLimit(viewportWidth: number): number {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) {
    return ALL_TRACKS_PREVIEW_LIMITS.desktop;
  }
  if (viewportWidth < TABLET_BREAKPOINT_PX) {
    return ALL_TRACKS_PREVIEW_LIMITS.mobile;
  }
  if (viewportWidth < DESKTOP_BREAKPOINT_PX) {
    return ALL_TRACKS_PREVIEW_LIMITS.tablet;
  }
  return ALL_TRACKS_PREVIEW_LIMITS.desktop;
}

export function formatViewCount(count?: number): string | null {
  if (typeof count !== "number" || !Number.isFinite(count) || count <= 0) {
    return null;
  }
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (count >= 100_000) {
    return `${Math.round(count / 1_000)}K`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return String(Math.round(count));
}

export function getVisibleTracks(
  tracks: readonly Track[],
  options: VisibleTracksOptions
): VisibleTracksResult {
  const totalCount = tracks.length;
  const requestedLimit = options.previewLimit ?? ALL_TRACKS_PREVIEW_LIMIT;
  const safeLimit =
    Number.isInteger(requestedLimit) && requestedLimit > 0
      ? requestedLimit
      : ALL_TRACKS_PREVIEW_LIMIT;

  const isAllTabBrowse = options.category === "all" && !options.isSearching;
  const exceedsPreview = totalCount > safeLimit;

  if (isAllTabBrowse && exceedsPreview && !options.showAll) {
    return {
      visibleTracks: tracks.slice(0, safeLimit),
      totalCount,
      hiddenCount: totalCount - safeLimit,
      isTruncated: true,
      canCollapse: false,
    };
  }

  return {
    visibleTracks: [...tracks],
    totalCount,
    hiddenCount: 0,
    isTruncated: false,
    canCollapse: isAllTabBrowse && exceedsPreview && options.showAll,
  };
}