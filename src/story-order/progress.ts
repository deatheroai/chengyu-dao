/**
 * What she has got right, kept on this device, so a new round picks
 * what she hasn't done (or found hard) before repeating what she
 * already knows. No DOM apart from localStorage, so it can be tested.
 */

import { isTestMode } from "../story-builder/library";
import type { Stamp } from "./order";

export interface Done {
  /** When she last got it right (ms since epoch). */
  at: number;
  /** Right on the first 检查 last time. */
  firstTry: boolean;
}

export interface StoryDone extends Done {
  stamp: Stamp;
}

export interface Progress {
  warmups: Record<string, Done>;
  stories: Record<string, StoryDone>;
}

const KEY = "chengyu-dao:story-order:progress:v1";
const key = () => (isTestMode() ? `${KEY}:test` : KEY);

export const emptyProgress = (): Progress => ({ warmups: {}, stories: {} });

export function loadProgress(): Progress {
  try {
    const raw = JSON.parse(localStorage.getItem(key()) ?? "null");
    if (raw && typeof raw === "object") {
      return {
        warmups: raw.warmups && typeof raw.warmups === "object" ? raw.warmups : {},
        stories: raw.stories && typeof raw.stories === "object" ? raw.stories : {},
      };
    }
  } catch {
    /* ignore */
  }
  return emptyProgress();
}

export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(key(), JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

export function withWarmup(p: Progress, id: string, checks: number, at = Date.now()): Progress {
  return { ...p, warmups: { ...p.warmups, [id]: { at, firstTry: checks <= 1 } } };
}

export function withStory(p: Progress, id: string, stamp: Stamp, at = Date.now()): Progress {
  return { ...p, stories: { ...p.stories, [id]: { at, firstTry: stamp === "优", stamp } } };
}

/**
 * How soon something should come back: 0 never got right, 1 got right
 * only after a few tries, 2 got right first time. Within 2, the oldest
 * comes back first.
 */
export function tier(done: Done | undefined): 0 | 1 | 2 {
  if (!done) return 0;
  return done.firstTry ? 2 : 1;
}
