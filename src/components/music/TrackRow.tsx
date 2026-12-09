"use client";

import Image from "next/image";
import { ArrowUpRight, Play } from "lucide-react";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "@/lib/youtube";
import type { Track, TrackType } from "@/types/artist";

interface TrackRowProps {
  track: Track;
  isActive: boolean;
  onPlay: (track: Track) => void;
}

const TYPE_LABELS: Record<TrackType, string> = {
  single: "Single",
  "ep-track": "EP",
  "album-track": "Album",
  freestyle: "Freestyle",
  feature: "Feature",
};

export function TrackRow({ track, isActive, onPlay }: TrackRowProps) {
  const videoId = extractYouTubeId(track.youtubeUrl);
  const thumbnailUrl = videoId ? getYouTubeThumbnailUrl(videoId) : null;

  const creditParts = [
    track.featuring?.length ? `feat. ${track.featuring.join(", ")}` : null,
    track.producer ? `Prod. ${track.producer}` : null,
  ].filter(Boolean);

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-xl border bg-surface transition-[border-color,background-color,transform] duration-150 ease-out hover:-translate-y-0.5 hover:bg-surface-elevated ${
        isActive ? "border-crimson" : "border-border hover:border-border-strong"
      }`}
    >
      {/* 16:9 YouTube thumbnail facade (zero iframe on page load) */}
      <button
        type="button"
        onClick={() => onPlay(track)}
        aria-label={`Play ${track.title}`}
        className="relative aspect-video w-full cursor-pointer overflow-hidden bg-canvas text-left outline outline-1 -outline-offset-1 outline-white/10 focus-visible:outline-2 focus-visible:outline-crimson"
      >
        {thumbnailUrl ? (
          <Image
            src={thumbnailUrl}
            alt={`${track.title} video thumbnail`}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 94vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-xs text-muted uppercase">
            Video Preview
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas/70 via-transparent to-transparent"
        />

        {track.duration && (
          <span className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-md bg-canvas/85 px-2 py-0.5 font-display text-xs font-semibold tracking-wider text-ink tabular-nums">
            {track.duration}
          </span>
        )}

        {/* Optically centered Play trigger */}
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-canvas/80 text-ink transition-[background-color,border-color,transform] duration-150 ease-out group-hover:scale-105 group-hover:border-crimson group-hover:bg-crimson group-active:scale-[0.96]"
        >
          <Play className="ml-0.5 size-5 fill-current" />
        </span>
      </button>

      {/* Clean, scannable metadata */}
      <div className="flex flex-1 items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted">
            <span className="font-display font-bold tracking-[0.12em] text-crimson uppercase">
              {track.projectTitle ?? TYPE_LABELS[track.type]}
            </span>
            <span aria-hidden="true"> &middot; </span>
            <span className="tabular-nums">{track.releaseYear}</span>
          </p>

          <h3 className="mt-1 truncate font-display text-2xl leading-tight font-extrabold tracking-tight text-ink uppercase">
            <button
              type="button"
              onClick={() => onPlay(track)}
              className="cursor-pointer text-left transition-[color] duration-150 ease-out hover:text-crimson"
            >
              {track.title}
            </button>
          </h3>

          {creditParts.length > 0 && (
            <p className="mt-1 truncate text-xs text-muted">
              {creditParts.join(" · ")}
            </p>
          )}
        </div>

        <a
          href={track.youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${track.title} on YouTube`}
          title="Watch on YouTube"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-canvas text-muted transition-[border-color,color] duration-150 ease-out hover:border-border-strong hover:text-ink"
        >
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
