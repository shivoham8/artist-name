export interface SocialLink {
  label: string;
  href: string;
}

export interface ArtistProfile {
  name: string;
  tagline: string;
  origin: string;
  label?: string;
  bookingEmail?: string;
  heroImage?: {
    src: string;
    alt: string;
  };
  socials: SocialLink[];
}

export type TrackType =
  | "single"
  | "ep-track"
  | "album-track"
  | "freestyle"
  | "feature";

export interface Track {
  id: string;
  trackNumber: string;
  title: string;
  projectTitle?: string;
  releaseYear: number;
  type: TrackType;
  featuring?: string[];
  producer?: string;
  duration?: string;
  viewCount?: number;
  youtubeUrl: string;
}

export type ShowStatus = "on-sale" | "sold-out" | "free" | "announced";

export interface Show {
  id: string;
  /** ISO calendar date in YYYY-MM-DD format (e.g., "2026-12-31") */
  date: string;
  venue: string;
  city: string;
  country?: string;
  title?: string;
  status: ShowStatus;
  ticketUrl?: string;
}

export interface Project {
  id: string;
  title: string;
  format: "album" | "ep" | "mixtape" | "single";
  releaseWindow: string;
  description: string;
  preSaveUrl?: string;
}

export interface Era {
  id: string;
  period: string;
  title: string;
  summary: string;
  highlights: string[];
  credits?: string[];
}

export interface ArtistBio {
  headline: string;
  paragraphs: string[];
  crewCredits?: string[];
  producerCredits?: string[];
}