/**
 * One play of a story strip, without any DOM. The strip always holds
 * every panel; she reorders it by dragging one panel to a new spot
 * (`move`) or by tapping two panels to swap them (`tap`).
 */

import {
  chunkGaps,
  chunkSolved,
  startChunks,
  startOrder,
  storyGaps,
  storySolved,
  type GapState,
} from "./order";
import type { ChunkSentence, OrderStory } from "./stories";

/** `slots` with the item at `from` moved to `to`, the ones between shifted. */
export function moveIn(slots: number[], from: number, to: number): number[] | null {
  const n = slots.length;
  if (from === to || from < 0 || to < 0 || from >= n || to >= n) return null;
  const next = [...slots];
  const [x] = next.splice(from, 1);
  next.splice(to, 0, x);
  return next;
}

/** `slots` with the items at `a` and `b` swapped. */
export function swapIn(slots: number[], a: number, b: number): number[] {
  const next = [...slots];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

export interface PlayState {
  story: OrderStory;
  /** The panel (index in the right order) in each slot. */
  slots: number[];
  /** The slot tapped first, waiting for a second tap to swap. */
  selected: number | null;
  checks: number;
  /** The last 检查's gaps; null once anything has moved since. */
  gaps: GapState[] | null;
  /** The order this play started in, to avoid next time. */
  shuffle: number[];
}

export function newPlay(
  story: OrderStory,
  opts: { previous?: number[]; rand?: () => number } = {},
): PlayState {
  const shuffle = startOrder(story, opts);
  return { story, slots: [...shuffle], selected: null, checks: 0, gaps: null, shuffle };
}

/** Drag the panel in slot `from` to slot `to`; the ones between shift. */
export function move(state: PlayState, from: number, to: number): PlayState {
  const slots = moveIn(state.slots, from, to);
  if (!slots) return state.selected === null ? state : { ...state, selected: null };
  return { ...state, slots, selected: null, gaps: null };
}

/** Tap a panel: the first tap selects it, a second tap on another
 * panel swaps the two, a second tap on the same one lets go. */
export function tap(state: PlayState, slot: number): PlayState {
  if (slot < 0 || slot >= state.slots.length) return state;
  if (state.selected === null) return { ...state, selected: slot };
  if (state.selected === slot) return { ...state, selected: null };
  return { ...state, slots: swapIn(state.slots, state.selected, slot), selected: null, gaps: null };
}

export function check(state: PlayState): PlayState {
  return {
    ...state,
    selected: null,
    checks: state.checks + 1,
    gaps: storyGaps(state.story, state.slots),
  };
}

export function solved(state: PlayState): boolean {
  return storySolved(state.story, state.slots);
}

/** The first wrong pair after 检查, as [first, then] panel indices. */
export function firstWrongPair(state: PlayState): [number, number] | null {
  const i = state.gaps?.indexOf("wrong") ?? -1;
  if (i < 0) return null;
  return [state.slots[i], state.slots[i + 1]];
}

export function rightCount(state: PlayState): number {
  return state.gaps?.filter((g) => g === "right").length ?? 0;
}

// ---- 组句: the same moves, on one sentence's chunks ----

export interface ChunkPlay {
  sentence: ChunkSentence;
  slots: number[];
  selected: number | null;
  checks: number;
  gaps: GapState[] | null;
}

export function newChunkPlay(
  sentence: ChunkSentence,
  opts: { rand?: () => number } = {},
): ChunkPlay {
  return { sentence, slots: startChunks(sentence, opts), selected: null, checks: 0, gaps: null };
}

export function moveChunk(p: ChunkPlay, from: number, to: number): ChunkPlay {
  const slots = moveIn(p.slots, from, to);
  if (!slots) return p.selected === null ? p : { ...p, selected: null };
  return { ...p, slots, selected: null, gaps: null };
}

export function tapChunk(p: ChunkPlay, slot: number): ChunkPlay {
  if (slot < 0 || slot >= p.slots.length) return p;
  if (p.selected === null) return { ...p, selected: slot };
  if (p.selected === slot) return { ...p, selected: null };
  return { ...p, slots: swapIn(p.slots, p.selected, slot), selected: null, gaps: null };
}

export function checkChunks(p: ChunkPlay): ChunkPlay {
  return { ...p, selected: null, checks: p.checks + 1, gaps: chunkGaps(p.sentence, p.slots) };
}

export function chunksSolved(p: ChunkPlay): boolean {
  return chunkSolved(p.sentence, p.slots);
}
