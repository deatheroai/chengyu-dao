/**
 * Word bank for 心情星际巡逻队 (feelings-star.html). Each mission pairs a
 * kind of 好词 the child catches in battle with a kind they dodge:
 * 心情 vs 景色 (feeling words vs scenery words), 美食 vs 动物 (food
 * words vs animal words) and 人物 vs 物品 (words for how a person looks
 * vs words for how a thing looks). Every word has its pinyin, a picture key, a
 * simple 意思, a 好句, per-character pinyin for both, and an English
 * explanation.
 */

export type WordKind = "feel" | "scene" | "food" | "animal" | "person" | "thing";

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
  { t: '外酥里嫩', py: 'wài sū lǐ nèn', kind: 'food', pic: 'waisu', mean: '外面香脆，里面很嫩。', line: '炸鸡翅<mark>外酥里嫩</mark>，真好吃！' },
  { t: '狼吞虎咽', py: 'láng tūn hǔ yàn', kind: 'food', pic: 'langtun', mean: '像狼和老虎一样大口大口地吞下食物，形容吃得又快又急。', line: '哥哥踢完球回来，<mark>狼吞虎咽</mark>地吃完了一大碗饭。' },
  { t: '津津有味', py: 'jīn jīn yǒu wèi', kind: 'food', pic: 'jinjin', mean: '吃得很香，觉得味道特别好。', line: '妈妈包的饺子，爷爷吃得<mark>津津有味</mark>。' },
  { t: '垂涎三尺', py: 'chuí xián sān chǐ', kind: 'food', pic: 'chuixian', mean: '口水流下来有三尺长，形容看到好吃的东西，馋极了。', line: '面包店飘出阵阵香味，让人<mark>垂涎三尺</mark>。' },
  { t: '回味无穷', py: 'huí wèi wú qióng', kind: 'food', pic: 'huiwei', mean: '吃完以后，好味道还留在心里，让人一直想着。', line: '外婆做的娘惹糕让我<mark>回味无穷</mark>。' },
  { t: '入口即化', py: 'rù kǒu jí huà', kind: 'food', pic: 'rukou', mean: '一放进嘴里就化开了，形容食物非常软滑。', line: '这块巧克力蛋糕<mark>入口即化</mark>，真好吃！' },
  { t: '香气扑鼻', py: 'xiāng qì pū bí', kind: 'food', pic: 'xiangqi', mean: '香味一阵阵地冲进鼻子里。', line: '一打开锅盖，咖喱鸡<mark>香气扑鼻</mark>。' },
  { t: '唇齿留香', py: 'chún chǐ liú xiāng', kind: 'food', pic: 'chunchi', mean: '吃完以后，嘴唇和牙齿上还留着香味。', line: '喝完这碗肉骨茶，我还觉得<mark>唇齿留香</mark>。' },
  { t: '毛茸茸', py: 'máo róng róng', kind: 'animal', pic: 'maorong', mean: '动物的毛又细又软又多。', line: '小白兔<mark>毛茸茸</mark>的，真可爱。' },
  { t: '摇头摆尾', py: 'yáo tóu bǎi wěi', kind: 'animal', pic: 'yaotou', mean: '摇着头，摆着尾巴，形容动物很高兴的样子。', line: '我一回家，小狗就<mark>摇头摆尾</mark>地跑过来。' },
  { t: '张牙舞爪', py: 'zhāng yá wǔ zhǎo', kind: 'animal', pic: 'zhangya', mean: '张开嘴露出牙齿，挥动爪子，样子很凶。', line: '老虎<mark>张牙舞爪</mark>地扑向猎物。' },
  { t: '展翅高飞', py: 'zhǎn chì gāo fēi', kind: 'animal', pic: 'zhanchi', mean: '张开翅膀，高高地飞。', line: '老鹰在天空中<mark>展翅高飞</mark>。' },
  { t: '憨态可掬', py: 'hān tài kě jū', kind: 'animal', pic: 'hantai', mean: '样子天真可爱，好像可以用手捧起来。', line: '大熊猫抱着竹子，<mark>憨态可掬</mark>。' },
  { t: '膘肥体壮', py: 'biāo féi tǐ zhuàng', kind: 'animal', pic: 'biaofei', mean: '动物长得又肥又壮。', line: '牧场上的牛羊<mark>膘肥体壮</mark>。' },
  { t: '威风凛凛', py: 'wēi fēng lǐn lǐn', kind: 'animal', pic: 'weifeng', mean: '样子很威武，让人又害怕又佩服。', line: '狮子站在大石头上，<mark>威风凛凛</mark>。' },
  { t: '活蹦乱跳', py: 'huó bèng luàn tiào', kind: 'animal', pic: 'huobeng', mean: '又蹦又跳，形容动物很活泼、很有精神。', line: '刚钓上来的鱼在桶里<mark>活蹦乱跳</mark>。' },
  { t: '上蹿下跳', py: 'shàng cuān xià tiào', kind: 'animal', pic: 'shangcuan', mean: '一会儿蹿上去，一会儿跳下来，形容动物非常灵活好动。', line: '猴子在树上<mark>上蹿下跳</mark>，真调皮。' },
  { t: '一摇一摆', py: 'yī yáo yī bǎi', kind: 'animal', pic: 'yiyao', mean: '身子左右摇摆着走路，样子很可爱。', line: '小鸭子<mark>一摇一摆</mark>地走到池塘边。' },
  { t: '油光水滑', py: 'yóu guāng shuǐ huá', kind: 'animal', pic: 'youguang', mean: '动物的毛又亮又滑，好像擦过油一样。', line: '这匹黑马的毛<mark>油光水滑</mark>的。' },
  { t: '叽叽喳喳', py: 'jī jī zhā zhā', kind: 'animal', pic: 'jiji', mean: '形容许多小鸟一起叫的声音，很热闹。', line: '清早，树上的麻雀<mark>叽叽喳喳</mark>地叫个不停。' },
  { t: '高高瘦瘦', py: 'gāo gāo shòu shòu', kind: 'person', pic: 'gaoshou', mean: '个子很高，身材很瘦。', line: '我的数学老师<mark>高高瘦瘦</mark>的，像一根竹竿。' },
  { t: '身材魁梧', py: 'shēn cái kuí wú', kind: 'person', pic: 'kuiwu', mean: '身体又高又大，很强壮。', line: '消防员叔叔<mark>身材魁梧</mark>，一下子就把大水管扛了起来。' },
  { t: '虎背熊腰', py: 'hǔ bèi xióng yāo', kind: 'person', pic: 'hubei', mean: '背像老虎一样宽，腰像熊一样粗，形容人长得非常壮实。', line: '举重选手<mark>虎背熊腰</mark>，力气大得惊人。' },
  { t: '骨瘦如柴', py: 'gǔ shòu rú chái', kind: 'person', pic: 'gushou', mean: '瘦得像一根木柴，形容人非常瘦。', line: '童话里的穷孩子饿得<mark>骨瘦如柴</mark>。' },
  { t: '眉清目秀', py: 'méi qīng mù xiù', kind: 'person', pic: 'meiqing', mean: '眉毛和眼睛长得清秀好看，形容人的样子很秀气。', line: '新来的同学<mark>眉清目秀</mark>，说话也很温和。' },
  { t: '浓眉大眼', py: 'nóng méi dà yǎn', kind: 'person', pic: 'nongmei', mean: '眉毛又黑又浓，眼睛又大又亮。', line: '弟弟<mark>浓眉大眼</mark>，长得很像爸爸。' },
  { t: '白发苍苍', py: 'bái fà cāng cāng', kind: 'person', pic: 'baifa', mean: '头发全白了，形容人年纪很大。', line: '公园里，一位<mark>白发苍苍</mark>的老爷爷在打太极。' },
  { t: '鹤发童颜', py: 'hè fà tóng yán', kind: 'person', pic: 'hefa', mean: '头发像仙鹤的羽毛一样白，脸色却像小孩一样红润，形容老人很健康、很有精神。', line: '外公八十岁了，还是<mark>鹤发童颜</mark>，每天都去游泳。' },
  { t: '大腹便便', py: 'dà fù pián pián', kind: 'person', pic: 'dafu', mean: '肚子又大又圆，挺了出来。', line: '圣诞老人<mark>大腹便便</mark>，笑起来肚子一抖一抖的。' },
  { t: '弱不禁风', py: 'ruò bù jīn fēng', kind: 'person', pic: 'ruobu', mean: '身体很弱，好像风一吹就会倒，形容人身体瘦弱。', line: '她看起来<mark>弱不禁风</mark>，其实是学校的长跑冠军。' },
  { t: '慈眉善目', py: 'cí méi shàn mù', kind: 'person', pic: 'cimei', mean: '眉毛和眼睛看起来很和善，形容人的样子很慈祥。', line: '隔壁的婆婆<mark>慈眉善目</mark>，常常请我们吃糖果。' },
  { t: '衣衫褴褛', py: 'yī shān lán lǚ', kind: 'person', pic: 'yishan', mean: '衣服又破又旧，形容人穿得很破烂。', line: '那个<mark>衣衫褴褛</mark>的老人，原来是一位神仙。' },
  { t: '金光闪闪', py: 'jīn guāng shǎn shǎn', kind: 'thing', pic: 'jinguang', mean: '闪着金色的光，非常耀眼。', line: '冠军的奖杯<mark>金光闪闪</mark>的。' },
  { t: '晶莹剔透', py: 'jīng yíng tī tòu', kind: 'thing', pic: 'jingying', mean: '又亮又透明，像水晶一样。', line: '妈妈的玻璃花瓶<mark>晶莹剔透</mark>，我小心地捧着它。' },
  { t: '光可鉴人', py: 'guāng kě jiàn rén', kind: 'thing', pic: 'guangke', mean: '东西非常光亮，可以像镜子一样照出人影来。', line: '大扫除以后，教室的地板擦得<mark>光可鉴人</mark>。' },
  { t: '栩栩如生', py: 'xǔ xǔ rú shēng', kind: 'thing', pic: 'xuxu', mean: '画的或做的东西像活的一样，非常逼真。', line: '博物馆里的恐龙模型<mark>栩栩如生</mark>，好像马上要走过来。' },
  { t: '薄如蝉翼', py: 'báo rú chán yì', kind: 'thing', pic: 'boru', mean: '像蝉的翅膀一样薄，形容东西非常薄，很容易破。', line: '这张彩色的纸<mark>薄如蝉翼</mark>，一碰就破。' },
  { t: '坚固耐用', py: 'jiān gù nài yòng', kind: 'thing', pic: 'jiangu', mean: '很结实，用很久也不会坏。', line: '爸爸买的书包<mark>坚固耐用</mark>，我背了三年还像新的一样。' },
  { t: '方方正正', py: 'fāng fāng zhèng zhèng', kind: 'thing', pic: 'fangfang', mean: '形状很方，四个角都很整齐。', line: '我的新铅笔盒<mark>方方正正</mark>的，可以装很多笔。' },
  { t: '沉甸甸', py: 'chén diān diān', kind: 'thing', pic: 'chendian', mean: '形容东西很重，拿在手里往下坠。', line: '爸爸从超市提回来一袋<mark>沉甸甸</mark>的大米。' },
  { t: '硬邦邦', py: 'yìng bāng bāng', kind: 'thing', pic: 'yingbang', mean: '形容东西很硬，一点也不软。', line: '冰箱里的冰块冻得<mark>硬邦邦</mark>的。' },
  { t: '破破烂烂', py: 'pò pò làn làn', kind: 'thing', pic: 'polan', mean: '东西又破又旧，坏了很多地方。', line: '储藏室里有一把<mark>破破烂烂</mark>的旧雨伞。' },
  { t: '古色古香', py: 'gǔ sè gǔ xiāng', kind: 'thing', pic: 'guse', mean: '很有古代的味道，样子古老又好看。', line: '奶奶家有一个<mark>古色古香</mark>的木箱子。' },
  { t: '琳琅满目', py: 'lín láng mǎn mù', kind: 'thing', pic: 'linlang', mean: '美好的东西很多，看都看不过来。', line: '文具店里的商品<mark>琳琅满目</mark>，我都不知道买哪个好。' },
];
/** Pinyin per character of each word's meaning (m) and sentence (l), "|"-separated, "" for punctuation. Generated by `npm run gen:feelings-pinyin` (scripts/gen-feelings-pinyin.mjs: pinyin-pro plus hand-checked fixes for 地/得 → de, 长得 zhǎng, neutral tones, 儿 → er, 一/不 kept in their original tones). Don't edit by hand. */
export const PY: Record<string, { m: string; l: string }> = {"乐陶陶":{"m":"xíng|róng|fēi|cháng|kuài|lè||xīn|mǎn|yì|zú|de|yàng|zi|","l":"fàng|shǔ|jià|le||dì|di|lè|táo|táo|de|zài|cǎo|dì|shàng|dǎ|gǔn|"},"悲伤":{"m":"shāng|xīn|nán|guò|","l":"xiǎo|gǒu|zǒu|diū|le||mèi|mei|bēi|shāng|de|kū|le|qǐ|lái|"},"七窍生烟":{"m":"qì|de|hǎo|xiàng|yǎn|jing||ěr|duo||bí|zi||zuǐ|ba|dōu|mào|chū|yān|lái||xíng|róng|qì|jí|le|","l":"kàn|dào|mó|xíng|bèi|nòng|huài|le||gē|ge|qì|de|qī|qiào|shēng|yān|"},"心花怒放":{"m":"xīn|lǐ|gāo|xìng|de|xiàng|huā|er|quán|kāi|le|yī|yàng|","l":"tīng|shuō|míng|tiān|qù|dòng|wù|yuán||wǒ|xīn|huā|nù|fàng|"},"提心吊胆":{"m":"xīn|hǎo|xiàng|bèi|tí|qǐ|lái||diào|qǐ|lái||xíng|róng|fēi|cháng|dān|xīn|hài|pà|","l":"zǒu|guò|yáo|yáo|huàng|huàng|de|diào|qiáo|shí||wǒ|tí|xīn|diào|dǎn|de|"},"垂头丧气":{"m":"dī|zhe|tóu||méi|jīng|shen||xíng|róng|shī|wàng||bù|kāi|xīn|","l":"bǐ|sài|shū|le||duì|yuán|men|chuí|tóu|sàng|qì|de|zǒu|xià|chǎng|"},"手舞足蹈":{"m":"gāo|xìng|de|shǒu|hé|jiǎo|dōu|tiào|qǐ|wǔ|lái|","l":"shōu|dào|shēng|rì|lǐ|wù||mèi|mei|gāo|xìng|de|shǒu|wǔ|zú|dǎo|"},"怒发冲冠":{"m":"qì|de|tóu|fa|shù|qǐ|lái||bǎ|mào|zi|dōu|dǐng|qǐ|lái|le||xíng|róng|fēi|cháng|fèn|nù|","l":"tīng|shuō|yǒu|rén|qī|fu|xiǎo|tóng|xué||bān|zhǎng|qì|de|nù|fà|chōng|guān|"},"惊慌失措":{"m":"hài|pà|huāng|zhāng|de|bù|zhī|dào|zěn|me|bàn|cái|hǎo|","l":"tū|rán|tíng|diàn|le||xiǎo|míng|jīng|huāng|shī|cuò|de|dà|jiào|"},"闷闷不乐":{"m":"xīn|lǐ|fán|mèn||bù|kuài|lè|","l":"hǎo|péng|you|bān|jiā|le||xiǎo|hóng|zhěng|tiān|mèn|mèn|bù|lè|"},"忐忑不安":{"m":"xīn|lǐ|qī|shàng|bā|xià||hěn|bù|ān|xīn|","l":"děng|dài|kǎo|shì|chéng|jì|shí||wǒ|xīn|lǐ|tǎn|tè|bù|ān|"},"火冒三丈":{"m":"nù|huǒ|mào|de|yǒu|sān|zhàng|gāo||xíng|róng|fēi|cháng|shēng|qì|","l":"fáng|jiān|yòu|bèi|nòng|de|luàn|qī|bā|zāo||mā|ma|huǒ|mào|sān|zhàng|"},"泪流满面":{"m":"yǎn|lèi|liú|de|mǎn|liǎn|dōu|shì||xíng|róng|fēi|cháng|shāng|xīn|huò|gǎn|dòng|","l":"kàn|dào|gǎn|rén|de|diàn|yǐng||nǎi|nai|lèi|liú|mǎn|miàn|"},"眉开眼笑":{"m":"méi|tóu|shū|zhǎn||yǎn|lǐ|dài|xiào||xíng|róng|hěn|gāo|xìng|","l":"kàn|dào|mǎn|zhuō|hǎo|cài||yé|ye|méi|kāi|yǎn|xiào|"},"胆战心惊":{"m":"xíng|róng|fēi|cháng|hài|pà|","l":"tīng|dào|chuāng|wài|qí|guài|de|shēng|yīn||wǒ|dǎn|zhàn|xīn|jīng|"},"鸟语花香":{"m":"niǎo|er|zài|chàng|gē||huā|er|sàn|fā|xiāng|wèi||xíng|róng|chūn|tiān|měi|hǎo|de|jǐng|sè|","l":"gōng|yuán|lǐ|niǎo|yǔ|huā|xiāng||zhēn|měi|"},"山清水秀":{"m":"shān|hěn|qīng||shuǐ|hěn|xiù|měi||xíng|róng|fēng|jǐng|yōu|měi|","l":"wǒ|de|jiā|xiāng|shān|qīng|shuǐ|xiù|"},"波光粼粼":{"m":"shuǐ|miàn|shàng|shǎn|shǎn|fā|guāng|de|yàng|zi|","l":"yáng|guāng|zhào|zài|hú|miàn|shàng||bō|guāng|lín|lín|"},"风和日丽":{"m":"fēng|hěn|wēn|hé||yáng|guāng|míng|mèi|","l":"xīng|qī|tiān|fēng|hé|rì|lì||wǒ|men|qù|fàng|fēng|zheng|"},"万里无云":{"m":"tiān|kōng|hěn|qíng|lǎng||yī|diǎn|yún|yě|méi|yǒu|","l":"jīn|tiān|wàn|lǐ|wú|yún||tiān|kōng|lán|de|xiàng|dà|hǎi|"},"白雪皑皑":{"m":"dào|chù|dōu|shì|jié|bái|de|xuě|","l":"dōng|tiān|dào|le||shān|shàng|bái|xuě|ái|ái|"},"繁星点点":{"m":"yè|kōng|zhōng|yǒu|xǔ|xǔ|duō|duō|xīng|xīng|","l":"yè|wǎn||tiān|shàng|fán|xīng|diǎn|diǎn|"},"郁郁葱葱":{"m":"cǎo|mù|zhǎng|de|yòu|duō|yòu|mào|shèng|","l":"shān|shàng|de|shù|mù|yù|yù|cōng|cōng|"},"春暖花开":{"m":"chūn|tiān|tiān|qì|nuǎn|huo||huā|er|dōu|kāi|le|","l":"chūn|nuǎn|huā|kāi|de|shí|hou||hú|dié|fēi|lái|le|"},"碧波荡漾":{"m":"lǜ|sè|de|shuǐ|bō|qīng|qīng|de|yáo|dòng|","l":"hú|miàn|shàng|bì|bō|dàng|yàng|"},"香喷喷":{"m":"xíng|róng|shí|wù|de|xiāng|wèi|hěn|nóng|","l":"mā|ma|zhǔ|de|jī|fàn|xiāng|pēn|pēn|de|"},"热气腾腾":{"m":"rè|qì|bù|tíng|de|wǎng|shàng|mào||xíng|róng|shí|wù|gāng|zuò|hǎo||hái|hěn|rè|","l":"yī|wǎn|rè|qì|téng|téng|de|tāng|miàn|duān|shàng|zhuō|le|"},"酸甜可口":{"m":"yòu|suān|yòu|tián||chī|qǐ|lái|hěn|shū|fu|","l":"zhè|bēi|níng|méng|zhī|suān|tián|kě|kǒu|"},"色香味俱全":{"m":"yán|sè|hǎo|kàn||qì|wèi|hěn|xiāng||wèi|dào|yě|hǎo||yàng|yàng|dōu|yǒu|","l":"nǎi|nai|zuò|de|cài|sè|xiāng|wèi|jù|quán|"},"外酥里嫩":{"m":"wài|miàn|xiāng|cuì||lǐ|miàn|hěn|nèn|","l":"zhà|jī|chì|wài|sū|lǐ|nèn||zhēn|hǎo|chī|"},"狼吞虎咽":{"m":"xiàng|láng|hé|lǎo|hǔ|yī|yàng|dà|kǒu|dà|kǒu|de|tūn|xià|shí|wù||xíng|róng|chī|de|yòu|kuài|yòu|jí|","l":"gē|ge|tī|wán|qiú|huí|lái||láng|tūn|hǔ|yàn|de|chī|wán|le|yī|dà|wǎn|fàn|"},"津津有味":{"m":"chī|de|hěn|xiāng||jué|de|wèi|dào|tè|bié|hǎo|","l":"mā|ma|bāo|de|jiǎo|zi||yé|ye|chī|de|jīn|jīn|yǒu|wèi|"},"垂涎三尺":{"m":"kǒu|shuǐ|liú|xià|lái|yǒu|sān|chǐ|cháng||xíng|róng|kàn|dào|hǎo|chī|de|dōng|xī||chán|jí|le|","l":"miàn|bāo|diàn|piāo|chū|zhèn|zhèn|xiāng|wèi||ràng|rén|chuí|xián|sān|chǐ|"},"回味无穷":{"m":"chī|wán|yǐ|hòu||hǎo|wèi|dào|hái|liú|zài|xīn|lǐ||ràng|rén|yī|zhí|xiǎng|zhe|","l":"wài|pó|zuò|de|niáng|rě|gāo|ràng|wǒ|huí|wèi|wú|qióng|"},"入口即化":{"m":"yī|fàng|jìn|zuǐ|lǐ|jiù|huà|kāi|le||xíng|róng|shí|wù|fēi|cháng|ruǎn|huá|","l":"zhè|kuài|qiǎo|kè|lì|dàn|gāo|rù|kǒu|jí|huà||zhēn|hǎo|chī|"},"香气扑鼻":{"m":"xiāng|wèi|yī|zhèn|zhèn|de|chōng|jìn|bí|zi|lǐ|","l":"yī|dǎ|kāi|guō|gài||kā|lí|jī|xiāng|qì|pū|bí|"},"唇齿留香":{"m":"chī|wán|yǐ|hòu||zuǐ|chún|hé|yá|chǐ|shàng|hái|liú|zhe|xiāng|wèi|","l":"hē|wán|zhè|wǎn|ròu|gǔ|chá||wǒ|hái|jué|de|chún|chǐ|liú|xiāng|"},"毛茸茸":{"m":"dòng|wù|de|máo|yòu|xì|yòu|ruǎn|yòu|duō|","l":"xiǎo|bái|tù|máo|róng|róng|de||zhēn|kě|ài|"},"摇头摆尾":{"m":"yáo|zhe|tóu||bǎi|zhe|wěi|ba||xíng|róng|dòng|wù|hěn|gāo|xìng|de|yàng|zi|","l":"wǒ|yī|huí|jiā||xiǎo|gǒu|jiù|yáo|tóu|bǎi|wěi|de|pǎo|guò|lái|"},"张牙舞爪":{"m":"zhāng|kāi|zuǐ|lù|chū|yá|chǐ||huī|dòng|zhuǎ|zi||yàng|zi|hěn|xiōng|","l":"lǎo|hǔ|zhāng|yá|wǔ|zhǎo|de|pū|xiàng|liè|wù|"},"展翅高飞":{"m":"zhāng|kāi|chì|bǎng||gāo|gāo|de|fēi|","l":"lǎo|yīng|zài|tiān|kōng|zhōng|zhǎn|chì|gāo|fēi|"},"憨态可掬":{"m":"yàng|zi|tiān|zhēn|kě|ài||hǎo|xiàng|kě|yǐ|yòng|shǒu|pěng|qǐ|lái|","l":"dà|xióng|māo|bào|zhe|zhú|zi||hān|tài|kě|jū|"},"膘肥体壮":{"m":"dòng|wù|zhǎng|de|yòu|féi|yòu|zhuàng|","l":"mù|chǎng|shàng|de|niú|yáng|biāo|féi|tǐ|zhuàng|"},"威风凛凛":{"m":"yàng|zi|hěn|wēi|wǔ||ràng|rén|yòu|hài|pà|yòu|pèi|fú|","l":"shī|zi|zhàn|zài|dà|shí|tou|shàng||wēi|fēng|lǐn|lǐn|"},"活蹦乱跳":{"m":"yòu|bèng|yòu|tiào||xíng|róng|dòng|wù|hěn|huó|pō||hěn|yǒu|jīng|shen|","l":"gāng|diào|shàng|lái|de|yú|zài|tǒng|lǐ|huó|bèng|luàn|tiào|"},"上蹿下跳":{"m":"yī|huì|er|cuān|shàng|qù||yī|huì|er|tiào|xià|lái||xíng|róng|dòng|wù|fēi|cháng|líng|huó|hào|dòng|","l":"hóu|zi|zài|shù|shàng|shàng|cuān|xià|tiào||zhēn|tiáo|pí|"},"一摇一摆":{"m":"shēn|zi|zuǒ|yòu|yáo|bǎi|zhe|zǒu|lù||yàng|zi|hěn|kě|ài|","l":"xiǎo|yā|zi|yī|yáo|yī|bǎi|de|zǒu|dào|chí|táng|biān|"},"油光水滑":{"m":"dòng|wù|de|máo|yòu|liàng|yòu|huá||hǎo|xiàng|cā|guò|yóu|yī|yàng|","l":"zhè|pǐ|hēi|mǎ|de|máo|yóu|guāng|shuǐ|huá|de|"},"叽叽喳喳":{"m":"xíng|róng|xǔ|duō|xiǎo|niǎo|yī|qǐ|jiào|de|shēng|yīn||hěn|rè|nao|","l":"qīng|zǎo||shù|shàng|de|má|què|jī|jī|zhā|zhā|de|jiào|gè|bù|tíng|"},"高高瘦瘦":{"m":"gè|zi|hěn|gāo||shēn|cái|hěn|shòu|","l":"wǒ|de|shù|xué|lǎo|shī|gāo|gāo|shòu|shòu|de||xiàng|yī|gēn|zhú|gān|"},"身材魁梧":{"m":"shēn|tǐ|yòu|gāo|yòu|dà||hěn|qiáng|zhuàng|","l":"xiāo|fáng|yuán|shū|shu|shēn|cái|kuí|wú||yī|xià|zi|jiù|bǎ|dà|shuǐ|guǎn|káng|le|qǐ|lái|"},"虎背熊腰":{"m":"bèi|xiàng|lǎo|hǔ|yī|yàng|kuān||yāo|xiàng|xióng|yī|yàng|cū||xíng|róng|rén|zhǎng|de|fēi|cháng|zhuàng|shí|","l":"jǔ|zhòng|xuǎn|shǒu|hǔ|bèi|xióng|yāo||lì|qi|dà|de|jīng|rén|"},"骨瘦如柴":{"m":"shòu|de|xiàng|yī|gēn|mù|chái||xíng|róng|rén|fēi|cháng|shòu|","l":"tóng|huà|lǐ|de|qióng|hái|zi|è|de|gǔ|shòu|rú|chái|"},"眉清目秀":{"m":"méi|máo|hé|yǎn|jing|zhǎng|de|qīng|xiù|hǎo|kàn||xíng|róng|rén|de|yàng|zi|hěn|xiù|qì|","l":"xīn|lái|de|tóng|xué|méi|qīng|mù|xiù||shuō|huà|yě|hěn|wēn|hé|"},"浓眉大眼":{"m":"méi|máo|yòu|hēi|yòu|nóng||yǎn|jing|yòu|dà|yòu|liàng|","l":"dì|di|nóng|méi|dà|yǎn||zhǎng|de|hěn|xiàng|bà|ba|"},"白发苍苍":{"m":"tóu|fa|quán|bái|le||xíng|róng|rén|nián|jì|hěn|dà|","l":"gōng|yuán|lǐ||yī|wèi|bái|fà|cāng|cāng|de|lǎo|yé|ye|zài|dǎ|tài|jí|"},"鹤发童颜":{"m":"tóu|fa|xiàng|xiān|hè|de|yǔ|máo|yī|yàng|bái||liǎn|sè|què|xiàng|xiǎo|hái|yī|yàng|hóng|rùn||xíng|róng|lǎo|rén|hěn|jiàn|kāng||hěn|yǒu|jīng|shen|","l":"wài|gōng|bā|shí|suì|le||hái|shì|hè|fà|tóng|yán||měi|tiān|dōu|qù|yóu|yǒng|"},"大腹便便":{"m":"dù|zi|yòu|dà|yòu|yuán||tǐng|le|chū|lái|","l":"shèng|dàn|lǎo|rén|dà|fù|pián|pián||xiào|qǐ|lái|dù|zi|yī|dǒu|yī|dǒu|de|"},"弱不禁风":{"m":"shēn|tǐ|hěn|ruò||hǎo|xiàng|fēng|yī|chuī|jiù|huì|dǎo||xíng|róng|rén|shēn|tǐ|shòu|ruò|","l":"tā|kàn|qǐ|lái|ruò|bù|jīn|fēng||qí|shí|shì|xué|xiào|de|cháng|pǎo|guàn|jūn|"},"慈眉善目":{"m":"méi|máo|hé|yǎn|jing|kàn|qǐ|lái|hěn|hé|shàn||xíng|róng|rén|de|yàng|zi|hěn|cí|xiáng|","l":"gé|bì|de|pó|po|cí|méi|shàn|mù||cháng|cháng|qǐng|wǒ|men|chī|táng|guǒ|"},"衣衫褴褛":{"m":"yī|fu|yòu|pò|yòu|jiù||xíng|róng|rén|chuān|de|hěn|pò|làn|","l":"nà|ge|yī|shān|lán|lǚ|de|lǎo|rén||yuán|lái|shì|yī|wèi|shén|xiān|"},"金光闪闪":{"m":"shǎn|zhe|jīn|sè|de|guāng||fēi|cháng|yào|yǎn|","l":"guàn|jūn|de|jiǎng|bēi|jīn|guāng|shǎn|shǎn|de|"},"晶莹剔透":{"m":"yòu|liàng|yòu|tòu|míng||xiàng|shuǐ|jīng|yī|yàng|","l":"mā|ma|de|bō|lí|huā|píng|jīng|yíng|tī|tòu||wǒ|xiǎo|xīn|de|pěng|zhe|tā|"},"光可鉴人":{"m":"dōng|xī|fēi|cháng|guāng|liàng||kě|yǐ|xiàng|jìng|zi|yī|yàng|zhào|chū|rén|yǐng|lái|","l":"dà|sǎo|chú|yǐ|hòu||jiào|shì|de|dì|bǎn|cā|de|guāng|kě|jiàn|rén|"},"栩栩如生":{"m":"huà|de|huò|zuò|de|dōng|xī|xiàng|huó|de|yī|yàng||fēi|cháng|bī|zhēn|","l":"bó|wù|guǎn|lǐ|de|kǒng|lóng|mó|xíng|xǔ|xǔ|rú|shēng||hǎo|xiàng|mǎ|shàng|yào|zǒu|guò|lái|"},"薄如蝉翼":{"m":"xiàng|chán|de|chì|bǎng|yī|yàng|báo||xíng|róng|dōng|xī|fēi|cháng|báo||hěn|róng|yì|pò|","l":"zhè|zhāng|cǎi|sè|de|zhǐ|báo|rú|chán|yì||yī|pèng|jiù|pò|"},"坚固耐用":{"m":"hěn|jiē|shi||yòng|hěn|jiǔ|yě|bù|huì|huài|","l":"bà|ba|mǎi|de|shū|bāo|jiān|gù|nài|yòng||wǒ|bèi|le|sān|nián|hái|xiàng|xīn|de|yī|yàng|"},"方方正正":{"m":"xíng|zhuàng|hěn|fāng||sì|gè|jiǎo|dōu|hěn|zhěng|qí|","l":"wǒ|de|xīn|qiān|bǐ|hé|fāng|fāng|zhèng|zhèng|de||kě|yǐ|zhuāng|hěn|duō|bǐ|"},"沉甸甸":{"m":"xíng|róng|dōng|xī|hěn|zhòng||ná|zài|shǒu|lǐ|wǎng|xià|zhuì|","l":"bà|ba|cóng|chāo|shì|tí|huí|lái|yī|dài|chén|diān|diān|de|dà|mǐ|"},"硬邦邦":{"m":"xíng|róng|dōng|xī|hěn|yìng||yī|diǎn|yě|bù|ruǎn|","l":"bīng|xiāng|lǐ|de|bīng|kuài|dòng|de|yìng|bāng|bāng|de|"},"破破烂烂":{"m":"dōng|xī|yòu|pò|yòu|jiù||huài|le|hěn|duō|dì|fāng|","l":"chǔ|cáng|shì|lǐ|yǒu|yī|bǎ|pò|pò|làn|làn|de|jiù|yǔ|sǎn|"},"古色古香":{"m":"hěn|yǒu|gǔ|dài|de|wèi|dào||yàng|zi|gǔ|lǎo|yòu|hǎo|kàn|","l":"nǎi|nai|jiā|yǒu|yī|gè|gǔ|sè|gǔ|xiāng|de|mù|xiāng|zi|"},"琳琅满目":{"m":"měi|hǎo|de|dōng|xī|hěn|duō||kàn|dōu|kàn|bù|guò|lái|","l":"wén|jù|diàn|lǐ|de|shāng|pǐn|lín|láng|mǎn|mù||wǒ|dōu|bù|zhī|dào|mǎi|nǎ|gè|hǎo|"}};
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
  '外酥里嫩': ['Crispy outside, soft and tender inside.', 'The fried chicken wings are crispy outside and tender inside. Yummy!'],
  '狼吞虎咽': ['Gulping food down like a wolf and a tiger. Eating very fast and hungrily.', 'Back from football, my big brother wolfed down a big bowl of rice.'],
  '津津有味': ['Eating with great enjoyment, finding it really tasty.', 'Grandpa ate the dumplings Mum made with great enjoyment.'],
  '垂涎三尺': ['Drooling so much it could reach three feet long. Your mouth is watering!', 'Lovely smells drifted out of the bakery and made our mouths water.'],
  '回味无穷': ['After eating, the good taste stays with you and you keep thinking about it.', 'I keep thinking about the nyonya kueh Grandma made.'],
  '入口即化': ['It melts as soon as it goes into your mouth. Very soft and smooth.', 'This chocolate cake melts in your mouth. So yummy!'],
  '香气扑鼻': ['A lovely smell rushes right up your nose.', 'As soon as the lid came off, the smell of curry chicken filled our noses.'],
  '唇齿留香': ['After eating, the lovely taste still stays on your lips and teeth.', 'Even after I finished this bowl of bak kut teh, the lovely taste stayed in my mouth.'],
  '毛茸茸': ['Covered in soft, thick, fluffy fur.', 'The little white rabbit is so fluffy and cute.'],
  '摇头摆尾': ['Shaking its head and wagging its tail, because it is happy.', 'When I get home, my puppy runs over wagging its tail.'],
  '张牙舞爪': ['Showing its teeth and waving its claws. Looking fierce.', 'The tiger bared its teeth and claws and pounced on its prey.'],
  '展翅高飞': ['Spreading its wings and flying high.', 'The eagle spreads its wings and flies high in the sky.'],
  '憨态可掬': ['Charmingly clumsy and cute.', 'Holding its bamboo, the giant panda looks adorably clumsy.'],
  '膘肥体壮': ['Big, plump and strong (said of animals).', 'The cows and sheep on the farm are big and strong.'],
  '威风凛凛': ['Looking grand, proud and powerful.', 'The lion stands on a big rock, looking proud and powerful.'],
  '活蹦乱跳': ['Jumping and leaping about, full of life.', 'The fish we just caught are leaping about in the bucket.'],
  '上蹿下跳': ['Leaping up and jumping down, never keeping still.', 'The monkeys leap up and down in the trees. So cheeky!'],
  '一摇一摆': ['Waddling from side to side as it walks.', 'The little duck waddled to the edge of the pond.'],
  '油光水滑': ['Fur so shiny and smooth it looks oiled.', "This black horse's coat is sleek and shiny."],
  '叽叽喳喳': ['The busy chirping sound of lots of little birds.', 'Early in the morning, the sparrows in the tree chirp and chatter non-stop.'],
  '高高瘦瘦': ['Tall and thin. Lanky.', 'My maths teacher is tall and lanky, like a bamboo pole.'],
  '身材魁梧': ['Tall, big and strong.', 'The firefighter is big and strong, and lifted the big hose onto his shoulder in one go.'],
  '虎背熊腰': ["A back as broad as a tiger's and a waist as thick as a bear's. Big and burly (said of people).", 'The weightlifter is big and burly, and amazingly strong.'],
  '骨瘦如柴': ['As thin as a stick of firewood. Extremely thin (said of people).', 'The poor child in the fairy tale was so hungry he was as thin as a stick.'],
  '眉清目秀': ['Fine eyebrows and bright eyes. Good-looking, with delicate features.', 'The new classmate has fine, delicate features and speaks gently.'],
  '浓眉大眼': ['Thick dark eyebrows and big bright eyes.', 'My little brother has thick eyebrows and big eyes, just like Dad.'],
  '白发苍苍': ['Hair all grey and white. Very old.', 'In the park, a white-haired old man is doing tai chi.'],
  '鹤发童颜': ["Hair as white as a crane's feathers, but a face as rosy as a child's. Old but healthy and full of energy.", 'Grandpa is eighty but still looks healthy and full of life, and goes swimming every day.'],
  '大腹便便': ['A big round belly sticking out. Pot-bellied.', 'Santa Claus has a big round belly that wobbles when he laughs.'],
  '弱不禁风': ['So weak that the wind could blow you over. Frail (said of people).', "She looks frail, but she is actually the school's long-distance running champion."],
  '慈眉善目': ['Kind eyebrows and gentle eyes. Looking kind and warm.', 'The old lady next door has a kind face and often gives us sweets.'],
  '衣衫褴褛': ['Dressed in torn, ragged clothes (said of a person).', 'The old man in rags turned out to be an immortal in disguise.'],
  '金光闪闪': ['Glittering with golden light.', "The champion's trophy glitters with gold."],
  '晶莹剔透': ['Bright, clear and see-through, like crystal.', "Mum's glass vase is crystal clear, so I hold it carefully."],
  '光可鉴人': ['So shiny you can see yourself in it, like a mirror.', 'After the big clean-up, the classroom floor was polished so shiny you could see yourself in it.'],
  '栩栩如生': ['So lifelike it seems alive (said of paintings, carvings and models).', 'The dinosaur model in the museum is so lifelike it looks as if it might walk over.'],
  '薄如蝉翼': ["As thin as a cicada's wing. Very thin and fragile.", 'This coloured paper is as thin as a cicada\'s wing and tears at a touch.'],
  '坚固耐用': ['Strong and long-lasting.', 'The schoolbag Dad bought is so sturdy that after three years it still looks new.'],
  '方方正正': ['Neatly square, with straight sides and corners.', 'My new pencil case is neat and square, and holds lots of pens.'],
  '沉甸甸': ['Heavy, weighing down in your hands.', 'Dad carried a heavy bag of rice home from the supermarket.'],
  '硬邦邦': ['Rock-hard, not soft at all.', 'The ice in the freezer is frozen rock-hard.'],
  '破破烂烂': ['Old, torn and falling apart.', 'There is a tattered old umbrella in the storeroom.'],
  '古色古香': ['Charmingly old, with an antique look.', 'Grandma has a lovely antique wooden chest.'],
  '琳琅满目': ['So many lovely things that you cannot take them all in.', "The stationery shop is full of so many lovely things that I don't know which to buy."],
};

