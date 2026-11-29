/**
 * Word bank for 心情星际巡逻队 (feelings-star.html): feeling 好词 the child
 * catches in battle and scenery 好词 they dodge, each with its pinyin, a
 * picture key, a simple 意思, a 好句, per-character pinyin for both, and
 * an English explanation.
 */

export type WordKind = "feel" | "scene";

export interface Word {
  /** The term itself. */
  t: string;
  /** Pinyin, one syllable per character, space-separated. */
  py: string;
  kind: WordKind;
  /** Key into PICS (pictures.ts). */
  pic: string;
  /** 意思 */
  mean: string;
  /** 好句, with the term wrapped in <mark>. */
  line: string;
}

export const BANK: Word[] = [
  { t: '乐陶陶', py: 'lè táo táo', kind: 'feel', pic: 'letaotao', mean: '形容非常快乐、心满意足的样子。', line: '放暑假了，弟弟<mark>乐陶陶</mark>地在草地上打滚。' },
  { t: '悲伤', py: 'bēi shāng', kind: 'feel', pic: 'beishang', mean: '伤心难过。', line: '小狗走丢了，妹妹<mark>悲伤</mark>地哭了起来。' },
  { t: '七窍生烟', py: 'qī qiào shēng yān', kind: 'feel', pic: 'qiqiao', mean: '气得好像眼睛、耳朵、鼻子、嘴巴都冒出烟来，形容气极了。', line: '看到模型被弄坏了，哥哥气得<mark>七窍生烟</mark>。' },
  { t: '心花怒放', py: 'xīn huā nù fàng', kind: 'feel', pic: 'xinhua', mean: '心里高兴得像花儿全开了一样。', line: '听说明天去动物园，我<mark>心花怒放</mark>。' },
  { t: '提心吊胆', py: 'tí xīn diào dǎn', kind: 'feel', pic: 'tixin', mean: '心好像被提起来、吊起来，形容非常担心害怕。', line: '走过摇摇晃晃的吊桥时，我<mark>提心吊胆</mark>的。' },
  { t: '垂头丧气', py: 'chuí tóu sàng qì', kind: 'feel', pic: 'chuitou', mean: '低着头，没精神，形容失望、不开心。', line: '比赛输了，队员们<mark>垂头丧气</mark>地走下场。' },
  { t: '手舞足蹈', py: 'shǒu wǔ zú dǎo', kind: 'feel', pic: 'shouwu', mean: '高兴得手和脚都跳起舞来。', line: '收到生日礼物，妹妹高兴得<mark>手舞足蹈</mark>。' },
  { t: '怒发冲冠', py: 'nù fà chōng guān', kind: 'feel', pic: 'nufa', mean: '气得头发竖起来，把帽子都顶起来了，形容非常愤怒。', line: '听说有人欺负小同学，班长气得<mark>怒发冲冠</mark>。' },
  { t: '惊慌失措', py: 'jīng huāng shī cuò', kind: 'feel', pic: 'jinghuang', mean: '害怕慌张得不知道怎么办才好。', line: '突然停电了，小明<mark>惊慌失措</mark>地大叫。' },
  { t: '闷闷不乐', py: 'mèn mèn bù lè', kind: 'feel', pic: 'menmen', mean: '心里烦闷，不快乐。', line: '好朋友搬家了，小红整天<mark>闷闷不乐</mark>。' },
  { t: '忐忑不安', py: 'tǎn tè bù ān', kind: 'feel', pic: 'tante', mean: '心里七上八下，很不安心。', line: '等待考试成绩时，我心里<mark>忐忑不安</mark>。' },
  { t: '火冒三丈', py: 'huǒ mào sān zhàng', kind: 'feel', pic: 'huomao', mean: '怒火冒得有三丈高，形容非常生气。', line: '房间又被弄得乱七八糟，妈妈<mark>火冒三丈</mark>。' },
  { t: '泪流满面', py: 'lèi liú mǎn miàn', kind: 'feel', pic: 'leiliu', mean: '眼泪流得满脸都是，形容非常伤心或感动。', line: '看到感人的电影，奶奶<mark>泪流满面</mark>。' },
  { t: '眉开眼笑', py: 'méi kāi yǎn xiào', kind: 'feel', pic: 'meikai', mean: '眉头舒展，眼里带笑，形容很高兴。', line: '看到满桌好菜，爷爷<mark>眉开眼笑</mark>。' },
  { t: '胆战心惊', py: 'dǎn zhàn xīn jīng', kind: 'feel', pic: 'danzhan', mean: '形容非常害怕。', line: '听到窗外奇怪的声音，我<mark>胆战心惊</mark>。' },
  { t: '鸟语花香', py: 'niǎo yǔ huā xiāng', kind: 'scene', pic: 'niaoyu', mean: '鸟儿在唱歌，花儿散发香味，形容春天美好的景色。', line: '公园里<mark>鸟语花香</mark>，真美！' },
  { t: '山清水秀', py: 'shān qīng shuǐ xiù', kind: 'scene', pic: 'shanqing', mean: '山很青，水很秀美，形容风景优美。', line: '我的家乡<mark>山清水秀</mark>。' },
  { t: '波光粼粼', py: 'bō guāng lín lín', kind: 'scene', pic: 'boguang', mean: '水面上闪闪发光的样子。', line: '阳光照在湖面上，<mark>波光粼粼</mark>。' },
  { t: '风和日丽', py: 'fēng hé rì lì', kind: 'scene', pic: 'fenghe', mean: '风很温和，阳光明媚。', line: '星期天<mark>风和日丽</mark>，我们去放风筝。' },
  { t: '万里无云', py: 'wàn lǐ wú yún', kind: 'scene', pic: 'wanli', mean: '天空很晴朗，一点云也没有。', line: '今天<mark>万里无云</mark>，天空蓝得像大海。' },
  { t: '白雪皑皑', py: 'bái xuě ái ái', kind: 'scene', pic: 'baixue', mean: '到处都是洁白的雪。', line: '冬天到了，山上<mark>白雪皑皑</mark>。' },
  { t: '繁星点点', py: 'fán xīng diǎn diǎn', kind: 'scene', pic: 'fanxing', mean: '夜空中有许许多多星星。', line: '夜晚，天上<mark>繁星点点</mark>。' },
  { t: '郁郁葱葱', py: 'yù yù cōng cōng', kind: 'scene', pic: 'yuyu', mean: '草木长得又多又茂盛。', line: '山上的树木<mark>郁郁葱葱</mark>。' },
  { t: '春暖花开', py: 'chūn nuǎn huā kāi', kind: 'scene', pic: 'chunnuan', mean: '春天天气暖和，花儿都开了。', line: '<mark>春暖花开</mark>的时候，蝴蝶飞来了。' },
  { t: '碧波荡漾', py: 'bì bō dàng yàng', kind: 'scene', pic: 'bibo', mean: '绿色的水波轻轻地摇动。', line: '湖面上<mark>碧波荡漾</mark>。' },
];
/** Pinyin per character of each word's meaning (m) and sentence (l), "|"-separated, "" for punctuation. Generated with pinyin-pro, then hand-corrected (地/得 → de, 长得 zhǎng, neutral tones, 儿 → er, 一/不 kept in their original tones). */
export const PY: Record<string, { m: string; l: string }> = {"乐陶陶":{"m":"xíng|róng|fēi|cháng|kuài|lè||xīn|mǎn|yì|zú|de|yàng|zi|","l":"fàng|shǔ|jià|le||dì|di|lè|táo|táo|de|zài|cǎo|dì|shàng|dǎ|gǔn|"},"悲伤":{"m":"shāng|xīn|nán|guò|","l":"xiǎo|gǒu|zǒu|diū|le||mèi|mei|bēi|shāng|de|kū|le|qǐ|lái|"},"七窍生烟":{"m":"qì|de|hǎo|xiàng|yǎn|jing||ěr|duo||bí|zi||zuǐ|ba|dōu|mào|chū|yān|lái||xíng|róng|qì|jí|le|","l":"kàn|dào|mó|xíng|bèi|nòng|huài|le||gē|ge|qì|de|qī|qiào|shēng|yān|"},"心花怒放":{"m":"xīn|lǐ|gāo|xìng|de|xiàng|huā|er|quán|kāi|le|yī|yàng|","l":"tīng|shuō|míng|tiān|qù|dòng|wù|yuán||wǒ|xīn|huā|nù|fàng|"},"提心吊胆":{"m":"xīn|hǎo|xiàng|bèi|tí|qǐ|lái||diào|qǐ|lái||xíng|róng|fēi|cháng|dān|xīn|hài|pà|","l":"zǒu|guò|yáo|yáo|huàng|huàng|de|diào|qiáo|shí||wǒ|tí|xīn|diào|dǎn|de|"},"垂头丧气":{"m":"dī|zhe|tóu||méi|jīng|shen||xíng|róng|shī|wàng||bù|kāi|xīn|","l":"bǐ|sài|shū|le||duì|yuán|men|chuí|tóu|sàng|qì|de|zǒu|xià|chǎng|"},"手舞足蹈":{"m":"gāo|xìng|de|shǒu|hé|jiǎo|dōu|tiào|qǐ|wǔ|lái|","l":"shōu|dào|shēng|rì|lǐ|wù||mèi|mei|gāo|xìng|de|shǒu|wǔ|zú|dǎo|"},"怒发冲冠":{"m":"qì|de|tóu|fa|shù|qǐ|lái||bǎ|mào|zi|dōu|dǐng|qǐ|lái|le||xíng|róng|fēi|cháng|fèn|nù|","l":"tīng|shuō|yǒu|rén|qī|fu|xiǎo|tóng|xué||bān|zhǎng|qì|de|nù|fà|chōng|guān|"},"惊慌失措":{"m":"hài|pà|huāng|zhāng|de|bù|zhī|dào|zěn|me|bàn|cái|hǎo|","l":"tū|rán|tíng|diàn|le||xiǎo|míng|jīng|huāng|shī|cuò|de|dà|jiào|"},"闷闷不乐":{"m":"xīn|lǐ|fán|mèn||bù|kuài|lè|","l":"hǎo|péng|you|bān|jiā|le||xiǎo|hóng|zhěng|tiān|mèn|mèn|bù|lè|"},"忐忑不安":{"m":"xīn|lǐ|qī|shàng|bā|xià||hěn|bù|ān|xīn|","l":"děng|dài|kǎo|shì|chéng|jì|shí||wǒ|xīn|lǐ|tǎn|tè|bù|ān|"},"火冒三丈":{"m":"nù|huǒ|mào|de|yǒu|sān|zhàng|gāo||xíng|róng|fēi|cháng|shēng|qì|","l":"fáng|jiān|yòu|bèi|nòng|de|luàn|qī|bā|zāo||mā|ma|huǒ|mào|sān|zhàng|"},"泪流满面":{"m":"yǎn|lèi|liú|de|mǎn|liǎn|dōu|shì||xíng|róng|fēi|cháng|shāng|xīn|huò|gǎn|dòng|","l":"kàn|dào|gǎn|rén|de|diàn|yǐng||nǎi|nai|lèi|liú|mǎn|miàn|"},"眉开眼笑":{"m":"méi|tóu|shū|zhǎn||yǎn|lǐ|dài|xiào||xíng|róng|hěn|gāo|xìng|","l":"kàn|dào|mǎn|zhuō|hǎo|cài||yé|ye|méi|kāi|yǎn|xiào|"},"胆战心惊":{"m":"xíng|róng|fēi|cháng|hài|pà|","l":"tīng|dào|chuāng|wài|qí|guài|de|shēng|yīn||wǒ|dǎn|zhàn|xīn|jīng|"},"鸟语花香":{"m":"niǎo|er|zài|chàng|gē||huā|er|sàn|fā|xiāng|wèi||xíng|róng|chūn|tiān|měi|hǎo|de|jǐng|sè|","l":"gōng|yuán|lǐ|niǎo|yǔ|huā|xiāng||zhēn|měi|"},"山清水秀":{"m":"shān|hěn|qīng||shuǐ|hěn|xiù|měi||xíng|róng|fēng|jǐng|yōu|měi|","l":"wǒ|de|jiā|xiāng|shān|qīng|shuǐ|xiù|"},"波光粼粼":{"m":"shuǐ|miàn|shàng|shǎn|shǎn|fā|guāng|de|yàng|zi|","l":"yáng|guāng|zhào|zài|hú|miàn|shàng||bō|guāng|lín|lín|"},"风和日丽":{"m":"fēng|hěn|wēn|hé||yáng|guāng|míng|mèi|","l":"xīng|qī|tiān|fēng|hé|rì|lì||wǒ|men|qù|fàng|fēng|zheng|"},"万里无云":{"m":"tiān|kōng|hěn|qíng|lǎng||yī|diǎn|yún|yě|méi|yǒu|","l":"jīn|tiān|wàn|lǐ|wú|yún||tiān|kōng|lán|de|xiàng|dà|hǎi|"},"白雪皑皑":{"m":"dào|chù|dōu|shì|jié|bái|de|xuě|","l":"dōng|tiān|dào|le||shān|shàng|bái|xuě|ái|ái|"},"繁星点点":{"m":"yè|kōng|zhōng|yǒu|xǔ|xǔ|duō|duō|xīng|xīng|","l":"yè|wǎn||tiān|shàng|fán|xīng|diǎn|diǎn|"},"郁郁葱葱":{"m":"cǎo|mù|zhǎng|de|yòu|duō|yòu|mào|shèng|","l":"shān|shàng|de|shù|mù|yù|yù|cōng|cōng|"},"春暖花开":{"m":"chūn|tiān|tiān|qì|nuǎn|huo||huā|er|dōu|kāi|le|","l":"chūn|nuǎn|huā|kāi|de|shí|hou||hú|dié|fēi|lái|le|"},"碧波荡漾":{"m":"lǜ|sè|de|shuǐ|bō|qīng|qīng|de|yáo|dòng|","l":"hú|miàn|shàng|bì|bō|dàng|yàng|"}};
/** English help shown behind the 看英文 button: [meaning, sentence translation]. */
export const EN: Record<string, [string, string]> = {
  '乐陶陶': ['Very happy and content, full of joy.', 'The summer holidays have started, and my little brother rolls around happily on the grass.'],
  '悲伤': ['Sad and full of sorrow.', 'The puppy got lost, and my little sister started crying sadly.'],
  '七窍生烟': ['So angry it looks like smoke is coming out of your eyes, ears, nose and mouth. Fuming!', 'When he saw his model had been broken, my big brother was fuming with anger.'],
  '心花怒放': ['So happy it feels like flowers are bursting into bloom in your heart. Overjoyed.', 'When I heard we are going to the zoo tomorrow, I was overjoyed.'],
  '提心吊胆': ['As if your heart is hanging on a string. Very worried and scared.', 'Crossing the wobbly rope bridge, I was very scared the whole time.'],
  '垂头丧气': ['Head hanging low, with no energy. Feeling disappointed and down.', 'The team lost the match, and the players walked off with their heads hanging low.'],
  '手舞足蹈': ['So happy that your hands and feet start to dance.', 'When she got her birthday present, my little sister danced around with joy.'],
  '怒发冲冠': ['So angry that your hair stands up and pushes your hat off. Furious.', 'Hearing that someone was bullying a younger pupil, the class monitor was furious.'],
  '惊慌失措': ['So frightened and flustered that you do not know what to do. Panicking.', 'The lights suddenly went out, and Xiaoming shouted in a panic.'],
  '闷闷不乐': ['Feeling gloomy and unhappy inside.', 'A good friend moved away, and Xiaohong was gloomy all day long.'],
  '忐忑不安': ['Your heart keeps jumping up and down. Feeling nervous and uneasy.', 'While waiting for my test results, I felt nervous and uneasy.'],
  '火冒三丈': ['The fire of anger shoots up very high. Extremely angry.', 'The room was messed up again, and Mum was boiling with anger.'],
  '泪流满面': ['Tears streaming all over your face, because you are very sad or deeply touched.', 'Watching a touching film, Grandma had tears streaming down her face.'],
  '眉开眼笑': ['Eyebrows relaxed and eyes smiling. Beaming with happiness.', 'Seeing a table full of delicious food, Grandpa beamed with joy.'],
  '胆战心惊': ['Trembling with fear. Very frightened.', 'Hearing strange noises outside the window, I trembled with fear.'],
  '鸟语花香': ['Birds singing and flowers smelling sweet. A lovely spring scene.', 'The park is full of birdsong and the scent of flowers. How beautiful!'],
  '山清水秀': ['Green mountains and clear, pretty rivers. Beautiful scenery.', 'My hometown has green hills and clear rivers.'],
  '波光粼粼': ['Water sparkling and glittering in the light.', 'The sunlight shines on the lake, and the water sparkles.'],
  '风和日丽': ['A gentle breeze and bright sunshine. A lovely day.', 'Sunday was sunny with a gentle breeze, so we went to fly a kite.'],
  '万里无云': ['A clear sky with not a single cloud anywhere.', 'There is not a cloud in the sky today. The sky is as blue as the sea.'],
  '白雪皑皑': ['Pure white snow everywhere you look.', 'Winter has come, and the mountains are covered in white snow.'],
  '繁星点点': ['Lots and lots of stars dotting the night sky.', 'At night, the sky is dotted with stars.'],
  '郁郁葱葱': ['Trees and plants growing thick, green and lush.', 'The trees on the hill are thick and green.'],
  '春暖花开': ['Spring is warm and the flowers are all in bloom.', 'When spring is warm and the flowers bloom, the butterflies come.'],
  '碧波荡漾': ['Clear green water rippling gently.', 'Green ripples move gently across the lake.'],
};

