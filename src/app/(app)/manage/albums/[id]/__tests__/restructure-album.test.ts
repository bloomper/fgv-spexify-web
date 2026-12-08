import { describe, expect, it } from "vitest";
import { canSplit } from "../restructure-album.client";

describe("canSplit", () => {
  it("needs at least one track to move and at least one to stay", () => {
    expect(canSplit(0, 5)).toBe(false);
    expect(canSplit(1, 5)).toBe(true);
    expect(canSplit(4, 5)).toBe(true);
    expect(canSplit(5, 5)).toBe(false);
  });
});
