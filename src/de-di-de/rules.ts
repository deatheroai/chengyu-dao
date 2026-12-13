import type { De } from "./content";
import type { Gap } from "./parse";

/**
 * The one rule, three ways: look at the word next to the gap.
 * 的 + a thing 📦, 地 + an action 🏃, an action (or a feeling) + 得 +
 * how it went 📏. No DOM, so it can be tested.
 */

export const PICTURE: Record<De, string> = { 的: "📦", 地: "🏃", 得: "📏" };

/** What each basket holds, in a few words (on the basket and the rule card). */
export const BASKET: Record<De, string> = { 的: "+ 东西", 地: "+ 动作", 得: "动作 + 怎么样" };

/** Whether a gap is 的 at the end of a sentence (这是我的). */
export const endsSentence = (g: Gap): boolean => g.answer === "的" && g.cueSide === "before";

/** The rule card: the last hint step, and shown after a wrong pick. */
export function ruleCard(g: Gap): string {
  if (endsSentence(g)) return "📦 句子最后的「的」：说是谁的、是什么样的，像“这是我的”。";
  if (g.answer === "的") return "📦「的」后面跟着东西：团团的竹子、甜甜的冰淇淋。";
  if (g.answer === "地") return "🏃「地」后面跟着动作：慢慢地爬、偷偷地吃。";
  return "📏「得」前面是动作或心情，后面说怎么样：跑得快、急得团团转。";
}

/** Said after a wrong pick: points at the word that decides it. Never "wrong". */
export function whyLine(g: Gap): string {
  if (endsSentence(g)) return `后面没有词了：是“${g.cue}的”，用 📦「的」。`;
  if (g.answer === "的") return `「${g.cue}」是东西，前面用 📦「的」。`;
  if (g.answer === "地") return `「${g.cue}」是动作，前面用 🏃「地」。`;
  return `后面在说「${g.cue}」得怎么样，用 📏「得」。`;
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
