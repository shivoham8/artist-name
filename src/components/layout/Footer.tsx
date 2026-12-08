interface FooterProps {
  artistName?: string;
  labelName?: string;
  bookingEmail?: string;
}

const SECTION_LINKS = [
  { label: "Music", href: "#music" },
  { label: "Shows", href: "#shows" },
  { label: "Upcoming Drops", href: "#drops" },
  { label: "History", href: "#history" },
] as const;

export function Footer({
  artistName = "ARTIST NAME",
  labelName = "INDEPENDENT / LABEL PLACEHOLDER",
  bookingEmail = "booking@artist.example",
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Artist mark + label stamp */}
          <div className="md:col-span-6">
            <p className="font-display text-4xl tracking-wider text-ink uppercase sm:text-5xl">
              {artistName}
            </p>
            <p className="mt-3 font-mono text-xs tracking-[0.2em] text-muted uppercase">
              {labelName}
            </p>
          </div>

          {/* Section navigation */}
          <div className="md:col-span-3">
            <h2 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
              Sections
            </h2>
            <ul className="mt-4 space-y-1">
              {SECTION_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex min-h-11 items-center font-sans text-sm text-ink transition-[color] duration-150 ease-out hover:text-muted"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Bookings & socials placeholder slot */}
          <div className="md:col-span-3">
            <h2 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
              Bookings &amp; Press
            </h2>
            <p className="mt-4">
              <a
                href={`mailto:${bookingEmail}`}
                className="inline-flex min-h-11 items-center font-mono text-xs tracking-wider text-ink underline decoration-border-strong underline-offset-4 transition-[text-decoration-color,color] duration-150 ease-out hover:decoration-ink"
              >
                {bookingEmail}
              </a>
            </p>
            <p className="mt-2 font-mono text-xs tracking-[0.15em] text-muted uppercase">
              Social channels wired in Slice 5
            </p>
          </div>
        </div>

        {/* Bottom hairline copyright row */}
        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 font-mono text-xs tracking-[0.16em] text-muted uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; <span className="tabular-nums">{currentYear}</span> {artistName}. All
            rights reserved.
          </p>
          <a
            href="#top"
            className="inline-flex min-h-11 items-center self-start text-ink transition-[color] duration-150 ease-out hover:text-muted sm:self-auto"
          >
            Back to top &uarr;
          </a>
        </div>
      </div>
    </footer>
  );
}