const PLACEHOLDER_SECTIONS = [
  { id: "music", index: "01", title: "Discography", slice: "Slice 6" },
  { id: "shows", index: "02", title: "Live Shows", slice: "Slice 7" },
  { id: "drops", index: "03", title: "Upcoming Drops", slice: "Slice 7" },
  { id: "history", index: "04", title: "Artist History", slice: "Slice 8" },
] as const;

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <section className="border border-border bg-surface p-6 sm:p-10 lg:p-14">
        <p className="font-mono text-xs tracking-[0.22em] text-muted uppercase">
          Slice 4 Verification Shell
        </p>
        <h1 className="mt-4 font-display text-5xl leading-none tracking-wide text-ink uppercase sm:text-7xl lg:text-8xl">
          ARTIST NAME
        </h1>
        <p className="mt-6 max-w-2xl font-sans text-base leading-relaxed text-muted sm:text-lg">
          Base monochrome design system active: Anton display headlines, Epilogue
          editorial copy, JetBrains Mono metadata, strict 0px corners, and subtle
          analog grain.
        </p>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLACEHOLDER_SECTIONS.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="border border-border bg-surface p-6"
          >
            <p className="font-mono text-xs tracking-[0.2em] text-muted uppercase tabular-nums">
              {section.index} / {section.slice}
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-wide text-ink uppercase">
              {section.title}
            </h2>
          </section>
        ))}
      </div>
    </div>
  );
}