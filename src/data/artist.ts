import type { ArtistProfile, Project } from "@/types/artist";

export const artistProfile: ArtistProfile = {
  name: "RayoNix",
  tagline:
    "Shimla & Kotkhai hip-hop. Northside Mafia Ent. (NSM) / RayoNix Music. Alter ego: Bad Kaka.",
  origin: "Shimla · Kotkhai, Himachal Pradesh",
  label: "Northside Mafia Ent. (NSM) · RayoNix Music",
  bookingEmail: "fearlessrecords007@gmail.com",
  heroImage: {
    src: "/images/hero-rayonix.jpg",
    alt: "RayoNix monochrome side-profile portrait against concrete",
  },
  socials: [
    {
      label: "Spotify",
      href: "https://open.spotify.com/artist/1YO6eDnuKXytmtDVIrQ5Ux",
    },
    {
      label: "YouTube",
      href: "https://youtube.com/@rayonixmusic",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/ogg_rayonix",
    },
  ],
};

export const artistReleases: Project[] = [
  {
    id: "rayonix-ke-raag-vol-2",
    title: "RayoNix Ke Raag, Vol. 2",
    format: "ep",
    releaseWindow: "2026",
    description: "RayoNix Music",
  },
  {
    id: "nsm-mixtape-vol-1",
    title: "NSM MIXTAPE, Vol. 1",
    format: "mixtape",
    releaseWindow: "2026",
    description: "Northside Mafia Ent.",
  },
  {
    id: "usa-boiz",
    title: "USA Boiz",
    format: "ep",
    releaseWindow: "2025",
    description: "Northside Mafia Ent.",
  },
  {
    id: "rayonix-ke-raag",
    title: "RayoNix Ke Raag",
    format: "ep",
    releaseWindow: "2022",
    description: "Northside Mafia Ent.",
  },
  {
    id: "one-direction",
    title: "One Direction",
    format: "ep",
    releaseWindow: "ARCHIVE",
    description: "RayoNix Music",
  },
];

export const notableTracks = [
  "A.D.B",
  "Boogie Man",
  "Jung",
  "Mr. India",
  "G Certified",
  "Capital Criminal",
  "Dooriyan",
  "Wishes",
  "Most Wanted Double B's (feat. Official Bhagat & Trappy 808)",
  "DEMO (feat. Bad Kaka)",
] as const;

export const pressPhotos = [
  {
    src: "/images/archive-phone.jpg",
    alt: "RayoNix black-and-white flash portrait on phone",
  },
  {
    src: "/images/archive-night.jpg",
    alt: "RayoNix full-body night street flash photograph",
  },
] as const;