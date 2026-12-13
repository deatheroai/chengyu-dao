import { beforeEach, describe, expect, it } from "vitest";
import {
  HISTORY_MAX,
  MAX_STARS,
  compareLine,
  emptyProgress,
  levelSummary,
  loadProgress,
  roundStars,
  saveProgress,
  tier,
  withRound,
  withStory,
  withWarmup,
} from "./progress";

describe("story-order progress", () => {
  beforeEach(() => localStorage.clear());

  it("starts empty and survives a save", () => {
    expect(loadProgress()).toEqual(emptyProgress());
    const p = withStory(withWarmup(emptyProgress(), "kite", 1, 5), "bus-seat", "良", 6);
    saveProgress(p);
    expect(loadProgress()).toEqual(p);
  });

  it("ignores junk in storage", () => {
    localStorage.setItem("chengyu-dao:story-order:progress:v1", "not json");
    expect(loadProgress()).toEqual(emptyProgress());
  });

  it("ranks never-right, then hard, then first-time", () => {
    expect(tier(undefined)).toBe(0);
    expect(tier(withWarmup(emptyProgress(), "x", 3).warmups.x)).toBe(1);
    expect(tier(withWarmup(emptyProgress(), "x", 1).warmups.x)).toBe(2);
    expect(withStory(emptyProgress(), "s", "优").stories.s.firstTry).toBe(true);
    expect(withStory(emptyProgress(), "s", "良").stories.s.firstTry).toBe(false);
  });
});

describe("story-order scores", () => {
  const round = (stamp: "优" | "良" | "加油", firstTry: number, level: 1 | 2 | 3 = 2) => ({
    level,
    warmups: 2,
    warmupsFirstTry: firstTry,
    storyId: "bus-seat",
    stamp,
  });

  it("gives a ⭐ per first-try warm-up plus 3/2/1 for the stamp", () => {
    expect(roundStars(2, "优")).toBe(MAX_STARS);
    expect(roundStars(0, "加油")).toBe(1);
    expect(withRound(emptyProgress(), round("良", 1)).history[0].stars).toBe(3);
  });

  it("keeps the last rounds only", () => {
    let p = emptyProgress();
    for (let i = 0; i < HISTORY_MAX + 5; i++) p = withRound(p, { ...round("优", 2), at: i });
    expect(p.history).toHaveLength(HISTORY_MAX);
    expect(p.history[0].at).toBe(5);
  });

  it("compares with the last round and the best, per level", () => {
    let p = withRound(emptyProgress(), round("良", 1));
    expect(compareLine(p)).toContain("第一轮");
    p = withRound(p, round("优", 1));
    expect(compareLine(p)).toContain("新纪录");
    p = withRound(p, round("良", 0));
    expect(compareLine(p)).toBe("比上一轮少 2 颗星 · 最高纪录是 4 颗星");
    p = withRound(p, round("优", 1));
    expect(compareLine(p)).toBe("比上一轮多 2 颗星 · 追平最高纪录！");
    // Another level starts its own records.
    expect(compareLine(withRound(p, round("优", 2, 3)))).toContain("第一轮");
  });

  it("sums up a level", () => {
    let p = withRound(emptyProgress(), round("优", 2));
    p = withRound(p, round("良", 1));
    p = withRound(p, { ...round("优", 0), warmups: 0 }); // a story on its own
    expect(levelSummary(p, 2)).toEqual({ rounds: 2, bestStars: 5, best: 2 });
    expect(levelSummary(p, 1)).toEqual({ rounds: 0, bestStars: 0, best: 0 });
  });

  it("reads old saves without history", () => {
    localStorage.setItem("chengyu-dao:story-order:progress:v1", JSON.stringify({ warmups: {}, stories: {} }));
    expect(loadProgress().history).toEqual([]);
  });
});
