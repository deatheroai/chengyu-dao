/**
 * What one round holds: two 组句 warm-up sentences at her level, then a
 * story at that level. Also the level she picked, kept on the device.
 */

import { chunkSentences, stories, type ChunkSentence, type Level, type OrderStory } from "./stories";

export const WARMUPS = 2;
export const DEFAULT_LEVEL: Level = 2;
export const LEVEL_NAMES: Record<Level, string> = { 1: "小三", 2: "小四", 3: "小五" };

const LEVEL_KEY = "chengyu-dao:story-order:level:v1";

export function readLevel(): Level {
  try {
    const v = Number(localStorage.getItem(LEVEL_KEY));
    return v === 1 || v === 2 || v === 3 ? v : DEFAULT_LEVEL;
  } catch {
    return DEFAULT_LEVEL;
  }
}

export function saveLevel(level: Level): void {
  try {
    localStorage.setItem(LEVEL_KEY, String(level));
  } catch {
    /* ignore */
  }
}

function pickOne<T>(xs: T[], rand: () => number): T {
  return xs[Math.min(xs.length - 1, Math.floor(rand() * xs.length))];
}

/**
 * Two warm-up sentences at `level`: one 时间–人物–地点–事情 sentence
 * (when the level has any) and one other, never one of `recent` while
 * there's anything else to pick.
 */
export function pickWarmups(
  level: Level,
  opts: { recent?: string[]; rand?: () => number } = {},
): ChunkSentence[] {
  const rand = opts.rand ?? Math.random;
  const recent = new Set(opts.recent ?? []);
  const atLevel = chunkSentences.filter((s) => s.level === level);
  const fresh = (xs: ChunkSentence[]) => {
    const f = xs.filter((s) => !recent.has(s.id));
    return f.length ? f : xs;
  };
  const patterned = atLevel.filter((s) => s.roles);
  const picked: ChunkSentence[] = [];
  if (patterned.length) picked.push(pickOne(fresh(patterned), rand));
  while (picked.length < WARMUPS) {
    const left = fresh(atLevel.filter((s) => !picked.includes(s) && !s.roles));
    const pool = left.length ? left : atLevel.filter((s) => !picked.includes(s));
    if (!pool.length) break;
    picked.push(pickOne(pool, rand));
  }
  return picked;
}

/** A story at `level`, not the last one she did while there's another. */
export function pickStory(
  level: Level,
  opts: { lastId?: string; rand?: () => number } = {},
): OrderStory {
  const atLevel = stories.filter((s) => s.level === level);
  const others = atLevel.filter((s) => s.id !== opts.lastId);
  return pickOne(others.length ? others : atLevel, opts.rand ?? Math.random);
}
