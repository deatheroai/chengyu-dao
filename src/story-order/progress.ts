/**
 * What she has got right, kept on this device, so a new round picks
 * what she hasn't done (or found hard) before repeating what she
 * already knows. No DOM apart from localStorage, so it can be tested.
 */

import { isTestMode } from "../story-builder/library";
import type { Stamp } from "./order";
import type { Level } from "./stories";

export interface Done {
  /** When she last got it right (ms since epoch). */
  at: number;
  /** Right on the first 检查 last time. */
  firstTry: boolean;
}

export interface StoryDone extends Done {
  stamp: Stamp;
}

/** One finished round (or one story opened on its own). */
export interface RoundRecord {
  at: number;
  level: Level;
  /** Warm-up sentences in the round, and how many were right on the
   * first 检查. */
  warmups: number;
  warmupsFirstTry: number;
  storyId: string;
  stamp: Stamp;
  /** ⭐: one per first-try warm-up, plus 3 / 2 / 1 for 优 / 良 / 加油. */
  stars: number;
}

export interface Progress {
  warmups: Record<string, Done>;
  stories: Record<string, StoryDone>;
  /** Oldest first, the last `HISTORY_MAX` kept. */
  history: RoundRecord[];
}

export const HISTORY_MAX = 60;
export const STAMP_STARS: Record<Stamp, number> = { 优: 3, 良: 2, 加油: 1 };
/** The most ⭐ a round can earn. */
export const MAX_STARS = 2 + STAMP_STARS["优"];

const KEY = "chengyu-dao:story-order:progress:v1";
const key = () => (isTestMode() ? `${KEY}:test` : KEY);

export const emptyProgress = (): Progress => ({ warmups: {}, stories: {}, history: [] });

export function loadProgress(): Progress {
  try {
    const raw = JSON.parse(localStorage.getItem(key()) ?? "null");
    if (raw && typeof raw === "object") {
      return {
        warmups: raw.warmups && typeof raw.warmups === "object" ? raw.warmups : {},
        stories: raw.stories && typeof raw.stories === "object" ? raw.stories : {},
        history: Array.isArray(raw.history) ? raw.history : [],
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

export function roundStars(warmupsFirstTry: number, stamp: Stamp): number {
  return warmupsFirstTry + STAMP_STARS[stamp];
}

export function withRound(
  p: Progress,
  r: Omit<RoundRecord, "stars" | "at"> & { at?: number },
): Progress {
  const rec: RoundRecord = { ...r, at: r.at ?? Date.now(), stars: roundStars(r.warmupsFirstTry, r.stamp) };
  return { ...p, history: [...p.history, rec].slice(-HISTORY_MAX) };
}

/** Full rounds (with warm-ups) at a level, oldest first. */
export const roundsAt = (p: Progress, level: Level): RoundRecord[] =>
  p.history.filter((r) => r.level === level && r.warmups > 0);

export interface LevelSummary {
  rounds: number;
  bestStars: number;
  /** Stories stamped 优. */
  best: number;
}

export function levelSummary(p: Progress, level: Level): LevelSummary {
  const rs = roundsAt(p, level);
  return {
    rounds: rs.length,
    bestStars: rs.reduce((m, r) => Math.max(m, r.stars), 0),
    best: p.history.filter((r) => r.level === level && r.stamp === "优").length,
  };
}

/**
 * The end-of-round line for the round just recorded (the last in
 * history), compared with the round before it at that level and with
 * the best before it.
 */
export function compareLine(p: Progress): string {
  const now = p.history.at(-1);
  if (!now || now.warmups === 0) return "";
  const before = roundsAt(p, now.level).slice(0, -1);
  if (!before.length) return "这是你在这一级的第一轮，下次来打破它！";
  const best = Math.max(...before.map((r) => r.stars));
  if (now.stars > best) return `🏆 新纪录！比以前最多的还多 ${now.stars - best} 颗星！`;
  if (now.stars === MAX_STARS) return "又是满分！";
  const last = before.at(-1)!;
  const diff = now.stars - last.stars;
  const vsLast = diff > 0 ? `比上一轮多 ${diff} 颗星` : diff < 0 ? `比上一轮少 ${-diff} 颗星` : "和上一轮一样";
  return now.stars === best ? `${vsLast} · 追平最高纪录！` : `${vsLast} · 最高纪录是 ${best} 颗星`;
}
