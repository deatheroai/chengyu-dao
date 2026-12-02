import type { De, Note } from "./content";
import { parse, wrongGaps, type Parsed } from "./parse";

/**
 * 📝 团团的日记: every gap blank; she fills them in order by tapping
 * 的 / 地 / 得. A wrong pick only counts as a slip; the gap waits for
 * the right one.
 *
 * 📒 团团的作文: 团团 filled every gap and some are wrong. She taps the
 * ones she thinks are wrong (only the gaps can be tapped), without
 * being told how many, then picks the right one. Tapping a gap that
 * was right costs a drop of red ink; 改好了 ends it.
 */

export type Stamp = "优" | "良" | "加油";
export const INK = 3;

export interface ParsedNote {
  note: Note;
  parsed: Parsed;
}

export const parseNote = (note: Note): ParsedNote => ({ note, parsed: parse(note.text) });

// ───────────── 📝 diary ─────────────

export interface FillState {
  /** Gaps filled (always in order: the next one is `filled.length`). */
  filled: number;
  /** Wrong picks, by gap. */
  slips: number[];
  hintStep: number;
  hints: number;
}

export const newFill = (): FillState => ({ filled: 0, slips: [], hintStep: 0, hints: 0 });

export const fillDone = (p: ParsedNote, s: FillState): boolean => s.filled >= p.parsed.gaps.length;

export function fill(p: ParsedNote, s: FillState, picked: De): { state: FillState; right: boolean } | null {
  const g = p.parsed.gaps[s.filled];
  if (!g) return null;
  if (g.answer === picked) return { state: { ...s, filled: s.filled + 1, hintStep: 0 }, right: true };
  return { state: { ...s, slips: [...s.slips, s.filled] }, right: false };
}

export function fillHint(p: ParsedNote, s: FillState): { state: FillState; step: 1 | 2 | 3; gap: number } | null {
  if (fillDone(p, s)) return null;
  const step = Math.min(3, s.hintStep + 1) as 1 | 2 | 3;
  return { state: { ...s, hintStep: step, hints: s.hints + 1 }, step, gap: s.filled };
}

/** 优: at most one slip. 良: slips on at most half the gaps. 加油: more. Hints never lower it. */
export function fillStamp(p: ParsedNote, s: FillState): Stamp {
  const slipped = new Set(s.slips).size;
  if (s.slips.length <= 1) return "优";
  return slipped <= Math.ceil(p.parsed.gaps.length / 2) ? "良" : "加油";
}

// ───────────── 📒 essay ─────────────

export interface CheckState {
  ink: number;
  /** Wrong gaps she found, in order. */
  found: number[];
  /** Found gaps she fixed with the right pick. */
  fixed: number[];
  /** Right gaps she tapped. */
  wrongTaps: number[];
  wrongPicks: number;
  /** "ink": ran out. "done": 改好了 tapped. */
  ended?: "ink" | "done";
}

export const newCheck = (): CheckState => ({ ink: INK, found: [], fixed: [], wrongTaps: [], wrongPicks: 0 });

export type TapResult = { kind: "found"; gap: number } | { kind: "nothing" } | { kind: "wrong"; out: boolean };

/** Tapping a cell. Only gaps react. */
export function tap(p: ParsedNote, s: CheckState, cell: number): { state: CheckState; result: TapResult } {
  const nothing = { state: s, result: { kind: "nothing" } as TapResult };
  const gap = p.parsed.cells[cell]?.gap;
  if (s.ended || gap === undefined || s.found.includes(gap) || s.wrongTaps.includes(gap)) return nothing;
  if (wrongGaps(p.parsed).includes(gap)) {
    return { state: { ...s, found: [...s.found, gap] }, result: { kind: "found", gap } };
  }
  const ink = s.ink - 1;
  return {
    state: { ...s, ink, wrongTaps: [...s.wrongTaps, gap], ended: ink <= 0 ? "ink" : undefined },
    result: { kind: "wrong", out: ink <= 0 },
  };
}

/** Picking the right one for a found gap. A wrong pick costs no ink. */
export function fix(p: ParsedNote, s: CheckState, gap: number, picked: De): { state: CheckState; right: boolean } {
  if (!s.found.includes(gap) || s.fixed.includes(gap)) return { state: s, right: false };
  if (p.parsed.gaps[gap].answer === picked) return { state: { ...s, fixed: [...s.fixed, gap] }, right: true };
  return { state: { ...s, wrongPicks: s.wrongPicks + 1 }, right: false };
}

export const finish = (s: CheckState): CheckState => (s.ended ? s : { ...s, ended: "done" });

/** Wrong gaps not found yet. */
export const missed = (p: ParsedNote, s: CheckState): number[] =>
  wrongGaps(p.parsed).filter((g) => !s.found.includes(g));

/** 优: all found with at most one wrong tap. 良: all found. 加油: some missed. */
export function checkStamp(p: ParsedNote, s: CheckState): Stamp {
  if (missed(p, s).length > 0) return "加油";
  return s.wrongTaps.length <= 1 ? "优" : "良";
}
