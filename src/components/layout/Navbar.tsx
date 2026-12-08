"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

interface NavbarProps {
  artistName?: string;
}

const NAV_ITEMS = [
  { label: "Music", href: "#music" },
  { label: "Shows", href: "#shows" },
  { label: "Drops", href: "#drops" },
  { label: "History", href: "#history" },
] as const;

export function Navbar({ artistName = "ARTIST NAME" }: NavbarProps) {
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
    <header className="sticky top-0 z-40 w-full border-b border-border bg-canvas">
      {/* Keyboard skip link: hidden until first Tab press */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:border focus:border-ink focus:bg-ink focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:tracking-widest focus:text-canvas focus:uppercase"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="inline-flex min-h-11 items-center font-display text-2xl tracking-wider text-ink uppercase transition-[opacity] duration-150 ease-out hover:opacity-80"
        >
          {artistName}
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex min-h-11 items-center font-mono text-xs tracking-[0.2em] text-muted uppercase transition-[color] duration-150 ease-out hover:text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <a
            href="#shows"
            className="inline-flex min-h-11 items-center gap-2 border border-ink bg-ink px-5 font-mono text-xs font-medium tracking-[0.18em] text-canvas uppercase transition-[background-color,color,transform] duration-150 ease-out hover:bg-canvas hover:text-ink active:scale-[0.96]"
          >
            <span
              className="size-1.5 bg-accent"
              aria-hidden="true"
            />
            Next Show
          </a>
        </nav>

        {/* Mobile menu toggle (44x44px minimum touch target) */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex size-11 cursor-pointer items-center justify-center border border-border text-ink transition-[border-color,background-color,color,transform] duration-150 ease-out hover:border-ink hover:bg-ink hover:text-canvas active:scale-[0.96] md:hidden"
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
          className="border-t border-border bg-canvas px-4 py-4 md:hidden"
        >
          <ul className="flex flex-col divide-y divide-border">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center justify-between font-mono text-sm tracking-[0.2em] text-ink uppercase transition-[color] duration-150 ease-out hover:text-muted"
                >
                  <span>{item.label}</span>
                  <span className="text-muted" aria-hidden="true">
                    /
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <a
            href="#shows"
            onClick={() => setMenuOpen(false)}
            className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 border border-ink bg-ink font-mono text-xs font-medium tracking-[0.2em] text-canvas uppercase transition-[background-color,color,transform] duration-150 ease-out hover:bg-canvas hover:text-ink active:scale-[0.96]"
          >
            <span className="size-1.5 bg-accent" aria-hidden="true" />
            Next Show
          </a>
        </nav>
      )}
    </header>
  );
}