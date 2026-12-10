// Standard Web URL API used for strict host/protocol validation
// Source: https://developer.mozilla.org/en-US/docs/Web/API/URL/URL

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

export function isValidYouTubeId(id: string): boolean {
  return YOUTUBE_ID_PATTERN.test(id);
}

export function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) {
    return null;
  }

  let candidate: string | null = null;
  const segments = parsed.pathname.split("/").filter(Boolean);

  if (host === "youtu.be") {
    candidate = segments.length === 1 ? segments[0] : null;
  } else if (parsed.pathname === "/watch") {
    candidate = parsed.searchParams.get("v");
  } else if (
    segments.length === 2 &&
    (segments[0] === "embed" ||
      segments[0] === "shorts" ||
      segments[0] === "live")
  ) {
    candidate = segments[1];
  }

  return candidate && isValidYouTubeId(candidate) ? candidate : null;
}

export function getYouTubeThumbnailUrl(videoId: string): string | null {
  if (!isValidYouTubeId(videoId)) return null;
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function getYouTubeEmbedUrl(videoId: string): string | null {
  if (!isValidYouTubeId(videoId)) return null;
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
}