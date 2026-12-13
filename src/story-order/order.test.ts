import { describe, expect, it } from "vitest";
import {
  DIALOGUE_WRONG_LINE,
  GENERIC_WRONG_LINE,
  SAME_SPEAKER_LINE,
  chunkGaps,
  chunkSentenceText,
  chunkSolved,
  shuffleOrder,
  stampFor,
  startChunks,
  startOrder,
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
const baking = chunkSentences.find((s) => s.id === "baking")!;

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
    // ok is a preference: it falls back to just avoiding.
    expect(shuffleOrder(2, { avoid: [[0, 1]], ok: () => false })).toEqual([1, 0]);
    // Nothing free: no choice.
    expect(shuffleOrder(1, { avoid: [[0]] })).toEqual([0]);
  });
});

describe("startOrder", () => {
  for (const story of stories) {
    it(`${story.id}: always jumbled, at most one pair already right`, () => {
      for (let seed = 1; seed < 100; seed++) {
        const o = startOrder(story, { rand: seeded(seed) });
        expect([...o].sort()).toEqual([...story.panels.keys()]);
        expect(storySolved(story, o)).toBe(false);
        expect(storyGaps(story, o).filter((g) => g === "right").length).toBeLessThanOrEqual(1);
      }
    });
  }

  it("is not the same as last time", () => {
    for (let seed = 1; seed < 100; seed++) {
      const previous = startOrder(kitten, { rand: seeded(seed) });
      const next = startOrder(kitten, { previous, rand: seeded(seed) });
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
    for (const o of acceptedOrders(baking)) expect(chunkSolved(baking, o)).toBe(true);
    const kite = chunkSentences.find((s) => s.id === "kite")!;
    for (const o of acceptedOrders(kite)) expect(chunkSolved(kite, o)).toBe(true);
    // 时间–人物–地点–事情 sentences have one right order only.
    expect(chunkSolved(baking, [0, 1, 2, 3, 4])).toBe(true);
    expect(chunkSolved(baking, [0, 1, 3, 2, 4])).toBe(true);
    // Time after the person doesn't count.
    expect(chunkSolved(baking, [1, 0, 2, 3, 4])).toBe(false);
  });

  it("count a pair right if it's right in any accepted order", () => {
    const kite = chunkSentences.find((s) => s.id === "kite")!;
    // 妹妹 → 在滨海堤坝 is right in 妹妹在滨海堤坝开心地放风筝.
    expect(chunkGaps(kite, [0, 2, 3, 1])).toEqual(["right", "right", "wrong"]);
  });

  it("read as a sentence with blanks for empty slots", () => {
    expect(chunkSentenceText(baking, [0, 1, 2, 3, 4])).toBe(
      "星期六下午，我和姐姐一起在厨房里做蛋糕。",
    );
    expect(chunkSentenceText(baking, [0, null, 2, 3, 4])).toBe("星期六下午，＿一起在厨房里做蛋糕。");
    // No comma when the time chunk isn't first.
    expect(chunkSentenceText(baking, [1, 0, 2, 3, 4])).toBe(
      "我和姐姐星期六下午一起在厨房里做蛋糕。",
    );
  });
});

describe("time-first sentences", () => {
  const find = (id: string) => chunkSentences.find((s) => s.id === id)!;
  it("accept who-then-time only where it's listed", () => {
    expect(chunkSolved(find("taichi"), [1, 0, 2, 3])).toBe(true);
    expect(chunkSentenceText(find("taichi"), [1, 0, 2, 3])).toBe("外婆每天早上都在楼下打太极。");
    expect(chunkSolved(find("baking"), [1, 0, 2, 3, 4])).toBe(false);
    for (const id of ["basketball", "hawker-breakfast", "homework"]) {
      expect(chunkSolved(find(id), [1, 0, 2, 3])).toBe(true);
    }
    for (const id of ["sentosa", "canteen"]) expect(chunkSolved(find(id), [1, 0, 2, 3])).toBe(false);
    expect(chunkSolved(find("east-coast"), [1, 0, 3, 2, 4])).toBe(true);
    expect(chunkSolved(find("library"), [1, 0, 2, 3, 4])).toBe(true);
  });
});

describe("chunk commas", () => {
  const find = (id: string) => chunkSentences.find((s) => s.id === id)!;
  it("go after commaAfter chunks, in every accepted order", () => {
    expect(chunkSentenceText(find("rain-sports-day"), [0, 1, 2, 3])).toBe(
      "因为下大雨，所以学校的运动会改到了下个星期。",
    );
    const wins = find("class-wins");
    expect(chunkSentenceText(wins, [0, 1, 2, 3, 4])).toBe("听到比赛获胜的消息，全班同学高兴得跳了起来。");
    expect(chunkSentenceText(wins, [2, 0, 1, 3, 4])).toBe("全班同学听到比赛获胜的消息，高兴得跳了起来。");
  });
  it("never come at the very end", () => {
    expect(chunkSentenceText(find("helpful"), [0, 1, 3, 4, 2])).toBe("她不但而且乐于助人成绩优秀。");
  });
});

describe("wrongLine", () => {
  it("uses the story's own line for that pair, else the generic one", () => {
    expect(wrongLine(kitten, 3, 2)).toContain("兽医");
    expect(wrongLine(kitten, 1, 3)).toBe(GENERIC_WRONG_LINE);
  });
});

describe("wrongLine in a dialogue", () => {
  const late = getStory("late-for-school")!;
  it("points out the same person talking twice", () => {
    expect(wrongLine(late, 0, 2)).toBe(SAME_SPEAKER_LINE);
  });
  it("otherwise asks what the line answers", () => {
    expect(wrongLine(late, 1, 4)).toBe(DIALOGUE_WRONG_LINE);
  });
  it("still prefers the story's own line", () => {
    expect(wrongLine(late, 4, 3)).toContain("原来是这样");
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
