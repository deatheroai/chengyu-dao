import { describe, expect, it } from "vitest";
import { dropIndex, nearestIndex } from "./drag";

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

describe("nearestIndex", () => {
  const boxes = [
    { left: 0, right: 100, top: 0, bottom: 40 },
    { left: 110, right: 200, top: 0, bottom: 40 },
    { left: 0, right: 80, top: 50, bottom: 90 },
  ];
  it("picks the box under the point", () => {
    expect(nearestIndex(boxes, 150, 20)).toBe(1);
    expect(nearestIndex(boxes, 40, 70)).toBe(2);
  });
  it("else the nearest centre", () => {
    expect(nearestIndex(boxes, 105, 20)).toBe(1);
    expect(nearestIndex(boxes, 300, 80)).toBe(1);
  });
});
