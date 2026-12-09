import Image from "next/image";
import { ArrowUpRight, Calendar, Play } from "lucide-react";
import type { ArtistProfile } from "@/types/artist";

interface HeroProps {
  profile: ArtistProfile;
}

export function Hero({ profile }: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-canvas py-14 sm:py-16 lg:py-20">
      {/* Subtle Gothic backdrop watermark */}
      <p
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-gothic text-[clamp(6rem,19vw,18rem)] text-ink/[0.04]"
      >
        Northside Mafia
      </p>

      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Top dossier bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3 text-xs text-muted">
          <span className="font-gothic text-lg text-crimson">
            Northside Mafia Ent.
          </span>
          <span className="font-display font-bold tracking-[0.18em] text-ink uppercase">
            {profile.origin}
          </span>
          <span className="font-display font-bold tracking-[0.18em] text-muted uppercase">
            AKA Bad Kaka
          </span>
        </div>

        {/* 12-column aligned hero stage */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left column: Headline, copy, actions */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <h1 className="hero-stagger font-display text-[clamp(4.25rem,11vw,8.5rem)] leading-[0.86] font-extrabold tracking-tight text-ink uppercase">
              {profile.name}
            </h1>

            <p
              className="hero-stagger mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
              style={{ animationDelay: "90ms" }}
            >
              {profile.tagline}
            </p>

            {/* Primary + Secondary actions */}
            <div
              className="hero-stagger mt-8 flex flex-wrap items-center gap-3"
              style={{ animationDelay: "160ms" }}
            >
              <a
                href="#music"
                className="btn-tactical btn-tactical-primary pr-6 pl-5"
              >
                <span className="relative z-10 flex items-center gap-2 font-display text-base font-bold tracking-[0.14em] uppercase">
                  <Play
                    className="ml-0.5 size-4 fill-current"
                    aria-hidden="true"
                  />
                  <span>Explore Catalog</span>
                </span>
              </a>

              <a
                href="#shows"
                className="btn-tactical btn-tactical-secondary pr-6 pl-5"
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

            {/* Direct social links */}
            <ul
              className="hero-stagger mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-5"
              style={{ animationDelay: "220ms" }}
            >
              {profile.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 font-display text-sm font-bold tracking-[0.16em] text-muted uppercase transition-[color] duration-150 ease-out hover:text-ink"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight
                      className="size-3.5 text-crimson"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Right column: Portrait frame (rounded-2xl, no sharp ticks) */}
          {profile.heroImage && (
            <div
              className="hero-stagger lg:col-span-5"
              style={{ animationDelay: "120ms" }}
            >
              <div className="group relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-2xl bg-surface outline outline-1 -outline-offset-1 outline-white/10 lg:ml-auto">
                <Image
                  src={profile.heroImage.src}
                  alt={profile.heroImage.alt}
                  fill
                  preload
                  sizes="(min-width: 1024px) 440px, 92vw"
                  className="object-cover object-top contrast-[1.08] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