const byT: Record<string, Word> = Object.fromEntries(BANK.map((w) => [w.t, w]));

export type MissionId = "feelings" | "food" | "people";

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
    why: "动物词描写动物的样子、动作和叫声；美食词描写食物的香味和味道，还有人吃东西的样子。看意思，别只看字：狼吞虎咽说的是吃饭！",
    sample: ["美味", "动物"],
    // includes two look-alikes: 狼吞虎咽 (animal characters, about eating) and 油光水滑 (油, about fur)
    firstSet: ["香喷喷", "热气腾腾", "酸甜可口", "外酥里嫩", "狼吞虎咽", "津津有味", "垂涎三尺", "毛茸茸", "摇头摆尾", "张牙舞爪", "展翅高飞", "一摇一摆", "油光水滑"],
  },
  people: {
    id: "people",
    name: "人物 vs 物品",
    catchKind: "person",
    dodgeKind: "thing",
    catchName: "人物词",
    dodgeName: "物品词",
    lede: '飞船要去接宇航员回家！先认识今天的好词，再冲进星际战场：接住描写<b class="catch">人物外貌</b>的词，躲开描写<b class="dodge">物品</b>的词和炸弹！',
    why: "人物词描写人的样子：高矮胖瘦、头发、眉眼和穿着；物品词描写东西的样子：颜色、亮不亮、软硬、轻重和新旧。看意思，别只看字：骨瘦如柴说的是人，光可鉴人说的是东西！",
    sample: ["人物", "物品"],
    // look-alikes: 骨瘦如柴 (柴, about a person) and 光可鉴人 (人, about a thing);
    // pairs that only the meaning tells apart: 弱不禁风 / 薄如蝉翼 (fragile), 衣衫褴褛 / 破破烂烂 (ragged)
    firstSet: ["高高瘦瘦", "身材魁梧", "骨瘦如柴", "浓眉大眼", "白发苍苍", "弱不禁风", "衣衫褴褛", "金光闪闪", "晶莹剔透", "光可鉴人", "薄如蝉翼", "方方正正", "破破烂烂"],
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
