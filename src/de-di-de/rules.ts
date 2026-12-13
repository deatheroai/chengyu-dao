import type { De } from "./content";
import type { Gap } from "./parse";

/**
 * The one rule, three ways: look at the word next to the gap. Each
 * character carries its own reminder in the part that tells its job
 * (2026-12-13, after the child kept guessing with 📦🏃📏, which had
 * nothing to do with how the characters look):
 *  - 的 = 白 + 勺 🥄: a spoon is a thing, so a thing comes after.
 *  - 地 = 土 + 也 🏃: you run on the ground, so an action comes after.
 *  - 得 = 彳 (双人旁) 🏁: after the race, say how it went.
 * No DOM, so it can be tested.
 */

export const PICTURE: Record<De, string> = { 的: "🥄", 地: "🏃", 得: "🏁" };

/** The part of each character that gives its job away. */
export const PART: Record<De, string> = { 的: "勺", 地: "土", 得: "彳" };

/** Indexes of that part's strokes in the character (hanzi-writer-data order). */
export const PART_STROKES: Record<De, number[]> = { 的: [5, 6, 7], 地: [0, 1, 2], 得: [0, 1, 2] };

/** What each basket holds, in a few words (on the basket). */
export const BASKET: Record<De, string> = { 的: "+ 东西", 地: "+ 动作", 得: "动作 + 怎么样" };

/** The short line to remember, the same everywhere. */
export const MNEMONIC: Record<De, string> = {
  的: "白勺「的」，后面放东西（勺子是东西）",
  地: "土也「地」，后面是动作（在土地上跑）",
  得: "双人「得」，跑完说跑得怎么样",
};

/** Whether a gap is 的 at the end of a sentence (这是我的). */
export const endsSentence = (g: Gap): boolean => g.answer === "的" && g.cueSide === "before";

/** The rule card: the last hint step. */
export function ruleCard(g: Gap): string {
  if (endsSentence(g)) return "🥄 句子最后的「的」：说是谁的、是什么样的，像“这是我的”。";
  return `${PICTURE[g.answer]} ${MNEMONIC[g.answer]}`;
}

/**
 * The quick explainer after a wrong answer: always the same shape, so it
 * sticks. `tag` labels the deciding word; `rule` names the character by
 * its part.
 */
export interface Explain {
  cue: string;
  tag: string;
  rule: string;
}

export function explain(g: Gap): Explain {
  if (endsSentence(g)) return { cue: g.cue, tag: "后面没有词了", rule: `是“${g.cue}的” → 🥄 白勺「的」` };
  if (g.answer === "的") return { cue: g.cue, tag: "🥄 东西", rule: "→ 白勺「的」" };
  if (g.answer === "地") return { cue: g.cue, tag: "🏃 动作", rule: "→ 土也「地」" };
  return { cue: g.cue, tag: "🏁 后面说怎么样", rule: "→ 双人「得」" };
}

/** The explainer as one line, for 团团's bubble (diary and 作文). */
export function whyLine(g: Gap): string {
  const e = explain(g);
  return endsSentence(g) ? `「${e.cue}」${e.tag}，${e.rule}` : `「${e.cue}」= ${e.tag} ${e.rule}`;
}

export interface Hint {
  /** 1: the deciding word lights up; 2: a question about it; 3: the rule card. */
  step: 1 | 2 | 3;
  /** Cells to light up. */
  cells: number[];
  line: string;
}

/** 🔍 提示, one step per tap. Hints never cost anything. */
export function hintFor(g: Gap, step: 1 | 2 | 3): Hint {
  const cells = g.cueCells;
  if (step === 1) {
    const where = g.cueSide === "after" ? "后面" : "前面";
    return { step, cells, line: `看看空格${where}：「${g.cue}」。` };
  }
  if (step === 2) {
    // Step 2 mustn't say the answer: no 的/地/得 in these lines.
    if (endsSentence(g)) return { step, cells, line: `「${g.cue}」后面就没有词了，句子结束了。` };
    if (g.cueSide === "after") return { step, cells, line: `「${g.cue}」是一样东西，还是一个动作？` };
    return { step, cells, line: `先「${g.cue}」，后面是不是在说${g.cue}成了什么样子？` };
  }
  return { step, cells, line: ruleCard(g) };
}
