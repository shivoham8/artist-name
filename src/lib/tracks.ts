// Pure, hardened real-time track search and category filtering helpers.
// Unicode NFKD normalization reference:
// Source: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize
import type { Track } from "@/types/artist";

export type TrackCategoryFilter = "all" | "single" | "project" | "feature";

export const MAX_SEARCH_QUERY_LENGTH = 120;
const MAX_SEARCH_TOKENS = 12;

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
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
  const producer = track.producer ? normalizeSearchText(track.producer) : "";
  const year = String(track.releaseYear);

  const combined = `${title} ${project} ${featuring} ${producer} ${year}`;

  for (const token of tokens) {
    if (!combined.includes(token)) {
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
  if (
    producer &&
    (producer.includes(normalizedQuery) ||
      tokens.some((token) => producer.includes(token)))
  ) {
    return 15;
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