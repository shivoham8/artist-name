"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Disc3, Play, Search, X } from "lucide-react";
import {
  ALL_TRACKS_PREVIEW_LIMIT,
  MAX_SEARCH_QUERY_LENGTH,
  searchProjects,
  searchTracks,
  sortTracksByViews,
} from "@/lib/tracks";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "@/lib/youtube";
import type { Project, Track } from "@/types/artist";

interface SongSearchModalProps {
  tracks: Track[];
  projects: Project[];
  onSelectTrack: (track: Track, resultQueue: Track[]) => void;
  onSelectProject: (projectTitle: string) => void;
  onGoToAllSongs: () => void;
  onClose: () => void;
}

export function SongSearchModal({
  tracks,
  projects,
  onSelectTrack,
  onSelectProject,
  onGoToAllSongs,
  onClose,
}: SongSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreFocusOnCloseRef = useRef(true);

  const hasQuery = query.trim().length > 0;

  const mostViewedTracks = useMemo(() => sortTracksByViews(tracks), [tracks]);

  const matchingProjects = useMemo(
    () => (hasQuery ? searchProjects(projects, query) : []),
    [projects, query, hasQuery],
  );

  const matchingTracks = useMemo(
    () =>
      hasQuery
        ? searchTracks(tracks, query)
        : mostViewedTracks.slice(0, ALL_TRACKS_PREVIEW_LIMIT),
    [tracks, mostViewedTracks, query, hasQuery],
  );

  const hasMatches = matchingTracks.length > 0 || matchingProjects.length > 0;

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (restoreFocusOnCloseRef.current) {
        previousFocus?.focus({ preventScroll: true });
      }
    };
  }, [onClose]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (hasQuery && matchingTracks.length > 0) {
      restoreFocusOnCloseRef.current = false;
      onSelectTrack(matchingTracks[0], matchingTracks);
    }
  };

  const handleSelectProjectClick = (projectTitle: string) => {
    restoreFocusOnCloseRef.current = false;
    onSelectProject(projectTitle);
  };

  const handleGoToAllSongsClick = () => {
    restoreFocusOnCloseRef.current = false;
    onGoToAllSongs();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search songs"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-canvas/85 px-4 pt-16 pb-6 backdrop-blur-sm sm:pt-24"
    >
      <div className="flex max-h-[80dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-2xl">
        {/* Search bar header */}
        <form
          onSubmit={handleSubmit}
          role="search"
          className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5"
        >
          <Search className="size-5 shrink-0 text-crimson" aria-hidden="true" />

          <label htmlFor="navbar-song-search" className="sr-only">
            Search songs by title, album, featuring artist, or year
          </label>

          <input
            ref={inputRef}
            id="navbar-song-search"
            type="search"
            value={query}
            maxLength={MAX_SEARCH_QUERY_LENGTH}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search songs, album, feat., or year..."
            autoComplete="off"
            spellCheck={false}
            className="min-h-11 w-full bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
          />

          {hasQuery && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-[background-color,color,transform] duration-150 ease-out hover:bg-surface-elevated hover:text-ink active:scale-[0.96]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas text-muted transition-[border-color,color,transform] duration-150 ease-out hover:border-border-strong hover:text-ink active:scale-[0.96]"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </form>

        {/* Live results body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* Screen-reader & visual status bar */}
          <div
            aria-live="polite"
            className="mb-3 flex items-center justify-between gap-2 text-xs text-muted"
          >
            <span className="font-display font-bold tracking-[0.16em] uppercase">
              {hasQuery ? "Live Results" : "Most Viewed"}
            </span>
            <span className="tabular-nums">
              {hasQuery
                ? `${matchingTracks.length} ${matchingTracks.length === 1 ? "song" : "songs"}`
                : `${tracks.length} songs total`}
            </span>
          </div>

          {hasMatches ? (
            <div className="space-y-5">
              {/* Matching Albums, EPs & Mixtapes */}
              {matchingProjects.length > 0 && (
                <div>
                  <p className="mb-2 font-display text-xs font-bold tracking-[0.16em] text-crimson uppercase">
                    Albums, EPs &amp; Mixtapes
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {matchingProjects.map((project) => (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => handleSelectProjectClick(project.title)}
                        className="group flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-left transition-[border-color,background-color,transform] duration-150 ease-out hover:border-crimson hover:bg-surface-elevated active:scale-[0.96]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Disc3
                            className="size-4 shrink-0 text-crimson"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-base font-bold text-ink uppercase">
                              {project.title}
                            </p>
                            <p className="text-xs text-muted uppercase tabular-nums">
                              {project.format} &middot; {project.releaseWindow}
                            </p>
                          </div>
                        </div>
                        <ArrowRight
                          className="size-4 shrink-0 text-muted transition-[color,transform] duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-crimson"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Matching Songs */}
              {matchingTracks.length > 0 && (
                <div>
                  {matchingProjects.length > 0 && (
                    <p className="mb-2 font-display text-xs font-bold tracking-[0.16em] text-muted uppercase">
                      Songs
                    </p>
                  )}

                  <ul className="space-y-2">
                    {matchingTracks.map((track) => {
                      const videoId = extractYouTubeId(track.youtubeUrl);
                      const thumbnailUrl = videoId
                        ? getYouTubeThumbnailUrl(videoId)
                        : null;

                      return (
                        <li key={track.id}>
                          <button
                            type="button"
                            onClick={() => {
                              restoreFocusOnCloseRef.current = false;
                              onSelectTrack(
                                track,
                                hasQuery ? matchingTracks : mostViewedTracks,
                              );
                            }}
                            className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-canvas p-2.5 text-left transition-[border-color,background-color,transform] duration-150 ease-out hover:border-border-strong hover:bg-surface-elevated active:scale-[0.98]"
                          >
                            <div className="relative aspect-video w-20 shrink-0 overflow-hidden rounded-lg bg-surface outline outline-1 -outline-offset-1 outline-white/10">
                              {thumbnailUrl && (
                                <Image
                                  src={thumbnailUrl}
                                  alt={`${track.title} thumbnail`}
                                  fill
                                  sizes="80px"
                                  className="object-cover"
                                />
                              )}
                              <span
                                aria-hidden="true"
                                className="absolute inset-0 flex items-center justify-center bg-canvas/45 text-ink opacity-90 transition-[background-color] duration-150 ease-out group-hover:bg-crimson/80"
                              >
                                <Play className="ml-0.5 size-4 fill-current" />
                              </span>
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate font-display text-lg leading-tight font-extrabold text-ink uppercase transition-[color] duration-150 ease-out group-hover:text-crimson">
                                {track.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-muted">
                                {track.projectTitle && (
                                  <span className="font-medium text-ink/90">
                                    {track.projectTitle}
                                  </span>
                                )}
                                {track.projectTitle &&
                                  track.featuring?.length && (
                                    <span aria-hidden="true"> &middot; </span>
                                  )}
                                {track.featuring?.length ? (
                                  <span>
                                    feat. {track.featuring.join(", ")}
                                  </span>
                                ) : null}
                                {!track.projectTitle &&
                                  !track.featuring?.length && (
                                    <span>Single</span>
                                  )}
                              </p>
                            </div>

                            <div className="flex shrink-0 flex-col items-end gap-0.5 text-xs text-muted tabular-nums">
                              <span className="font-semibold text-ink/85">
                                {track.releaseYear}
                              </span>
                              {track.duration && <span>{track.duration}</span>}
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            /* Zero-match state with "Go to All Songs" action */
            <div className="flex flex-col items-center rounded-xl border border-border bg-canvas px-6 py-10 text-center">
              <p className="font-display text-2xl font-extrabold text-ink uppercase">
                No matching songs
              </p>
              <p className="mt-1.5 max-w-sm text-sm text-muted">
                Nothing matched &ldquo;{query.trim()}&rdquo;. Search by song
                title, album/EP, featuring artist, or release year (e.g. 2023).
              </p>

              <button
                type="button"
                onClick={handleGoToAllSongsClick}
                className="btn-tactical btn-tactical-primary mt-5 cursor-pointer pr-5 pl-6"
              >
                <span className="relative z-10 flex items-center gap-1.5 font-display text-sm font-bold tracking-[0.14em] uppercase">
                  <span>Go to All Songs</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div className="flex items-center justify-between border-t border-border bg-canvas/60 px-4 py-2.5 text-xs text-muted sm:px-5">
          <span>Search by title, album, feat. artist, or year</span>
          <button
            type="button"
            onClick={handleGoToAllSongsClick}
            className="cursor-pointer font-display font-bold tracking-[0.14em] text-ink uppercase transition-[color] duration-150 ease-out hover:text-crimson"
          >
            All {tracks.length} Songs &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}
