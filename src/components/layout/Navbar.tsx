"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface NavbarProps {
  artistName?: string;
  streamUrl?: string;
}

const NAV_LINKS = [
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
    <header className="sticky top-0 z-40 border-b border-border bg-canvas/90 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-crimson focus:px-4 focus:py-2 focus:font-display focus:text-sm focus:font-bold focus:tracking-wider focus:text-ink focus:uppercase"
      >
        Skip to content
      </a>

      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        {/* Wordmark + Gothic crest */}
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-3 transition-[opacity] duration-150 ease-out hover:opacity-85"
        >
          <span className="font-display text-2xl font-extrabold tracking-tight text-ink uppercase">
            {artistName}
          </span>
          <span aria-hidden="true" className="h-4 w-px bg-border-strong" />
          <span className="font-gothic text-lg text-crimson">
            Northside Mafia
          </span>
        </a>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center font-display text-sm font-bold tracking-[0.16em] text-muted uppercase transition-[color] duration-150 ease-out hover:text-ink"
            >
              {link.label}
            </a>
          ))}

          <a
            href={streamUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-tactical btn-tactical-primary min-h-10 pr-4 pl-5"
          >
            <span className="relative z-10 flex items-center gap-1.5 font-display text-sm font-bold tracking-[0.16em] uppercase">
              <span>Stream</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </a>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="relative inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-ink transition-[border-color,transform] duration-150 ease-out hover:border-border-strong active:scale-[0.96] md:hidden"
        >
          <Menu
            aria-hidden="true"
            className={`absolute size-5 transition-[opacity,transform,filter] duration-200 ease-out ${
              menuOpen
                ? "scale-25 opacity-0 blur-[4px]"
                : "scale-100 opacity-100 blur-0"
            }`}
          />
          <X
            aria-hidden="true"
            className={`absolute size-5 transition-[opacity,transform,filter] duration-200 ease-out ${
              menuOpen
                ? "scale-100 opacity-100 blur-0"
                : "scale-25 opacity-0 blur-[4px]"
            }`}
          />
        </button>
      </nav>

      {/* Mobile drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-border bg-surface px-5 py-5 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center font-display text-lg font-bold tracking-[0.14em] text-ink uppercase transition-[color] duration-150 ease-out hover:text-crimson"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <a
            href={streamUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="btn-tactical btn-tactical-primary mt-4 w-full"
          >
            <span className="relative z-10 flex items-center gap-1.5 font-display text-base font-bold tracking-[0.14em] uppercase">
              <span>Stream on Spotify</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </a>
        </div>
      )}
    </header>
  );
}
