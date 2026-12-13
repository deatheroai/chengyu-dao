import { describe, expect, it } from "vitest";
import { check, firstWrongPair, move, newPlay, rightCount, solved, tap, type PlayState } from "./play";
import { getStory } from "./stories";

const kitten = getStory("hurt-kitten")!;

/** A play of the kitten story starting from a given order. */
function from(slots: number[]): PlayState {
  return { ...newPlay(kitten), slots, shuffle: slots };
}

describe("a play", () => {
  it("starts with every panel in the strip, jumbled", () => {
    const s = newPlay(kitten);
    expect([...s.slots].sort()).toEqual([0, 1, 2, 3]);
    expect(solved(s)).toBe(false);
    expect(s.gaps).toBe(null);
    expect(s.selected).toBe(null);
  });

  it("drags a panel to a new spot, shifting the ones between", () => {
    expect(move(from([3, 0, 1, 2]), 0, 3).slots).toEqual([0, 1, 2, 3]);
    expect(move(from([1, 2, 3, 0]), 3, 0).slots).toEqual([0, 1, 2, 3]);
    expect(move(from([0, 2, 1, 3]), 1, 2).slots).toEqual([0, 1, 2, 3]);
  });

  it("ignores a drag that goes nowhere", () => {
    const s = from([1, 0, 2, 3]);
    expect(move(s, 1, 1)).toBe(s);
    expect(move(s, 0, 9)).toBe(s);
  });

  it("swaps two tapped panels; tapping the same one twice lets go", () => {
    let s = tap(from([2, 1, 0, 3]), 0);
    expect(s.selected).toBe(0);
    s = tap(s, 2);
    expect(s.slots).toEqual([0, 1, 2, 3]);
    expect(s.selected).toBe(null);
    s = tap(tap(s, 1), 1);
    expect(s.selected).toBe(null);
    expect(s.slots).toEqual([0, 1, 2, 3]);
  });

  it("检查 marks each pair; moving anything clears the marks", () => {
    let s = check(from([0, 1, 3, 2]));
    expect(s.checks).toBe(1);
    expect(s.gaps).toEqual(["right", "wrong", "wrong"]);
    expect(rightCount(s)).toBe(1);
    expect(firstWrongPair(s)).toEqual([1, 3]);
    expect(solved(s)).toBe(false);
    s = move(s, 3, 2);
    expect(s.gaps).toBe(null);
    s = check(s);
    expect(s.checks).toBe(2);
    expect(solved(s)).toBe(true);
    expect(firstWrongPair(s)).toBe(null);
  });
});
