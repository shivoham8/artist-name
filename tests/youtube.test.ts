// Vitest unit test suite
// Source: https://vitest.dev/api/
import { describe, expect, it } from "vitest";
import {
  extractYouTubeId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  isValidYouTubeId,
} from "@/lib/youtube";

const SAMPLE_ID = "dQw4w9WgXcQ";

describe("extractYouTubeId", () => {
  it("extracts ID from a standard watch URL", () => {
    const url = `https://www.youtube.com/watch?v=${SAMPLE_ID}`;
    expect(extractYouTubeId(url)).toBe(SAMPLE_ID);
  });

  it("extracts ID from a watch URL with tracking and timestamp params", () => {
    const url = `https://www.youtube.com/watch?v=${SAMPLE_ID}&si=abc123&t=42s`;
    expect(extractYouTubeId(url)).toBe(SAMPLE_ID);
  });

  it("extracts ID from a mobile youtube.com URL", () => {
    const url = `https://m.youtube.com/watch?v=${SAMPLE_ID}`;
    expect(extractYouTubeId(url)).toBe(SAMPLE_ID);
  });

  it("extracts ID from a shortened youtu.be URL", () => {
    const url = `https://youtu.be/${SAMPLE_ID}?si=sharetoken`;
    expect(extractYouTubeId(url)).toBe(SAMPLE_ID);
  });

  it("extracts ID from a YouTube Shorts URL", () => {
    const url = `https://www.youtube.com/shorts/${SAMPLE_ID}?feature=share`;
    expect(extractYouTubeId(url)).toBe(SAMPLE_ID);
  });

  it("extracts ID from an embed or youtube-nocookie URL", () => {
    expect(extractYouTubeId(`https://www.youtube.com/embed/${SAMPLE_ID}`)).toBe(
      SAMPLE_ID
    );
    expect(
      extractYouTubeId(`https://www.youtube-nocookie.com/embed/${SAMPLE_ID}`)
    ).toBe(SAMPLE_ID);
  });

  it("trims surrounding whitespace on valid URLs", () => {
    expect(extractYouTubeId(`  https://youtu.be/${SAMPLE_ID}  `)).toBe(
      SAMPLE_ID
    );
  });

  it("rejects spoofed non-YouTube domains containing a valid-looking ID", () => {
    expect(extractYouTubeId(`https://evil.com/watch?v=${SAMPLE_ID}`)).toBeNull();
    expect(
      extractYouTubeId(`https://evil.com/youtube.com/watch?v=${SAMPLE_ID}`)
    ).toBeNull();
    expect(
      extractYouTubeId(`https://notyoutube.com/watch?v=${SAMPLE_ID}`)
    ).toBeNull();
  });

  it("rejects unsafe protocols like javascript:", () => {
    expect(
      extractYouTubeId(`javascript:alert(1)//youtu.be/${SAMPLE_ID}`)
    ).toBeNull();
  });

  it("rejects malformed URLs, empty strings, and wrong-length IDs", () => {
    expect(extractYouTubeId("")).toBeNull();
    expect(extractYouTubeId("not-a-url")).toBeNull();
    expect(extractYouTubeId("https://youtu.be/short123")).toBeNull();
    expect(extractYouTubeId("https://youtu.be/waytoolong12345")).toBeNull();
  });
});

describe("isValidYouTubeId", () => {
  it("accepts strictly 11-character alphanumeric, dash, or underscore IDs", () => {
    expect(isValidYouTubeId("AbC_12-xyZ9")).toBe(true);
  });

  it("rejects IDs with invalid characters or lengths", () => {
    expect(isValidYouTubeId("too-short")).toBe(false);
    expect(isValidYouTubeId("dQw4w9WgXcQ/../../etc")).toBe(false);
  });
});

describe("getYouTubeThumbnailUrl", () => {
  it("builds an hqdefault thumbnail URL for a valid ID", () => {
    expect(getYouTubeThumbnailUrl(SAMPLE_ID)).toBe(
      `https://i.ytimg.com/vi/${SAMPLE_ID}/hqdefault.jpg`
    );
  });

  it("returns null for an invalid ID", () => {
    expect(getYouTubeThumbnailUrl("../bad")).toBeNull();
  });
});

describe("getYouTubeEmbedUrl", () => {
  it("builds a privacy-enhanced youtube-nocookie embed URL with autoplay", () => {
    expect(getYouTubeEmbedUrl(SAMPLE_ID)).toBe(
      `https://www.youtube-nocookie.com/embed/${SAMPLE_ID}?autoplay=1&rel=0`
    );
  });

  it("returns null for an invalid ID", () => {
    expect(getYouTubeEmbedUrl("invalid")).toBeNull();
  });
});