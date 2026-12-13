import { charPinyin } from "../story-builder/pinyin";
import { DES, type De } from "./content";

/**
 * Splits 的地得 text (see the markup in `content.ts`) into cells, one per
 * character, and its gaps. A deciding word after the gap is written
 * only inside the braces ({地:爬}上树 is 地爬上树); one before it must
 * already be right there in the text. Throws on bad markup, or when a
 * deciding word before a gap isn't there, so broken content fails its
 * test instead of the game.
 */

export interface Cell {
  /** The right character (for a gap: its answer). */
  char: string;
  /** Index into `gaps` when this cell is a gap. */
  gap?: number;
}

export interface Gap {
  cell: number;
  answer: De;
  /** What 团团 wrote here (作文); the answer everywhere else. */
  written: De;
  /** The word that decides the answer, and where it is. */
  cue: string;
  cueSide: "after" | "before";
  cueCells: number[];
}

export interface Parsed {
  text: string;
  cells: Cell[];
  gaps: Gap[];
}

const MARK = /\{([^{}]*)\}/g;
const isDe = (s: string): s is De => (DES as readonly string[]).includes(s);
const len = (s: string) => Array.from(s).length;

export function parse(text: string): Parsed {
  const cells: Cell[] = [];
  const gaps: Gap[] = [];
  let last = 0;
  const push = (s: string) => {
    for (const char of Array.from(s)) {
      if ("{}:<".includes(char)) throw new Error(`${text}: stray "${char}"`);
      cells.push({ char });
    }
  };
  for (const m of text.matchAll(MARK)) {
    push(text.slice(last, m.index));
    const [answer, rawCue = "", written = answer, ...rest] = m[1].split(":");
    const before = rawCue.startsWith("<");
    const cue = before ? rawCue.slice(1) : rawCue;
    if (!isDe(answer) || !isDe(written) || cue === "" || rest.length > 0) throw new Error(`${text}: bad gap {${m[1]}}`);
    if (before && answer !== "的") throw new Error(`${text}: only 的 can look back with "<" ({${m[1]}})`);
    const cueSide = answer === "得" || before ? "before" : "after";
    const cell = cells.length;
    if (cueSide === "before") {
      const prev = cells.slice(cell - len(cue), cell);
      if (prev.length !== len(cue) || prev.some((c) => c.gap !== undefined) || prev.map((c) => c.char).join("") !== cue) {
        throw new Error(`${text}: "${cue}" isn't right before {${m[1]}}`);
      }
    }
    const cueCells = Array.from({ length: len(cue) }, (_, i) => (cueSide === "before" ? cell - len(cue) + i : cell + 1 + i));
    gaps.push({ cell, answer, written, cue, cueSide, cueCells });
    cells.push({ char: answer, gap: gaps.length - 1 });
    // A word after the gap is written inside the braces only.
    if (cueSide === "after") push(cue);
    last = (m.index ?? 0) + m[0].length;
  }
  push(text.slice(last));
  for (const g of gaps) {
    if (g.answer === "的" && g.cueSide === "before" && !/^[。！？，”…]?$/.test(cells[g.cell + 1]?.char ?? "")) {
      throw new Error(`${text}: a 的 that looks back must end the sentence`);
    }
  }
  return { text, cells, gaps };
}

/** The text with every gap right. */
export const correctText = (p: Parsed): string => p.cells.map((c) => c.char).join("");

/** The text as 团团 wrote it (作文). */
export const writtenText = (p: Parsed): string =>
  p.cells.map((c) => (c.gap === undefined ? c.char : p.gaps[c.gap].written)).join("");

/** Gaps where 团团 wrote the wrong one. */
export const wrongGaps = (p: Parsed): number[] => p.gaps.flatMap((g, i) => (g.written !== g.answer ? [i] : []));

/**
 * Pinyin per cell. Every gap reads "de", whatever goes in it (or
 * whatever 团团 wrote there), so the pinyin can never give the answer
 * away: pinyin tools tend to read 地 as dì and 得 as dé.
 */
export function cellPinyin(p: Parsed): string[] {
  const py = charPinyin(correctText(p));
  return p.cells.map((c, i) => (c.gap !== undefined ? "de" : (py[i] ?? "")));
}

/** The text for 🔊: each gap is read "de" (的 always is), so it gives nothing away. */
export const speechText = (p: Parsed): string => p.cells.map((c) => (c.gap !== undefined ? "的" : c.char)).join("");
