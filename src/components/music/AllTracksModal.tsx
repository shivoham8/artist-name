"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Play, Search, X } from "lucide-react";
import {
  filterTracksByCategory,
  formatViewCount,
  MAX_SEARCH_QUERY_LENGTH,
  searchTracks,
  sortTracksByViews,
  type TrackCategoryFilter,
} from "@/lib/tracks";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "@/lib/youtube";
import type { Project, Track } from "@/types/artist";

interface AllTracksModalProps {
  tracks: Track[];
  projects: Project[];
  activeTrackId: string | null;
  isVideoOpen: boolean;
  onPlayTrack: (track: Track, queue: Track[]) => void;
  onClose: () => void;
}

const MODAL_TABS: { id: TrackCategoryFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "single", label: "Singles" },
  { id: "project", label: "EP & Album" },
  { id: "feature", label: "Features" },
];

export function AllTracksModal({
  tracks,
  projects,
  activeTrackId,
  isVideoOpen,
  onPlayTrack,
  onClose,
}: AllTracksModalProps) {
  const [category, setCategory] = useState<TrackCategoryFilter>("all");
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const hasSearch = query.trim().length > 0;

  const sortedAllTracks = useMemo(() => sortTracksByViews(tracks), [tracks]);

  const listedTracks = useMemo(() => {
    if (hasSearch) {
      return searchTracks(sortedAllTracks, query);
    }
    const base = category === "all" ? sortedAllTracks : tracks;
    return filterTracksByCategory(base, category, selectedProject);
  }, [tracks, sortedAllTracks, category, selectedProject, query, hasSearch]);

  // Lock body scroll and restore focus safely on unmount
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);

  // Close on Escape ONLY when YouTubeModal is not open on top
  useEffect(() => {
    if (isVideoOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isVideoOpen, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-tracks-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isVideoOpen) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[45] flex items-end justify-center bg-canvas/85 backdrop-blur-sm sm:items-center sm:p-6"
    >
      <div className="flex h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-border-strong bg-surface shadow-[0_28px_80px_rgba(0,0,0,0.8)] sm:h-[85dvh] sm:rounded-2xl">
        {/* Top crimson accent strip */}
        <div aria-hidden="true" className="h-1 w-full shrink-0 bg-crimson" />

        {/* Modal header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-4 sm:px-6">
          <div>
            <p className="font-display text-xs font-bold tracking-[0.2em] text-crimson uppercase">
              Full Catalog
            </p>
            <h2
              id="all-tracks-modal-title"
              className="mt-0.5 font-display text-2xl leading-none font-extrabold tracking-tight text-ink uppercase tabular-nums sm:text-3xl"
            >
              All {tracks.length} Tracks
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close full catalog"
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-canvas text-ink transition-[border-color,background-color,transform] duration-150 ease-out hover:border-crimson hover:bg-crimson active:scale-[0.96]"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Sticky search + filter controls */}
        <div className="shrink-0 space-y-3 border-b border-border bg-canvas/50 px-4 py-3.5 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Filter full catalog"
              className="flex flex-wrap items-center gap-1.5"
            >
              {MODAL_TABS.map((tab) => {
                const isActive = !hasSearch && category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setQuery("");
                      setCategory(tab.id);
                      if (tab.id !== "project") {
                        setSelectedProject(null);
                      }
                    }}
                    className={`min-h-10 cursor-pointer rounded-lg border px-3.5 font-display text-xs font-bold tracking-[0.15em] uppercase transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.96] ${
                      isActive
                        ? "border-crimson bg-crimson text-ink"
                        : "border-border bg-surface text-muted hover:border-border-strong hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div role="search" className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-crimson"
                aria-hidden="true"
              />
              <label htmlFor="all-tracks-modal-search" className="sr-only">
                Filter all tracks by title, album, featuring artist, or year
              </label>
              <input
                ref={searchInputRef}
                id="all-tracks-modal-search"
                type="search"
                value={query}
                maxLength={MAX_SEARCH_QUERY_LENGTH}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter catalog..."
                autoComplete="off"
                spellCheck={false}
                className="min-h-10 w-full rounded-lg border border-border bg-surface pr-9 pl-9 text-sm text-ink placeholder:text-muted transition-[border-color,background-color] duration-150 ease-out focus:border-crimson focus:bg-surface-elevated focus:outline-none"
              />
              {hasSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear catalog filter"
                  className="absolute top-1/2 right-1 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted transition-[color,transform] duration-150 ease-out hover:text-ink active:scale-[0.96]"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {!hasSearch && category === "project" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className={`min-h-9 cursor-pointer rounded-lg border px-3 text-xs font-medium transition-[border-color,background-color,color] duration-150 ease-out ${
                  selectedProject === null
                    ? "border-ink bg-ink text-canvas"
                    : "border-border bg-surface text-muted hover:border-border-strong hover:text-ink"
                }`}
              >
                All Releases
              </button>
              {projects.map((project) => {
                const isSelected = selectedProject === project.title;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setSelectedProject(project.title)}
                    className={`min-h-9 cursor-pointer rounded-lg border px-3 text-xs font-medium transition-[border-color,background-color,color] duration-150 ease-out ${
                      isSelected
                        ? "border-crimson bg-surface-elevated text-ink"
                        : "border-border bg-surface text-muted hover:border-border-strong hover:text-ink"
                    }`}
                  >
                    {project.title}
                  </button>
                );
              })}
            </div>
          )}

          <div
            aria-live="polite"
            className="flex items-center justify-between text-xs text-muted"
          >
            <span>
              {hasSearch
                ? "Matching songs"
                : category === "all"
                  ? "Sorted by YouTube views"
                  : "Chronological release order"}
            </span>
            <span className="tabular-nums">
              {listedTracks.length}{" "}
              {listedTracks.length === 1 ? "song" : "songs"}
            </span>
          </div>
        </div>

        {/* Scrollable slim tracklist */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5">
          {listedTracks.length > 0 ? (
            <ul className="space-y-1.5">
              {listedTracks.map((track, index) => {
                const videoId = extractYouTubeId(track.youtubeUrl);
                const thumbUrl = videoId
                  ? getYouTubeThumbnailUrl(videoId)
                  : null;
                const formattedViews = formatViewCount(track.viewCount);
                const isPlaying = activeTrackId === track.id;

                return (
                  <li key={track.id}>
                    <button
                      type="button"
                      onClick={() => onPlayTrack(track, listedTracks)}
                      className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl border p-2 text-left transition-[border-color,background-color,transform] duration-150 ease-out active:scale-[0.99] sm:gap-3.5 sm:p-2.5 ${
                        isPlaying
                          ? "border-crimson bg-surface-elevated"
                          : "border-border/70 bg-canvas/70 hover:border-border-strong hover:bg-surface-elevated"
                      }`}
                    >
                      {/* Rank number */}
                      <span className="w-6 shrink-0 text-center font-display text-xs font-bold text-muted tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      {/* Compact 16:9 thumbnail */}
                      <div className="relative aspect-video w-16 shrink-0 overflow-hidden rounded-lg bg-surface outline outline-1 -outline-offset-1 outline-white/10 sm:w-20">
                        {thumbUrl && (
                          <Image
                            src={thumbUrl}
                            alt={`${track.title} thumbnail`}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        )}
                        <span
                          aria-hidden="true"
                          className={`absolute inset-0 flex items-center justify-center text-ink transition-[background-color] duration-150 ease-out ${
                            isPlaying
                              ? "bg-crimson/80"
                              : "bg-canvas/45 group-hover:bg-crimson/80"
                          }`}
                        >
                          <Play className="ml-0.5 size-3.5 fill-current" />
                        </span>
                      </div>

                      {/* Title & credits */}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-base leading-tight font-extrabold text-ink uppercase transition-[color] duration-150 ease-out group-hover:text-crimson sm:text-lg">
                          {track.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted">
                          {track.projectTitle && (
                            <span className="font-medium text-ink/90">
                              {track.projectTitle}
                            </span>
                          )}
                          {track.projectTitle && track.featuring?.length && (
                            <span aria-hidden="true"> &middot; </span>
                          )}
                          {track.featuring?.length ? (
                            <span>feat. {track.featuring.join(", ")}</span>
                          ) : null}
                          {!track.projectTitle && !track.featuring?.length && (
                            <span>Single</span>
                          )}
                        </p>
                      </div>

                      {/* Views + Year/Duration */}
                      <div className="flex shrink-0 flex-col items-end gap-0.5 text-xs tabular-nums">
                        {formattedViews && (
                          <span className="font-semibold text-ink/90">
                            {formattedViews}{" "}
                            <span className="hidden font-normal text-muted sm:inline">
                              views
                            </span>
                          </span>
                        )}
                        <span className="text-muted">
                          {track.releaseYear}
                          {track.duration ? ` · ${track.duration}` : ""}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center rounded-xl border border-border bg-canvas px-6 py-12 text-center">
              <p className="font-display text-2xl font-extrabold text-ink uppercase">
                No matching tracks
              </p>
              <p className="mt-1.5 max-w-sm text-pretty text-sm text-muted">
                Nothing matched &ldquo;{query.trim()}&rdquo;. Try a song title,
                album/EP, featuring artist, or release year.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setSelectedProject(null);
                  searchInputRef.current?.focus();
                }}
                className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-border bg-surface px-5 font-display text-xs font-bold tracking-[0.14em] text-ink uppercase transition-[border-color,transform] duration-150 ease-out hover:border-crimson active:scale-[0.96]"
              >
                Show All {tracks.length} Tracks
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
