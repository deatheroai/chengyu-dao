import { describe, expect, it } from "vitest";
import {
  GENERIC_WRONG_LINE,
  chunkGaps,
  chunkSentenceText,
  chunkSolved,
  shuffleOrder,
  stampFor,
  startChunks,
  startTray,
  storyGaps,
  storySolved,
  wrongLine,
} from "./order";
import { acceptedOrders, chunkSentences, getStory, stories } from "./stories";

/** A seeded random source, so shuffles are repeatable. */
function seeded(seed: number): () => number {
  let x = seed;
  return () => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return x / 2147483648;
  };
}

const kitten = getStory("hurt-kitten")!;
const curry = chunkSentences.find((s) => s.id === "curry-puff")!;

describe("shuffleOrder", () => {
  it("is a permutation that keeps locked items in place", () => {
    for (let seed = 1; seed < 50; seed++) {
      const o = shuffleOrder(6, { locked: [0, 3], rand: seeded(seed) });
      expect([...o].sort()).toEqual([0, 1, 2, 3, 4, 5]);
      expect(o[0]).toBe(0);
      expect(o[3]).toBe(3);
    }
  });

  it("avoids the given orders whenever another order exists", () => {
    // Two free items: only one other order exists.
    const always0 = () => 0;
    expect(shuffleOrder(3, { locked: [0], avoid: [[0, 1, 2]], rand: always0 })).toEqual([
      0, 2, 1,
    ]);
    // Nothing free: no choice.
    expect(shuffleOrder(1, { avoid: [[0]] })).toEqual([0]);
  });
});

describe("startTray", () => {
  for (const story of stories) {
    it(`${story.id}: never starts solved, first panel locked on level 1–2`, () => {
      for (let seed = 1; seed < 100; seed++) {
        const o = startTray(story, { rand: seeded(seed) });
        expect(storySolved(story, o)).toBe(false);
        if (story.level < 3) expect(o[0]).toBe(0);
      }
    });
  }

  it("is not the same as last time", () => {
    for (let seed = 1; seed < 100; seed++) {
      const previous = startTray(kitten, { rand: seeded(seed) });
      const next = startTray(kitten, { previous, rand: seeded(seed) });
      expect(next).not.toEqual(previous);
    }
  });
});

describe("startChunks", () => {
  for (const s of chunkSentences) {
    it(`${s.id}: never starts as an accepted order`, () => {
      for (let seed = 1; seed < 100; seed++) {
        expect(chunkSolved(s, startChunks(s, { rand: seeded(seed) }))).toBe(false);
      }
    });
  }
});

describe("storyGaps", () => {
  it("marks each neighbouring pair right, wrong or empty", () => {
    expect(storyGaps(kitten, [0, 1, 2, 3])).toEqual(["right", "right", "right"]);
    expect(storyGaps(kitten, [0, 2, 1, 3])).toEqual(["wrong", "wrong", "wrong"]);
    expect(storyGaps(kitten, [0, 1, 3, 2])).toEqual(["right", "wrong", "wrong"]);
    expect(storyGaps(kitten, [0, null, 2, 3])).toEqual(["empty", "empty", "right"]);
  });

  it("gives credit for a right pair in the wrong place", () => {
    // 1 then 2 is right even though neither is in its own slot.
    expect(storyGaps(kitten, [0, 3, 1, 2])).toEqual(["wrong", "wrong", "right"]);
  });
});

describe("storySolved", () => {
  it("needs every slot filled in the right order", () => {
    expect(storySolved(kitten, [0, 1, 2, 3])).toBe(true);
    expect(storySolved(kitten, [0, 1, 3, 2])).toBe(false);
    expect(storySolved(kitten, [0, 1, 2, null])).toBe(false);
  });
});

describe("chunks", () => {
  it("accept every natural order", () => {
    for (const o of acceptedOrders(curry)) expect(chunkSolved(curry, o)).toBe(true);
    expect(chunkSolved(curry, [0, 1, 3, 2, 4])).toBe(false);
  });

  it("count a pair right if it's right in any accepted order", () => {
    // 小明 → 放学后 is right in 小明放学后在巴刹…
    expect(chunkGaps(curry, [1, 0, 2, 4, 3])).toEqual(["right", "right", "wrong", "wrong"]);
  });

  it("read as a sentence with blanks for empty slots", () => {
    expect(chunkSentenceText(curry, [0, 1, 2, 3, 4])).toBe("放学后小明在巴刹买了一包咖喱角。");
    expect(chunkSentenceText(curry, [0, null, 2, 3, 4])).toBe("放学后＿在巴刹买了一包咖喱角。");
  });
});

describe("wrongLine", () => {
  it("uses the story's own line for that pair, else the generic one", () => {
    expect(wrongLine(kitten, 3, 2)).toContain("医院");
    expect(wrongLine(kitten, 1, 3)).toBe(GENERIC_WRONG_LINE);
  });
});

describe("stampFor", () => {
  it("gives 优 for the first check, 良 for 2–3, then 加油", () => {
    expect(stampFor(1)).toBe("优");
    expect(stampFor(2)).toBe("良");
    expect(stampFor(3)).toBe("良");
    expect(stampFor(4)).toBe("加油");
    expect(stampFor(9)).toBe("加油");
  });
});
