import { answerOf, shuffled, tallies, toItem, type BasketState, type Tally } from "./basket";
import { DES, LEVELS, PHRASES, STARTER, notesFor, phrasesFor, type De, type Level, type Note, type NoteKind, type Phrase } from "./content";
import type { Stamp } from "./note";
import { RECENT, type Progress } from "./progress";
import { HISTORY_MAX } from "./records";

/**
 * One 的地得 session is short (火眼金睛 learned this on 2026-11-30):
 * ⚡ 分篮子, then 📝 one diary note, then the 🏅 report card, with
 * 再来一轮 ⚡ on it. 团团's 📒 作文 opens on the home screen after
 * `ESSAY_AFTER` sessions.
 */

export const ROUND_SIZE = 8;
/** Rounds with at most one slip that open the next level. */
export const UNLOCK_GOOD = 3;
/** P3 rounds before 得 joins in (的 and 地 first). */
export const P3_DE_AFTER = 2;
export const ESSAY_AFTER = 3;
/** Phrases got wrong last time that open the next round, at most. */
const AGAIN_MAX = 3;
/** Extra phrases of her weakest kind in a round. */
const WEAK_EXTRA = 3;

export type Stage = "basket" | "diary" | "report";
export const SESSION: readonly Stage[] = ["basket", "diary", "report"];

export const isStarter = (p: Progress): boolean => p.rounds === 0;

/** Levels open now: P3 always; the next one after `UNLOCK_GOOD` good rounds. */
export function unlocked(p: Progress): Level[] {
  const out: Level[] = [3];
  for (const l of [3, 4] as const) {
    if ((p.good[l] ?? 0) >= UNLOCK_GOOD) out.push((l + 1) as Level);
    else break;
  }
  return out;
}

export const currentLevel = (p: Progress): Level => unlocked(p).at(-1) ?? 3;

/** Good rounds still needed to open the next level (0 at P5 or when open). */
export function toNextLevel(p: Progress, level: Level): number {
  if (level === 5) return 0;
  return Math.max(0, UNLOCK_GOOD - (p.good[level] ?? 0));
}

/** The kinds that can come up at a level now. */
export function kindsFor(p: Progress, level: Level): De[] {
  return level === 3 && p.rounds < P3_DE_AFTER ? ["的", "地"] : [...DES];
}

const share = (list: boolean[]) => list.filter(Boolean).length / list.length;

/** Her weakest kind lately (at least 4 answers, not all right), if one stands out. */
export function weakest(p: Progress, kinds: readonly De[] = DES): De | undefined {
  const scored = kinds.filter((d) => p.recent[d].length >= 4).map((d) => ({ d, s: share(p.recent[d]) }));
  if (!scored.length) return undefined;
  const min = Math.min(...scored.map((x) => x.s));
  const lowest = scored.filter((x) => x.s === min);
  return min < 1 && lowest.length === 1 ? lowest[0].d : undefined;
}

const kindOf = (ph: Phrase): De => answerOf(toItem(ph));

/**
 * The phrases for one ⚡ round: the tiny starter the first time; else
 * last time's misses first, a few more of her weakest kind, and the rest
 * mixed, in a fixed order for `seed`.
 */
export function planRound(p: Progress, level: Level, seed: string): Phrase[] {
  if (isStarter(p)) return STARTER.map((t) => PHRASES.find((ph) => ph.text === t)!);
  const kinds = kindsFor(p, level);
  const pool = phrasesFor(level).filter((ph) => kinds.includes(kindOf(ph)));
  const picked: Phrase[] = [];
  const add = (ph: Phrase) => {
    if (picked.length < ROUND_SIZE && !picked.includes(ph)) picked.push(ph);
  };
  for (const t of p.again) {
    const ph = pool.find((x) => x.text === t);
    if (ph && picked.length < AGAIN_MAX) add(ph);
  }
  const mixed = shuffled(pool, seed);
  const weak = weakest(p, kinds);
  if (weak) mixed.filter((ph) => kindOf(ph) === weak).slice(0, WEAK_EXTRA).forEach(add);
  // At least one of each kind, then anything.
  for (const d of kinds) {
    const ph = mixed.find((x) => kindOf(x) === d && !picked.includes(x));
    if (ph && !picked.some((x) => kindOf(x) === d)) add(ph);
  }
  mixed.forEach(add);
  return shuffled(picked, `${seed}:order`);
}

