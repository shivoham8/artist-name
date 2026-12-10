// Vitest unit test suite for real-time track & album search
// Source: https://vitest.dev/api/
import { describe, expect, it } from "vitest";
import { artistReleases } from "@/data/artist";
import { tracks as catalogTracks } from "@/data/tracks";
import {
  filterTracksByCategory,
  normalizeSearchText,
  searchProjects,
  searchTracks,
} from "@/lib/tracks";
import { extractYouTubeId } from "@/lib/youtube";
import type { Project, Track } from "@/types/artist";

const SAMPLE_PROJECTS: Project[] = [
  {
    id: "rayonix-ke-raag-vol-2",
    title: "RayoNix Ke Raag, Vol. 2",
    format: "ep",
    releaseWindow: "2026",
    description: "Northside Mafia Ent. · Prod. Rimi Maxx",
  },
  {
    id: "usa-boiz",
    title: "USA Boiz",
    format: "ep",
    releaseWindow: "2025",
    description: "RayoNix Music",
  },
  {
    id: "homeboyz",
    title: "HOMEBOYZ",
    format: "album",
    releaseWindow: "2023",
    description: "10 Tracks · Prod. Arkonic",
  },
];

const SAMPLE_TRACKS: Track[] = [
  {
    id: "demo",
    trackNumber: "01",
    title: "DEMO",
    projectTitle: "RayoNix Ke Raag, Vol. 2",
    releaseYear: 2026,
    type: "ep-track",
    featuring: ["Bad Kaka"],
    producer: "Rimi Maxx",
    duration: "3:26",
    youtubeUrl: "https://www.youtube.com/watch?v=NvPYWZmeX28",
  },
  {
    id: "most-wanted-double-bs",
    trackNumber: "02",
    title: "Most Wanted Double B's",
    releaseYear: 2026,
    type: "feature",
    featuring: ["Official Bhagat"],
    producer: "Trappy 808",
    duration: "2:44",
    youtubeUrl: "https://www.youtube.com/watch?v=PDoKzQOdE0Y",
  },
  {
    id: "rakaan",
    trackNumber: "03",
    title: "Rakaan",
    projectTitle: "USA Boiz",
    releaseYear: 2025,
    type: "ep-track",
    featuring: ["X Deol"],
    duration: "2:29",
    youtubeUrl: "https://www.youtube.com/watch?v=tP_21_nJShg",
  },
  {
    id: "usa-boiz",
    trackNumber: "04",
    title: "U.S.A - BOIZ",
    projectTitle: "USA Boiz",
    releaseYear: 2025,
    type: "ep-track",
    duration: "3:17",
    youtubeUrl: "https://www.youtube.com/watch?v=IS1DwKYFqU8",
  },
  {
    id: "7-city-saga",
    trackNumber: "05",
    title: "7- CITY SAGA",
    releaseYear: 2024,
    type: "feature",
    featuring: ["Official Bhagat", "Bandzo3rd"],
    producer: "Heckle",
    duration: "4:18",
    youtubeUrl: "https://www.youtube.com/watch?v=U4LKktu1qXA",
  },
  {
    id: "aansoo",
    trackNumber: "06",
    title: "Aansoo",
    projectTitle: "HOMEBOYZ",
    releaseYear: 2023,
    type: "album-track",
    producer: "Arkonic",
    duration: "3:26",
    youtubeUrl: "https://www.youtube.com/watch?v=L27WbNidsOU",
  },
  {
    id: "wishes",
    trackNumber: "07",
    title: "Wishes",
    releaseYear: 2023,
    type: "single",
    producer: "Arkonic",
    duration: "3:27",
    youtubeUrl: "https://www.youtube.com/watch?v=36bQWk3-9vw",
  },
  {
    id: "adb",
    trackNumber: "08",
    title: "A.D.B",
    projectTitle: "RayoNix Ke Raag",
    releaseYear: 2022,
    type: "ep-track",
    producer: "Arkonic & Dirty Demon",
    duration: "4:17",
    youtubeUrl: "https://www.youtube.com/watch?v=9VXAEjNr0Rk",
  },
  {
    id: "vaardaat",
    trackNumber: "09",
    title: "VAARDAAT",
    projectTitle: "NSM MIXTAPE, Vol. 1",
    releaseYear: 2020,
    type: "single",
    featuring: ["Ashu DhimaaN", "Sanyasi", "Milli Peace"],
    producer: "Tekapone Beats",
    duration: "5:32",
    youtubeUrl: "https://www.youtube.com/watch?v=9w0S9o49IVQ",
  },
];

