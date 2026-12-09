import { describe, expect, it } from "vitest";
import { audioOf, canSplit, type MergeCandidate, mergeRows } from "../restructure-album.client";

describe("canSplit", () => {
  it("needs at least one track to move and at least one to stay", () => {
    expect(canSplit(0, 5)).toBe(false);
    expect(canSplit(1, 5)).toBe(true);
    expect(canSplit(4, 5)).toBe(true);
    expect(canSplit(5, 5)).toBe(false);
  });
});

describe("audioOf", () => {
  it("tells entries of the discography from recordings", () => {
    expect(audioOf({ trackCount: 3, audioTrackCount: 0 })).toBe("none");
    expect(audioOf({ trackCount: 3, audioTrackCount: 1 })).toBe("some");
    expect(audioOf({ trackCount: 3, audioTrackCount: 3 })).toBe("all");
    expect(audioOf({ trackCount: 0, audioTrackCount: 0 })).toBe("all");
  });
});

describe("mergeRows", () => {
  const album = (id: string): MergeCandidate => ({
    id,
    title: `Album ${id}`,
    kind: { nameSv: "Studio", nameEn: "Studio" },
    published: false,
    trackCount: 1,
    audioTrackCount: 0,
  });

  it("keeps the chosen albums first, then the suggested ones, each once", () => {
    const rows = mergeRows([album("c")], [album("a"), album("b"), album("c")], new Set(["b"]));

    expect(rows.map((row) => row.id)).toEqual(["c", "b", "a"]);
  });

  it("shows the chosen albums when a search finds none of them", () => {
    expect(mergeRows([album("x")], [], new Set()).map((row) => row.id)).toEqual(["x"]);
  });
});
