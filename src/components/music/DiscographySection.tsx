"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Disc3,
  Play,
  Search,
  X,
} from "lucide-react";
import { AllTracksModal } from "@/components/music/AllTracksModal";
import { TrackRow } from "@/components/music/TrackRow";
import { YouTubeModal } from "@/components/music/YouTubeModal";
import {
  ALL_TRACKS_PREVIEW_LIMITS,
  filterTracksByCategory,
  getVisibleTracks,
  MAX_SEARCH_QUERY_LENGTH,
  searchProjects,
  searchTracks,
  sortTracksByViews,
  type TrackCategoryFilter,
} from "@/lib/tracks";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "@/lib/youtube";
import type { Project, Track } from "@/types/artist";

interface DiscographySectionProps {
  projects: Project[];
  tracks: Track[];
  spotifyUrl: string;
  youtubeUrl: string;
}

const FILTER_TABS: { id: TrackCategoryFilter; label: string }[] = [
  { id: "all", label: "All Tracks" },
  { id: "single", label: "Singles" },
  { id: "project", label: "EP & Album" },
  { id: "feature", label: "Features" },
];

export function DiscographySection({
  projects,
  tracks,
  spotifyUrl,
  youtubeUrl,
}: DiscographySectionProps) {
  const [category, setCategory] = useState<TrackCategoryFilter>("all");
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [catalogModalOpen, setCatalogModalOpen] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [customQueue, setCustomQueue] = useState<Track[] | null>(null);

  const trackGridRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const hasSearch = searchQuery.trim().length > 0;

  // Keep Latest Drop spotlight pinned to newest release (DEMO)
  const featuredTrack = tracks[0] ?? null;
  const featuredVideoId = featuredTrack
    ? extractYouTubeId(featuredTrack.youtubeUrl)
    : null;
  const featuredThumbnail = featuredVideoId
    ? getYouTubeThumbnailUrl(featuredVideoId)
    : null;

  const projectTrackCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const track of tracks) {
      if (track.projectTitle) {
        counts.set(
          track.projectTitle,
          (counts.get(track.projectTitle) ?? 0) + 1,
        );
      }
    }
    return counts;
  }, [tracks]);

  const matchingProjects = useMemo(
    () => (hasSearch ? searchProjects(projects, searchQuery) : []),
    [projects, searchQuery, hasSearch],
  );

  // All Tracks tab sorts by highest YouTube views first; other tabs keep release order
  const filteredTracks = useMemo(() => {
    if (hasSearch) {
      return searchTracks(tracks, searchQuery);
    }
    if (category === "all") {
      return sortTracksByViews(tracks);
    }
    return filterTracksByCategory(tracks, category, selectedProject);
  }, [tracks, category, selectedProject, searchQuery, hasSearch]);

  const { visibleTracks, totalCount, isTruncated } = useMemo(
    () =>
      getVisibleTracks(filteredTracks, {
        category,
        isSearching: hasSearch,
        showAll: false,
      }),
    [filteredTracks, category, hasSearch],
  );

  // Listen for Navbar search actions (open an album or open the Full-Catalog Modal)
  useEffect(() => {
    const handleOpenProjectEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{ projectTitle?: string }>;
      const title = customEvent.detail?.projectTitle;
      if (!title) return;

      setCatalogModalOpen(false);
      setSearchQuery("");
      setCategory("project");
      setSelectedProject(title);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          trackGridRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
      });
    };

    const handleShowAllSongsEvent = () => {
      setSearchQuery("");
      setCategory("all");
      setSelectedProject(null);
      // Defer 1 frame so SongSearchModal unmounts & cleans up body overflow before AllTracksModal locks it
      window.requestAnimationFrame(() => {
        setCatalogModalOpen(true);
      });
    };

    window.addEventListener("rayonix:open-project", handleOpenProjectEvent);
    window.addEventListener("rayonix:show-all-songs", handleShowAllSongsEvent);
    return () => {
      window.removeEventListener(
        "rayonix:open-project",
        handleOpenProjectEvent,
      );
      window.removeEventListener(
        "rayonix:show-all-songs",
        handleShowAllSongsEvent,
      );
    };
  }, []);

  const navigationList = customQueue ?? filteredTracks;
  const activeTrack =
    activeTrackId !== null
      ? (navigationList.find((t) => t.id === activeTrackId) ??
        tracks.find((t) => t.id === activeTrackId) ??
        null)
      : null;

  const navigationIndex = activeTrack
    ? navigationList.findIndex((t) => t.id === activeTrack.id)
    : -1;

  const handleOpenProject = (projectTitle: string) => {
    setSearchQuery("");
    setCategory("project");
    setSelectedProject(projectTitle);
    trackGridRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handlePlayFromGrid = (trackId: string) => {
    setCustomQueue(null);
    setActiveTrackId(trackId);
  };

  const handleOpenAllSongsModal = () => {
    setSearchQuery("");
    setCategory("all");
    setSelectedProject(null);
    setCatalogModalOpen(true);
  };

  const mobileShown = Math.min(ALL_TRACKS_PREVIEW_LIMITS.mobile, totalCount);
  const tabletShown = Math.min(ALL_TRACKS_PREVIEW_LIMITS.tablet, totalCount);
  const desktopShown = Math.min(ALL_TRACKS_PREVIEW_LIMITS.desktop, totalCount);

  return (
    <>
      <section
        id="music"
        className="border-b border-border bg-canvas py-16 lg:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          {/* Clean section header */}
          <div className="flex flex-col justify-between gap-3 border-b border-border pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-display text-sm font-bold tracking-[0.2em] text-crimson uppercase">
                Discography
              </p>
              <h2 className="mt-1 font-display text-4xl leading-none font-extrabold tracking-tight text-ink uppercase sm:text-5xl">
                Music &amp; Videos
              </h2>
            </div>

            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 font-display text-sm font-bold tracking-[0.14em] text-muted uppercase transition-[color] duration-150 ease-out hover:text-ink"
            >
              <span>YouTube @rayonixmusic</span>
              <ArrowUpRight
                className="size-4 text-crimson"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* 1. Latest Release Spotlight */}
          {featuredTrack && (
            <div className="mt-8 grid grid-cols-1 gap-6 rounded-2xl border border-border bg-surface p-5 sm:p-6 lg:grid-cols-12 lg:items-center lg:gap-8">
              <button
                type="button"
                onClick={() => handlePlayFromGrid(featuredTrack.id)}
                aria-label={`Play latest release ${featuredTrack.title}`}
                className="group relative aspect-video w-full cursor-pointer overflow-hidden rounded-xl bg-canvas outline outline-1 -outline-offset-1 outline-white/10 focus-visible:outline-2 focus-visible:outline-crimson lg:col-span-6"
              >
                {featuredThumbnail && (
                  <Image
                    src={featuredThumbnail}
                    alt={`${featuredTrack.title} official video`}
                    fill
                    sizes="(min-width: 1024px) 580px, 94vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas/60 via-transparent to-transparent"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-canvas/80 text-ink transition-[background-color,border-color,transform] duration-150 ease-out group-hover:scale-105 group-hover:border-crimson group-hover:bg-crimson group-active:scale-[0.96]"
                >
                  <Play className="ml-0.5 size-6 fill-current" />
                </span>
              </button>

              <div className="lg:col-span-6">
                <p className="font-display text-xs font-bold tracking-[0.2em] text-crimson uppercase">
                  Latest Drop &middot; {featuredTrack.releaseYear}
                </p>
                <h3 className="mt-1.5 font-display text-4xl leading-none font-extrabold tracking-tight text-ink uppercase sm:text-5xl">
                  {featuredTrack.title}
                </h3>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                  From{" "}
                  <span className="font-medium text-ink">
                    {featuredTrack.projectTitle}
                  </span>
                  {featuredTrack.featuring?.length
                    ? ` feat. ${featuredTrack.featuring.join(", ")}`
                    : ""}
                  {featuredTrack.producer
                    ? ` · Prod. ${featuredTrack.producer}`
                    : ""}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handlePlayFromGrid(featuredTrack.id)}
                    className="btn-tactical btn-tactical-primary cursor-pointer pr-6 pl-5"
                  >
                    <span className="relative z-10 flex items-center gap-2 font-display text-base font-bold tracking-[0.14em] uppercase">
                      <Play
                        className="ml-0.5 size-4 fill-current"
                        aria-hidden="true"
                      />
                      <span>Play Video</span>
                    </span>
                  </button>

                  <a
                    href={spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-tactical btn-tactical-secondary pr-5 pl-6"
                  >
                    <span className="relative z-10 flex items-center gap-1.5 font-display text-base font-bold tracking-[0.14em] uppercase">
                      <span>Spotify</span>
                      <ArrowUpRight
                        className="size-4 text-crimson"
                        aria-hidden="true"
                      />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* 2. Albums, EPs & Mixtapes */}
          <div className="mt-12">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-xl font-bold tracking-[0.12em] text-ink uppercase">
                Albums, EPs &amp; Mixtapes
              </h3>
              <span className="text-xs text-muted">
                Click a release to view tracks below
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {projects.map((project) => {
                const videoCount = projectTrackCounts.get(project.title) ?? 0;
                const isSelected =
                  !hasSearch &&
                  category === "project" &&
                  selectedProject === project.title;
                const listenUrl = project.preSaveUrl ?? spotifyUrl;

                return (
                  <div
                    key={project.id}
                    className={`flex flex-col justify-between overflow-hidden rounded-xl border transition-[border-color,background-color] duration-150 ease-out ${
                      isSelected
                        ? "border-crimson bg-surface-elevated"
                        : "border-border bg-surface hover:border-border-strong hover:bg-surface-elevated"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenProject(project.title)}
                      aria-pressed={isSelected}
                      className="flex flex-1 cursor-pointer flex-col p-4 text-left"
                    >
                      <div className="flex w-full items-center justify-between gap-2 text-xs">
                        <span className="font-display font-bold tracking-[0.14em] text-crimson uppercase">
                          {project.format}
                        </span>
                        <span className="text-muted tabular-nums">
                          {project.releaseWindow}
                        </span>
                      </div>

                      <h4 className="mt-2 font-display text-xl leading-tight font-extrabold tracking-tight text-ink uppercase">
                        {project.title}
                      </h4>

                      <p className="mt-1.5 text-xs text-muted">
                        {project.description}
                      </p>
                    </button>

                    <div className="flex items-center justify-between border-t border-border px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => handleOpenProject(project.title)}
                        className={`inline-flex min-h-9 cursor-pointer items-center gap-1 font-display text-xs font-bold tracking-[0.14em] uppercase transition-[color] duration-150 ease-out ${
                          isSelected
                            ? "text-crimson"
                            : "text-ink hover:text-crimson"
                        }`}
                      >
                        <span>
                          {videoCount > 0
                            ? `${videoCount} ${videoCount === 1 ? "Track" : "Tracks"}`
                            : "View"}
                        </span>
                        <ArrowDown className="size-3.5" aria-hidden="true" />
                      </button>

                      <a
                        href={listenUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Stream ${project.title} on Spotify`}
                        className="inline-flex min-h-9 items-center gap-1 font-display text-xs font-semibold tracking-[0.12em] text-muted uppercase transition-[color] duration-150 ease-out hover:text-ink"
                      >
                        <span>Spotify</span>
                        <ArrowUpRight
                          className="size-3.5 text-crimson"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Tracks Filter Tabs, Live Search & Responsive Preview Grid */}
          <div
            id="all-tracks"
            ref={trackGridRef}
            className="mt-12 scroll-mt-24"
          >
            <div className="flex flex-col justify-between gap-4 border-y border-border py-3.5 lg:flex-row lg:items-center">
              <div
                className="flex flex-wrap items-center gap-2"
                role="tablist"
                aria-label="Filter tracks"
              >
                {FILTER_TABS.map((tab) => {
                  const isActiveTab = !hasSearch && category === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActiveTab}
                      onClick={() => {
                        setSearchQuery("");
                        setCategory(tab.id);
                        if (tab.id !== "project") {
                          setSelectedProject(null);
                        }
                      }}
                      className={`min-h-10 cursor-pointer rounded-lg border px-4 font-display text-xs font-bold tracking-[0.16em] uppercase transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.96] ${
                        isActiveTab
                          ? "border-crimson bg-crimson text-ink"
                          : "border-border bg-surface text-muted hover:border-border-strong hover:text-ink"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Inline live search bar + responsive count */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
                <div
                  role="search"
                  className="relative flex w-full items-center sm:w-72 lg:w-80"
                >
                  <Search
                    className="pointer-events-none absolute left-3 size-4 text-crimson"
                    aria-hidden="true"
                  />
                  <label htmlFor="discography-song-search" className="sr-only">
                    Search songs by title, album, featuring artist, or year
                  </label>
                  <input
                    ref={searchInputRef}
                    id="discography-song-search"
                    type="search"
                    value={searchQuery}
                    maxLength={MAX_SEARCH_QUERY_LENGTH}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search songs..."
                    autoComplete="off"
                    spellCheck={false}
                    className="min-h-10 w-full rounded-lg border border-border bg-surface pr-10 pl-9 text-sm text-ink placeholder:text-muted transition-[border-color,background-color] duration-150 ease-out focus:border-crimson focus:bg-surface-elevated focus:outline-none"
                  />
                  {hasSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        searchInputRef.current?.focus();
                      }}
                      aria-label="Clear search"
                      className="absolute right-1 inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted transition-[color,transform] duration-150 ease-out hover:text-ink active:scale-[0.96]"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <span
                  aria-live="polite"
                  className="shrink-0 text-xs font-medium text-muted tabular-nums"
                >
                  {isTruncated ? (
                    <>
                      <span className="sm:hidden">
                        Top {mobileShown} of {totalCount} songs
                      </span>
                      <span className="hidden sm:inline lg:hidden">
                        Top {tabletShown} of {totalCount} songs
                      </span>
                      <span className="hidden lg:inline">
                        Top {desktopShown} of {totalCount} songs
                      </span>
                    </>
                  ) : (
                    `${totalCount} ${totalCount === 1 ? "song" : "songs"}`
                  )}
                </span>
              </div>
            </div>

            {/* Album sub-filter bar shown inside the "EP & Album" tab when not searching */}
            {!hasSearch && category === "project" && (
              <div
                aria-label="Filter by album or EP"
                className="mt-4 flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className={`min-h-9 cursor-pointer rounded-lg border px-3 text-xs font-medium transition-[border-color,background-color,color] duration-150 ease-out ${
                    selectedProject === null
                      ? "border-ink bg-ink text-canvas"
                      : "border-border bg-surface text-muted hover:border-border-strong hover:text-ink"
                  }`}
                >
                  All EPs &amp; Albums
                </button>

                {projects.map((project) => {
                  const isActiveAlbum = selectedProject === project.title;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => setSelectedProject(project.title)}
                      className={`min-h-9 cursor-pointer rounded-lg border px-3 text-xs font-medium transition-[border-color,background-color,color] duration-150 ease-out ${
                        isActiveAlbum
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

            {/* Matching Albums / EPs / Mixtapes surfaced during search */}
            {hasSearch && matchingProjects.length > 0 && (
              <div className="mt-5">
                <p className="mb-2.5 font-display text-xs font-bold tracking-[0.16em] text-crimson uppercase">
                  Matching Releases
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {matchingProjects.map((project) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => handleOpenProject(project.title)}
                      className="group inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-2 text-left transition-[border-color,background-color,transform] duration-150 ease-out hover:border-crimson hover:bg-surface-elevated active:scale-[0.96]"
                    >
                      <Disc3
                        className="size-4 text-crimson"
                        aria-hidden="true"
                      />
                      <span className="font-display text-sm font-bold text-ink uppercase">
                        {project.title}
                      </span>
                      <span className="text-xs text-muted uppercase tabular-nums">
                        {project.format} &middot; {project.releaseWindow}
                      </span>
                      <ArrowRight
                        className="size-3.5 text-muted transition-[color,transform] duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-crimson"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Video Grid (All Tracks caps responsively to 3 mobile / 4 tablet / 6 desktop) */}
            {visibleTracks.length > 0 ? (
              <>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleTracks.map((track, index) => {
                    const responsiveVisibility = isTruncated
                      ? index === 3
                        ? "hidden sm:block"
                        : index >= 4
                          ? "hidden lg:block"
                          : ""
                      : "";

                    return (
                      <div key={track.id} className={responsiveVisibility}>
                        <TrackRow
                          track={track}
                          isActive={activeTrack?.id === track.id}
                          onPlay={(selected) => handlePlayFromGrid(selected.id)}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Open Full-Catalog Modal button (keeps page scroll short) */}
                {isTruncated && (
                  <div className="mt-8 flex flex-col items-center gap-2.5 border-t border-border pt-6">
                    <button
                      type="button"
                      onClick={() => setCatalogModalOpen(true)}
                      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface pr-5 pl-6 font-display text-sm font-bold tracking-[0.14em] text-ink uppercase transition-[border-color,background-color,color,transform] duration-150 ease-out hover:border-crimson hover:bg-surface-elevated active:scale-[0.96]"
                    >
                      <span className="tabular-nums">
                        View all {totalCount} tracks
                      </span>
                      <ArrowRight
                        className="size-4 text-crimson"
                        aria-hidden="true"
                      />
                    </button>

                    <p className="text-pretty text-center text-xs text-muted tabular-nums">
                      Sorted by views &middot;{" "}
                      <span className="sm:hidden">
                        +{totalCount - mobileShown} more tracks
                      </span>
                      <span className="hidden sm:inline lg:hidden">
                        +{totalCount - tabletShown} more tracks
                      </span>
                      <span className="hidden lg:inline">
                        +{totalCount - desktopShown} more tracks
                      </span>{" "}
                      in the full catalog
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="font-display text-xl font-bold text-ink uppercase">
                    {hasSearch
                      ? `No songs matched "${searchQuery.trim()}"`
                      : "No tracks found"}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Try searching by song title, album/EP name, featuring
                    artist, or release year (e.g. 2023).
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenAllSongsModal}
                  className="btn-tactical btn-tactical-primary shrink-0 cursor-pointer pr-5 pl-6"
                >
                  <span className="relative z-10 flex items-center gap-1.5 font-display text-sm font-bold tracking-[0.14em] uppercase">
                    <span>Go to All Songs</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-Catalog Modal (slim scrollable tracklist, zero iframes until click) */}
      {catalogModalOpen && (
        <AllTracksModal
          tracks={tracks}
          projects={projects}
          activeTrackId={activeTrack?.id ?? null}
          isVideoOpen={Boolean(activeTrack)}
          onPlayTrack={(track, queue) => {
            setCustomQueue(queue);
            setActiveTrackId(track.id);
          }}
          onClose={() => setCatalogModalOpen(false)}
        />
      )}

      {/* Click-to-Play YouTube Modal (stacks cleanly above AllTracksModal at z-50) */}
      {activeTrack && (
        <YouTubeModal
          track={activeTrack}
          spotifyUrl={spotifyUrl}
          hasPrev={navigationIndex > 0}
          hasNext={
            navigationIndex >= 0 && navigationIndex < navigationList.length - 1
          }
          onPrev={() => {
            if (navigationIndex > 0) {
              setActiveTrackId(navigationList[navigationIndex - 1].id);
            }
          }}
          onNext={() => {
            if (
              navigationIndex >= 0 &&
              navigationIndex < navigationList.length - 1
            ) {
              setActiveTrackId(navigationList[navigationIndex + 1].id);
            }
          }}
          onClose={() => setActiveTrackId(null)}
        />
      )}
    </>
  );
}
