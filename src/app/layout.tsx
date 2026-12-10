// Root layout with self-hosted Google Fonts: UnifrakturMaguntia (Gothic seal),
// Barlow Condensed (poster display), and Barlow (body UI)
// Sources:
// - https://nextjs.org/docs/app/getting-started/fonts
// - https://nextjs.org/docs/app/api-reference/functions/generate-viewport
import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed, UnifrakturMaguntia } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { artistProfile, artistReleases } from "@/data/artist";
import { tracks } from "@/data/tracks";
import "./globals.css";

const unifraktur = UnifrakturMaguntia({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-gothic",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-display",
});

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: `${artistProfile.name} — Northside Mafia Ent.`,
  description: artistProfile.tagline,
};

export const viewport: Viewport = {
  themeColor: "#17171b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const spotifyUrl = artistProfile.socials.find(
    (s) => s.label === "Spotify",
  )?.href;

  return (
    <html
      lang="en"
      className={`${unifraktur.variable} ${barlowCondensed.variable} ${barlow.variable} antialiased`}
    >
      <body
        id="top"
        className="relative flex min-h-dvh flex-col bg-canvas text-ink selection:bg-crimson selection:text-ink"
      >
        {/* Subtle static 35mm analog grain */}
        <div
          aria-hidden="true"
          className="film-grain pointer-events-none fixed inset-0 z-50 opacity-[0.035]"
        />

        <Navbar
          artistName={artistProfile.name}
          tracks={tracks}
          projects={artistReleases}
        />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <Footer
          artistName={artistProfile.name}
          labelName={artistProfile.label}
          bookingEmail={artistProfile.bookingEmail}
          socials={artistProfile.socials}
        />
      </body>
    </html>
  );
}
