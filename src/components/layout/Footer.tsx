// Next.js 16 Cache Components: cache stable copyright year for prerendering
// Source: https://nextjs.org/docs/messages/blocking-prerender-current-time
import { cacheLife } from "next/cache";
import { ArrowUpRight } from "lucide-react";
import type { SocialLink } from "@/types/artist";

interface FooterProps {
  artistName?: string;
  labelName?: string;
  bookingEmail?: string;
  socials?: SocialLink[];
}

async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export async function Footer({
  artistName = "RayoNix",
  labelName,
  bookingEmail,
  socials = [],
}: FooterProps) {
  const currentYear = await getCurrentYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 border-b border-border pb-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-gothic text-2xl text-crimson">
              Northside Mafia Ent.
            </p>
            <p className="mt-2 text-sm text-muted">{labelName ?? artistName}</p>
          </div>

          <div className="md:col-span-4">
            <p className="font-display text-xs font-semibold tracking-[0.2em] text-muted uppercase">
              Bookings &amp; Management
            </p>
            {bookingEmail && (
              <a
                href={`mailto:${bookingEmail}`}
                className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-ink underline decoration-crimson underline-offset-4 transition-[color] duration-150 ease-out hover:text-crimson"
              >
                {bookingEmail}
              </a>
            )}
          </div>

          <div className="md:col-span-3 md:text-right">
            <p className="font-display text-xs font-semibold tracking-[0.2em] text-muted uppercase">
              Platforms
            </p>
            <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1 md:justify-end">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 font-display text-sm font-semibold tracking-wider text-muted uppercase transition-[color] duration-150 ease-out hover:text-ink"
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
        </div>

        {/* Monumental back-cover wordmark */}
        <div className="py-8">
          <p
            aria-hidden="true"
            className="select-none font-display text-[clamp(3.75rem,15vw,12rem)] leading-[0.82] font-extrabold tracking-[-0.02em] text-ink/90 uppercase"
          >
            {artistName}
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; <span className="tabular-nums">{currentYear}</span>{" "}
            {artistName} &middot; Northside Mafia Ent.
          </p>
          <a
            href="#top"
            className="inline-flex min-h-11 items-center self-start font-display text-sm font-semibold tracking-wider text-ink uppercase transition-[color] duration-150 ease-out hover:text-crimson sm:self-auto"
          >
            Back to top &uarr;
          </a>
        </div>
      </div>
    </footer>
  );
}
