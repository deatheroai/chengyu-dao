/**
 * Word bank for 心情星际巡逻队 (feelings-star.html). Each mission pairs a
 * kind of 好词 the child catches in battle with a kind they dodge:
 * 心情 vs 景色 (feeling words vs scenery words) and 美食 vs 动物 (food
 * words vs animal words). Every word has its pinyin, a picture key, a
 * simple 意思, a 好句, per-character pinyin for both, and an English
 * explanation.
 */

export type WordKind = "feel" | "scene" | "food" | "animal";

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
  { t: '香喷喷', py: 'xiāng pēn pēn', kind: 'food', pic: 'xiangpen', mean: '形容食物的香味很浓。', line: '妈妈煮的鸡饭<mark>香喷喷</mark>的。' },
  { t: '热气腾腾', py: 'rè qì téng téng', kind: 'food', pic: 'reqi', mean: '热气不停地往上冒，形容食物刚做好，还很热。', line: '一碗<mark>热气腾腾</mark>的汤面端上桌了。' },
  { t: '酸甜可口', py: 'suān tián kě kǒu', kind: 'food', pic: 'suantian', mean: '又酸又甜，吃起来很舒服。', line: '这杯柠檬汁<mark>酸甜可口</mark>。' },
  { t: '色香味俱全', py: 'sè xiāng wèi jù quán', kind: 'food', pic: 'sexiang', mean: '颜色好看，气味很香，味道也好，样样都有。', line: '奶奶做的菜<mark>色香味俱全</mark>。' },
  { t: '美味可口', py: 'měi wèi kě kǒu', kind: 'food', pic: 'meiwei', mean: '味道很好，很合口味。', line: '生日蛋糕<mark>美味可口</mark>，大家都爱吃。' },
  { t: '脆生生', py: 'cuì shēng shēng', kind: 'food', pic: 'cuisheng', mean: '形容食物又脆又新鲜。', line: '刚摘的黄瓜<mark>脆生生</mark>的。' },
  { t: '甜丝丝', py: 'tián sī sī', kind: 'food', pic: 'tiansi', mean: '有一点甜，味道很好。', line: '西瓜吃起来<mark>甜丝丝</mark>的。' },
  { t: '外酥里嫩', py: 'wài sū lǐ nèn', kind: 'food', pic: 'waisu', mean: '外面香脆，里面很嫩。', line: '炸鸡翅<mark>外酥里嫩</mark>，真好吃！' },
  { t: '鲜美', py: 'xiān měi', kind: 'food', pic: 'xianmei', mean: '味道新鲜，很好吃。', line: '这碗鱼汤非常<mark>鲜美</mark>。' },
  { t: '鲜嫩多汁', py: 'xiān nèn duō zhī', kind: 'food', pic: 'xiannen', mean: '新鲜、柔嫩，汁水很多。', line: '这个水蜜桃<mark>鲜嫩多汁</mark>。' },
  { t: '金黄酥脆', py: 'jīn huáng sū cuì', kind: 'food', pic: 'jinhuang', mean: '颜色金黄，又酥又脆。', line: '刚炸好的薯条<mark>金黄酥脆</mark>。' },
  { t: '油而不腻', py: 'yóu ér bù nì', kind: 'food', pic: 'youer', mean: '有油，可是吃起来不腻。', line: '这盘烤鸭<mark>油而不腻</mark>。' },
  { t: '毛茸茸', py: 'máo róng róng', kind: 'animal', pic: 'maorong', mean: '动物的毛又细又软又多。', line: '小白兔<mark>毛茸茸</mark>的，真可爱。' },
  { t: '摇头摆尾', py: 'yáo tóu bǎi wěi', kind: 'animal', pic: 'yaotou', mean: '摇着头，摆着尾巴，形容动物很高兴的样子。', line: '我一回家，小狗就<mark>摇头摆尾</mark>地跑过来。' },
  { t: '张牙舞爪', py: 'zhāng yá wǔ zhǎo', kind: 'animal', pic: 'zhangya', mean: '张开嘴露出牙齿，挥动爪子，样子很凶。', line: '老虎<mark>张牙舞爪</mark>地扑向猎物。' },
  { t: '展翅高飞', py: 'zhǎn chì gāo fēi', kind: 'animal', pic: 'zhanchi', mean: '张开翅膀，高高地飞。', line: '老鹰在天空中<mark>展翅高飞</mark>。' },
  { t: '憨态可掬', py: 'hān tài kě jū', kind: 'animal', pic: 'hantai', mean: '样子天真可爱，好像可以用手捧起来。', line: '大熊猫抱着竹子，<mark>憨态可掬</mark>。' },
  { t: '膘肥体壮', py: 'biāo féi tǐ zhuàng', kind: 'animal', pic: 'biaofei', mean: '动物长得又肥又壮。', line: '牧场上的牛羊<mark>膘肥体壮</mark>。' },
  { t: '羽毛丰满', py: 'yǔ máo fēng mǎn', kind: 'animal', pic: 'yumao', mean: '鸟的羽毛长得又多又密。', line: '这只孔雀<mark>羽毛丰满</mark>，真漂亮。' },
  { t: '毛色光亮', py: 'máo sè guāng liàng', kind: 'animal', pic: 'maose', mean: '动物的毛颜色发亮。', line: '这匹黑马<mark>毛色光亮</mark>。' },
  { t: '鳞光闪闪', py: 'lín guāng shǎn shǎn', kind: 'animal', pic: 'linguang', mean: '鱼身上的鳞片闪闪发光。', line: '金鱼在水里游来游去，<mark>鳞光闪闪</mark>。' },
  { t: '尾巴蓬松', py: 'wěi ba péng sōng', kind: 'animal', pic: 'weiba', mean: '尾巴上的毛又多又松软。', line: '松鼠的<mark>尾巴蓬松</mark>，像一把大伞。' },
  { t: '爪子锋利', py: 'zhuǎ zi fēng lì', kind: 'animal', pic: 'zhuazi', mean: '爪子又尖又利。', line: '小猫的<mark>爪子锋利</mark>，不要随便摸它。' },
  { t: '威风凛凛', py: 'wēi fēng lǐn lǐn', kind: 'animal', pic: 'weifeng', mean: '样子很威武，让人又害怕又佩服。', line: '狮子站在大石头上，<mark>威风凛凛</mark>。' },
];
/** Pinyin per character of each word's meaning (m) and sentence (l), "|"-separated, "" for punctuation. Generated by `npm run gen:feelings-pinyin` (scripts/gen-feelings-pinyin.mjs: pinyin-pro plus hand-checked fixes for 地/得 → de, 长得 zhǎng, neutral tones, 儿 → er, 一/不 kept in their original tones). Don't edit by hand. */
export const PY: Record<string, { m: string; l: string }> = {"乐陶陶":{"m":"xíng|róng|fēi|cháng|kuài|lè||xīn|mǎn|yì|zú|de|yàng|zi|","l":"fàng|shǔ|jià|le||dì|di|lè|táo|táo|de|zài|cǎo|dì|shàng|dǎ|gǔn|"},"悲伤":{"m":"shāng|xīn|nán|guò|","l":"xiǎo|gǒu|zǒu|diū|le||mèi|mei|bēi|shāng|de|kū|le|qǐ|lái|"},"七窍生烟":{"m":"qì|de|hǎo|xiàng|yǎn|jing||ěr|duo||bí|zi||zuǐ|ba|dōu|mào|chū|yān|lái||xíng|róng|qì|jí|le|","l":"kàn|dào|mó|xíng|bèi|nòng|huài|le||gē|ge|qì|de|qī|qiào|shēng|yān|"},"心花怒放":{"m":"xīn|lǐ|gāo|xìng|de|xiàng|huā|er|quán|kāi|le|yī|yàng|","l":"tīng|shuō|míng|tiān|qù|dòng|wù|yuán||wǒ|xīn|huā|nù|fàng|"},"提心吊胆":{"m":"xīn|hǎo|xiàng|bèi|tí|qǐ|lái||diào|qǐ|lái||xíng|róng|fēi|cháng|dān|xīn|hài|pà|","l":"zǒu|guò|yáo|yáo|huàng|huàng|de|diào|qiáo|shí||wǒ|tí|xīn|diào|dǎn|de|"},"垂头丧气":{"m":"dī|zhe|tóu||méi|jīng|shen||xíng|róng|shī|wàng||bù|kāi|xīn|","l":"bǐ|sài|shū|le||duì|yuán|men|chuí|tóu|sàng|qì|de|zǒu|xià|chǎng|"},"手舞足蹈":{"m":"gāo|xìng|de|shǒu|hé|jiǎo|dōu|tiào|qǐ|wǔ|lái|","l":"shōu|dào|shēng|rì|lǐ|wù||mèi|mei|gāo|xìng|de|shǒu|wǔ|zú|dǎo|"},"怒发冲冠":{"m":"qì|de|tóu|fa|shù|qǐ|lái||bǎ|mào|zi|dōu|dǐng|qǐ|lái|le||xíng|róng|fēi|cháng|fèn|nù|","l":"tīng|shuō|yǒu|rén|qī|fu|xiǎo|tóng|xué||bān|zhǎng|qì|de|nù|fà|chōng|guān|"},"惊慌失措":{"m":"hài|pà|huāng|zhāng|de|bù|zhī|dào|zěn|me|bàn|cái|hǎo|","l":"tū|rán|tíng|diàn|le||xiǎo|míng|jīng|huāng|shī|cuò|de|dà|jiào|"},"闷闷不乐":{"m":"xīn|lǐ|fán|mèn||bù|kuài|lè|","l":"hǎo|péng|you|bān|jiā|le||xiǎo|hóng|zhěng|tiān|mèn|mèn|bù|lè|"},"忐忑不安":{"m":"xīn|lǐ|qī|shàng|bā|xià||hěn|bù|ān|xīn|","l":"děng|dài|kǎo|shì|chéng|jì|shí||wǒ|xīn|lǐ|tǎn|tè|bù|ān|"},"火冒三丈":{"m":"nù|huǒ|mào|de|yǒu|sān|zhàng|gāo||xíng|róng|fēi|cháng|shēng|qì|","l":"fáng|jiān|yòu|bèi|nòng|de|luàn|qī|bā|zāo||mā|ma|huǒ|mào|sān|zhàng|"},"泪流满面":{"m":"yǎn|lèi|liú|de|mǎn|liǎn|dōu|shì||xíng|róng|fēi|cháng|shāng|xīn|huò|gǎn|dòng|","l":"kàn|dào|gǎn|rén|de|diàn|yǐng||nǎi|nai|lèi|liú|mǎn|miàn|"},"眉开眼笑":{"m":"méi|tóu|shū|zhǎn||yǎn|lǐ|dài|xiào||xíng|róng|hěn|gāo|xìng|","l":"kàn|dào|mǎn|zhuō|hǎo|cài||yé|ye|méi|kāi|yǎn|xiào|"},"胆战心惊":{"m":"xíng|róng|fēi|cháng|hài|pà|","l":"tīng|dào|chuāng|wài|qí|guài|de|shēng|yīn||wǒ|dǎn|zhàn|xīn|jīng|"},"鸟语花香":{"m":"niǎo|er|zài|chàng|gē||huā|er|sàn|fā|xiāng|wèi||xíng|róng|chūn|tiān|měi|hǎo|de|jǐng|sè|","l":"gōng|yuán|lǐ|niǎo|yǔ|huā|xiāng||zhēn|měi|"},"山清水秀":{"m":"shān|hěn|qīng||shuǐ|hěn|xiù|měi||xíng|róng|fēng|jǐng|yōu|měi|","l":"wǒ|de|jiā|xiāng|shān|qīng|shuǐ|xiù|"},"波光粼粼":{"m":"shuǐ|miàn|shàng|shǎn|shǎn|fā|guāng|de|yàng|zi|","l":"yáng|guāng|zhào|zài|hú|miàn|shàng||bō|guāng|lín|lín|"},"风和日丽":{"m":"fēng|hěn|wēn|hé||yáng|guāng|míng|mèi|","l":"xīng|qī|tiān|fēng|hé|rì|lì||wǒ|men|qù|fàng|fēng|zheng|"},"万里无云":{"m":"tiān|kōng|hěn|qíng|lǎng||yī|diǎn|yún|yě|méi|yǒu|","l":"jīn|tiān|wàn|lǐ|wú|yún||tiān|kōng|lán|de|xiàng|dà|hǎi|"},"白雪皑皑":{"m":"dào|chù|dōu|shì|jié|bái|de|xuě|","l":"dōng|tiān|dào|le||shān|shàng|bái|xuě|ái|ái|"},"繁星点点":{"m":"yè|kōng|zhōng|yǒu|xǔ|xǔ|duō|duō|xīng|xīng|","l":"yè|wǎn||tiān|shàng|fán|xīng|diǎn|diǎn|"},"郁郁葱葱":{"m":"cǎo|mù|zhǎng|de|yòu|duō|yòu|mào|shèng|","l":"shān|shàng|de|shù|mù|yù|yù|cōng|cōng|"},"春暖花开":{"m":"chūn|tiān|tiān|qì|nuǎn|huo||huā|er|dōu|kāi|le|","l":"chūn|nuǎn|huā|kāi|de|shí|hou||hú|dié|fēi|lái|le|"},"碧波荡漾":{"m":"lǜ|sè|de|shuǐ|bō|qīng|qīng|de|yáo|dòng|","l":"hú|miàn|shàng|bì|bō|dàng|yàng|"},"香喷喷":{"m":"xíng|róng|shí|wù|de|xiāng|wèi|hěn|nóng|","l":"mā|ma|zhǔ|de|jī|fàn|xiāng|pēn|pēn|de|"},"热气腾腾":{"m":"rè|qì|bù|tíng|de|wǎng|shàng|mào||xíng|róng|shí|wù|gāng|zuò|hǎo||hái|hěn|rè|","l":"yī|wǎn|rè|qì|téng|téng|de|tāng|miàn|duān|shàng|zhuō|le|"},"酸甜可口":{"m":"yòu|suān|yòu|tián||chī|qǐ|lái|hěn|shū|fu|","l":"zhè|bēi|níng|méng|zhī|suān|tián|kě|kǒu|"},"色香味俱全":{"m":"yán|sè|hǎo|kàn||qì|wèi|hěn|xiāng||wèi|dào|yě|hǎo||yàng|yàng|dōu|yǒu|","l":"nǎi|nai|zuò|de|cài|sè|xiāng|wèi|jù|quán|"},"美味可口":{"m":"wèi|dào|hěn|hǎo||hěn|hé|kǒu|wèi|","l":"shēng|rì|dàn|gāo|měi|wèi|kě|kǒu||dà|jiā|dōu|ài|chī|"},"脆生生":{"m":"xíng|róng|shí|wù|yòu|cuì|yòu|xīn|xiān|","l":"gāng|zhāi|de|huáng|guā|cuì|shēng|shēng|de|"},"甜丝丝":{"m":"yǒu|yī|diǎn|tián||wèi|dào|hěn|hǎo|","l":"xī|guā|chī|qǐ|lái|tián|sī|sī|de|"},"外酥里嫩":{"m":"wài|miàn|xiāng|cuì||lǐ|miàn|hěn|nèn|","l":"zhà|jī|chì|wài|sū|lǐ|nèn||zhēn|hǎo|chī|"},"鲜美":{"m":"wèi|dào|xīn|xiān||hěn|hǎo|chī|","l":"zhè|wǎn|yú|tāng|fēi|cháng|xiān|měi|"},"鲜嫩多汁":{"m":"xīn|xiān||róu|nèn||zhī|shuǐ|hěn|duō|","l":"zhè|ge|shuǐ|mì|táo|xiān|nèn|duō|zhī|"},"金黄酥脆":{"m":"yán|sè|jīn|huáng||yòu|sū|yòu|cuì|","l":"gāng|zhà|hǎo|de|shǔ|tiáo|jīn|huáng|sū|cuì|"},"油而不腻":{"m":"yǒu|yóu||kě|shì|chī|qǐ|lái|bù|nì|","l":"zhè|pán|kǎo|yā|yóu|ér|bù|nì|"},"毛茸茸":{"m":"dòng|wù|de|máo|yòu|xì|yòu|ruǎn|yòu|duō|","l":"xiǎo|bái|tù|máo|róng|róng|de||zhēn|kě|ài|"},"摇头摆尾":{"m":"yáo|zhe|tóu||bǎi|zhe|wěi|ba||xíng|róng|dòng|wù|hěn|gāo|xìng|de|yàng|zi|","l":"wǒ|yī|huí|jiā||xiǎo|gǒu|jiù|yáo|tóu|bǎi|wěi|de|pǎo|guò|lái|"},"张牙舞爪":{"m":"zhāng|kāi|zuǐ|lù|chū|yá|chǐ||huī|dòng|zhuǎ|zi||yàng|zi|hěn|xiōng|","l":"lǎo|hǔ|zhāng|yá|wǔ|zhǎo|de|pū|xiàng|liè|wù|"},"展翅高飞":{"m":"zhāng|kāi|chì|bǎng||gāo|gāo|de|fēi|","l":"lǎo|yīng|zài|tiān|kōng|zhōng|zhǎn|chì|gāo|fēi|"},"憨态可掬":{"m":"yàng|zi|tiān|zhēn|kě|ài||hǎo|xiàng|kě|yǐ|yòng|shǒu|pěng|qǐ|lái|","l":"dà|xióng|māo|bào|zhe|zhú|zi||hān|tài|kě|jū|"},"膘肥体壮":{"m":"dòng|wù|zhǎng|de|yòu|féi|yòu|zhuàng|","l":"mù|chǎng|shàng|de|niú|yáng|biāo|féi|tǐ|zhuàng|"},"羽毛丰满":{"m":"niǎo|de|yǔ|máo|zhǎng|de|yòu|duō|yòu|mì|","l":"zhè|zhī|kǒng|què|yǔ|máo|fēng|mǎn||zhēn|piào|liang|"},"毛色光亮":{"m":"dòng|wù|de|máo|yán|sè|fā|liàng|","l":"zhè|pǐ|hēi|mǎ|máo|sè|guāng|liàng|"},"鳞光闪闪":{"m":"yú|shēn|shàng|de|lín|piàn|shǎn|shǎn|fā|guāng|","l":"jīn|yú|zài|shuǐ|lǐ|yóu|lái|yóu|qù||lín|guāng|shǎn|shǎn|"},"尾巴蓬松":{"m":"wěi|ba|shàng|de|máo|yòu|duō|yòu|sōng|ruǎn|","l":"sōng|shǔ|de|wěi|ba|péng|sōng||xiàng|yī|bǎ|dà|sǎn|"},"爪子锋利":{"m":"zhuǎ|zi|yòu|jiān|yòu|lì|","l":"xiǎo|māo|de|zhuǎ|zi|fēng|lì||bù|yào|suí|biàn|mō|tā|"},"威风凛凛":{"m":"yàng|zi|hěn|wēi|wǔ||ràng|rén|yòu|hài|pà|yòu|pèi|fú|","l":"shī|zi|zhàn|zài|dà|shí|tou|shàng||wēi|fēng|lǐn|lǐn|"}};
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
  '香喷喷': ['Smelling really delicious.', 'The chicken rice Mum cooked smells delicious.'],
  '热气腾腾': ['Steaming hot, just freshly cooked.', 'A steaming hot bowl of noodle soup was brought to the table.'],
  '酸甜可口': ['Sweet and sour, and nice to eat.', 'This glass of lemon juice is sweet, sour and tasty.'],
  '色香味俱全': ['It looks good, smells good and tastes good.', "Grandma's dishes look, smell and taste wonderful."],
  '美味可口': ['Delicious and tasty.', 'The birthday cake is delicious, and everyone loves it.'],
  '脆生生': ['Fresh and crunchy.', 'The cucumber we just picked is fresh and crunchy.'],
  '甜丝丝': ['Nicely sweet.', 'The watermelon tastes nicely sweet.'],
  '外酥里嫩': ['Crispy outside, soft and tender inside.', 'The fried chicken wings are crispy outside and tender inside. Yummy!'],
  '鲜美': ['Fresh and delicious.', 'This bowl of fish soup is really delicious.'],
  '鲜嫩多汁': ['Fresh, tender and very juicy.', 'This peach is fresh and very juicy.'],
  '金黄酥脆': ['Golden and crispy.', 'The freshly fried chips are golden and crispy.'],
  '油而不腻': ['Rich, but not too oily to enjoy.', 'This roast duck is rich but not greasy.'],
  '毛茸茸': ['Covered in soft, thick, fluffy fur.', 'The little white rabbit is so fluffy and cute.'],
  '摇头摆尾': ['Shaking its head and wagging its tail, because it is happy.', 'When I get home, my puppy runs over wagging its tail.'],
  '张牙舞爪': ['Showing its teeth and waving its claws. Looking fierce.', 'The tiger bared its teeth and claws and pounced on its prey.'],
  '展翅高飞': ['Spreading its wings and flying high.', 'The eagle spreads its wings and flies high in the sky.'],
  '憨态可掬': ['Charmingly clumsy and cute.', 'Holding its bamboo, the giant panda looks adorably clumsy.'],
  '膘肥体壮': ['Big, plump and strong (said of animals).', 'The cows and sheep on the farm are big and strong.'],
  '羽毛丰满': ['Covered in thick, full feathers.', 'This peacock has full, beautiful feathers.'],
  '毛色光亮': ['With shiny, glossy fur.', 'This black horse has a shiny coat.'],
  '鳞光闪闪': ['Scales shimmering and glittering.', 'The goldfish swim around, their scales shimmering.'],
  '尾巴蓬松': ['A big, fluffy tail.', "The squirrel's tail is big and fluffy, like an umbrella."],
  '爪子锋利': ['Sharp claws.', "The kitten's claws are sharp, so don't touch it carelessly."],
  '威风凛凛': ['Looking grand, proud and powerful.', 'The lion stands on a big rock, looking proud and powerful.'],
};