describe("normalizeSearchText", () => {
  it("normalizes case, dots, apostrophes, and punctuation separators", () => {
    expect(normalizeSearchText("U.S.A - BOIZ")).toBe("usa boiz");
    expect(normalizeSearchText("A.D.B")).toBe("adb");
    expect(normalizeSearchText("Most Wanted Double B's")).toBe(
      "most wanted double bs"
    );
    expect(normalizeSearchText("  7- CITY SAGA  ")).toBe("7 city saga");
  });
});

describe("searchTracks", () => {
  it("returns all tracks in original order without mutating input when query is empty", () => {
    const original = [...SAMPLE_TRACKS];
    const result = searchTracks(SAMPLE_TRACKS, "   ");

    expect(result).toEqual(original);
    expect(result).not.toBe(SAMPLE_TRACKS);
  });

  it("matches partial song titles in real time without leaking producer matches", () => {
    expect(searchTracks(SAMPLE_TRACKS, "dem").map((t) => t.id)).toEqual([
      "demo",
    ]);
    expect(searchTracks(SAMPLE_TRACKS, "wis").map((t) => t.id)).toEqual([
      "wishes",
    ]);
  });

  it("matches stylized punctuated titles even when typed without punctuation", () => {
    expect(searchTracks(SAMPLE_TRACKS, "adb").map((t) => t.id)).toEqual([
      "adb",
    ]);
    expect(searchTracks(SAMPLE_TRACKS, "7 city").map((t) => t.id)).toEqual([
      "7-city-saga",
    ]);
    expect(searchTracks(SAMPLE_TRACKS, "double bs").map((t) => t.id)).toEqual([
      "most-wanted-double-bs",
    ]);
  });

  it("matches tracks by album, EP, or mixtape title", () => {
    expect(searchTracks(SAMPLE_TRACKS, "homeboyz").map((t) => t.id)).toEqual([
      "aansoo",
    ]);
    expect(searchTracks(SAMPLE_TRACKS, "nsm mixtape").map((t) => t.id)).toEqual(
      ["vaardaat"]
    );
  });

  it("matches tracks by featuring artist", () => {
    const result = searchTracks(SAMPLE_TRACKS, "bhagat");
    expect(result.map((t) => t.id)).toEqual([
      "most-wanted-double-bs",
      "7-city-saga",
    ]);
  });

  it("does NOT match tracks by producer name", () => {
    expect(searchTracks(SAMPLE_TRACKS, "rimi")).toEqual([]);
    expect(searchTracks(SAMPLE_TRACKS, "arkonic")).toEqual([]);
    expect(searchTracks(SAMPLE_TRACKS, "dirty demon")).toEqual([]);
    expect(searchTracks(SAMPLE_TRACKS, "trappy 808")).toEqual([]);
  });

  it("matches tracks by release year without falsely matching single digits against years", () => {
    expect(searchTracks(SAMPLE_TRACKS, "2022").map((t) => t.id)).toEqual([
      "adb",
    ]);
    expect(searchTracks(SAMPLE_TRACKS, "2026").map((t) => t.id)).toEqual([
      "demo",
      "most-wanted-double-bs",
    ]);
    // Single digit "2" should match "Vol. 2", NOT every 2020–2026 year
    expect(searchTracks(SAMPLE_TRACKS, "2").map((t) => t.id)).toEqual(["demo"]);
  });

  it("matches multi-word queries across title, album, featuring artist, and year", () => {
    expect(searchTracks(SAMPLE_TRACKS, "bhagat 2024").map((t) => t.id)).toEqual(
      ["7-city-saga"]
    );
    expect(
      searchTracks(SAMPLE_TRACKS, "homeboyz 2023").map((t) => t.id)
    ).toEqual(["aansoo"]);
  });

  it("ranks direct title matches ahead of album-only matches", () => {
    const result = searchTracks(SAMPLE_TRACKS, "usa");
    expect(result.map((t) => t.id)).toEqual(["usa-boiz", "rakaan"]);
  });

  it("returns no results for punctuation-only queries", () => {
    expect(searchTracks(SAMPLE_TRACKS, "???")).toEqual([]);
    expect(searchTracks(SAMPLE_TRACKS, "...---")).toEqual([]);
  });

  it("safely handles regex metacharacters, XSS payloads, and oversized strings", () => {
    expect(searchTracks(SAMPLE_TRACKS, "(.*)+$[\\]")).toEqual([]);
    expect(searchTracks(SAMPLE_TRACKS, "<script>alert(1)</script>")).toEqual(
      []
    );
    expect(searchTracks(SAMPLE_TRACKS, "a".repeat(5000))).toEqual([]);
  });
});

