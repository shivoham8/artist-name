import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/layout/Hero";
import { NextShowSection } from "@/components/shows/NextShowSection";
import {
  artistProfile,
  artistReleases,
  notableTracks,
  pressPhotos,
} from "@/data/artist";

export default function HomePage() {
  const youtubeUrl =
    artistProfile.socials.find((s) => s.label === "YouTube")?.href ??
    "https://youtube.com/@rayonixmusic";
  const spotifyUrl =
    artistProfile.socials.find((s) => s.label === "Spotify")?.href ??
    "https://open.spotify.com/artist/1YO6eDnuKXytmtDVIrQ5Ux";

  return (
    <>
      <Hero profile={artistProfile} />

      {/* Section 2: Releases & Catalog */}
      <section
        id="music"
        className="border-b border-border bg-canvas py-20 lg:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end lg:mb-12">
            <div>
              <p className="font-display text-sm font-semibold tracking-[0.2em] text-crimson uppercase">
                Catalog
              </p>
              <h2 className="mt-1 font-display text-4xl leading-none font-extrabold tracking-tight text-ink uppercase sm:text-6xl">
                Projects &amp; EPs
              </h2>
            </div>
            <p className="text-sm font-medium text-muted tabular-nums">
              {String(artistReleases.length).padStart(2, "0")} Projects &middot;
              2022&ndash;2026
            </p>
          </div>

          <ul className="divide-y divide-border border-y border-border">
            {artistReleases.map((project) => (
              <li key={project.id}>
                <a
                  href={spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative grid grid-cols-1 gap-2 px-4 py-5 transition-[background-color] duration-150 ease-out hover:bg-surface-elevated sm:px-6 md:grid-cols-12 md:items-center"
                >
                  {/* Hover crimson indicator bar */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-0.5 bg-crimson opacity-0 transition-[opacity] duration-150 ease-out group-hover:opacity-100"
                  />

                  <span className="font-display text-base font-semibold tracking-[0.14em] text-muted uppercase tabular-nums transition-[color] duration-150 group-hover:text-crimson md:col-span-2">
                    {project.releaseWindow}
                  </span>

                  <span className="font-display text-2xl font-bold tracking-tight text-ink uppercase sm:text-3xl md:col-span-5">
                    {project.title}
                  </span>

                  <span className="md:col-span-2">
                    <span className="inline-block border border-border bg-surface px-2.5 py-0.5 font-display text-xs font-semibold tracking-[0.16em] text-muted uppercase">
                      {project.format}
                    </span>
                  </span>

                  <span className="flex items-center justify-between text-sm text-muted md:col-span-3 md:justify-end md:gap-3">
                    <span>{project.description}</span>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted transition-[color,transform] duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-crimson"
                      aria-hidden="true"
                    />
                  </span>
                </a>
              </li>
            ))}
          </ul>

          {/* Selected Cuts (Slice 6 upgrades these with verified YouTube links + modal player) */}
          <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h3 className="font-display text-3xl font-extrabold tracking-tight text-ink uppercase">
                Selected Cuts
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Signature tracks across the NSM catalog. Full official music
                videos on{" "}
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ink underline decoration-crimson underline-offset-4 transition-[color] duration-150 hover:text-crimson"
                >
                  @rayonixmusic
                </a>
                .
              </p>
            </div>

            <div className="lg:col-span-8">
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {notableTracks.map((title, index) => (
                  <li
                    key={title}
                    className="flex items-center gap-4 border border-border bg-surface px-4 py-3.5"
                  >
                    <span className="font-display text-sm font-bold tracking-wider text-crimson tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-medium text-ink">
                      {title}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Interactive Next Show (Click opens Show & Booking Options Modal) */}
      <NextShowSection
        artistName={artistProfile.name}
        bookingEmail={artistProfile.bookingEmail}
      />

      {/* Section 4: Artist Story & Level Photography Spread */}
      <section id="history" className="bg-canvas py-20 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Level 2-column photo spread (zero uneven stagger, zero captions) */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
              <div className="group relative aspect-[4/5] w-full overflow-hidden bg-surface outline outline-1 -outline-offset-1 outline-white/10">
                <Image
                  src={pressPhotos[0].src}
                  alt={pressPhotos[0].alt}
                  fill
                  sizes="(min-width: 1024px) 340px, (min-width: 640px) 48vw, 100vw"
                  className="object-cover object-top contrast-[1.12] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="group relative aspect-[4/5] w-full overflow-hidden bg-surface outline outline-1 -outline-offset-1 outline-white/10">
                <Image
                  src={pressPhotos[1].src}
                  alt={pressPhotos[1].alt}
                  fill
                  sizes="(min-width: 1024px) 340px, (min-width: 640px) 48vw, 100vw"
                  className="object-cover object-top contrast-[1.12] saturate-[0.88] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>

            {/* Artist Story & Facts */}
            <div className="lg:col-span-5">
              <p className="font-gothic text-2xl text-crimson">
                Northside Mafia Ent.
              </p>
              <h2 className="mt-2 font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-ink uppercase sm:text-5xl">
                Built in Shimla &amp; Kotkhai
              </h2>

              <p className="mt-5 text-base leading-relaxed text-muted">
                RayoNix (RayoNix ChauhaN) represents the Himachal and Desi
                hip-hop underground through Northside Mafia Ent. (NSM) and
                RayoNix Music—cutting raw street records alongside his darker
                alter ego, Bad Kaka.
              </p>

              <dl className="mt-8 divide-y divide-border border-y border-border">
                <div className="grid grid-cols-3 py-3.5 text-sm">
                  <dt className="font-display font-semibold tracking-wider text-muted uppercase">
                    Origin
                  </dt>
                  <dd className="col-span-2 font-medium text-ink">
                    Shimla &amp; Kotkhai, Himachal Pradesh
                  </dd>
                </div>
                <div className="grid grid-cols-3 py-3.5 text-sm">
                  <dt className="font-display font-semibold tracking-wider text-muted uppercase">
                    Collective
                  </dt>
                  <dd className="col-span-2 font-medium text-ink">
                    Northside Mafia Ent. (NSM)
                  </dd>
                </div>
                <div className="grid grid-cols-3 py-3.5 text-sm">
                  <dt className="font-display font-semibold tracking-wider text-muted uppercase">
                    Alter Ego
                  </dt>
                  <dd className="col-span-2 font-medium text-ink">Bad Kaka</dd>
                </div>
                <div className="grid grid-cols-3 py-3.5 text-sm">
                  <dt className="font-display font-semibold tracking-wider text-muted uppercase">
                    Collaborators
                  </dt>
                  <dd className="col-span-2 font-medium text-ink">
                    Official Bhagat, Trappy 808
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
