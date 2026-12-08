"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  Copy,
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
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!modalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus();
    };
  }, [modalOpen]);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(bookingEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback if clipboard API is unavailable
      window.location.href = `mailto:${bookingEmail}`;
    }
  }

  const showSubject = encodeURIComponent(
    `[LIVE SHOW BOOKING] ${artistName} — Northside Mafia Ent.`,
  );
  const featureSubject = encodeURIComponent(
    `[FEATURE / VERSE INQUIRY] ${artistName}`,
  );

  return (
    <section
      id="shows"
      className="border-b border-border bg-surface py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Consistent section header */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end lg:mb-12">
          <div>
            <p className="font-display text-sm font-semibold tracking-[0.2em] text-crimson uppercase">
              On The Road
            </p>
            <h2 className="mt-1 font-display text-4xl leading-none font-extrabold tracking-tight text-ink uppercase sm:text-6xl">
              Next Show
            </h2>
          </div>
          <p className="text-sm text-muted">
            Select the show card for booking &amp; management options
          </p>
        </div>

        {/* Clickable Next Show Ticket Stub Card */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setModalOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={modalOpen}
          className="group relative block w-full cursor-pointer border border-border bg-canvas text-left transition-[border-color,background-color,transform] duration-200 ease-out hover:border-crimson/70 hover:bg-surface-elevated active:scale-[0.99]"
        >
          {/* Left crimson blade accent */}
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1 bg-crimson transition-[width] duration-200 ease-out group-hover:w-1.5"
          />

          <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left stub: Status & Date */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-4">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-crimson uppercase">
                <span className="size-2 bg-crimson" aria-hidden="true" />
                <span>Next Live Appearance</span>
              </div>

              <div className="mt-6">
                <p className="font-display text-4xl leading-none font-extrabold tracking-tight text-ink uppercase sm:text-5xl">
                  Date TBA
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                  <Calendar
                    className="size-4 text-crimson"
                    aria-hidden="true"
                  />
                  <span>2026 Season · Confirming Venues</span>
                </p>
              </div>
            </div>

            {/* Center stub: Territory & Billing */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
              <p className="font-gothic text-2xl text-muted">
                Northside Mafia Ent.
              </p>

              <div className="mt-6">
                <h3 className="font-display text-2xl font-bold tracking-tight text-ink uppercase sm:text-3xl">
                  {artistName} &mdash; Live Set
                </h3>
                <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                  <MapPin className="size-4 text-crimson" aria-hidden="true" />
                  <span>Shimla · Chandigarh · Delhi NCR &amp; Pan-India</span>
                </p>
              </div>
            </div>

            {/* Right stub: Action cue */}
            <div className="flex items-center justify-between bg-surface/60 p-6 transition-[background-color,color] duration-200 ease-out group-hover:bg-crimson sm:p-8 lg:col-span-3 lg:flex-col lg:items-start lg:justify-between">
              <span className="text-xs font-semibold tracking-[0.18em] text-muted uppercase transition-[color] duration-200 group-hover:text-ink/80">
                Promoters &amp; Fests
              </span>

              <span className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-wide text-ink uppercase">
                <span>Book This Date</span>
                <ArrowUpRight
                  className="size-5 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>
        </button>
      </div>

      {/* Show Details & Booking Options Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="show-booking-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setModalOpen(false);
            }
          }}
        >
          <div className="relative w-full max-w-xl border border-border-strong bg-surface p-6 shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:p-8">
            {/* Top crimson accent strip */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-crimson"
            />

            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border pb-5">
              <div>
                <p className="font-gothic text-xl text-crimson">
                  Northside Mafia Ent.
                </p>
                <h3
                  id="show-booking-title"
                  className="mt-1 font-display text-3xl leading-none font-extrabold tracking-tight text-ink uppercase sm:text-4xl"
                >
                  Show &amp; Booking Options
                </h3>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close booking options"
                className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center border border-border bg-canvas text-ink transition-[border-color,background-color,transform] duration-150 ease-out hover:border-crimson hover:bg-crimson active:scale-[0.96]"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            {/* Honest status note */}
            <p className="mt-5 text-sm leading-relaxed text-muted">
              Official public tour dates for{" "}
              <span className="font-medium text-ink">{artistName}</span> are
              being finalized. Choose an option below to book a live set,
              festival slot, or collaboration directly with management.
            </p>

            {/* Booking Options */}
            <div className="mt-6 space-y-3">
              <a
                href={`mailto:${bookingEmail}?subject=${showSubject}`}
                className="btn-tactical btn-tactical-primary w-full justify-between px-5"
              >
                <span className="relative z-10 flex items-center gap-3 font-display text-lg font-bold tracking-wider uppercase">
                  <Calendar className="size-4" aria-hidden="true" />
                  <span>Book Live Show / Fest</span>
                </span>
                <ArrowUpRight
                  className="relative z-10 size-4"
                  aria-hidden="true"
                />
              </a>

              <a
                href={`mailto:${bookingEmail}?subject=${featureSubject}`}
                className="btn-tactical btn-tactical-secondary w-full justify-between px-5"
              >
                <span className="relative z-10 flex items-center gap-3 font-display text-lg font-bold tracking-wider uppercase">
                  <Mic2 className="size-4" aria-hidden="true" />
                  <span>Feature / Verse Inquiry</span>
                </span>
                <ArrowUpRight
                  className="relative z-10 size-4"
                  aria-hidden="true"
                />
              </a>
            </div>

            {/* Direct Copy Email Bar with contextual icon cross-fade */}
            <div className="mt-6 flex items-center justify-between gap-3 border border-border bg-canvas px-4 py-3">
              <div className="min-w-0">
                <p className="text-xs font-medium tracking-wider text-muted uppercase">
                  Direct Management Email
                </p>
                <p className="truncate text-sm font-semibold text-ink">
                  {bookingEmail}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={
                  copied ? "Booking email copied" : "Copy booking email"
                }
                className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 border border-border bg-surface-elevated px-3.5 text-xs font-semibold tracking-wider text-ink uppercase transition-[border-color,background-color,transform] duration-150 ease-out hover:border-crimson active:scale-[0.96]"
              >
                <span className="relative size-4">
                  <span
                    className={`absolute inset-0 flex items-center justify-center transition-[opacity,filter,transform] duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
                      copied
                        ? "scale-100 opacity-100 blur-0"
                        : "scale-[0.25] opacity-0 blur-[4px]"
                    }`}
                  >
                    <Check
                      className="size-4 text-crimson-bright"
                      aria-hidden="true"
                    />
                  </span>
                  <span
                    className={`flex items-center justify-center transition-[opacity,filter,transform] duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
                      copied
                        ? "scale-[0.25] opacity-0 blur-[4px]"
                        : "scale-100 opacity-100 blur-0"
                    }`}
                  >
                    <Copy className="size-4" aria-hidden="true" />
                  </span>
                </span>
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
