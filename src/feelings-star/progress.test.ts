// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { clearProgress, emptyProgress, loadProgress, markSeen, mistakesOf, recordGame, saveProgress } from "./progress";
import { BANK, pickSession, MISSIONS } from "./words";

const KEY = "chengyu-dao:feelings-star:v1";

beforeEach(() => localStorage.clear());

describe("saving progress", () => {
  it("starts fresh when nothing is saved", () => {
    expect(loadProgress()).toEqual(emptyProgress());
  });

  it("round-trips through localStorage and can be cleared", () => {
    const p = recordGame(markSeen(emptyProgress(), ["乐陶陶", "悲伤"]), { score: 120, caught: ["乐陶陶"], missed: [], oops: [] }).progress;
    saveProgress(p);
    expect(loadProgress()).toEqual(p);
    clearProgress();
    expect(loadProgress()).toEqual(emptyProgress());
  });

  it("keeps each mission's progress apart, and the first mission keeps its old save", () => {
    const feel = markSeen(emptyProgress(), ["悲伤"]);
    const food = markSeen(emptyProgress(), ["香喷喷", "毛茸茸"]);
    const people = markSeen(emptyProgress(), ["高高瘦瘦", "金光闪闪"]);
    saveProgress(feel, "feelings");
    saveProgress(food, "food");
    saveProgress(people, "people");
    expect(JSON.parse(localStorage.getItem(KEY)!).seen).toEqual(["悲伤"]);
    expect(loadProgress("feelings")).toEqual(feel);
    expect(loadProgress("food")).toEqual(food);
    expect(loadProgress("people")).toEqual(people);
    clearProgress("food");
    expect(loadProgress("food")).toEqual(emptyProgress());
    expect(loadProgress("feelings")).toEqual(feel);
  });

  it("reads broken or odd data as a fresh start or cleans it", () => {
    localStorage.setItem(KEY, "{not json");
    expect(loadProgress()).toEqual(emptyProgress());
    localStorage.setItem(KEY, JSON.stringify({ seen: ["悲伤", 3, "悲伤"], best: -5, plays: "x", words: { 悲伤: { caught: 2.7, hit: null } } }));
    expect(loadProgress()).toEqual({ seen: ["悲伤"], best: 0, plays: 0, words: { 悲伤: { caught: 2, missed: 0, hit: 0 } } });
  });
});

describe("recordGame", () => {
  it("counts plays, keeps the best score and tallies each word", () => {
    let p = emptyProgress();
    const first = recordGame(p, { score: 80, caught: ["悲伤", "悲伤"], missed: ["乐陶陶"], oops: ["鸟语花香"] });
    expect(first.newBest).toBe(false); // nothing to beat on the first game
    p = first.progress;
    expect(p).toMatchObject({ plays: 1, best: 80 });
    expect(p.words["悲伤"]).toEqual({ caught: 2, missed: 0, hit: 0 });
    expect(mistakesOf(p)).toEqual({ 悲伤: 0, 乐陶陶: 1, 鸟语花香: 1 });

    const lower = recordGame(p, { score: 50, caught: [], missed: [], oops: [] });
    expect(lower.newBest).toBe(false);
    expect(lower.progress.best).toBe(80);
    const higher = recordGame(lower.progress, { score: 90, caught: [], missed: [], oops: [] });
    expect(higher.newBest).toBe(true);
    expect(higher.progress).toMatchObject({ plays: 3, best: 90 });
  });
});

describe("tricky words come back", () => {
  it("once every word is seen, the most-missed words are dealt first", () => {
    const all = new Set(BANK.map((w) => w.t));
    const s = pickSession(MISSIONS.feelings, false, all, Math.random, { 七窍生烟: 4, 悲伤: 2, 白雪皑皑: 3 });
    const terms = s.map((w) => w.t);
    expect(terms).toContain("七窍生烟");
    expect(terms).toContain("悲伤");
    expect(terms).toContain("白雪皑皑");
  });
});
