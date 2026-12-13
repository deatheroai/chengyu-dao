/**
 * What one round holds: two 组句 warm-up sentences at her level, then a
 * story at that level. Also the level she picked, kept on the device.
 */

import { emptyProgress, tier, type Done, type Progress } from "./progress";
import { activeStories, chunkSentences, type ChunkSentence, type Level, type OrderStory } from "./stories";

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
 * The best of `xs` to do next: never got right first, then got right
 * only after a few tries, then got right first time (oldest first).
 * Ties among the first two are broken at random.
 */
function pickNext<T extends { id: string }>(
  xs: T[],
  done: Record<string, Done>,
  rand: () => number,
): T | undefined {
  if (!xs.length) return undefined;
  const best = Math.min(...xs.map((x) => tier(done[x.id])));
  const pool = xs.filter((x) => tier(done[x.id]) === best);
  if (best < 2) return pickOne(pool, rand);
  return pool.reduce((a, b) => (done[b.id].at < done[a.id].at ? b : a));
}

/** `xs` without `avoid`, unless that leaves nothing. */
function without<T extends { id: string }>(xs: T[], avoid: Set<string>): T[] {
  const left = xs.filter((x) => !avoid.has(x.id));
  return left.length ? left : xs;
}

/**
 * Two warm-up sentences at `level`: one 时间–人物–地点–事情 sentence
 * (when the level has any) and one other. Each is the best one to do
 * next by `progress`, never one of `recent` (last round's) while
 * there's anything else.
 */
export function pickWarmups(
  level: Level,
  opts: { progress?: Progress; recent?: string[]; rand?: () => number } = {},
): ChunkSentence[] {
  const rand = opts.rand ?? Math.random;
  const done = (opts.progress ?? emptyProgress()).warmups;
  const recent = new Set(opts.recent ?? []);
  const atLevel = chunkSentences.filter((s) => s.level === level);
  const picked: ChunkSentence[] = [];
  const bestTier = (xs: ChunkSentence[]) => Math.min(...xs.map((x) => tier(done[x.id])));
  // One of each kind for variety (a 时间–人物–地点–事情 sentence first),
  // unless that would mean repeating one while a new one is waiting.
  const kinds = [(s: ChunkSentence) => !!s.roles, (s: ChunkSentence) => !s.roles];
  while (picked.length < WARMUPS) {
    const left = without(atLevel.filter((s) => !picked.includes(s)), recent);
    if (!left.length) break;
    const prefer = left.filter(kinds[picked.length % 2]);
    const pool = prefer.length && bestTier(prefer) <= bestTier(left) ? prefer : left;
    picked.push(pickNext(pool, done, rand)!);
  }
  return picked;
}

/** The best story at `level` to do next by `progress`, never the last
 * one she did while there's another. */
export function pickStory(
  level: Level,
  opts: { progress?: Progress; lastId?: string; rand?: () => number } = {},
): OrderStory {
  const done = (opts.progress ?? emptyProgress()).stories;
  const atLevel = activeStories().filter((s) => s.level === level);
  const avoid = new Set(opts.lastId ? [opts.lastId] : []);
  return pickNext(without(atLevel, avoid), done, opts.rand ?? Math.random)!;
}

/** How much of a level she has got right: stories and sentences. */
export function levelCounts(level: Level, progress: Progress) {
  const st = activeStories().filter((s) => s.level === level);
  const ws = chunkSentences.filter((s) => s.level === level);
  return {
    stories: st.filter((s) => progress.stories[s.id]).length,
    storiesOf: st.length,
    sentences: ws.filter((s) => progress.warmups[s.id]).length,
    sentencesOf: ws.length,
  };
}
