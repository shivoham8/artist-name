// Pure show-date utilities using UTC calendar parsing and Intl.DateTimeFormat
// Sources:
// - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/UTC
// - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat
import type { Show } from "@/types/artist";

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface PartitionedShows {
  nextShow: Show | null;
  upcoming: Show[];
  past: Show[];
}

export function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

function resolveReferenceIsoDate(referenceDate: Date | string): string {
  if (typeof referenceDate === "string") {
    if (!isValidIsoDate(referenceDate)) {
      throw new RangeError(`Invalid reference date: "${referenceDate}"`);
    }
    return referenceDate;
  }

  if (Number.isNaN(referenceDate.getTime())) {
    throw new RangeError("Invalid Date instance passed as referenceDate");
  }

  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, "0");
  const day = String(referenceDate.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function partitionShows(
  shows: readonly Show[],
  referenceDate: Date | string = new Date()
): PartitionedShows {
  const todayIso = resolveReferenceIsoDate(referenceDate);

  const upcoming: Show[] = [];
  const past: Show[] = [];

  for (const show of shows) {
    if (!isValidIsoDate(show.date)) continue;

    if (show.date >= todayIso) {
      upcoming.push(show);
    } else {
      past.push(show);
    }
  }

  // Upcoming: soonest first (ascending); Past: most recent first (descending)
  upcoming.sort((a, b) => a.date.localeCompare(b.date));
  past.sort((a, b) => b.date.localeCompare(a.date));

  return {
    nextShow: upcoming[0] ?? null,
    upcoming,
    past,
  };
}

export function formatShowDate(isoDate: string): string {
  if (!isValidIsoDate(isoDate)) return "TBA";

  const [year, month, day] = isoDate.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(utcDate)
    .toUpperCase();
}