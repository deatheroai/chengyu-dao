import type { De, Level } from "./content";
import type { Progress } from "./progress";

/**
 * 📖 The short lesson before a level (2026-12-13: she was guessing, the
 * pictures didn't stick). One card per basket: the character with its
 * part lit (勺 土 彳), the line to remember, and two examples from that
 * level with the deciding word lit. Then a few practice phrases,
 * untimed, with the deciding word glowing before she answers. It plays
 * the first time she reaches a level, and can be replayed from home.
 */

export interface LessonCard {
  de: De;
  /** Only for the P5 cards that teach something new. */
  title?: string;
  line?: string;
  /** Phrases in content markup, answered, with the deciding word lit. */
  examples: string[];
}

export interface Lesson {
  id: string;
  level: Level;
  cards: LessonCard[];
  /** Practice phrases (texts from PHRASES at this level). */
  practice: string[];
}

export const LESSONS: readonly Lesson[] = [
  {
    id: "p3",
    level: 3,
    cards: [
      { de: "的", examples: ["团团{的:竹子}", "甜甜{的:冰淇淋}"] },
      { de: "地", examples: ["偷偷{地:吃}了一口", "慢慢{地:爬}上树"] },
    ],
    practice: ["胖胖{的:熊猫}", "轻轻{地:摸}小猫", "红红{的:苹果}"],
  },
  {
    id: "p3-de",
    level: 3,
    cards: [{ de: "得", examples: ["跑{得:跑}很快", "吃{得:吃}很饱"] }],
    practice: ["跳{得:跳}很高", "静静{地:坐}着", "写{得:写}很整齐"],
  },
  {
    id: "p4",
    level: 4,
    cards: [
      { de: "的", line: "前面可以说得很长，看看后面是不是东西", examples: ["又香又甜{的:榴莲}", "团团最喜欢{的:零食}"] },
      { de: "地", line: "前面可以说得很长，看看后面是不是动作", examples: ["一步一步{地:爬}上楼梯", "静悄悄{地:溜}进厨房"] },
      { de: "得", line: "后面可以说得很长，先看前面是不是动作", examples: ["睡{得:睡}像一只小猪", "跳{得:跳}比袋鼠还高"] },
    ],
    practice: ["热腾腾{的:鸡饭}", "拼命{地:追}巴士", "玩{得:玩}忘了回家"],
  },
  {
    id: "p5",
    level: 5,
    cards: [
      {
        de: "得",
        title: "心情也用双人「得」",
        line: "急、热、累、高兴……后面说成了什么样子，也用「得」",
        examples: ["急{得:急}团团转", "热{得:热}满头大汗"],
      },
      {
        de: "的",
        title: "句子最后的白勺「的」",
        line: "后面没有东西了：说是谁的、是什么样的",
        examples: ["这根竹子是我{的:<我}。", "这个蛋糕是团团做{的:<做}。"],
      },
    ],
    practice: ["饿{得:饿}肚子咕咕叫", "这碗面是辣{的:<辣}。", "手忙脚乱{地:找}钥匙"],
  },
];

export const lessonById = (id: string): Lesson | undefined => LESSONS.find((l) => l.id === id);

/** The lessons that belong to a level now (P3's 得 card once 得 has joined). */
export function lessonsFor(level: Level, kinds: readonly De[]): Lesson[] {
  return LESSONS.filter((l) => l.level === level && (l.id !== "p3-de" || kinds.includes("得")));
}

/** The lesson to play before this round, if she hasn't had it yet. */
export function lessonDue(p: Progress, level: Level, kinds: readonly De[]): Lesson | undefined {
  return lessonsFor(level, kinds).find((l) => !p.lessons.includes(l.id));
}

export const withLesson = (p: Progress, id: string): Progress =>
  p.lessons.includes(id) ? p : { ...p, lessons: [...p.lessons, id] };