export const isGoodRound = (s: BasketState): boolean => s.missed.length <= 1;

/** Updates progress after a ⚡ round. `seconds` only counts when the round was timed and full. */
export function afterRound(
  p: Progress,
  level: Level,
  s: BasketState,
  seconds: number | undefined,
  at = Date.now(),
): { progress: Progress; record: boolean; firstTry: number } {
  const recent = { ...p.recent };
  s.items.forEach((it, i) => {
    const d = answerOf(it);
    recent[d] = [...recent[d], !s.missed.includes(i)].slice(-RECENT);
  });
  const missedTexts = s.missed.map((i) => s.items[i].phrase.text);
  const shown = new Set(s.items.map((it) => it.phrase.text));
  const again = [...p.again.filter((t) => !shown.has(t)), ...missedTexts].slice(-20);
  const firstTry = s.items.length - s.missed.length;
  const timed = seconds !== undefined && s.items.length >= ROUND_SIZE;
  const old = p.fastest[level];
  const record = timed && (old === undefined || seconds < old);
  return {
    progress: {
      ...p,
      rounds: p.rounds + 1,
      good: isGoodRound(s) && !isStarter(p) ? { ...p.good, [level]: (p.good[level] ?? 0) + 1 } : p.good,
      fastest: record ? { ...p.fastest, [level]: roundSeconds(seconds!) } : p.fastest,
      recent,
      again,
      bestRound: Math.max(p.bestRound ?? 0, firstTry),
      history: [
        ...p.history,
        { at, level, ...(timed ? { seconds: roundSeconds(seconds!) } : {}), firstTry, size: s.items.length },
      ].slice(-HISTORY_MAX),
    },
    record: record && old !== undefined,
    firstTry,
  };
}

export const roundSeconds = (seconds: number): number => Math.round(seconds * 10) / 10;

const RANK: Record<Stamp, number> = { 加油: 0, 良: 1, 优: 2 };

/** The next note of a kind: one never done first, then the lowest stamp, then in turn. */
export function pickNote(p: Progress, level: Level, kind: NoteKind, turn = p.sessions): Note {
  const list = notesFor(level, kind);
  const fresh = list.find((n) => !p.stamps[n.id]);
  if (fresh) return fresh;
  const low = Math.min(...list.map((n) => RANK[p.stamps[n.id]]));
  const lowest = list.filter((n) => RANK[p.stamps[n.id]] === low);
  return lowest[turn % lowest.length];
}

export const essayOpen = (p: Progress): boolean => p.sessions >= ESSAY_AFTER;

/** How each kind went this round, for the 🏅 card. */
export interface ReportRow {
  de: De;
  tally: Tally;
}

export function reportRows(s: BasketState): ReportRow[] {
  const t = tallies(s);
  return DES.filter((d) => t[d].total > 0).map((de) => ({ de, tally: t[de] }));
}

/** The kind to practise next, from this round: the lowest share right first try, if below all. */
export function weakestThisRound(s: BasketState): De | undefined {
  const rows = reportRows(s).map((r) => ({ de: r.de, s: r.tally.firstTry / r.tally.total }));
  const min = Math.min(...rows.map((r) => r.s));
  const lowest = rows.filter((r) => r.s === min);
  return min < 1 && lowest.length === 1 ? lowest[0].de : undefined;
}

/** A grown-up can open any level with ?level=4. */
export function levelFromQuery(search: string): Level | undefined {
  const n = Number(new URLSearchParams(search).get("level"));
  return LEVELS.find((l) => l === n);
}
