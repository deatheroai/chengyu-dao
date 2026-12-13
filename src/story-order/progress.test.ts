import { beforeEach, describe, expect, it } from "vitest";
import { emptyProgress, loadProgress, saveProgress, tier, withStory, withWarmup } from "./progress";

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
