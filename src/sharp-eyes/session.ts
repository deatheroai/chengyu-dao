import { LEVELS, type Level } from "./families";
import { NOTES, type Note, type NoteKind } from "./notes";
import type { Progress } from "./progress";
import type { Stamp } from "./round";

/**
 * One 火眼金睛 session is short: 📝 ⚡ 🏅, about 4–5 minutes. A note
 * where she's told how many mistakes there are, then a ⚡ 快手改 round
 * (four one-sentence fixes against a gentle clock), then the 🏅 report
 * card. It ends on ⚡, her favourite part (2026-11-28). Her very first
 * session opens with the starter note. The longer sessions (📝 ⚡ 📝 ⚡
 * 📒) lost her patience (2026-11-30), so:
 *  - 再来一轮 ⚡ on the report card is one more ⚡ round, if she wants it;
 *  - 团团's 作文 (count not told) is a 📒 challenge on the home screen,
 *    opened after ESSAY_AFTER sessions, never part of a session;
 *  - 默写 is offered on the home screen only.
 *
 * Levels: she plays at the lowest level where she hasn't yet got 优 on
 * 60% of its notes; reaching that opens the next level.
 */

export const UNLOCK_SHARE = 0.6;
export const QUICK_COUNT = 4;
/** Sessions finished before 团团's 作文 opens on the home screen. */
export const ESSAY_AFTER = 3;
/** Seconds per 快手改 sentence for ⚡. Running over is fine, just no ⚡. */
export const QUICK_SECONDS: Record<Level, number> = { 3: 20, 4: 20, 5: 25 };

export interface Stage {
  kind: NoteKind;
  notes: Note[];
}

const levelNotes = (level: Level): Note[] => NOTES.filter((n) => n.level === level);

/** How far she is on a level: 优 so far and how many open the next one. */
export function levelProgress(p: Progress, level: Level): { best: number; needed: number; total: number } {
  const notes = levelNotes(level);
  return {
    best: notes.filter((n) => p.stamps[n.id] === "优").length,
    needed: Math.ceil(notes.length * UNLOCK_SHARE),
    total: notes.length,
  };
}

/** The level she plays at now. */
export function currentLevel(p: Progress): Level {
  for (const level of LEVELS.slice(0, -1)) {
    const { best, needed } = levelProgress(p, level);
    if (best < needed) return level;
  }
  return LEVELS[LEVELS.length - 1];
}

/** More 优 needed to open the next level, or 0 at the top level. */
export function toNextLevel(p: Progress, level: Level): number {
  if (level === LEVELS[LEVELS.length - 1]) return 0;
  const { best, needed } = levelProgress(p, level);
  return Math.max(0, needed - best);
}

/**
 * Up to `n` notes of a kind at a level, best to practise first: ones
 * she missed something in (加油 or 良) come back first, then ones never
 * played, then the rest; skipping `exclude`.
 */
export function pickNotes(p: Progress, level: Level, kind: NoteKind, n: number, exclude: readonly string[] = []): Note[] {
  const pool = levelNotes(level).filter((x) => x.kind === kind && !x.starter && !exclude.includes(x.id));
  const rank = (x: Note) => (!p.stamps[x.id] ? 1 : p.stamps[x.id] !== "优" ? 0 : 2);
  return [...pool].sort((a, b) => rank(a) - rank(b)).slice(0, n);
}

export function planSession(p: Progress, level: Level = currentLevel(p)): Stage[] {
  const starter = NOTES.find((n) => n.starter);
  const firstTime = starter !== undefined && !p.stamps[starter.id];
  const find = firstTime ? starter : pickNotes(p, level, "find", 1)[0];
  return [...(find ? [{ kind: "find" as const, notes: [find] }] : []), ...quickRound(p, level)];
}

/** 再来一轮 ⚡: one more 快手改 round, skipping the sentences just played. */
export function quickRound(p: Progress, level: Level, exclude: readonly string[] = []): Stage[] {
  const notes = pickNotes(p, level, "quick", QUICK_COUNT, exclude);
  return notes.length ? [{ kind: "quick", notes }] : [];
}

/** Sessions to go before 团团's 作文 opens (0: open). */
export const essayIn = (p: Progress): number => Math.max(0, ESSAY_AFTER - (p.sessions ?? 0));

/** 📒 团团的作文, played on its own from the home screen. */
export const essayStage = (p: Progress, level: Level): Stage[] => {
  const notes = pickNotes(p, level, "essay", 1);
  return notes.length ? [{ kind: "essay", notes }] : [];
};

/** Her fastest 快手改 sentence at this level, in seconds. */
export const fastest = (p: Progress, level: Level): number | undefined => p.fastest?.[level];

/** Seconds to one decimal, as shown. */
export const roundSeconds = (seconds: number): number => Math.round(seconds * 10) / 10;

/** Records a fixed sentence's time; `record` when it beats her fastest at this level. */
export function withTime(p: Progress, level: Level, seconds: number): { progress: Progress; record: boolean } {
  const t = roundSeconds(seconds);
  const best = fastest(p, level);
  if (best !== undefined && t >= best) return { progress: p, record: false };
  return { progress: { ...p, fastest: { ...p.fastest, [level]: t } }, record: best !== undefined };
}

/** A 快手改 sentence is ⚡ when fixed within its time. */
export const isFast = (level: Level, seconds: number): boolean => seconds <= QUICK_SECONDS[level];

/** What happened in one stage, for the report card. */
export interface StageResult {
  kind: NoteKind;
  /** One stamp per note (three for 快手改). */
  stamps: Stamp[];
  /** 快手改 only: how many were ⚡. */
  fast?: number;
  /** ✍️ 金笔 earned. */
  pen?: boolean;
  /** 快手改 only: a new fastest time (seconds). */
  record?: number;
}

export interface Report {
  best: number;
  total: number;
  fast: number;
  pens: number;
  /** Compared with her best session before this one. */
  beatBest: boolean;
  line: string;
}

export function report(results: readonly StageResult[], bestBefore: number): Report {
  const stamps = results.flatMap((r) => r.stamps);
  const best = stamps.filter((s) => s === "优").length;
  const fast = results.reduce((n, r) => n + (r.fast ?? 0), 0);
  const pens = results.filter((r) => r.pen).length;
  const beatBest = best > bestBefore;
  let line: string;
  if (stamps.length && best === stamps.length) line = "全部都是“优”！团团的老师说：这是谁帮你改的？太厉害了！";
  else if (beatBest && bestBefore > 0) line = `这次有 ${best} 个“优”，比你以前最好的还多！`;
  else if (best > 0) line = `这次有 ${best} 个“优”！团团的字越来越少错了，都是你的功劳！`;
  else line = "团团今天写错的字可真多……幸好有你帮他！下次一定更好。";
  return { best, total: stamps.length, fast, pens, beatBest, line };
}

/** 团团's line on the way into the next stage (no button in between). */
export function nextStageLine(stage: Stage): string {
  if (stage.kind === "quick") return "下一关：⚡ 快手改！准备好了吗？";
  if (stage.kind === "essay") return "下一关：团团的作文 📒";
  return "再来一张 📝";
}
