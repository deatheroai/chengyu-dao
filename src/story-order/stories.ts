/**
 * Content for 故事排排队: comic-strip stories to put back in order, and
 * 组句 warm-up sentences to build from chunks.
 *
 * Writing a story: each panel is one short sentence, in the right order.
 * Only one order should make sense, and the clues that fix it should be
 * words she can point at: time words (早上, 后来), connectors (先, 然后,
 * 因为…所以) and pronouns that point back (它 → 小猫). Read a new story
 * aloud in a few wrong orders before adding it: `stories.test.ts`
 * checks the data, not that the story has only one sensible order.
 */

export type ClueKind = "time" | "connector" | "pronoun";

export interface Clue {
  /** Must appear in the panel's text. */
  word: string;
  kind: ClueKind;
}

export interface Panel {
  text: string;
  /** An emoji scene, 2–4 emoji. */
  picture: string;
  clues: Clue[];
}

export interface WrongReading {
  /** Panel indices (in the right order) of a wrong neighbouring pair:
   * `first` placed straight before `then`. */
  first: number;
  then: number;
  /** What 团团 says after reading the pair in that order. */
  line: string;
}

export type Level = 1 | 2 | 3;

export interface OrderStory {
  id: string;
  title: string;
  /** 1: 4 panels, first locked. 2: 5 panels, first locked. 3: 6, none. */
  level: Level;
  /** One line of setting, read aloud before the strip. */
  intro?: string;
  /** In the right order. */
  panels: Panel[];
  wrongReadings?: WrongReading[];
}

/** What a chunk says, in a 时间–人物–地点–事情 sentence. */
export type ChunkRole = "when" | "who" | "how" | "where" | "what";

export const ROLE_LABELS: Record<ChunkRole, string> = {
  when: "什么时候",
  who: "谁",
  how: "怎样",
  where: "在哪里",
  what: "做什么",
};

export interface ChunkSentence {
  id: string;
  /** In the first right order. No punctuation: the page adds ，and 。 */
  chunks: string[];
  /** Other natural orders, as chunk indices, e.g. [1, 0, 2, 3]. */
  alsoAccept?: number[][];
  /** For 时间–人物–地点–事情 sentences: each chunk's role, so 🔍 can
   * show the pattern. The time comes first, then who, and the 事情 last;
   * an optional "how" chunk (一起) goes before or after the place, and
   * `alsoAccept` lists the other spot. */
  roles?: ChunkRole[];
  picture: string;
}

export const PANELS_PER_LEVEL: Record<Level, number> = { 1: 4, 2: 5, 3: 6 };

export const stories: OrderStory[] = [
  {
    id: "pasar-shopping",
    title: "去巴刹",
    level: 1,
    intro: "团团画了一个去巴刹买菜的故事。",
    panels: [
      {
        text: "星期天早上，我跟妈妈去巴刹买菜。",
        picture: "🌅👩‍👧🧺",
        clues: [{ word: "星期天早上", kind: "time" }],
      },
      {
        text: "我们先到菜摊买了青菜和番茄。",
        picture: "🥬🍅",
        clues: [
          { word: "我们", kind: "pronoun" },
          { word: "先", kind: "connector" },
        ],
      },
      {
        text: "然后，妈妈在鱼摊挑了一条大鱼。",
        picture: "🐟👩",
        clues: [{ word: "然后", kind: "connector" }],
      },
      {
        text: "最后，我们提着满满的篮子，高高兴兴地回家了。",
        picture: "🧺🏠😊",
        clues: [
          { word: "最后", kind: "connector" },
          { word: "我们", kind: "pronoun" },
        ],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "咦？“然后”跑到“先”的前面去了！" },
      { first: 3, then: 2, line: "篮子都提回家了，妈妈怎么还在挑鱼？" },
      { first: 3, then: 1, line: "都回家了，还在买青菜？" },
    ],
  },
  {
    id: "birthday-cake",
    title: "生日蛋糕",
    level: 1,
    intro: "团团画了一个做蛋糕的故事。",
    panels: [
      {
        text: "今天是爸爸的生日，我和姐姐想给他一个惊喜。",
        picture: "🎂🎁👧👧",
        clues: [{ word: "今天", kind: "time" }],
      },
      {
        text: "我们先把面粉、鸡蛋和牛奶放进大碗里，搅拌均匀。",
        picture: "🥣🥚🥛",
        clues: [
          { word: "我们", kind: "pronoun" },
          { word: "先", kind: "connector" },
        ],
      },
      {
        text: "接着，姐姐把面糊倒进烤盘，放进烤箱里烤。",
        picture: "🔥⏲️",
        clues: [{ word: "接着", kind: "connector" }],
      },
      {
        text: "爸爸下班回家，看到香喷喷的蛋糕，笑得合不拢嘴。",
        picture: "👨🎂😄",
        clues: [{ word: "下班回家", kind: "time" }],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "面糊还没做好，烤箱里烤的是什么呀？" },
      { first: 3, then: 2, line: "爸爸都看到蛋糕了，姐姐才去烤？蛋糕还是生的呢！" },
      { first: 3, then: 1, line: "蛋糕都做好了，怎么又从面粉开始？" },
    ],
  },
  {
    id: "hurt-kitten",
    title: "受伤的小猫",
    level: 1,
    intro: "团团画了一个关于小猫的故事。",
    panels: [
      {
        text: "放学后，小明在组屋楼下看见一只小猫。",
        picture: "🏢🐱👦",
        clues: [{ word: "放学后", kind: "time" }],
      },
      {
        text: "它的腿受伤了，一直喵喵地叫。",
        picture: "🐱🩹",
        clues: [{ word: "它", kind: "pronoun" }],
      },
      {
        text: "因为小明很担心它，所以他马上跑回家叫妈妈。",
        picture: "😟🏃‍♂️🏠",
        clues: [
          { word: "因为", kind: "connector" },
          { word: "所以", kind: "connector" },
          { word: "它", kind: "pronoun" },
        ],
      },
      {
        text: "后来，妈妈和小明把小猫送到了兽医诊所。",
        picture: "👩👦🐱🩺",
        clues: [{ word: "后来", kind: "time" }],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "小明还不知道小猫受伤了，怎么就担心了？" },
      { first: 3, then: 2, line: "小猫都送到兽医那里了，小明才跑回家叫妈妈？" },
      { first: 3, then: 1, line: "到了兽医诊所，小猫的腿才受伤？" },
    ],
  },
];

