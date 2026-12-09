"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  RotateCw,
  X,
} from "lucide-react";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "@/lib/youtube";
import type { Track } from "@/types/artist";

interface YouTubeModalProps {
  track: Track;
  spotifyUrl: string;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}

// Minimal strict types for official YouTube IFrame Player API
// Source: https://developers.google.com/youtube/iframe_api_reference
interface YTPlayerInstance {
  getCurrentTime(): number;
  getDuration(): number;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  destroy(): void;
}

interface YTPlayerOptions {
  host?: string;
  width?: string | number;
  height?: string | number;
  videoId: string;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: (event: { target: YTPlayerInstance }) => void;
  };
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: YTPlayerOptions,
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser environment required"));
  }

  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }

  if (!ytApiPromise) {
    ytApiPromise = new Promise<YTNamespace>((resolve) => {
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previousReady?.();
        if (window.YT) {
          resolve(window.YT);
        }
      };

      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]',
      );

      if (!existingScript) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }
    });
  }

  return ytApiPromise;
}

export function YouTubeModal({
  track,
  spotifyUrl,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onClose,
}: YouTubeModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const playerHostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const seekFeedbackTimerRef = useRef<number | null>(null);
  const [seekFeedback, setSeekFeedback] = useState<string | null>(null);

  const videoId = extractYouTubeId(track.youtubeUrl);
  const thumbnailUrl = videoId ? getYouTubeThumbnailUrl(videoId) : null;

  const seekBy = useCallback((deltaSeconds: number) => {
    const player = playerRef.current;
    if (!player) return;

    const current = player.getCurrentTime();
    const duration = player.getDuration();
    const rawTarget = Math.max(0, current + deltaSeconds);
    const target = duration > 0 ? Math.min(rawTarget, duration) : rawTarget;

    player.seekTo(target, true);

    setSeekFeedback(deltaSeconds > 0 ? "+10s" : "-10s");
    if (seekFeedbackTimerRef.current) {
      window.clearTimeout(seekFeedbackTimerRef.current);
    }
    seekFeedbackTimerRef.current = window.setTimeout(() => {
      setSeekFeedback(null);
    }, 650);
  }, []);

  // Move focus to the dialog container (not the X button) + lock background scroll
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      if (seekFeedbackTimerRef.current) {
        window.clearTimeout(seekFeedbackTimerRef.current);
      }
      previouslyFocused?.focus();
    };
  }, []);

  // Lazily mount the official privacy-enhanced YouTube player on click
  useEffect(() => {
    if (!videoId || !playerHostRef.current) return;

    let cancelled = false;
    let instance: YTPlayerInstance | null = null;
    const hostEl = playerHostRef.current;

    hostEl.replaceChildren();
    const mountNode = document.createElement("div");
    mountNode.className = "size-full";
    hostEl.appendChild(mountNode);

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;

        instance = new YT.Player(mountNode, {
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          videoId,
          playerVars: {
            autoplay: 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (!cancelled) {
                playerRef.current = event.target;
              }
            },
          },
        });
      })
      .catch(() => {
        // Fallback link remains available in footer if API script is blocked
      });

    return () => {
      cancelled = true;
      playerRef.current = null;
      instance?.destroy();
      hostEl.replaceChildren();
    };
  }, [videoId]);

  // Keyboard shortcuts: Escape closes, Left/Right seek -10s / +10s
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        seekBy(-10);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        seekBy(10);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, seekBy]);

  // Expose active track metadata to OS media controls when supported
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }

    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.featuring?.length
        ? `RayoNix feat. ${track.featuring.join(", ")}`
        : "RayoNix",
      album: track.projectTitle ?? "Northside Mafia Ent.",
      artwork: thumbnailUrl
        ? [{ src: thumbnailUrl, sizes: "480x360", type: "image/jpeg" }]
        : [],
    });

    return () => {
      navigator.mediaSession.metadata = null;
    };
  }, [track, thumbnailUrl]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="youtube-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 p-4 backdrop-blur-sm sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-[0_28px_80px_rgba(0,0,0,0.75)] outline-none"
      >
        {/* Top crimson bar */}
        <div aria-hidden="true" className="h-1 w-full bg-crimson" />

        {/* Modal header */}
        <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="font-display text-xs font-bold tracking-[0.18em] text-crimson uppercase tabular-nums">
              {track.projectTitle ?? "Official Release"} &middot;{" "}
              {track.releaseYear}
            </p>
            <h2
              id="youtube-modal-title"
              className="mt-0.5 truncate font-display text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl"
            >
              {track.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas text-ink transition-[border-color,background-color,transform] duration-150 ease-out hover:border-crimson hover:bg-crimson active:scale-[0.96]"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* 16:9 YouTube IFrame Player */}
        <div className="relative aspect-video w-full bg-black">
          {videoId ? (
            <>
              <div ref={playerHostRef} className="size-full" />
              {seekFeedback && (
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-lg bg-canvas/90 px-4 py-1.5 font-display text-lg font-extrabold tracking-widest text-ink uppercase shadow-lg"
                >
                  {seekFeedback}
                </div>
              )}
            </>
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="text-sm text-muted">
                Unable to load embedded player for this link.
              </p>
              <a
                href={track.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-tactical btn-tactical-primary pr-5 pl-6"
              >
                <span className="relative z-10 flex items-center gap-2 font-display text-sm font-bold tracking-[0.16em] uppercase">
                  <span>Open on YouTube</span>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </span>
              </a>
            </div>
          )}
        </div>

        {/* Bottom controls: -10s / +10s seek, Prev / Next track, Spotify / YouTube */}
        <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => seekBy(-10)}
              aria-label="Rewind 10 seconds"
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 font-display text-xs font-bold tracking-[0.14em] text-ink uppercase transition-[border-color,color,transform] duration-150 ease-out hover:border-crimson hover:text-crimson active:scale-[0.96]"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>-10s</span>
            </button>

            <button
              type="button"
              onClick={() => seekBy(10)}
              aria-label="Forward 10 seconds"
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 font-display text-xs font-bold tracking-[0.14em] text-ink uppercase transition-[border-color,color,transform] duration-150 ease-out hover:border-crimson hover:text-crimson active:scale-[0.96]"
            >
              <span>+10s</span>
              <RotateCw className="size-3.5" aria-hidden="true" />
            </button>

            <span className="hidden text-xs text-muted md:inline">
              Use &larr; / &rarr; keys to seek 10s
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              aria-label="Previous track"
              className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-lg border border-border bg-canvas pr-3 pl-2 font-display text-xs font-bold tracking-[0.14em] text-ink uppercase transition-[border-color,color,opacity,transform] duration-150 ease-out hover:border-crimson hover:text-crimson active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              aria-label="Next track"
              className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-lg border border-border bg-canvas pr-2 pl-3 font-display text-xs font-bold tracking-[0.14em] text-ink uppercase transition-[border-color,color,opacity,transform] duration-150 ease-out hover:border-crimson hover:text-crimson active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <span>Next</span>
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>

            <a
              href={spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border bg-canvas px-3 font-display text-xs font-bold tracking-[0.14em] text-muted uppercase transition-[border-color,color] duration-150 ease-out hover:border-border-strong hover:text-ink"
            >
              <span>Spotify</span>
              <ArrowUpRight className="size-3.5 text-crimson" aria-hidden="true" />
            </a>

            <a
              href={track.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border bg-canvas px-3 font-display text-xs font-bold tracking-[0.14em] text-muted uppercase transition-[border-color,color] duration-150 ease-out hover:border-border-strong hover:text-ink"
            >
              <span>YouTube</span>
              <ArrowUpRight className="size-3.5 text-crimson" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}