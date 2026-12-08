"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface NavbarProps {
  artistName?: string;
  streamUrl?: string;
}

const NAV_ITEMS = [
  { label: "Releases", href: "#music" },
  { label: "Next Show", href: "#shows" },
  { label: "Story", href: "#history" },
] as const;

export function Navbar({
  artistName = "RayoNix",
  streamUrl = "https://open.spotify.com/artist/1YO6eDnuKXytmtDVIrQ5Ux",
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-canvas/95 backdrop-blur-sm">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:bg-crimson focus:px-4 focus:py-2 focus:font-display focus:text-sm focus:font-bold focus:tracking-wider focus:text-ink focus:uppercase"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-3 transition-[opacity] duration-150 ease-out hover:opacity-80"
        >
          <span className="font-display text-2xl font-extrabold tracking-tight text-ink uppercase">
            {artistName}
          </span>
          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-border-strong sm:inline-block"
          />
          <span className="hidden font-gothic text-lg text-crimson sm:inline-block">
            Northside Mafia
          </span>
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-7">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex min-h-11 items-center font-display text-base font-semibold tracking-[0.12em] text-muted uppercase transition-[color] duration-150 ease-out hover:text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <a
            href={streamUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-tactical btn-tactical-primary min-h-10! pr-4 pl-5"
          >
            <span className="relative z-10 flex items-center gap-1.5 font-display text-sm font-bold tracking-[0.14em] uppercase">
              <span>Stream</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </a>
        </nav>

        {/* Mobile menu toggle (44x44px minimum hit target) */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="inline-flex size-11 cursor-pointer items-center justify-center border border-border bg-surface text-ink transition-[border-color,background-color,transform] duration-150 ease-out hover:border-crimson hover:bg-crimson active:scale-[0.96] md:hidden"
        >
          {menuOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile full-width drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile"
          className="border-t border-border bg-canvas px-5 py-4 md:hidden"
        >
          <ul className="flex flex-col divide-y divide-border">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center justify-between font-display text-2xl font-bold tracking-wide text-ink uppercase transition-[color] duration-150 ease-out hover:text-crimson"
                >
                  <span>{item.label}</span>
                  <span className="text-sm text-muted" aria-hidden="true">
                    &rarr;
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <a
            href={streamUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="btn-tactical btn-tactical-primary mt-4 w-full px-5"
          >
            <span className="relative z-10 flex items-center gap-2 font-display text-base font-bold tracking-[0.14em] uppercase">
              <span>Stream on Spotify</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </a>
        </nav>
      )}
    </header>
  );
}
