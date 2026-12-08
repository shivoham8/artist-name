// Vitest unit test suite for show date partitioning and formatting
// Source: https://vitest.dev/api/
import { describe, expect, it } from "vitest";
import type { Show } from "@/types/artist";
import {
  formatShowDate,
  isValidIsoDate,
  partitionShows,
} from "@/lib/shows";

const sampleShows: Show[] = [
  {
    id: "show-late-future",
    date: "2027-02-14",
    venue: "Venue C",
    city: "City C",
    status: "announced",
  },
  {
    id: "show-old-past",
    date: "2025-11-01",
    venue: "Venue A",
    city: "City A",
    status: "sold-out",
  },
  {
    id: "show-soon-future",
    date: "2026-12-20",
    venue: "Venue B",
    city: "City B",
    status: "on-sale",
  },
  {
    id: "show-recent-past",
    date: "2026-11-15",
    venue: "Venue D",
    city: "City D",
    status: "sold-out",
  },
];

describe("isValidIsoDate", () => {
  it("accepts real calendar dates in YYYY-MM-DD format", () => {
    expect(isValidIsoDate("2026-12-08")).toBe(true);
    expect(isValidIsoDate("2024-02-29")).toBe(true); // leap year
  });

  it("rejects impossible calendar dates", () => {
    expect(isValidIsoDate("2026-02-29")).toBe(false); // non-leap year
    expect(isValidIsoDate("2026-04-31")).toBe(false);
    expect(isValidIsoDate("2026-13-01")).toBe(false);
  });

  it("rejects non-ISO formats and empty strings", () => {
    expect(isValidIsoDate("")).toBe(false);
    expect(isValidIsoDate("08-12-2026")).toBe(false);
    expect(isValidIsoDate("2026/12/08")).toBe(false);
    expect(isValidIsoDate("not-a-date")).toBe(false);
  });
});

describe("partitionShows", () => {
  it("splits upcoming and past shows relative to the reference date", () => {
    const result = partitionShows(sampleShows, "2026-12-08");

    expect(result.upcoming.map((s) => s.id)).toEqual([
      "show-soon-future",
      "show-late-future",
    ]);
    expect(result.past.map((s) => s.id)).toEqual([
      "show-recent-past",
      "show-old-past",
    ]);
  });

  it("picks the earliest upcoming show as nextShow", () => {
    const result = partitionShows(sampleShows, "2026-12-08");
    expect(result.nextShow?.id).toBe("show-soon-future");
  });

  it("treats a show happening today as upcoming and selects it as nextShow", () => {
    const todayShow: Show = {
      id: "show-today",
      date: "2026-12-08",
      venue: "Tonight Venue",
      city: "City T",
      status: "on-sale",
    };

    const result = partitionShows([...sampleShows, todayShow], "2026-12-08");

    expect(result.nextShow?.id).toBe("show-today");
    expect(result.upcoming[0].id).toBe("show-today");
    expect(result.past.some((s) => s.id === "show-today")).toBe(false);
  });

  it("returns nextShow as null when all shows are in the past", () => {
    const result = partitionShows(sampleShows, "2028-01-01");

    expect(result.nextShow).toBeNull();
    expect(result.upcoming).toEqual([]);
    expect(result.past).toHaveLength(4);
  });

  it("handles an empty shows list cleanly", () => {
    const result = partitionShows([], "2026-12-08");

    expect(result.nextShow).toBeNull();
    expect(result.upcoming).toEqual([]);
    expect(result.past).toEqual([]);
  });

  it("does not mutate the original input array", () => {
    const originalOrder = sampleShows.map((s) => s.id);
    partitionShows(sampleShows, "2026-12-08");
    expect(sampleShows.map((s) => s.id)).toEqual(originalOrder);
  });

  it("ignores entries with malformed dates instead of crashing", () => {
    const malformedShow: Show = {
      id: "show-bad",
      date: "2026-02-30",
      venue: "Bad Venue",
      city: "City X",
      status: "announced",
    };

    const result = partitionShows([...sampleShows, malformedShow], "2026-12-08");

    expect(result.upcoming.some((s) => s.id === "show-bad")).toBe(false);
    expect(result.past.some((s) => s.id === "show-bad")).toBe(false);
  });

  it("accepts a JavaScript Date instance as the reference date", () => {
    const dec8 = new Date(2026, 11, 8); // Month is 0-indexed (11 = December)
    const result = partitionShows(sampleShows, dec8);

    expect(result.nextShow?.id).toBe("show-soon-future");
    expect(result.past).toHaveLength(2);
  });
});

describe("formatShowDate", () => {
  it("formats a valid ISO date as an uppercase editorial string", () => {
    expect(formatShowDate("2026-12-08")).toBe("DEC 08, 2026");
    expect(formatShowDate("2027-01-05")).toBe("JAN 05, 2027");
  });

  it("returns TBA for invalid date strings", () => {
    expect(formatShowDate("invalid")).toBe("TBA");
    expect(formatShowDate("2026-02-30")).toBe("TBA");
  });
});