/** The 时间–人物–地点–事情 order every sentence with roles follows
 * (a "how" chunk, if any, can sit on either side of "where"). */
export const ROLE_ORDER: ChunkRole[] = ["when", "who", "where", "what"];

const W: ChunkRole[] = ROLE_ORDER;

export const chunkSentences: ChunkSentence[] = [
  // 时间–人物–地点–事情: the time goes first, then who, where, and what.
  {
    id: "baking",
    chunks: ["星期六下午", "我和姐姐", "一起", "在厨房里", "做蛋糕"],
    roles: ["when", "who", "how", "where", "what"],
    // …我和姐姐在厨房里一起做蛋糕 is also right.
    alsoAccept: [[0, 1, 3, 2, 4]],
    picture: "👧👧🎂",
  },
  {
    id: "taichi",
    chunks: ["每天早上", "外婆", "都在楼下", "打太极"],
    roles: W,
    picture: "👵🌅🏢",
  },
  {
    id: "basketball",
    chunks: ["放学后", "哥哥", "在篮球场上", "打篮球"],
    roles: W,
    picture: "🏫👦🏀",
  },
  {
    id: "hawker-breakfast",
    chunks: ["星期天早上", "爸爸", "在小贩中心", "吃早餐"],
    roles: W,
    picture: "👨🍳☕",
  },
  {
    id: "homework",
    chunks: ["昨天晚上", "我", "在房间里", "做功课"],
    roles: W,
    picture: "🌙📚✏️",
  },
  {
    id: "sentosa",
    chunks: ["假期里", "我们一家人", "在圣淘沙", "玩了一整天"],
    roles: W,
    picture: "🏖️👨‍👩‍👧",
  },
  {
    id: "canteen",
    chunks: ["下课的时候", "同学们", "在食堂里", "排队买食物"],
    roles: W,
    picture: "🔔🧑‍🤝‍🧑🍜",
  },
  // Other sentences.
  {
    id: "kite",
    chunks: ["妹妹", "开心地", "在滨海堤坝", "放风筝"],
    alsoAccept: [[0, 2, 1, 3]],
    picture: "👧🪁🌊",
  },
  {
    id: "bus-zoo",
    chunks: ["我们", "一起", "坐巴士", "去动物园"],
    picture: "🚌🦒",
  },
];

export function getStory(id: string): OrderStory | undefined {
  return stories.find((s) => s.id === id);
}

/** Panels that start in place and can't be moved. */
export function lockedPanels(story: OrderStory): number[] {
  return story.level === 3 ? [] : [0];
}

/** Every accepted order of a chunk sentence, the first one first. */
export function acceptedOrders(s: ChunkSentence): number[][] {
  return [s.chunks.map((_, i) => i), ...(s.alsoAccept ?? [])];
}
