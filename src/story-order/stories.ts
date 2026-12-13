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
  /** Who says it, for a dialogue: shown as a name tag. */
  speaker?: string;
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
  /** No longer dealt (too easy), kept so saved records still find it. */
  retired?: boolean;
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
    retired: true,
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
    retired: true,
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
    retired: true,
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
  // ---- P4 (level 2): dialogues and explanations ----
  {
    id: "late-for-school",
    title: "迟到了",
    level: 2,
    intro: "团团画了老师和小明的对话。",
    panels: [
      {
        speaker: "老师",
        text: "小明，已经八点十五分了，你怎么现在才到？",
        picture: "🧑‍🏫⏰",
        clues: [{ word: "怎么现在才到", kind: "refer" }],
      },
      {
        speaker: "小明",
        text: "对不起，老师。我在巴士站等了很久，巴士一直没有来。",
        picture: "👦🚏",
        clues: [{ word: "对不起", kind: "refer" }],
      },
      {
        speaker: "老师",
        text: "那你为什么不早一点出门呢？",
        picture: "🧑‍🏫❓",
        clues: [
          { word: "那", kind: "connector" },
          { word: "早一点出门", kind: "refer" },
        ],
      },
      {
        speaker: "小明",
        text: "其实我很早就出门了，可是走到半路，发现忘了带作业，只好跑回家去拿。",
        picture: "👦🏃📒",
        clues: [
          { word: "其实", kind: "connector" },
          { word: "只好", kind: "connector" },
        ],
      },
      {
        speaker: "老师",
        text: "原来是这样。下次前一天晚上就把书包收拾好，就不会这么匆忙了。",
        picture: "🧑‍🏫💡🎒",
        clues: [
          { word: "原来", kind: "connector" },
          { word: "书包收拾好", kind: "refer" },
        ],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "小明说巴士没来——这并没有回答“为什么不早一点出门”呀。" },
      { first: 3, then: 2, line: "小明说“其实我很早就出门了”——可是老师还没问他为什么不早点出门呀！" },
      { first: 4, then: 3, line: "老师说“原来是这样”，可是小明还没说忘了带作业呢！" },
      { first: 1, then: 0, line: "小明一开口就说对不起——老师还没问他呢！" },
    ],
  },
  {
    id: "save-water",
    title: "节约用水",
    level: 2,
    intro: "团团画了一段说明节约用水的文字。",
    panels: [
      {
        text: "新加坡是一个小岛，没有足够的天然水源。",
        picture: "🏝️💧",
        clues: [{ word: "没有足够的天然水源", kind: "refer" }],
      },
      {
        text: "所以，我们有一部分的水要从邻国买进来，还要花很多钱把海水变成可以喝的水。",
        picture: "🚰🌊💰",
        clues: [{ word: "所以", kind: "connector" }],
      },
      {
        text: "正因为水来之不易，我们每个人都应该节约用水。",
        picture: "🙋‍♀️💧",
        clues: [
          { word: "正因为", kind: "connector" },
          { word: "来之不易", kind: "refer" },
        ],
      },
      {
        text: "例如，刷牙的时候关上水龙头，洗澡的时间短一点，都可以省下不少水。",
        picture: "🪥🚿",
        clues: [{ word: "例如", kind: "connector" }],
      },
      {
        text: "只要人人都养成这些好习惯，我们就不怕没有水用了。",
        picture: "✅💧😊",
        clues: [
          { word: "只要", kind: "connector" },
          { word: "这些好习惯", kind: "refer" },
        ],
      },
    ],
    wrongReadings: [
      { first: 1, then: 0, line: "“所以”要买水——是因为什么？原因要先说呀！" },
      { first: 2, then: 1, line: "“水来之不易”——还没说为什么不容易呢！" },
      { first: 3, then: 2, line: "还没说要节约用水，怎么就先举例子了？" },
      { first: 4, then: 3, line: "“这些好习惯”是哪些？例子还没出现呢！" },
    ],
  },
  {
    id: "ants-moving",
    title: "蚂蚁搬家",
    level: 2,
    intro: "团团画了妹妹和哥哥的对话。",
    panels: [
      {
        speaker: "妹妹",
        text: "哥哥，你看！地上有好多蚂蚁排着队，它们要去哪里？",
        picture: "👧🐜🐜",
        clues: [{ word: "你看", kind: "refer" }],
      },
      {
        speaker: "哥哥",
        text: "它们在搬家呢。我猜，快要下大雨了。",
        picture: "👦🐜🏠",
        clues: [{ word: "它们", kind: "refer" }],
      },
      {
        speaker: "妹妹",
        text: "蚂蚁又不会看天气预报，怎么知道要下雨？",
        picture: "👧🤔📺",
        clues: [{ word: "怎么知道要下雨", kind: "refer" }],
      },
      {
        speaker: "哥哥",
        text: "下雨前，空气会变得很潮湿。蚂蚁感觉到了，就会把家搬到高一点的地方。",
        picture: "👦💨🐜",
        clues: [
          { word: "下雨前", kind: "time" },
          { word: "就会", kind: "connector" },
        ],
      },
      {
        speaker: "妹妹",
        text: "原来是这样！那我们也赶快把晒在外面的衣服收进来吧！",
        picture: "👧👕🌧️",
        clues: [
          { word: "原来", kind: "connector" },
          { word: "也", kind: "connector" },
        ],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "妹妹问“怎么知道要下雨”——可是还没有人说要下雨呀！" },
      { first: 3, then: 2, line: "哥哥先解释，妹妹才问为什么？问题要在答案前面呀！" },
      { first: 4, then: 3, line: "妹妹说“原来是这样”，可是哥哥还没解释呢！" },
    ],
  },
  // ---- P5 (level 3): a discussion, an explanation, a memory ----
  {
    id: "class-outing",
    title: "班级活动去哪里",
    level: 3,
    intro: "团团画了同学们讨论的对话。",
    panels: [
      {
        speaker: "班长",
        text: "下个月的班级活动，大家想去哪里？",
        picture: "🧑‍🎓📋",
        clues: [{ word: "大家想去哪里", kind: "refer" }],
      },
      {
        speaker: "志明",
        text: "我想去圣淘沙！那里可以游泳，还可以在沙滩上玩。",
        picture: "👦🏖️",
        clues: [{ word: "我想去", kind: "refer" }],
      },
      {
        speaker: "美玲",
        text: "可是最近常常下雷雨，户外活动很可能会取消。",
        picture: "👧🌧️",
        clues: [
          { word: "可是", kind: "connector" },
          { word: "户外活动", kind: "refer" },
        ],
      },
      {
        speaker: "志明",
        text: "说得也是。那么，有没有下雨也能去的地方呢？",
        picture: "👦🤔",
        clues: [
          { word: "说得也是", kind: "refer" },
          { word: "那么", kind: "connector" },
        ],
      },
      {
        speaker: "美玲",
        text: "我建议去科学馆。那里在室内，不怕下雨，而且可以学到很多知识。",
        picture: "👧🔬",
        clues: [
          { word: "不怕下雨", kind: "refer" },
          { word: "而且", kind: "connector" },
        ],
      },
      {
        speaker: "班长",
        text: "这个建议不错！大家同意的话，就请举手吧。",
        picture: "🧑‍🎓✋",
        clues: [{ word: "这个建议", kind: "refer" }],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "美玲说户外活动会取消——可是还没有人提出要去户外呀！" },
      { first: 3, then: 2, line: "志明说“说得也是”——他同意谁的话？美玲还没开口呢！" },
      { first: 4, then: 3, line: "美玲先建议了科学馆，志明才问有没有下雨也能去的地方？问题跑到答案后面了！" },
      { first: 5, then: 4, line: "班长说“这个建议不错”——是哪个建议？还没有人建议呢！" },
    ],
  },
  {
    id: "sleep-well",
    title: "睡眠不足",
    level: 3,
    intro: "团团画了一段说明睡眠的文字。",
    panels: [
      {
        text: "许多小学生晚上睡得太晚，第二天上课时总是没精打采。",
        picture: "😴🏫",
        clues: [{ word: "没精打采", kind: "refer" }],
      },
      {
        text: "这是因为睡眠不足的时候，大脑得不到充分的休息。",
        picture: "🧠💤",
        clues: [{ word: "这是因为", kind: "connector" }],
      },
      {
        text: "大脑累了，注意力就很难集中，老师讲的内容也记不住。",
        picture: "🧠😵",
        clues: [
          { word: "大脑累了", kind: "refer" },
          { word: "就", kind: "connector" },
        ],
      },
      {
        text: "长期下去，不但成绩会受到影响，身体也会越来越差。",
        picture: "📉🤒",
        clues: [
          { word: "长期下去", kind: "time" },
          { word: "不但", kind: "connector" },
        ],
      },
      {
        text: "那么，怎样才能睡得好呢？专家建议，睡前一个小时最好不要看手机。",
        picture: "❓📵",
        clues: [{ word: "那么", kind: "connector" }],
      },
      {
        text: "只要养成早睡早起的习惯，我们每天都能精神饱满地学习。",
        picture: "🌅😊📚",
        clues: [{ word: "只要", kind: "connector" }],
      },
    ],
    wrongReadings: [
      { first: 1, then: 0, line: "“这是因为”——是什么事情的原因？要先说发生了什么。" },
      { first: 2, then: 1, line: "“大脑累了”——为什么会累？要先说睡眠不足呀！" },
      { first: 3, then: 2, line: "“长期下去”会怎样，要先说眼前会怎样呀！" },
      { first: 4, then: 3, line: "先说办法，再说坏处？问题还没说完，就跳到办法了。" },
    ],
  },
  {
    id: "grandpa-radio",
    retired: true,
    title: "外公的手",
    level: 3,
    intro: "团团画了一个关于外公的故事。",
    panels: [
      {
        text: "我的外公有一双粗糙的大手，好像什么东西都会修。",
        picture: "👴🤲🔧",
        clues: [{ word: "一双粗糙的大手", kind: "refer" }],
      },
      {
        text: "小时候，我最喜欢坐在旁边，看这双手修理家里的旧东西。",
        picture: "👧👀🔧",
        clues: [
          { word: "小时候", kind: "time" },
          { word: "这双手", kind: "refer" },
        ],
      },
      {
        text: "一张摇摇晃晃的椅子，到了外公手里，不一会儿就变得结结实实。",
        picture: "🪑✨",
        clues: [{ word: "不一会儿", kind: "time" }],
      },
      {
        text: "有一次，我不小心把外公心爱的收音机摔坏了，吓得不敢说话。",
        picture: "📻💥😨",
        clues: [{ word: "有一次", kind: "time" }],
      },
      {
        text: "外公却摸摸我的头，笑着说：“东西坏了可以修，人没事就好。”",
        picture: "👴😊",
        clues: [{ word: "却", kind: "connector" }],
      },
      {
        text: "如今外公已经不在了，可是每当我看到那台修好的收音机，就会想起他说的话。",
        picture: "📻💭",
        clues: [
          { word: "如今", kind: "time" },
          { word: "那台修好的收音机", kind: "refer" },
          { word: "他说的话", kind: "refer" },
        ],
      },
    ],
    wrongReadings: [
      { first: 1, then: 0, line: "“这双手”是谁的手？要先说外公有一双大手呀！" },
      { first: 4, then: 3, line: "外公“却”摸摸我的头——发生了什么事？收音机还没摔坏呢！" },
      { first: 5, then: 4, line: "“想起他说的话”——外公还没说呢！" },
      { first: 3, then: 2, line: "先说外公平时怎样修东西，再说“有一次”发生的事，会更清楚。" },
    ],
  },
  // ---- more explanations: topic, cause and effect, conclusion ----
  {
    id: "recycling",
    title: "循环再造",
    level: 2,
    intro: "团团画了一段说明循环再造的文字。",
    panels: [
      {
        text: "新加坡每天都会产生大量的垃圾。",
        picture: "🗑️🏙️",
        clues: [{ word: "大量的垃圾", kind: "refer" }],
      },
      {
        text: "这些垃圾烧完以后剩下的灰，都要运到实马高岛去埋起来。",
        picture: "🔥🚢🏝️",
        clues: [{ word: "这些垃圾", kind: "refer" }],
      },
      {
        text: "可是，实马高岛的空间有限，很快就会被填满。",
        picture: "🏝️📦",
        clues: [
          { word: "可是", kind: "connector" },
          { word: "实马高岛", kind: "refer" },
        ],
      },
      {
        text: "因此，我们应该把纸张、塑料瓶和铁罐分类，放进蓝色的循环再造箱里。",
        picture: "📰🧴🥫🟦",
        clues: [{ word: "因此", kind: "connector" }],
      },
      {
        text: "这样一来，要埋的垃圾少了，实马高岛也就能用得更久。",
        picture: "♻️🏝️😊",
        clues: [
          { word: "这样一来", kind: "connector" },
          { word: "也就", kind: "connector" },
        ],
      },
    ],
    wrongReadings: [
      { first: 1, then: 0, line: "“这些垃圾”是哪些？要先说每天产生大量的垃圾。" },
      { first: 2, then: 1, line: "实马高岛“空间有限”——可是还没说垃圾要运到那里呀！" },
      { first: 3, then: 2, line: "问题还没说出来，就先说“因此”要分类？" },
      { first: 4, then: 3, line: "“这样一来”——怎样？还没说要把垃圾分类呢！" },
    ],
  },
  {
    id: "queueing",
    title: "排队",
    level: 2,
    intro: "团团画了一段说明排队的文字。",
    panels: [
      {
        text: "你有没有发现，在新加坡，大家等巴士、买食物都会自觉地排队？",
        picture: "🚏🧍🧍‍♀️🧍",
        clues: [{ word: "你有没有发现", kind: "refer" }],
      },
      {
        text: "这是因为排队能让每个人按先来后到的次序，得到公平的机会。",
        picture: "⚖️🧍",
        clues: [{ word: "这是因为", kind: "connector" }],
      },
      {
        text: "如果大家都不排队，你推我挤，不但会浪费时间，还可能有人跌倒受伤。",
        picture: "😣💥🤕",
        clues: [
          { word: "如果", kind: "connector" },
          { word: "不但", kind: "connector" },
        ],
      },
      {
        text: "相反，只要大家排好队，人再多，事情也能又快又顺利地完成。",
        picture: "🧍🧍‍♀️🧍✅",
        clues: [
          { word: "相反", kind: "connector" },
          { word: "只要", kind: "connector" },
        ],
      },
      {
        text: "由此可见，排队虽然是一件小事，却能让我们的生活更有秩序。",
        picture: "🏙️😊",
        clues: [{ word: "由此可见", kind: "connector" }],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "“这是因为”是在回答开头的问题，要紧跟在问题后面。" },
      { first: 3, then: 2, line: "“相反”——跟什么相反？要先说不排队会怎样。" },
      { first: 4, then: 3, line: "“由此可见”是总结，要等前面的理由都说完了才说。" },
      { first: 1, then: 0, line: "“这是因为”——是什么事的原因？要先把问题提出来。" },
    ],
  },
  {
    id: "plastic-sea",
    title: "海里的塑料",
    level: 3,
    intro: "团团画了一段说明塑料污染的文字。",
    panels: [
      {
        text: "每天，都有许多塑料袋和塑料瓶被人随手丢弃。",
        picture: "🛍️🧴🗑️",
        clues: [{ word: "随手丢弃", kind: "refer" }],
      },
      {
        text: "其中一部分被风吹进水沟，最后流进了大海。",
        picture: "💨🌊",
        clues: [
          { word: "其中一部分", kind: "refer" },
          { word: "最后", kind: "connector" },
        ],
      },
      {
        text: "塑料在海里很难分解，日积月累，海里的塑料就越来越多。",
        picture: "🌊🛍️🛍️",
        clues: [
          { word: "在海里", kind: "refer" },
          { word: "日积月累", kind: "time" },
        ],
      },
      {
        text: "海里的塑料多了，海龟常常把漂浮的塑料袋当成水母吃下去，结果生病甚至死亡。",
        picture: "🐢🛍️🪼",
        clues: [
          { word: "海里的塑料多了", kind: "refer" },
          { word: "结果", kind: "connector" },
        ],
      },
      {
        text: "由此可见，我们随手丢掉的一个塑料袋，可能会害了一只海洋动物。",
        picture: "🛍️➡️🐢",
        clues: [{ word: "由此可见", kind: "connector" }],
      },
      {
        text: "因此，出门购物时，我们应该自备购物袋，尽量少用塑料。",
        picture: "👜🛒",
        clues: [{ word: "因此", kind: "connector" }],
      },
    ],
    wrongReadings: [
      { first: 1, then: 0, line: "“其中一部分”——哪些东西的一部分？要先说塑料袋被丢掉。" },
      { first: 3, then: 2, line: "“海里的塑料多了”——还没说塑料为什么会越来越多呢！" },
      { first: 4, then: 3, line: "“由此可见”——还没说海龟的事，能看出什么呢？" },
      { first: 5, then: 4, line: "先说做法，再说“由此可见”？总结要放在做法前面。" },
    ],
  },
  {
    id: "online-games",
    title: "网络游戏",
    level: 3,
    intro: "团团画了一段讨论网络游戏的文字。",
    panels: [
      {
        text: "现在，很多小学生都喜欢玩网络游戏。",
        picture: "🎮👦👧",
        clues: [{ word: "现在", kind: "time" }],
      },
      {
        text: "有些游戏需要动脑筋，玩了可以让人反应更快。",
        picture: "🧠⚡",
        clues: [{ word: "有些游戏", kind: "refer" }],
      },
      {
        text: "可是，如果一玩就停不下来，问题就来了。",
        picture: "🎮⏰",
        clues: [
          { word: "可是", kind: "connector" },
          { word: "一玩就", kind: "connector" },
        ],
      },
      {
        text: "长时间盯着屏幕，不但眼睛容易近视，功课也会被耽误。",
        picture: "👓📚",
        clues: [
          { word: "长时间", kind: "refer" },
          { word: "不但", kind: "connector" },
        ],
      },
      {
        text: "有的同学甚至为了玩游戏，晚上偷偷不睡觉，第二天上课直打瞌睡。",
        picture: "🌙🎮😴",
        clues: [{ word: "甚至", kind: "connector" }],
      },
      {
        text: "所以，玩游戏要有节制，做完功课以后玩一会儿就好。",
        picture: "✅📚🎮",
        clues: [{ word: "所以", kind: "connector" }],
      },
    ],
    wrongReadings: [
      { first: 2, then: 1, line: "“可是”要和前面的好处相反——好处还没说呢！" },
      { first: 3, then: 2, line: "“长时间盯着屏幕”——前面要先说一玩就停不下来。" },
      { first: 4, then: 3, line: "“甚至”说的是更严重的情况，要放在后面。" },
      { first: 5, then: 4, line: "“所以”要放在最后，把前面的理由总结起来。" },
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

/** The stories still dealt. */
export const activeStories = (): OrderStory[] => stories.filter((s) => !s.retired);

/** A panel as read aloud or quoted: 老师：…… for a dialogue line. */
export function panelLine(p: Panel): string {
  return p.speaker ? `${p.speaker}：${p.text}` : p.text;
}

export function getStory(id: string): OrderStory | undefined {
  return stories.find((s) => s.id === id);
}

/** Every accepted order of a chunk sentence, the first one first. */
export function acceptedOrders(s: ChunkSentence): number[][] {
  return [s.chunks.map((_, i) => i), ...(s.alsoAccept ?? [])];
}