const byT: Record<string, Word> = Object.fromEntries(BANK.map((w) => [w.t, w]));

/** The first session always uses these (includes the parent's own examples 乐陶陶, 悲伤, 七窍生烟). */
export const FIRST_SET = ["乐陶陶", "悲伤", "七窍生烟", "心花怒放", "提心吊胆", "垂头丧气", "手舞足蹈", "鸟语花香", "波光粼粼", "白雪皑皑"];

/** Feeling and scenery words per session, and their order (F = feeling, S = scenery). */
export const SESSION_FEEL = 7;
export const SESSION_SCENE = 3;
const ORDER = "FFSFFSFFSF";

export function shuffle<T>(a: T[], rng: () => number = Math.random): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Picks one session's 10 words, feeling and scenery words interleaved.
 * The first session is FIRST_SET; later ones prefer words not in `seen`,
 * then seen words the child found tricky (most `mistakes` first).
 */
export function pickSession(
  first: boolean,
  seen: ReadonlySet<string>,
  rng: () => number = Math.random,
  mistakes: Readonly<Record<string, number>> = {},
): Word[] {
  let feel: Word[], scene: Word[];
  if (first) {
    feel = FIRST_SET.map((t) => byT[t]).filter((w) => w.kind === "feel");
    scene = FIRST_SET.map((t) => byT[t]).filter((w) => w.kind === "scene");
  } else {
    const pickN = (kind: WordKind, n: number) => {
      const all = BANK.filter((w) => w.kind === kind);
      const fresh = shuffle(all.filter((w) => !seen.has(w.t)), rng);
      const old = shuffle(all.filter((w) => seen.has(w.t)), rng).sort((a, b) => (mistakes[b.t] ?? 0) - (mistakes[a.t] ?? 0));
      return [...fresh, ...old].slice(0, n);
    };
    feel = pickN("feel", SESSION_FEEL);
    scene = pickN("scene", SESSION_SCENE);
  }
  const out: Word[] = [];
  for (const k of ORDER) {
    const w = k === "F" ? feel.shift() : scene.shift();
    if (w) out.push(w);
  }
  return out;
}

/** The term with its pinyin over each character. */
export function termRuby(w: Word): string {
  const py = w.py.split(" ");
  return [...w.t].map((c, i) => `<ruby>${c}<rt>${py[i] || ""}</rt></ruby>`).join("");
}

/** Puts pinyin (PY's "|"-separated form) over every character of a sentence, keeping <mark> highlighting. */
export function rubyText(html: string, pyStr: string): string {
  const py = pyStr.split("|");
  let i = 0;
  let out = "";
  for (const part of html.split(/(<\/?mark>)/)) {
    if (part === "<mark>" || part === "</mark>") {
      out += part;
      continue;
    }
    for (const c of part) {
      const p = py[i++] || "";
      out += p ? `<ruby>${c}<rt>${p}</rt></ruby>` : c;
    }
  }
  return out;
}