describe("searchProjects", () => {
  it("returns empty array when query is empty", () => {
    expect(searchProjects(SAMPLE_PROJECTS, "   ")).toEqual([]);
  });

  it("matches albums, EPs, and mixtapes by title or release year only (not description/producer)", () => {
    expect(searchProjects(SAMPLE_PROJECTS, "homeboyz").map((p) => p.id)).toEqual(
      ["homeboyz"]
    );
    expect(searchProjects(SAMPLE_PROJECTS, "2025").map((p) => p.id)).toEqual([
      "usa-boiz",
    ]);
    expect(searchProjects(SAMPLE_PROJECTS, "arkonic")).toEqual([]);
    expect(searchProjects(SAMPLE_PROJECTS, "rimi")).toEqual([]);
  });
});

describe("filterTracksByCategory", () => {
  it("returns all tracks for the 'all' tab", () => {
    expect(filterTracksByCategory(SAMPLE_TRACKS, "all")).toHaveLength(
      SAMPLE_TRACKS.length
    );
  });

  it("filters singles and features accurately", () => {
    expect(
      filterTracksByCategory(SAMPLE_TRACKS, "single").map((t) => t.id)
    ).toEqual(["wishes", "vaardaat"]);
    expect(
      filterTracksByCategory(SAMPLE_TRACKS, "feature").map((t) => t.id)
    ).toEqual(["most-wanted-double-bs", "7-city-saga"]);
  });

  it("includes mixtape-linked singles inside the 'project' tab and filters by projectTitle", () => {
    expect(
      filterTracksByCategory(
        SAMPLE_TRACKS,
        "project",
        "NSM MIXTAPE, Vol. 1"
      ).map((t) => t.id)
    ).toEqual(["vaardaat"]);

    expect(
      filterTracksByCategory(SAMPLE_TRACKS, "project", "USA Boiz").map(
        (t) => t.id
      )
    ).toEqual(["rakaan", "usa-boiz"]);
  });
});

describe("catalog data integrity", () => {
  it("gives every catalog track a unique id and a unique valid YouTube video id", () => {
    const ids = new Set<string>();
    const videoIds = new Set<string>();

    expect(catalogTracks).toHaveLength(37);

    for (const track of catalogTracks) {
      expect(ids.has(track.id)).toBe(false);
      ids.add(track.id);

      const videoId = extractYouTubeId(track.youtubeUrl);
      expect(videoId).not.toBeNull();
      expect(videoIds.has(videoId!)).toBe(false);
      videoIds.add(videoId!);
    }
  });

  it("links every track projectTitle to an existing release in artistReleases", () => {
    const validProjects = new Set(artistReleases.map((p) => p.title));

    for (const track of catalogTracks) {
      if (track.projectTitle) {
        expect(validProjects.has(track.projectTitle)).toBe(true);
      }
    }
  });

  it("ensures every album, EP, or mixtape card has at least one playable track", () => {
    for (const project of artistReleases) {
      const matches = filterTracksByCategory(
        catalogTracks,
        "project",
        project.title
      );
      expect(matches.length).toBeGreaterThan(0);
    }
  });
});