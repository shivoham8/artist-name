import Image from "next/image";
import { Hero } from "@/components/layout/Hero";
import { DiscographySection } from "@/components/music/DiscographySection";
import { NextShowSection } from "@/components/shows/NextShowSection";
import { artistProfile, artistReleases, pressPhotos } from "@/data/artist";
import { tracks } from "@/data/tracks";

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

      {/* Section 2: Interactive Discography + Click-to-Play YouTube Facade */}
      <DiscographySection
        projects={artistReleases}
        tracks={tracks}
        spotifyUrl={spotifyUrl}
        youtubeUrl={youtubeUrl}
      />

      {/* Section 3: Interactive Next Show (Click opens Show & Booking Options Modal) */}
      <NextShowSection
        artistName={artistProfile.name}
        bookingEmail={artistProfile.bookingEmail}
      />

      {/* Section 4: Artist Story & Level Photography Spread */}
      <section id="history" className="bg-canvas py-16 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Level 2-column photo spread (rounded-2xl, zero captions) */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
              <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-surface outline outline-1 -outline-offset-1 outline-white/10">
                <Image
                  src={pressPhotos[0].src}
                  alt={pressPhotos[0].alt}
                  fill
                  sizes="(min-width: 1024px) 340px, (min-width: 640px) 48vw, 100vw"
                  className="object-cover object-top contrast-[1.1] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-surface outline outline-1 -outline-offset-1 outline-white/10">
                <Image
                  src={pressPhotos[1].src}
                  alt={pressPhotos[1].alt}
                  fill
                  sizes="(min-width: 1024px) 340px, (min-width: 640px) 48vw, 100vw"
                  className="object-cover object-top contrast-[1.1] saturate-[0.9] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>

            {/* Artist Story & Facts */}
            <div className="lg:col-span-5">
              <p className="font-gothic text-2xl text-crimson">
                Northside Mafia Ent.
              </p>
              <h2 className="mt-2 font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-ink uppercase sm:text-5xl">
                Built in Shimla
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
                    Shimla, Himachal Pradesh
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
              </dl>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
