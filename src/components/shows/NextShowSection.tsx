"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  Copy,
  Mail,
  MapPin,
  Mic2,
  X,
} from "lucide-react";

interface NextShowSectionProps {
  artistName: string;
  bookingEmail?: string;
}

export function NextShowSection({
  artistName,
  bookingEmail = "fearlessrecords007@gmail.com",
}: NextShowSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(bookingEmail);
      setCopied(true);
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable; mailto links remain active
    }
  };

  return (
    <>
      <section
        id="shows"
        className="border-b border-border bg-surface py-16 lg:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-3 border-b border-border pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-display text-sm font-bold tracking-[0.2em] text-crimson uppercase">
                Live &amp; Bookings
              </p>
              <h2 className="mt-1 font-display text-4xl leading-none font-extrabold tracking-tight text-ink uppercase sm:text-5xl">
                Next Show
              </h2>
            </div>

            <p className="text-sm text-muted">
              Click the card below for show bookings &amp; inquiries
            </p>
          </div>

          {/* Clickable Next Show ticket-stub card */}
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="group mt-8 flex w-full cursor-pointer flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-border bg-canvas p-6 text-left transition-[border-color,background-color,transform] duration-150 ease-out hover:-translate-y-0.5 hover:border-crimson hover:bg-surface-elevated active:scale-[0.99] sm:p-8 lg:flex-row lg:items-center"
          >
            <div className="flex flex-col gap-3">
              <div className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-crimson"
                />
                <span className="font-display text-xs font-bold tracking-[0.2em] text-crimson uppercase">
                  Tour Dates &amp; Club Bookings Open
                </span>
              </div>

              <h3 className="font-display text-3xl leading-tight font-extrabold tracking-tight text-ink uppercase sm:text-4xl">
                {artistName} &middot; Live Stage Appearance
              </h3>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4 text-crimson" aria-hidden="true" />
                  <span>Shimla &middot; Chandigarh &middot; Pan-India</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar
                    className="size-4 text-crimson"
                    aria-hidden="true"
                  />
                  <span>Next public date announcing soon</span>
                </span>
              </div>
            </div>

            <div className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-lg border border-border-strong bg-surface px-5 font-display text-sm font-bold tracking-[0.14em] text-ink uppercase transition-[background-color,border-color] duration-150 ease-out group-hover:border-crimson group-hover:bg-crimson lg:self-center">
              <span>Booking Options</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </div>
          </button>
        </div>
      </section>

      {/* Show & Booking Options Modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 p-4 backdrop-blur-sm sm:p-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsOpen(false);
            }
          }}
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-[0_28px_80px_rgba(0,0,0,0.75)] outline-none"
          >
            <div aria-hidden="true" className="h-1 w-full bg-crimson" />

            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
              <div>
                <p className="font-display text-xs font-bold tracking-[0.2em] text-crimson uppercase">
                  Northside Mafia Ent.
                </p>
                <h2
                  id="booking-modal-title"
                  className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl"
                >
                  Book {artistName}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close booking options"
                className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas text-ink transition-[border-color,background-color,transform] duration-150 ease-out hover:border-crimson hover:bg-crimson active:scale-[0.96]"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              <p className="text-sm leading-relaxed text-muted">
                Choose an inquiry type below to email {artistName}&apos;s
                management directly for college fests, club nights, festivals,
                or verses.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={`mailto:${bookingEmail}?subject=${encodeURIComponent(`Live Show Booking — ${artistName}`)}`}
                  className="btn-tactical btn-tactical-primary w-full px-4"
                >
                  <span className="relative z-10 flex items-center gap-2 font-display text-sm font-bold tracking-[0.14em] uppercase">
                    <Calendar className="size-4" aria-hidden="true" />
                    <span>Live Show Booking</span>
                  </span>
                </a>

                <a
                  href={`mailto:${bookingEmail}?subject=${encodeURIComponent(`Feature / Verse Inquiry — ${artistName}`)}`}
                  className="btn-tactical btn-tactical-secondary w-full px-4"
                >
                  <span className="relative z-10 flex items-center gap-2 font-display text-sm font-bold tracking-[0.14em] uppercase">
                    <Mic2 className="size-4 text-crimson" aria-hidden="true" />
                    <span>Feature / Verse</span>
                  </span>
                </a>
              </div>

              {/* Direct management email bar with animated Copy -> Check */}
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-canvas p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Mail
                    className="size-4 shrink-0 text-crimson"
                    aria-hidden="true"
                  />
                  <span className="truncate text-sm font-medium text-ink">
                    {bookingEmail}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 font-display text-xs font-bold tracking-[0.14em] text-ink uppercase transition-[border-color,background-color,transform] duration-150 ease-out hover:border-crimson hover:bg-surface-elevated active:scale-[0.96]"
                >
                  <span className="relative flex size-4 items-center justify-center">
                    <Copy
                      aria-hidden="true"
                      className={`absolute size-4 transition-[opacity,transform,filter] duration-200 ease-out ${
                        copied
                          ? "scale-25 opacity-0 blur-[4px]"
                          : "scale-100 opacity-100 blur-0"
                      }`}
                    />
                    <Check
                      aria-hidden="true"
                      className={`absolute size-4 text-crimson transition-[opacity,transform,filter] duration-200 ease-out ${
                        copied
                          ? "scale-100 opacity-100 blur-0"
                          : "scale-25 opacity-0 blur-[4px]"
                      }`}
                    />
                  </span>
                  <span>{copied ? "Copied" : "Copy Email"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
