/**
 * One play of a story strip, without any DOM. The strip always holds
 * every panel; she reorders it by dragging one panel to a new spot
 * (`move`) or by tapping two panels to swap them (`tap`).
 */

import { startOrder, storyGaps, storySolved, type GapState } from "./order";
import type { OrderStory } from "./stories";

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
  const n = state.slots.length;
  if (from === to || from < 0 || to < 0 || from >= n || to >= n) {
    return state.selected === null ? state : { ...state, selected: null };
  }
  const slots = [...state.slots];
  const [panel] = slots.splice(from, 1);
  slots.splice(to, 0, panel);
  return { ...state, slots, selected: null, gaps: null };
}

/** Tap a panel: the first tap selects it, a second tap on another
 * panel swaps the two, a second tap on the same one lets go. */
export function tap(state: PlayState, slot: number): PlayState {
  if (slot < 0 || slot >= state.slots.length) return state;
  if (state.selected === null) return { ...state, selected: slot };
  if (state.selected === slot) return { ...state, selected: null };
  const slots = [...state.slots];
  [slots[state.selected], slots[slot]] = [slots[slot], slots[state.selected]];
  return { ...state, slots, selected: null, gaps: null };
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
