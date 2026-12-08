// Next.js 16 Image component with `preload` for above-the-fold LCP
// Source: https://nextjs.org/docs/app/api-reference/components/image
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, Calendar } from "lucide-react";
import type { ArtistProfile } from "@/types/artist";

interface HeroProps {
  profile: ArtistProfile;
}

export function Hero({ profile }: HeroProps) {
  return (
    <section
      aria-label="Artist poster"
      className="relative overflow-hidden border-b border-border bg-canvas"
    >
      {/* Giant subtle Gothic imprint watermark behind the stage */}
      <p
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-gothic text-[clamp(8rem,22vw,20rem)] leading-none text-ink/[0.04]"
      >
        Northside Mafia
      </p>

      {/* Directional dark-crimson vignette from top-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_20%,rgba(200,16,46,0.14),transparent_48%)]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        {/* Top steel-plate dossier bar */}
        <div className="grid grid-cols-2 border-y border-border py-3 text-xs font-medium tracking-[0.18em] text-muted uppercase md:grid-cols-3">
          <span>Shimla &middot; Kotkhai, HP</span>
          <span className="hidden text-center font-gothic text-base tracking-normal text-ink normal-case md:block">
            Northside Mafia Ent.
          </span>
          <span className="text-right text-ink">AKA Bad Kaka</span>
        </div>

        {/* Main 12-column poster stage (aligned top-to-bottom on desktop) */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-12 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left 7 columns: Poster lockup + tactical actions + platforms */}
          <div className="order-2 flex flex-col justify-between lg:order-1 lg:col-span-7">
            <div>
              <div
                className="hero-stagger flex items-center gap-3"
                style={{ animationDelay: "0ms" }}
              >
                <span className="h-0.5 w-8 bg-crimson" aria-hidden="true" />
                <span className="font-display text-sm font-semibold tracking-[0.22em] text-crimson uppercase">
                  RayoNix Music &middot; Himachal Underground
                </span>
              </div>

              <h1
                className="hero-stagger mt-4 font-display text-[clamp(4.5rem,14vw,9.5rem)] leading-[0.84] font-extrabold tracking-[-0.02em] text-ink uppercase"
                style={{ animationDelay: "80ms" }}
              >
                {profile.name}
              </h1>

              <p
                className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
                style={{ animationDelay: "160ms" }}
              >
                Raw street hip-hop out of Shimla and Kotkhai under{" "}
                <span className="font-medium text-ink">
                  Northside Mafia Ent. (NSM)
                </span>
                —featuring{" "}
                <span className="font-medium text-ink">
                  RayoNix Ke Raag, Vol. 2
                </span>{" "}
                and{" "}
                <span className="font-medium text-ink">
                  NSM MIXTAPE, Vol. 1
                </span>
                .
              </p>

              {/* Tactical Chamfered Button Pair */}
              <div
                className="hero-stagger mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
                style={{ animationDelay: "240ms" }}
              >
                <a
                  href="#music"
                  className="btn-tactical btn-tactical-primary pr-5 pl-6"
                >
                  <span className="relative z-10 flex items-center gap-2 font-display text-base font-bold tracking-[0.14em] uppercase">
                    <span>Explore Catalog</span>
                    <ArrowDownRight className="size-4" aria-hidden="true" />
                  </span>
                </a>

                <a
                  href="#shows"
                  className="btn-tactical btn-tactical-secondary pr-5 pl-6"
                >
                  <span className="relative z-10 flex items-center gap-2 font-display text-base font-bold tracking-[0.14em] uppercase">
                    <Calendar
                      className="size-4 text-crimson"
                      aria-hidden="true"
                    />
                    <span>Next Show</span>
                  </span>
                </a>
              </div>
            </div>

            {/* Aligned bottom platform index */}
            <div
              className="hero-stagger mt-10 grid grid-cols-3 border-t border-border pt-6"
              style={{ animationDelay: "320ms" }}
            >
              {profile.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-11 items-center gap-1.5 font-display text-base font-semibold tracking-[0.12em] text-muted uppercase transition-[color] duration-150 ease-out hover:text-ink"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight
                    className="size-4 text-crimson transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* Right 5 columns: Noir-graded portrait with crimson registration marks (zero caption) */}
          {profile.heroImage && (
            <div className="order-1 lg:order-2 lg:col-span-5">
              <div className="group relative mx-auto aspect-[4/5] w-full max-w-[400px] overflow-hidden bg-surface shadow-[0_28px_70px_rgba(0,0,0,0.8)] outline outline-1 -outline-offset-1 outline-white/10 lg:ml-auto lg:mr-0">
                <Image
                  src={profile.heroImage.src}
                  alt={profile.heroImage.alt}
                  fill
                  preload
                  sizes="(min-width: 1024px) 400px, (min-width: 640px) 400px, 100vw"
                  className="object-cover object-top contrast-[1.15] saturate-[0.82] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                {/* Deep cinema shadow vignette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas/70 via-transparent to-canvas/20"
                />
                {/* Sharp crimson corner registration ticks */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-3 size-4 border-t-2 border-l-2 border-crimson"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 bottom-3 size-4 border-r-2 border-b-2 border-crimson"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
