import { isTestMode } from "../story-builder/library";
import type { MissionId } from "./words";

/**
 * What 心情星际巡逻队 remembers between visits, in this browser only:
 * which words the child has been dealt, the best score, how many games,
 * and per word how often it was caught, let slip past, or (for a scenery
 * word) flown into by mistake. Each mission keeps its own save; `?test`
 * keeps a separate save, as on the other pages.
 */
export interface WordStats {
  /** Word to catch (feeling / food word) caught. */
  caught: number;
  /** Word to catch that fell past the ship. */
  missed: number;
  /** Word to dodge (scenery / animal word) flown into by mistake. */
  hit: number;
}

export interface Progress {
  seen: string[];
  best: number;
  plays: number;
  words: Record<string, WordStats>;
}

export interface GameResult {
  score: number;
  caught: string[];
  missed: string[];
  oops: string[];
}

/** The first mission keeps the key it had before missions existed, so earlier progress carries over. */
const KEYS: Record<MissionId, string> = {
  feelings: "chengyu-dao:feelings-star:v1",
  food: "chengyu-dao:feelings-star:food:v1",
  people: "chengyu-dao:feelings-star:people:v1",
};
const progressKey = (m: MissionId) => (isTestMode() ? `${KEYS[m]}:test` : KEYS[m]);

export const emptyProgress = (): Progress => ({ seen: [], best: 0, plays: 0, words: {} });

const count = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);

function clean(x: unknown): Progress {
  const p = (x ?? {}) as Partial<Progress>;
  const words: Record<string, WordStats> = {};
  if (p.words && typeof p.words === "object") {
    for (const [t, s] of Object.entries(p.words)) {
      const w = (s ?? {}) as Partial<WordStats>;
      words[t] = { caught: count(w.caught), missed: count(w.missed), hit: count(w.hit) };
    }
  }
  return {
    seen: Array.isArray(p.seen) ? [...new Set(p.seen.filter((t): t is string => typeof t === "string"))] : [],
    best: count(p.best),
    plays: count(p.plays),
    words,
  };
}

function storage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/** Saved progress; bad or missing data reads as a fresh start. */
export function loadProgress(m: MissionId = "feelings"): Progress {
  try {
    const raw = storage()?.getItem(progressKey(m));
    return raw ? clean(JSON.parse(raw)) : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress, m: MissionId = "feelings"): void {
  try {
    storage()?.setItem(progressKey(m), JSON.stringify(p));
  } catch {
    /* storage full or blocked: the game still plays, it just won't remember */
  }
}

export function clearProgress(m: MissionId = "feelings"): void {
  try {
    storage()?.removeItem(progressKey(m));
  } catch {
    /* nothing to clear */
  }
}

/** Adds this session's words to the seen list. */
export function markSeen(p: Progress, terms: string[]): Progress {
  return { ...p, seen: [...new Set([...p.seen, ...terms])] };
}

/** Counts one finished game. `newBest` is true only when an earlier best was beaten. */
export function recordGame(p: Progress, r: GameResult): { progress: Progress; newBest: boolean } {
  const words: Record<string, WordStats> = { ...p.words };
  const bump = (t: string, k: keyof WordStats) => {
    const w = words[t] ?? { caught: 0, missed: 0, hit: 0 };
    words[t] = { ...w, [k]: w[k] + 1 };
  };
  r.caught.forEach((t) => bump(t, "caught"));
  r.missed.forEach((t) => bump(t, "missed"));
  r.oops.forEach((t) => bump(t, "hit"));
  const newBest = p.plays > 0 && r.score > p.best;
  return { progress: { ...p, plays: p.plays + 1, best: Math.max(p.best, r.score), words }, newBest };
}

/** How often each word tripped the child up (missed words to catch + words to dodge flown into). */
export function mistakesOf(p: Progress): Record<string, number> {
  return Object.fromEntries(Object.entries(p.words).map(([t, w]) => [t, w.missed + w.hit]));
}
