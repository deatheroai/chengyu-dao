import type { De, NoteKind, Phrase } from "./content";
import type { Stamp } from "./note";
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

/** When a round starts. */
export function basketOpenLine(starter: boolean, timed: boolean): string {
  if (starter) return "先试四个，不计时！看看空格后面：是东西，还是动作？";
  return timed ? "⚡ 准备好了吗？分得越快越好！" : "慢慢来，分对就好！";
}


/** When a note opens. */
export function noteOpenLine(kind: NoteKind): string {
  if (kind === "essay") return "这是我的作文，“de”都写好了，可是有几个好像不对……点一点你觉得写错的“de”。检查完就按“改好了”。";
  return "这是我的日记，“de”全被我擦掉了！帮我一个一个填回去吧。";
}

/** At the end of a note, with its stamp. */
export function noteStampLine(stamp: Stamp, kind: NoteKind): string {
  if (stamp === "优") return kind === "essay" ? "全部找到了！老师一定会给我一个大大的“优”！" : "一个都没填错！我的日记整整齐齐！";
  if (stamp === "良") return kind === "essay" ? "全部找到了！有几个对的也被你圈了，下次看仔细一点！" : "全部填好了！有几个想了两次，下次会更快！";
  return kind === "essay" ? "还有几个没找到，红圈里是正确的。下次一定会更好，加油！" : "填好了！多看看空格旁边的词，下次会更顺，加油！";
}

/** 作文: tapping a “de” that was right. Never a telling-off. */
export function rightTapLine(ink: number): string {
  if (ink <= 0) return "这个是对的哦！红笔没墨水了，我们一起看看还有哪几个。";
  return `这个是对的哦～红笔还有 ${ink} 滴墨水，慢慢找。`;
}

export const foundLine = "被你找到了！这里应该是哪一个？";

/** The 🏅 report card's line, from this round's weakest kind. */
export function reportLine(weak: De | undefined): string {
  if (!weak) return "三个篮子都分得很好！团团的“de”终于整齐了！";
  const tip: Record<De, string> = {
    的: "下次多看看空格后面是不是一样东西 📦",
    地: "下次多看看空格后面是不是一个动作 🏃",
    得: "下次多看看空格前面是不是一个动作或心情 📏",
  };
  return `「${weak}」还有点难，${tip[weak]}。下一轮会多来几个！`;
}
