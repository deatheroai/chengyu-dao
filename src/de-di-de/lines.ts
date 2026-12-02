import type { De, Phrase } from "./content";
import type { Gap } from "./parse";
import { whyLine } from "./rules";

/** What 团团 says on the 的地得 page. No DOM, so it can be tested. */

export function homeLine(rounds: number): string {
  if (rounds === 0) return "糟糕！老师说我的“de”全乱了……你能帮我把它们分进三个篮子吗？🙏";
  if (rounds < 3) return `你已经帮我分了 ${rounds} 篮！今天再帮我分一篮，好吗？`;
  return `你已经帮我分了 ${rounds} 篮，我的“de”越来越整齐了！再来一篮吗？`;
}

/** After a wrong basket: a funny line if the phrase has one for this pick, then why. Never "wrong". */
export function wrongLine(phrase: Phrase | undefined, gap: Gap, picked: De): string {
  const funny = phrase?.oops?.[picked];
  return funny ? `${funny} ${whyLine(gap)}` : `不是「${picked}」哦～${whyLine(gap)}`;
}

const PRAISE = ["对了！", "好快！", "分得好！", "就是它！", "没错！", "厉害！"];

/** A different cheer each time (n = right answers so far, from 1). */
export const praise = (n: number): string => PRAISE[(n - 1) % PRAISE.length];

/** Cheered at combo milestones. */
export function comboLine(combo: number): string | undefined {
  if (combo === 5) return "连对 5 个！🔥";
  if (combo === 10) return "连对 10 个！团团看呆了！🔥🔥";
  if (combo > 10 && combo % 5 === 0) return `连对 ${combo} 个！你是“de”大王！👑`;
  return undefined;
}