const byT: Record<string, Word> = Object.fromEntries(BANK.map((w) => [w.t, w]));

export type MissionId = "feelings" | "food";

/** One mission: which kind of word the ship catches, which it dodges, and the words it uses. */
export interface Mission {
  id: MissionId;
  /** Short name on the mission picker. */
  name: string;
  catchKind: WordKind;
  dodgeKind: WordKind;
  /** 心情词 / 景色词 … */
  catchName: string;
  dodgeName: string;
  /** Intro text (HTML). */
  lede: string;
  /** Shown under words flown into by mistake. */
  why: string;
  /** Two-character labels for the legend icons [catch, dodge]. */
  sample: [string, string];
  /** The first session always uses these. */
  firstSet: string[];
}

export const MISSIONS: Record<MissionId, Mission> = {
  feelings: {
    id: "feelings",
    name: "心情 vs 景色",
    catchKind: "feel",
    dodgeKind: "scene",
    catchName: "心情词",
    dodgeName: "景色词",
    lede: '先认识今天的好词，再驾驶飞船冲进星际战场：接住描写<b class="catch">心情</b>的词，躲开描写<b class="dodge">景色</b>的词和炸弹！',
    why: "景色词描写我们看到的风景，心情词描写我们心里的感觉。",
    sample: ["悲伤", "山水"],
    // includes the parent's own examples 乐陶陶, 悲伤, 七窍生烟
    firstSet: ["乐陶陶", "悲伤", "七窍生烟", "心花怒放", "提心吊胆", "垂头丧气", "手舞足蹈", "鸟语花香", "波光粼粼", "白雪皑皑", "万里无云", "繁星点点", "春暖花开"],
  },
  food: {
    id: "food",
    name: "美食 vs 动物",
    catchKind: "food",
    dodgeKind: "animal",
    catchName: "美食词",
    dodgeName: "动物词",
    lede: '飞船肚子饿了！先认识今天的好词，再冲进星际战场：接住描写<b class="catch">美食</b>的词，躲开描写<b class="dodge">动物</b>的词和炸弹！',
    why: "动物词描写动物的样子和动作，美食词描写食物的颜色、香味和味道。",
    sample: ["鲜美", "动物"],
    firstSet: ["香喷喷", "热气腾腾", "酸甜可口", "美味可口", "脆生生", "甜丝丝", "金黄酥脆", "毛茸茸", "摇头摆尾", "张牙舞爪", "展翅高飞", "憨态可掬", "威风凛凛"],
  },
};

