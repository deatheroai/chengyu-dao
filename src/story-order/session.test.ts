import { describe, expect, it } from "vitest";
import { WARMUPS, pickStory, pickWarmups } from "./session";

const seeds = [0, 0.2, 0.4, 0.6, 0.8, 0.99];

describe("pickWarmups", () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: ${WARMUPS} different sentences at that level`, () => {
      for (const r of seeds) {
        const w = pickWarmups(level, { rand: () => r });
        expect(w).toHaveLength(WARMUPS);
        expect(new Set(w.map((s) => s.id)).size).toBe(WARMUPS);
        for (const s of w) expect(s.level).toBe(level);
      }
    });
  }

  it("includes a 时间–人物–地点–事情 sentence where the level has one", () => {
    for (const r of seeds) {
      expect(pickWarmups(1, { rand: () => r }).some((s) => s.roles)).toBe(true);
      expect(pickWarmups(2, { rand: () => r }).some((s) => s.roles)).toBe(true);
    }
  });

  it("avoids recent sentences", () => {
    const first = pickWarmups(2, { rand: () => 0 });
    const next = pickWarmups(2, { recent: first.map((s) => s.id), rand: () => 0 });
    for (const s of next) expect(first.map((f) => f.id)).not.toContain(s.id);
  });
});

describe("pickStory", () => {
  it("picks at the level, not the last one", () => {
    for (const level of [1, 2, 3] as const) {
      for (const r of seeds) {
        const s = pickStory(level, { rand: () => r });
        expect(s.level).toBe(level);
        expect(pickStory(level, { lastId: s.id, rand: () => r }).id).not.toBe(s.id);
      }
    }
  });
});
