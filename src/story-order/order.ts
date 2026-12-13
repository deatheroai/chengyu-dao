/**
 * The rules of 故事排排队, without any DOM: shuffling, checking a strip
 * pair by pair, and the stamp.
 *
 * A placement is one entry per slot: the index (in the right order) of
 * the panel or chunk in that slot, or null for an empty slot.
 */

import type { ChunkSentence, OrderStory } from "./stories";
import { acceptedOrders } from "./stories";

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
 * and passes `ok` (if given) whenever such an order exists; failing
 * that, it only avoids `avoid`.
 */
export function shuffleOrder(
  n: number,
  opts: {
    locked?: number[];
    avoid?: number[][];
    ok?: (order: number[]) => boolean;
    rand?: () => number;
  } = {},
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
  const good = (order: number[]) => allowed(order) && (opts.ok?.(order) ?? true);
  for (let tries = 0; tries < 200; tries++) {
    const order = place(shuffleInPlace([...free], rand));
    if (good(order)) return order;
  }
  // Tiny cases (or bad luck): search every order (n is at most 6 here).
  const all = permutations(free).map(place);
  return all.find(good) ?? all.find(allowed) ?? place(free);
}

function permutations(xs: number[]): number[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) =>
    permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]),
  );
}

/** Right neighbouring pairs a jumbled strip may start with: enough
 * that it's not a wall of ✗, few enough that it's really jumbled. */
export const MAX_START_RIGHT_PAIRS = 1;

/** The order a story's strip starts in: all panels jumbled, never the
 * right order or last time's, and at most one pair already right. */
export function startOrder(
  story: OrderStory,
  opts: { previous?: number[]; rand?: () => number } = {},
): number[] {
  const n = story.panels.length;
  const right = [...Array(n).keys()];
  const avoid = opts.previous ? [right, opts.previous] : [right];
  const ok = (o: number[]) =>
    storyGaps(story, o).filter((g) => g === "right").length <= MAX_START_RIGHT_PAIRS;
  return shuffleOrder(n, { avoid, ok, rand: opts.rand });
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

export const SAME_SPEAKER_LINE = "同一个人连着说了两句——对话通常是你一句、我一句。想一想：谁先问，谁回答？";
export const DIALOGUE_WRONG_LINE = "这两句好像接不上。想一想：这一句是在回答什么？";

/** What 团团 says about a wrong pair: the story's own line if it has
 * one; in a dialogue, a nudge about who is talking; else a generic one. */
export function wrongLine(story: OrderStory, first: number, then: number): string {
  const own = story.wrongReadings?.find((w) => w.first === first && w.then === then)?.line;
  if (own) return own;
  const a = story.panels[first].speaker;
  const b = story.panels[then].speaker;
  if (a && a === b) return SAME_SPEAKER_LINE;
  if (a || b) return DIALOGUE_WRONG_LINE;
  return GENERIC_WRONG_LINE;
}

export type Stamp = "优" | "良" | "加油";

/** Stamp from how many times 检查 was pressed, the solving one included. */
export function stampFor(checks: number): Stamp {
  if (checks <= 1) return "优";
  if (checks <= 3) return "良";
  return "加油";
}

/** The chunk sentence as it reads in a placement: a ，after a time
 * chunk placed first and after each `commaAfter` chunk (unless last),
 * and 。 at the end. */
export function chunkSentenceText(s: ChunkSentence, placement: Placement): string {
  const last = placement.length - 1;
  const text = placement.map((i, slot) => {
    if (i === null) return "＿";
    const comma =
      slot < last &&
      ((slot === 0 && s.roles?.[i] === "when") || (s.commaAfter ?? []).includes(i));
    return s.chunks[i] + (comma ? "，" : "");
  });
  return text.join("") + "。";
}
