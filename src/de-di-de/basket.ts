import { createRng, seedFromString } from "../idiom-door/seededRandom";
import { DES, type De, type Phrase } from "./content";
import { parse, type Parsed } from "./parse";

/**
 * ⚡ 分篮子: phrases come one at a time and she taps 的 / 地 / 得. A
 * wrong basket only sends the phrase to the back of the line (no time
 * penalty), so every round ends with every phrase right. A combo
 * counts right answers in a row.
 */

export interface BasketItem {
  phrase: Phrase;
  parsed: Parsed;
}

export interface Tally {
  /** Phrases of this answer in the round. */
  total: number;
  /** Got right on the first try. */
  firstTry: number;
}

export interface BasketState {
  items: BasketItem[];
  /** Item indexes still to answer; the first is on screen. */
  queue: number[];
  /** Items answered wrong at least once. */
  missed: number[];
  combo: number;
  bestCombo: number;
  /** 🔍 steps used on the phrase on screen. */
  hintStep: number;
  hints: number;
}

export const toItem = (phrase: Phrase): BasketItem => {
  const parsed = parse(phrase.text);
  if (parsed.gaps.length !== 1) throw new Error(`${phrase.text}: a basket phrase needs exactly one gap`);
  return { phrase, parsed };
};

export const answerOf = (it: BasketItem): De => it.parsed.gaps[0].answer;

export function newBasket(phrases: Phrase[]): BasketState {
  const items = phrases.map(toItem);
  return { items, queue: items.map((_, i) => i), missed: [], combo: 0, bestCombo: 0, hintStep: 0, hints: 0 };
}

export const current = (s: BasketState): BasketItem | undefined =>
  s.queue.length ? s.items[s.queue[0]] : undefined;

export const isDone = (s: BasketState): boolean => s.queue.length === 0;

export type BasketResult = { right: true; item: BasketItem } | { right: false; item: BasketItem; picked: De };

export function answer(s: BasketState, picked: De): { state: BasketState; result: BasketResult } | null {
  const i = s.queue[0];
  if (i === undefined) return null;
  const item = s.items[i];
  if (answerOf(item) === picked) {
    const combo = s.combo + 1;
    return {
      state: { ...s, queue: s.queue.slice(1), combo, bestCombo: Math.max(s.bestCombo, combo), hintStep: 0 },
      result: { right: true, item },
    };
  }
  return {
    state: {
      ...s,
      queue: [...s.queue.slice(1), i],
      missed: s.missed.includes(i) ? s.missed : [...s.missed, i],
      combo: 0,
      hintStep: 0,
    },
    result: { right: false, item, picked },
  };
}

/** 🔍: the next hint step for the phrase on screen (1–3, then stays at 3). */
export function nextHint(s: BasketState): { state: BasketState; step: 1 | 2 | 3 } | null {
  if (isDone(s)) return null;
  const step = Math.min(3, s.hintStep + 1) as 1 | 2 | 3;
  return { state: { ...s, hintStep: step, hints: s.hints + 1 }, step };
}

/** How the round went for 的, 地 and 得 separately (for the report card). */
export function tallies(s: BasketState): Record<De, Tally> {
  const out = Object.fromEntries(DES.map((d) => [d, { total: 0, firstTry: 0 }])) as Record<De, Tally>;
  s.items.forEach((it, i) => {
    const t = out[answerOf(it)];
    t.total++;
    if (!s.missed.includes(i)) t.firstTry++;
  });
  return out;
}

/** Puts phrases in a fixed shuffled order for a seed, so tests can pin a round. */
export function shuffled<T>(list: readonly T[], seed: string): T[] {
  const out = [...list];
  const rng = createRng(seedFromString(seed));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
