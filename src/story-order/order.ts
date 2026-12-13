/**
 * The rules of 故事排排队, without any DOM: shuffling, checking a strip
 * pair by pair, and the stamp.
 *
 * A placement is one entry per slot: the index (in the right order) of
 * the panel or chunk in that slot, or null for an empty slot.
 */

import type { ChunkSentence, OrderStory } from "./stories";
import { acceptedOrders, lockedPanels } from "./stories";

export type Placement = (number | null)[];
export type GapState = "right" | "wrong" | "empty";

/** Random integer in [0, n), from a 0–1 random source. */
function pick(n: number, rand: () => number): number {
  return Math.min(n - 1, Math.floor(rand() * n));
}

function shuffleInPlace<T>(xs: T[], rand: () => number): T[] {
  for (let i = xs.length - 1; i > 0; i--) {
    const j = pick(i + 1, rand);
    [xs[i], xs[j]] = [xs[j], xs[i]];
  }
  return xs;
}

const same = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * Shuffle `n` items, keeping `locked` indices where they are. The result
 * is never one of `avoid` (the right order(s), and last time's shuffle)
 * when any other order exists.
 */
export function shuffleOrder(
  n: number,
  opts: { locked?: number[]; avoid?: number[][]; rand?: () => number } = {},
): number[] {
  const locked = new Set(opts.locked ?? []);
  const avoid = opts.avoid ?? [];
  const rand = opts.rand ?? Math.random;
  const free = [...Array(n).keys()].filter((i) => !locked.has(i));
  const place = (moved: number[]) => {
    let k = 0;
    return [...Array(n).keys()].map((i) => (locked.has(i) ? i : moved[k++]));
  };
  const allowed = (order: number[]) => !avoid.some((a) => same(a, order));
  for (let tries = 0; tries < 200; tries++) {
    const order = place(shuffleInPlace([...free], rand));
    if (allowed(order)) return order;
  }
  // Tiny cases (or bad luck): take the first allowed order, if any.
  return permutations(free).map(place).find(allowed) ?? place(free);
}

function permutations(xs: number[]): number[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) =>
    permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]),
  );
}

/** The tray order a story starts with (locked panels excluded). */
export function startTray(
  story: OrderStory,
  opts: { previous?: number[]; rand?: () => number } = {},
): number[] {
  const n = story.panels.length;
  const right = [...Array(n).keys()];
  const avoid = opts.previous ? [right, opts.previous] : [right];
  return shuffleOrder(n, { locked: lockedPanels(story), avoid, rand: opts.rand });
}

/** The chunk order a 组句 sentence starts with: never an accepted order. */
export function startChunks(
  s: ChunkSentence,
  opts: { previous?: number[]; rand?: () => number } = {},
): number[] {
  const avoid = acceptedOrders(s);
  if (opts.previous) avoid.push(opts.previous);
  return shuffleOrder(s.chunks.length, { avoid, rand: opts.rand });
}

/**
 * The state of each gap between neighbouring slots (length − 1 gaps).
 * A gap is right when the pair sits next to each other, in that order,
 * in some accepted order.
 */
export function gapStates(placement: Placement, accepted: number[][]): GapState[] {
  const follows = new Set<string>();
  for (const order of accepted) {
    for (let i = 0; i + 1 < order.length; i++) follows.add(`${order[i]}>${order[i + 1]}`);
  }
  return placement.slice(1).map((b, i) => {
    const a = placement[i];
    if (a === null || b === null) return "empty";
    return follows.has(`${a}>${b}`) ? "right" : "wrong";
  });
}

export function storyGaps(story: OrderStory, placement: Placement): GapState[] {
  return gapStates(placement, [[...story.panels.keys()]]);
}

export function chunkGaps(s: ChunkSentence, placement: Placement): GapState[] {
  return gapStates(placement, acceptedOrders(s));
}

export function isSolved(placement: Placement, accepted: number[][]): boolean {
  return (
    !placement.includes(null) &&
    accepted.some((a) => same(a, placement as number[]))
  );
}

export function storySolved(story: OrderStory, placement: Placement): boolean {
  return isSolved(placement, [[...story.panels.keys()]]);
}

export function chunkSolved(s: ChunkSentence, placement: Placement): boolean {
  return isSolved(placement, acceptedOrders(s));
}

export const GENERIC_WRONG_LINE = "这两格好像不对。找找时间词和连接词，想一想谁先谁后吧！";

/** What 团团 says about a wrong pair: the story's own line, if it has one. */
export function wrongLine(story: OrderStory, first: number, then: number): string {
  return (
    story.wrongReadings?.find((w) => w.first === first && w.then === then)?.line ??
    GENERIC_WRONG_LINE
  );
}

export type Stamp = "优" | "良" | "加油";

/** Stamp from how many times 检查 was pressed, the solving one included. */
export function stampFor(checks: number): Stamp {
  if (checks <= 1) return "优";
  if (checks <= 3) return "良";
  return "加油";
}

/** The chunk sentence as it reads in a placement: a ，after a time
 * chunk placed first, and 。 at the end. */
export function chunkSentenceText(s: ChunkSentence, placement: Placement): string {
  const text = placement.map((i, slot) => {
    if (i === null) return "＿";
    const comma = slot === 0 && placement.length > 1 && s.roles?.[i] === "when";
    return s.chunks[i] + (comma ? "，" : "");
  });
  return text.join("") + "。";
}
