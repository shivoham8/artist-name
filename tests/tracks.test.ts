// Vitest unit test suite for real-time track search & category filtering
// Source: https://vitest.dev/api/
import { artistReleases } from "@/data/artist";
import { tracks as catalogTracks } from "@/data/tracks";
import { extractYouTubeId } from "@/lib/youtube";
import { describe, expect, it } from "vitest";
import {
  filterTracksByCategory,
  normalizeSearchText,
  searchTracks,
} from "@/lib/tracks";
import type { Track } from "@/types/artist";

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

  it("matches partial title prefixes in real time as the user types", () => {
    expect(searchTracks(SAMPLE_TRACKS, "wis").map((t) => t.id)).toEqual([
      "wishes",
    ]);
    expect(searchTracks(SAMPLE_TRACKS, "dem").map((t) => t.id)).toEqual([
      "demo",
      "adb",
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

  it("matches tracks by producer name", () => {
    const result = searchTracks(SAMPLE_TRACKS, "rimi");
    expect(result.map((t) => t.id)).toEqual(["demo"]);
  });

  it("matches tracks by release year", () => {
    const result = searchTracks(SAMPLE_TRACKS, "2022");
    expect(result.map((t) => t.id)).toEqual(["adb"]);
  });

  it("matches multi-word queries spanning different metadata fields", () => {
    expect(
      searchTracks(SAMPLE_TRACKS, "homeboyz arkonic").map((t) => t.id)
    ).toEqual(["aansoo"]);
    expect(searchTracks(SAMPLE_TRACKS, "bhagat 2024").map((t) => t.id)).toEqual(
      ["7-city-saga"]
    );
  });

  it("ranks direct title matches ahead of project-only matches", () => {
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