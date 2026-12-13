/**
 * One play of a story strip, without any DOM: which panel is in which
 * slot, what's left in the tray, which empty slot the next tapped panel
 * goes to, and the result of the last 检查.
 */

import { startTray, storyGaps, storySolved, type GapState, type Placement } from "./order";
import { lockedPanels, type OrderStory } from "./stories";

export interface PlayState {
  story: OrderStory;
  slots: Placement;
  /** Loose panels, in the order they show in the tray. */
  tray: number[];
  /** The empty slot the next tapped panel goes into, or null when full. */
  target: number | null;
  checks: number;
  /** The last 检查's gaps; null once anything has moved since. */
  gaps: GapState[] | null;
  /** The shuffle this play started from, to avoid next time. */
  shuffle: number[];
}

function firstEmpty(slots: Placement, from = 0): number | null {
  for (let k = 0; k < slots.length; k++) {
    const i = (from + k) % slots.length;
    if (slots[i] === null) return i;
  }
  return null;
}

export function newPlay(
  story: OrderStory,
  opts: { previous?: number[]; rand?: () => number } = {},
): PlayState {
  const shuffle = startTray(story, opts);
  const locked = new Set(lockedPanels(story));
  const slots: Placement = story.panels.map((_, i) => (locked.has(i) ? i : null));
  return {
    story,
    slots,
    tray: shuffle.filter((i) => !locked.has(i)),
    target: firstEmpty(slots),
    checks: 0,
    gaps: null,
    shuffle,
  };
}

export function isLocked(state: PlayState, slot: number): boolean {
  return lockedPanels(state.story).includes(slot);
}

/** Put a tray panel into the target slot. */
export function place(state: PlayState, panel: number): PlayState {
  if (state.target === null || !state.tray.includes(panel)) return state;
  const slots = [...state.slots];
  slots[state.target] = panel;
  return {
    ...state,
    slots,
    tray: state.tray.filter((p) => p !== panel),
    target: firstEmpty(slots, state.target + 1),
    gaps: null,
  };
}

/** Tap a slot: a placed panel goes back to the tray, and that slot
 * becomes the target; an empty slot just becomes the target. */
export function tapSlot(state: PlayState, slot: number): PlayState {
  if (isLocked(state, slot)) return state;
  const panel = state.slots[slot];
  if (panel === null) return { ...state, target: slot };
  const slots = [...state.slots];
  slots[slot] = null;
  return { ...state, slots, tray: [...state.tray, panel], target: slot, gaps: null };
}

export function canCheck(state: PlayState): boolean {
  return !state.slots.includes(null);
}

export function check(state: PlayState): PlayState {
  if (!canCheck(state)) return state;
  return { ...state, checks: state.checks + 1, gaps: storyGaps(state.story, state.slots) };
}

export function solved(state: PlayState): boolean {
  return storySolved(state.story, state.slots);
}

/** The first wrong pair after 检查, as [first, then] panel indices. */
export function firstWrongPair(state: PlayState): [number, number] | null {
  const i = state.gaps?.indexOf("wrong") ?? -1;
  if (i < 0) return null;
  return [state.slots[i] as number, state.slots[i + 1] as number];
}

export function rightCount(state: PlayState): number {
  return state.gaps?.filter((g) => g === "right").length ?? 0;
}
