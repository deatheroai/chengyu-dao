import { isTestMode } from "../story-builder/library";
import { DES, LEVELS, NOTES, PHRASES, type De, type Level } from "./content";
import type { Stamp } from "./note";
import { HISTORY_MAX } from "./records";

/**
 * 的地得 progress, kept in this browser only. `?test` keeps a separate
 * copy, as on the other pages.
 */
export interface Progress {
  /** ⚡ rounds finished (the starter included). */
  rounds: number;
  /** Sessions finished (report card reached); 3 open 团团's 作文. */
  sessions: number;
  /** Rounds with at most one slip, per level: these open the next level. */
  good: Partial<Record<Level, number>>;
  /** Fastest full ⚡ round per level, in seconds. */
  fastest: Partial<Record<Level, number>>;
  /** Best stamp per note. */
  stamps: Record<string, Stamp>;
  /** The last few answers per kind (true = right first try), newest last. */
  recent: Record<De, boolean[]>;
  /** Phrases she got wrong, to bring back first. */
  again: string[];
  /** Most right-first-try in one round, for the report card. */
  bestRound?: number;
  /** 📖 lessons she has had (see lesson.ts). */
  lessons: string[];
  /** Every round played, oldest first, the last HISTORY_MAX (see records.ts). */
  history: RoundRecord[];
}

/** One ⚡ round, for 🏆 我的纪录. */
export interface RoundRecord {
  /** When it ended (ms since 1970). */
  at: number;
  level: Level;
  /** Only for timed full rounds. */
  seconds?: number;
  firstTry: number;
  size: number;
}

export const RECENT = 12;

const KEY = "chengyu-dao:de-di-de:progress:v1";
const key = () => (isTestMode() ? `${KEY}:test` : KEY);
const isStamp = (x: unknown): x is Stamp => x === "优" || x === "良" || x === "加油";
const count = (x: unknown): number => (Number.isInteger(x) && (x as number) > 0 ? (x as number) : 0);

export const emptyProgress = (): Progress => ({
  rounds: 0,
  sessions: 0,
  good: {},
  fastest: {},
  stamps: {},
  recent: { 的: [], 地: [], 得: [] },
  again: [],
  lessons: [],
  history: [],
});

export function readProgress(raw: unknown): Progress {
  const out = emptyProgress();
  if (!raw || typeof raw !== "object") return out;
  const r = raw as Record<string, unknown>;
  out.rounds = count(r.rounds);
  out.sessions = count(r.sessions);
  const levels = (x: unknown, ok: (n: unknown) => boolean) => {
    const o: Partial<Record<Level, number>> = {};
    for (const l of LEVELS) {
      const v = (x as Record<string, unknown> | undefined)?.[l];
      if (ok(v)) o[l] = v as number;
    }
    return o;
  };
  out.good = levels(r.good, (v) => count(v) > 0);
  out.fastest = levels(r.fastest, (v) => typeof v === "number" && v > 0 && v < 3600);
  if (r.stamps && typeof r.stamps === "object") {
    for (const [id, s] of Object.entries(r.stamps)) if (isStamp(s) && NOTES.some((n) => n.id === id)) out.stamps[id] = s;
  }
  const recent = r.recent as Record<string, unknown> | undefined;
  for (const d of DES) {
    const list = recent?.[d];
    if (Array.isArray(list)) out.recent[d] = list.filter((b): b is boolean => typeof b === "boolean").slice(-RECENT);
  }
  if (Array.isArray(r.again)) out.again = r.again.filter((t): t is string => PHRASES.some((p) => p.text === t)).slice(-20);
  if (count(r.bestRound)) out.bestRound = count(r.bestRound);
  if (Array.isArray(r.lessons)) out.lessons = [...new Set(r.lessons.filter((x): x is string => typeof x === "string"))];
  if (Array.isArray(r.history)) out.history = r.history.filter(isRecord).slice(-HISTORY_MAX);
  return out;
}

export function loadProgress(): Progress {
  try {
    return readProgress(JSON.parse(localStorage.getItem(key()) ?? "{}"));
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(key(), JSON.stringify(p));
  } catch {
    /* storage full or blocked: progress just isn't kept */
  }
}

function isRecord(x: unknown): x is RoundRecord {
  const r = x as RoundRecord;
  return (
    !!r &&
    typeof r.at === "number" &&
    LEVELS.includes(r.level) &&
    (r.seconds === undefined || (typeof r.seconds === "number" && r.seconds > 0 && r.seconds < 3600)) &&
    Number.isInteger(r.firstTry) &&
    Number.isInteger(r.size) &&
    r.firstTry >= 0 &&
    r.firstTry <= r.size
  );
}

const RANK: Record<Stamp, number> = { 加油: 0, 良: 1, 优: 2 };

/** Keeps the better of the old and new stamp. */
export function withStamp(p: Progress, noteId: string, stamp: Stamp): Progress {
  const old = p.stamps[noteId];
  if (old && RANK[old] >= RANK[stamp]) return p;
  return { ...p, stamps: { ...p.stamps, [noteId]: stamp } };
}