/** The words a mission uses (its catch and dodge kinds). */
export function missionBank(m: Mission): Word[] {
  return BANK.filter((w) => w.kind === m.catchKind || w.kind === m.dodgeKind);
}

/**
 * Words to catch and to dodge per session, and their order (C = catch,
 * D = dodge). The battle uses exactly these words, so every word that
 * falls in the battle has been taught on a card first.
 */
export const SESSION_CATCH = 7;
export const SESSION_DODGE = 6;
const ORDER = "CDCDCCDCDCDCD";

export function shuffle<T>(a: T[], rng: () => number = Math.random): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Picks one session's 13 words for a mission, words to catch and to dodge
 * interleaved. The first session is the mission's firstSet; later ones
 * prefer words not in `seen`, then seen words the child found tricky
 * (most `mistakes` first).
 */
export function pickSession(
  m: Mission,
  first: boolean,
  seen: ReadonlySet<string>,
  rng: () => number = Math.random,
  mistakes: Readonly<Record<string, number>> = {},
): Word[] {
  let catchW: Word[], dodgeW: Word[];
  if (first) {
    const set = m.firstSet.map((t) => byT[t]);
    catchW = set.filter((w) => w.kind === m.catchKind);
    dodgeW = set.filter((w) => w.kind === m.dodgeKind);
  } else {
    const pickN = (kind: WordKind, n: number) => {
      const all = BANK.filter((w) => w.kind === kind);
      const fresh = shuffle(all.filter((w) => !seen.has(w.t)), rng);
      const old = shuffle(all.filter((w) => seen.has(w.t)), rng).sort((a, b) => (mistakes[b.t] ?? 0) - (mistakes[a.t] ?? 0));
      return [...fresh, ...old].slice(0, n);
    };
    catchW = pickN(m.catchKind, SESSION_CATCH);
    dodgeW = pickN(m.dodgeKind, SESSION_DODGE);
  }
  const out: Word[] = [];
  for (const k of ORDER) {
    const w = k === "C" ? catchW.shift() : dodgeW.shift();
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
