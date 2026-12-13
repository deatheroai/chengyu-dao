import { describe, expect, it } from "vitest";
import { dropIndex } from "./drag";

describe("dropIndex", () => {
  const mids = [50, 150, 250, 350];
  it("stays put until the centre passes a neighbour's midpoint", () => {
    expect(dropIndex(mids, 1, 150)).toBe(1);
    expect(dropIndex(mids, 1, 249)).toBe(1);
    expect(dropIndex(mids, 1, 251)).toBe(2);
    expect(dropIndex(mids, 1, 49)).toBe(0);
  });
  it("goes as far as the ends", () => {
    expect(dropIndex(mids, 0, 999)).toBe(3);
    expect(dropIndex(mids, 3, -999)).toBe(0);
  });
});
