/**
 * Content for 故事排排队: comic-strip stories to put back in order, and
 * 组句 warm-up sentences to build from chunks.
 *
 * Writing a story: each panel is one short sentence, in the right order.
 * Only one order should make sense, and the clues that fix it should be
 * words she can point at: time words (早上, 后来), connectors (先, 然后,
 * 因为…所以) and words that point back (它 → 小猫). A background panel
 * (我从小就怕水) can float anywhere as a flashback, so tie the next panel
 * to it (为了让我不再怕水…). Read a new story aloud in a few wrong
 * orders before adding it: `stories.test.ts`
 * checks the data, not that the story has only one sensible order.
 */

/** time: 时间词. connector: 关联词 and other order words (于是, 原来,
 * 终于). refer: words that point back to something said earlier (它,
 * 那个铅笔盒, 有了亮光), so the panel can't come before it. */
export type ClueKind = "time" | "connector" | "refer";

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
  /** 1 (P3): 4 panels. 2 (P4): 5 panels. 3 (P5): 6 panels. */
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
  level: Level;
  /** Chunks followed by ，(unless last), e.g. 因为下大雨，所以… */
  commaAfter?: number[];
  /** For 时间–人物–地点–事情 sentences: each chunk's role, so 🔍 can
   * show the pattern. The time comes first, then who, and the 事情 last;
   * an optional "how" chunk (一起) goes before or after the place, and
   * `alsoAccept` lists the other spot. Where who-then-time sounds just
   * as natural (外婆每天早上都…), `alsoAccept` can list that too. */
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
          { word: "我们", kind: "refer" },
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
          { word: "我们", kind: "refer" },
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
          { word: "我们", kind: "refer" },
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
        clues: [{ word: "它", kind: "refer" }],
      },
      {
        text: "因为小明很担心它，所以他马上跑回家叫妈妈。",
        picture: "😟🏃‍♂️🏠",
        clues: [
          { word: "因为", kind: "connector" },
          { word: "所以", kind: "connector" },
          { word: "它", kind: "refer" },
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
  // ---- P4 (level 2): 5 panels, fewer 先/然后/最后 ----
  {
    id: "lost-wallet",
    title: "失物招领",
    level: 2,
    intro: "团团画了一个捡到钱包的故事。",
    panels: [
      {
        text: "星期五放学后，我在学校食堂的桌子上发现了一个蓝色的钱包。",
        picture: "🏫👛",
        clues: [{ word: "星期五放学后", kind: "time" }],
      },
      {
        text: "我打开一看，里面除了一些零钱，还有一张写着“陈小美”的学生证。",
        picture: "👛🪙🪪",
        clues: [{ word: "里面", kind: "refer" }],
      },
      {
        text: "我想：丢了钱包，她一定很着急。于是，我马上把钱包送到了办公室。",
        picture: "🤔🏃🏢",
        clues: [
          { word: "她", kind: "refer" },
          { word: "于是", kind: "connector" },
        ],
      },
      {
        text: "第二天早上，一位女同学来到我们班上，向我连声道谢。",
        picture: "🌅👧🙏",
        clues: [{ word: "第二天早上", kind: "time" }],
      },
      {
        text: "原来，她就是陈小美。她说钱包里有妈妈给她买书的钱，幸好没有弄丢。",
        picture: "👧📚😊",
        clues: [
          { word: "原来", kind: "connector" },
          { word: "她", kind: "refer" },
        ],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "我还没打开钱包，怎么知道“她”是谁呢？" },
      { first: 4, then: 3, line: "“她就是陈小美”——可是“她”是谁？女同学还没出场呢！" },
      { first: 3, then: 2, line: "钱包还没送到办公室，女同学怎么就来道谢了？" },
    ],
  },
  {
    id: "bus-seat",
    title: "让座",
    level: 2,
    intro: "团团画了一个在巴士上的故事。",
    panels: [
      {
        text: "放学后，我背着沉重的书包坐巴士回家。车上人很多，我好不容易才找到一个座位。",
        picture: "🎒🚌💺",
        clues: [{ word: "放学后", kind: "time" }],
      },
      {
        text: "过了两站，一位拄着拐杖的老婆婆上了车，摇摇晃晃地站在我旁边。",
        picture: "👵🦯🚌",
        clues: [
          { word: "过了两站", kind: "time" },
          { word: "我旁边", kind: "refer" },
        ],
      },
      {
        text: "我心里很矛盾：我也很累，假装没看见，就可以一直坐到家了。",
        picture: "🤔💭",
        clues: [
          { word: "矛盾", kind: "refer" },
          { word: "假装没看见", kind: "refer" },
        ],
      },
      {
        text: "可是，看到她紧紧抓着扶手、满头大汗的样子，我还是站了起来，请她坐下。",
        picture: "🧍‍♂️💺👵",
        clues: [
          { word: "可是", kind: "connector" },
          { word: "还是", kind: "connector" },
          { word: "她", kind: "refer" },
        ],
      },
      {
        text: "老婆婆连声道谢。虽然我站了一路，腿很酸，但是心里却暖暖的。",
        picture: "🙏😊",
        clues: [
          { word: "虽然", kind: "connector" },
          { word: "但是", kind: "connector" },
          { word: "站了一路", kind: "refer" },
        ],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "老婆婆还没上车，我在矛盾什么呢？" },
      { first: 3, then: 2, line: "我都已经站起来让座了，怎么还在想要不要假装没看见？" },
      { first: 4, then: 3, line: "老婆婆都道过谢了，我才站起来让座？" },
      { first: 1, then: 0, line: "我还没上巴士，老婆婆怎么就站在我旁边了？" },
    ],
  },
  {
    id: "swimming",
    title: "学游泳",
    level: 2,
    intro: "团团画了一个学游泳的故事。",
    panels: [
      {
        text: "我从小就怕水，每次去游泳池，都只敢坐在池边看别人游。",
        picture: "👦😨🏊",
        clues: [{ word: "从小", kind: "time" }],
      },
      {
        text: "为了让我不再怕水，今年学校假期，妈妈给我报了游泳班。",
        picture: "📅👩📝",
        clues: [
          { word: "不再怕水", kind: "refer" },
          { word: "今年学校假期", kind: "time" },
        ],
      },
      {
        text: "第一堂课，我紧张得手脚发抖，一下水就喝了好几口水。",
        picture: "😰💦",
        clues: [{ word: "第一堂课", kind: "time" }],
      },
      {
        text: "虽然很害怕，但是在耐心的教练鼓励下，我每个星期都坚持去上课。",
        picture: "💪👨‍🏫",
        clues: [
          { word: "虽然", kind: "connector" },
          { word: "但是", kind: "connector" },
        ],
      },
      {
        text: "三个月后，我终于能一口气游完二十五米了！",
        picture: "🏊‍♂️🏅",
        clues: [
          { word: "三个月后", kind: "time" },
          { word: "终于", kind: "connector" },
        ],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "还没报游泳班，怎么就上“第一堂课”了？" },
      { first: 4, then: 3, line: "都游完二十五米了，还那么害怕吗？" },
      { first: 3, then: 2, line: "还没上第一堂课，怎么就“坚持”去上课了？" },
      { first: 2, then: 0, line: "妈妈说“为了让我不再怕水”——可是前面还没说我怕水呀！要先说清楚才行。" },
      { first: 1, then: 0, line: "“不再怕水”？我还没说自己怕水呢！" },
    ],
  },
  // ---- P5 (level 3): 6 panels, clues in the meaning more than in time words ----
  {
    id: "pencil-case",
    title: "冤枉",
    level: 3,
    intro: "团团画了一个关于铅笔盒的故事。",
    panels: [
      {
        text: "小华有一个新铅笔盒，是爸爸从日本带回来的，上面画着可爱的小熊。",
        picture: "✏️🐻🎁",
        clues: [{ word: "新铅笔盒", kind: "refer" }],
      },
      {
        text: "小华把它带到学校，同桌阿明看了很羡慕，还说自己也想要一个一模一样的。",
        picture: "👦😍",
        clues: [
          { word: "它", kind: "refer" },
          { word: "一模一样的", kind: "refer" },
        ],
      },
      {
        text: "几天后的数学课上，小华打开书包，却怎么也找不到那个铅笔盒。",
        picture: "🎒❓",
        clues: [
          { word: "几天后", kind: "time" },
          { word: "却", kind: "connector" },
          { word: "那个铅笔盒", kind: "refer" },
        ],
      },
      {
        text: "他想起阿明说过的话，便认定是阿明拿走的。下课后，他生气地质问阿明。",
        picture: "😠👉",
        clues: [
          { word: "说过的话", kind: "refer" },
          { word: "便", kind: "connector" },
          { word: "下课后", kind: "time" },
        ],
      },
      {
        text: "放学回到家，小华却在书桌上看见了铅笔盒——原来他早上忘了把它放进书包。",
        picture: "🏠🖊️😳",
        clues: [
          { word: "放学回到家", kind: "time" },
          { word: "原来", kind: "connector" },
          { word: "它", kind: "refer" },
        ],
      },
      {
        text: "第二天，小华一到学校就向阿明道歉。从此，他明白了不能随便冤枉别人。",
        picture: "🙇🤝",
        clues: [
          { word: "第二天", kind: "time" },
          { word: "从此", kind: "connector" },
        ],
      },
    ],
    wrongReadings: [
      { first: 3, then: 2, line: "铅笔盒还没不见，小华怎么就生气了？" },
      { first: 5, then: 4, line: "小华还不知道是自己忘了，怎么就去道歉了？" },
      { first: 2, then: 1, line: "阿明是什么时候说想要的？好像应该在铅笔盒不见之前吧？" },
      { first: 4, then: 3, line: "都在家里找到了，第二天还生阿明的气？" },
    ],
  },
  {
    id: "charity-sale",
    title: "义卖会",
    level: 3,
    intro: "团团画了一个义卖会的故事。",
    panels: [
      {
        text: "学校要举办慈善义卖会，老师请大家把不需要的东西带来捐出去。",
        picture: "🏫🎪📦",
        clues: [{ word: "要举办", kind: "time" }],
      },
      {
        text: "我在房间里翻来翻去，最后找出了一辆很久没玩的遥控车。",
        picture: "🔍🚗",
        clues: [{ word: "最后", kind: "connector" }],
      },
      {
        text: "可是，弟弟一看见我要把它捐出去，就紧紧地抱着不放。",
        picture: "👦🚗😭",
        clues: [
          { word: "可是", kind: "connector" },
          { word: "它", kind: "refer" },
        ],
      },
      {
        text: "我只好对他说：“义卖的钱会用来帮助生病的小朋友，他们比我们更需要。”",
        picture: "🗣️💝🏥",
        clues: [
          { word: "只好", kind: "connector" },
          { word: "他", kind: "refer" },
        ],
      },
      {
        text: "弟弟想了想，不但把遥控车交给了我，而且还捐出了自己最喜欢的积木。",
        picture: "🤔🚗🧱",
        clues: [
          { word: "想了想", kind: "connector" },
          { word: "不但", kind: "connector" },
          { word: "而且", kind: "connector" },
        ],
      },
      {
        text: "义卖会那天，看到我们的玩具被人买走，我和弟弟心里都甜甜的。",
        picture: "🎪😊😊",
        clues: [{ word: "义卖会那天", kind: "time" }],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "我还没找到遥控车，弟弟抱着的“它”是什么？" },
      { first: 4, then: 3, line: "弟弟都把遥控车交给我了，我还要劝他吗？" },
      { first: 5, then: 4, line: "玩具都卖掉了，弟弟才捐积木？太迟啦！" },
    ],
  },
  {
    id: "blackout",
    title: "停电的晚上",
    level: 3,
    intro: "团团画了一个停电的故事。",
    panels: [
      {
        text: "那天晚上，我正在客厅里做功课，屋子里突然一片漆黑。",
        picture: "🌙📚⬛",
        clues: [
          { word: "那天晚上", kind: "time" },
          { word: "突然", kind: "time" },
        ],
      },
      {
        text: "原来是停电了。妹妹吓得哇哇大哭，紧紧地拉着我的衣角。",
        picture: "💡❌👧😭",
        clues: [{ word: "原来", kind: "connector" }],
      },
      {
        text: "我一边安慰她，一边摸黑找到了抽屉里的手电筒。",
        picture: "🤗🔦",
        clues: [
          { word: "一边", kind: "connector" },
          { word: "她", kind: "refer" },
        ],
      },
      {
        text: "有了亮光，妹妹终于不哭了。我们便坐在窗边，看着天上的点点星光。",
        picture: "🔦🪟✨",
        clues: [
          { word: "有了亮光", kind: "refer" },
          { word: "终于", kind: "connector" },
          { word: "便", kind: "connector" },
        ],
      },
      {
        text: "过了一个多小时，电灯“啪”的一声亮了起来。",
        picture: "⏰💡",
        clues: [{ word: "过了一个多小时", kind: "time" }],
      },
      {
        text: "妹妹却有点舍不得地说：“哥哥，下次停电，我们还要一起看星星！”",
        picture: "👧⭐😊",
        clues: [
          { word: "却", kind: "connector" },
          { word: "下次", kind: "time" },
        ],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "妹妹还没哭，我安慰谁呀？" },
      { first: 3, then: 2, line: "还没找到手电筒，“亮光”是从哪里来的？" },
      { first: 5, then: 4, line: "灯还没亮，妹妹舍不得什么呢？" },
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
    level: 1,
    picture: "👧👧🎂",
  },
  {
    id: "taichi",
    chunks: ["每天早上", "外婆", "都在楼下", "打太极"],
    roles: W,
    // 外婆每天早上都在楼下打太极 is natural too (a daily habit, with 都).
    alsoAccept: [[1, 0, 2, 3]],
    level: 1,
    picture: "👵🌅🏢",
  },
  {
    id: "basketball",
    chunks: ["放学后", "哥哥", "在篮球场上", "打篮球"],
    roles: W,
    // 哥哥放学后在篮球场上打篮球 is natural too.
    alsoAccept: [[1, 0, 2, 3]],
    level: 1,
    picture: "🏫👦🏀",
  },
  {
    id: "hawker-breakfast",
    chunks: ["星期天早上", "爸爸", "在小贩中心", "吃早餐"],
    roles: W,
    // 爸爸星期天早上在小贩中心吃早餐 is natural too.
    alsoAccept: [[1, 0, 2, 3]],
    level: 1,
    picture: "👨🍳☕",
  },
  {
    id: "homework",
    chunks: ["昨天晚上", "我", "在房间里", "做功课"],
    roles: W,
    // 我昨天晚上在房间里做功课 is natural too.
    alsoAccept: [[1, 0, 2, 3]],
    level: 1,
    picture: "🌙📚✏️",
  },
  {
    id: "sentosa",
    chunks: ["假期里", "我们一家人", "在圣淘沙", "玩了一整天"],
    roles: W,
    level: 1,
    picture: "🏖️👨‍👩‍👧",
  },
  {
    id: "canteen",
    chunks: ["下课的时候", "同学们", "在食堂里", "排队买食物"],
    roles: W,
    level: 1,
    picture: "🔔🧑‍🤝‍🧑🍜",
  },
  // Other sentences.
  {
    id: "kite",
    chunks: ["妹妹", "开心地", "在滨海堤坝", "放风筝"],
    alsoAccept: [[0, 2, 1, 3]],
    level: 1,
    picture: "👧🪁🌊",
  },
  {
    id: "bus-zoo",
    chunks: ["我们", "一起", "坐巴士", "去动物园"],
    level: 1,
    picture: "🚌🦒",
  },
  // ---- P4 (level 2) ----
  {
    id: "folding-clothes",
    chunks: ["妈妈", "把洗好的衣服", "整整齐齐地", "放进了", "衣柜里"],
    alsoAccept: [[0, 2, 1, 3, 4]],
    level: 2,
    picture: "👩👕🗄️",
  },
  {
    id: "wet-homework",
    chunks: ["我的作业本", "被", "调皮的小猫", "弄湿了"],
    level: 2,
    picture: "📒🐱💦",
  },
  {
    id: "east-coast",
    chunks: ["上个周末", "我们全家", "一起", "在东海岸公园", "骑脚踏车"],
    roles: ["when", "who", "how", "where", "what"],
    // 一起 either side of the place; 我们全家上个周末… is natural too.
    alsoAccept: [
      [0, 1, 3, 2, 4],
      [1, 0, 2, 3, 4],
      [1, 0, 3, 2, 4],
    ],
    level: 2,
    picture: "🌊🚲👨‍👩‍👧",
  },
  {
    id: "library",
    chunks: ["放学后", "我和同学们", "在图书馆里", "安静地", "看书"],
    roles: ["when", "who", "where", "how", "what"],
    // 安静地 either side of the place; 我和同学们放学后… is natural too.
    alsoAccept: [
      [0, 1, 3, 2, 4],
      [1, 0, 2, 3, 4],
      [1, 0, 3, 2, 4],
    ],
    level: 2,
    picture: "🏫📚🤫",
  },
  {
    id: "rain-sports-day",
    chunks: ["因为下大雨", "所以", "学校的运动会", "改到了下个星期"],
    commaAfter: [0],
    level: 2,
    picture: "🌧️🏃‍♂️📅",
  },
  {
    id: "hot-run",
    chunks: ["虽然天气很热", "但是", "哥哥", "还是坚持", "跑完了五公里"],
    commaAfter: [0],
    level: 2,
    picture: "☀️🏃‍♂️💦",
  },
  // ---- P5 (level 3) ----
  {
    id: "newspaper",
    chunks: ["爷爷", "戴着老花眼镜", "仔细地", "阅读", "今天的报纸"],
    level: 3,
    picture: "👴👓📰",
  },
  {
    id: "picnic-rain",
    chunks: ["这场", "突如其来的大雨", "把正在野餐的我们", "淋得", "像落汤鸡一样"],
    level: 3,
    picture: "🧺🌧️🐔",
  },
  {
    id: "helpful",
    chunks: ["她", "不但", "成绩优秀", "而且", "乐于助人"],
    commaAfter: [2],
    level: 3,
    picture: "👧📝🤝",
  },
  {
    id: "reunion-dinner",
    chunks: ["每年农历新年前夕", "我们一家人", "都会", "在外婆家里", "热热闹闹地", "吃团圆饭"],
    commaAfter: [0],
    alsoAccept: [[0, 1, 2, 4, 3, 5]],
    level: 3,
    picture: "🧧🏮🍲",
  },
  {
    id: "class-wins",
    chunks: ["听到", "比赛获胜的消息", "全班同学", "高兴得", "跳了起来"],
    // 全班同学听到比赛获胜的消息，高兴得跳了起来 is also right.
    alsoAccept: [[2, 0, 1, 3, 4]],
    commaAfter: [1],
    level: 3,
    picture: "🏆🎉🧑‍🤝‍🧑",
  },
  {
    id: "even-if-rain",
    chunks: ["即使", "明天下雨", "运动会", "也会", "照常举行"],
    commaAfter: [1],
    level: 3,
    picture: "🌧️🏃‍♀️✅",
  },
];

export function getStory(id: string): OrderStory | undefined {
  return stories.find((s) => s.id === id);
}

/** Every accepted order of a chunk sentence, the first one first. */
export function acceptedOrders(s: ChunkSentence): number[][] {
  return [s.chunks.map((_, i) => i), ...(s.alsoAccept ?? [])];
}
