import { describe, expect, it } from "vitest";
import { emptyProgress, withStory } from "./progress";
import { WARMUPS, levelCounts, pickStory, pickWarmups } from "./session";
import { activeStories, chunkSentences, stories } from "./stories";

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

describe("picking by progress", () => {
  const at = (n: number) => ({ at: n, firstTry: true });

  it("never repeats a story she got right while another is left", () => {
    let progress = emptyProgress();
    const seen: string[] = [];
    const count = activeStories().filter((s) => s.level === 2).length;
    for (let i = 0; i < count; i++) {
      const s = pickStory(2, { progress, lastId: seen.at(-1), rand: () => 0 });
      expect(seen).not.toContain(s.id);
      seen.push(s.id);
      progress = withStory(progress, s.id, "优", i);
    }
    expect(seen).toHaveLength(count);
    // Retired stories never come up.
    for (const id of seen) expect(stories.find((s) => s.id === id)!.retired).toBeFalsy();
  });

  it("brings back a story she found hard before one she got first time, oldest first after that", () => {
    const all = activeStories().filter((s) => s.level === 2);
    const [a, b, c] = all;
    // Everything done first time, a long time ago…
    let p = all.reduce((acc, s, i) => withStory(acc, s.id, "优", 100 + i), emptyProgress());
    // …then a first (oldest), b found hard, c recent.
    p = withStory(p, a.id, "优", 1);
    p = withStory(p, b.id, "加油", 2);
    p = withStory(p, c.id, "优", 300);
    expect(pickStory(2, { progress: p, rand: () => 0.9 }).id).toBe(b.id);
    p = withStory(p, b.id, "优", 4);
    expect(pickStory(2, { progress: p }).id).toBe(a.id);
    // …but not the one she just did: then the next oldest.
    expect(pickStory(2, { progress: p, lastId: a.id }).id).toBe(b.id);
  });

  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: every warm-up comes up before any comes back`, () => {
      const all = chunkSentences.filter((s) => s.level === level);
      let progress = emptyProgress();
      let recent: string[] = [];
      const done = new Set<string>();
      let t = 0;
      while (done.size < all.length) {
        const w = pickWarmups(level, { progress, recent, rand: () => 0.5 });
        const fresh = w.filter((s) => !done.has(s.id));
        expect(fresh.length).toBe(Math.min(w.length, all.length - done.size));
        for (const s of w) {
          done.add(s.id);
          progress = { ...progress, warmups: { ...progress.warmups, [s.id]: at(++t) } };
        }
        recent = w.map((s) => s.id);
      }
    });
  }

  it("counts what she has done at a level", () => {
    const s = activeStories().find((x) => x.level === 3)!;
    const c = levelCounts(3, withStory(emptyProgress(), s.id, "良"));
    expect(c.stories).toBe(1);
    expect(c.storiesOf).toBe(activeStories().filter((x) => x.level === 3).length);
    expect(c.sentences).toBe(0);
  });
});
