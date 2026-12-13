import { describe, expect, it } from "vitest";
import {
  canCheck,
  check,
  firstWrongPair,
  newPlay,
  place,
  rightCount,
  solved,
  tapSlot,
  type PlayState,
} from "./play";
import { getStory } from "./stories";

const kitten = getStory("hurt-kitten")!;

/** Places tray panels in the given order. */
function fill(s: PlayState, panels: number[]): PlayState {
  return panels.reduce(place, s);
}

describe("a play", () => {
  it("starts with the first panel locked in and the rest in the tray", () => {
    const s = newPlay(kitten, { rand: () => 0.5 });
    expect(s.slots).toEqual([0, null, null, null]);
    expect([...s.tray].sort()).toEqual([1, 2, 3]);
    expect(s.target).toBe(1);
    expect(canCheck(s)).toBe(false);
  });

  it("fills slots in order, then 检查 marks each pair", () => {
    let s = fill(newPlay(kitten), [1, 3, 2]);
    expect(s.slots).toEqual([0, 1, 3, 2]);
    expect(s.tray).toEqual([]);
    expect(s.target).toBe(null);
    s = check(s);
    expect(s.checks).toBe(1);
    expect(s.gaps).toEqual(["right", "wrong", "wrong"]);
    expect(rightCount(s)).toBe(1);
    expect(firstWrongPair(s)).toEqual([1, 3]);
    expect(solved(s)).toBe(false);
  });

  it("takes a panel back to the tray and refills that slot next", () => {
    let s = check(fill(newPlay(kitten), [1, 3, 2]));
    s = tapSlot(s, 2);
    expect(s.slots).toEqual([0, 1, null, 2]);
    expect(s.tray).toEqual([3]);
    expect(s.target).toBe(2);
    expect(s.gaps).toBe(null);
    s = tapSlot(s, 3);
    // Slot 3 was tapped last, so it fills first; then the empty slot 2.
    expect(s.target).toBe(3);
    s = fill(s, [3, 2]);
    expect(s.slots).toEqual([0, 1, 2, 3]);
    s = check(s);
    expect(s.checks).toBe(2);
    expect(solved(s)).toBe(true);
    expect(firstWrongPair(s)).toBe(null);
  });

  it("lets her pick an empty slot to fill", () => {
    let s = tapSlot(newPlay(kitten), 3);
    expect(s.target).toBe(3);
    s = place(s, 3);
    expect(s.slots).toEqual([0, null, null, 3]);
    expect(s.target).toBe(1);
  });

  it("never moves the locked panel and ignores 检查 until full", () => {
    const s = newPlay(kitten);
    expect(tapSlot(s, 0)).toBe(s);
    expect(check(s)).toBe(s);
  });

  it("ignores a panel that isn't in the tray", () => {
    const s = place(newPlay(kitten), 1);
    expect(place(s, 1)).toBe(s);
  });
});
