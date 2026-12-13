import { describe, expect, it } from "vitest";
import {
  check,
  checkChunks,
  chunksSolved,
  firstWrongPair,
  move,
  moveChunk,
  newChunkPlay,
  newPlay,
  rightCount,
  solved,
  tap,
  tapChunk,
  type PlayState,
} from "./play";
import { chunkSentences, getStory } from "./stories";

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

describe("a 组句 play", () => {
  const wins = chunkSentences.find((s) => s.id === "class-wins")!;

  it("starts jumbled, never in an accepted order", () => {
    const p = newChunkPlay(wins);
    expect([...p.slots].sort()).toEqual([0, 1, 2, 3, 4]);
    expect(chunksSolved(p)).toBe(false);
  });

  it("drags, swaps and checks like the strip, accepting every natural order", () => {
    let p = { ...newChunkPlay(wins), slots: [1, 0, 2, 3, 4] };
    p = checkChunks(p);
    expect(p.gaps).toEqual(["wrong", "wrong", "right", "right"]);
    expect(chunksSolved(p)).toBe(false);
    p = moveChunk(p, 1, 0);
    expect(p.slots).toEqual([0, 1, 2, 3, 4]);
    expect(p.gaps).toBe(null);
    expect(chunksSolved(p)).toBe(true);
    // 全班同学听到比赛获胜的消息，… is right too.
    p = tapChunk(tapChunk({ ...p, slots: [0, 2, 1, 3, 4] }, 0), 1);
    expect(p.slots).toEqual([2, 0, 1, 3, 4]);
    expect(chunksSolved(p)).toBe(true);
  });
});
