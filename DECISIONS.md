# Decisions Log

How this file is used is described in [`AUTONOMY.md`](./AUTONOMY.md).
Short version: things a session can't safely decide for itself go in
**Pending**, get asked about in one batch at the next check-in, and move to
**Resolved** once answered. **Needs Your Action** is different — not a
choice, just a step only you can physically do (flipping a dashboard
setting, creating an account); the loop won't block other work waiting on
these.

## Pending Decisions

None open right now.

## Needs Your Action (not decisions — steps only you can take)

- **Move her 的地得 progress from the preview address, when you're
  ready (2026-12-16).** It's on `https://chengyu-dao-git-claude-de-di-de-game-design-07ziam-dai-fd9e.vercel.app`,
  not on `chengyu-dao.vercel.app`, so it wasn't in the main move. Open
  `https://chengyu-dao-git-claude-de-di-de-game-design-07ziam-dai-fd9e.vercel.app/move.html` in Chrome on her iPhone and move as
  before (details in `SPLIT-PLAN.md`'s Phase 4 log). Or decide she'll
  just play it again on the new site. Either way, tell the next session:
  deleting the branch `claude/de-di-de-game-design-07ziam` then finishes
  the split. Until then that branch must stay, because its preview
  address holds the progress.

- **Confirm Vercel's Production Branch is `main`.** Free (Hobby) tier
  doesn't allow pointing Production at another branch — this repo's own
  daily-cycle/session convention (see `AUTONOMY.md`'s "Landing changes")
  depends on that being true, same as it was for the parent `TestAI`
  monorepo. Nothing to do if it's already the default; flag it if you've
  changed it.

- **Optional: remove `ANTHROPIC_API_KEY` from this Vercel project
  (2026-12-16).** The AI story partner moved to xiaozuojia, so nothing
  here uses the key any more. Remove it under Settings → Environment
  Variables, so only xiaozuojia's project holds a copy.

- **Fix science-snake's cloud-save database (2026-11-15).** The shared
  Upstash database (`upstash-kv-erin-candle`, endpoint
  `neutral-wasp-240252.upstash.io`) was deleted when the Upstash
  integration was uninstalled; its address no longer resolves, so cloud
  save stopped working in both games and the saves in it are lost (each
  device keeps its own local progress). chengyu-dao was moved to a new
  Upstash database the same day. science-snake still lists the dead
  database as connected, which blocks reconnecting with the default `KV_`
  names. Either remove that connection, or connect the new database with
  a prefix and update science-snake's code to read it (in that repo).

## Resolved

- **2026-12-16 — Writing games removed from this repo the same day.**
  Your call: finish the split now rather than waiting the planned ~4
  weeks, since she plays on one device and its move is done and checked.
  The writing games' old pages forward old bookmarks: a browser with
  unmoved progress gets `move.html`, every other goes to the same game
  on `xiaozuojia.vercel.app` (`src/retired/stub.ts`). Her 的地得 preview
  progress is unaffected: it's on its own branch, kept until you decide.

- **2026-12-16 — Split the writing games into their own repo.** Your
  calls (2026-12-15/16): `chengyu-dao` (the name means idioms) keeps
  only the idiom game; the 团团 writing games move to a new repo,
  `deatheroai/xiaozuojia` (小作家), copied with full history. Saved
  progress moves from this site in Chrome on her iPhone (the only
  device she plays on) before anything is removed here, per
  [`SPLIT-PLAN.md`](./SPLIT-PLAN.md). **Writing-game work is frozen in
  this repo from Phase 1 (2026-12-16)**: it continues in `xiaozuojia`.
  Only the move page and fixes to it land here until the split is done.

- **2026-12-13 — 故事排排队: harder strips at P4/P5.** Your call after
  trying it: most stories were too straightforward for the grade. Go
  for dialogues mixed with topic/explanatory paragraphs with cause and
  effect; retire the time-word-driven ones (失物招领, 学游泳, 冤枉). You'll
  send a school worksheet when you can, to match the real format.

- **2026-12-13 — 故事排排队: P4 and P5 levels, warm-up first.** Your
  call after trying it: the level-1 stories were too easy, so add P4
  and P5 levels, and start each round with the 组句 sentences. She
  picks 小三 / 小四 / 小五 on the home screen (小四 by default); a
  round is 2 warm-up sentences then a story at that level.

- **2026-12-13 — 故事排排队: drag to reorder, everything jumbled.**
  After trying the preview, your call: no tray and no locked first
  panel; every panel starts jumbled in the strip and she drags them
  into order, since scrolling down to a tray to find the pieces wasn't
  intuitive. Tapping two panels to swap them stays as a backup.

- **2026-12-13 — 故事排排队: teach 时间–人物–地点–事情 for 组句.** Your
  call, after a sentence with both a time and a place came out
  unnatural (我和姐姐星期六下午在厨房里…): sentences with both teach
  the time first (星期六下午，我和姐姐在厨房里做蛋糕。), with plenty of
  them to practise, since it tripped us up too. For those sentences
  only that order counts, except where who-then-time is just as
  natural (外婆每天早上都在楼下打太极: accepted after you tried it; then
  also 哥哥放学后…, 爸爸星期天早上…, 我昨天晚上…, 我们全家上个周末…,
  我和同学们放学后…, but not 我和姐姐星期六下午…, 我们一家人假期里…
  or 同学们下课的时候…). When she gets one of those, 团团 shows the
  time-first version too ("也可以把时间放在最前面：…").
  Content fixes the same day: a vet clinic
  (兽医诊所) for the kitten, kites at 滨海堤坝, the bus to the zoo, no
  curry puffs at the market.

- **2026-12-11 — 故事排排队 (jumbled story game): design calls.** Your
  answers: **new stories** written for ordering (Singapore everyday
  life, one sensible order, clear clue words), not the story-writer
  ones; **emoji scenes** on each panel; **comic-strip style**, no
  exam-style round (spotting clue words is the skill that carries over
  to the exam); name stays **故事排排队**. It starts at level 1 (4
  panels, first one locked). Design and build stages in `BACKLOG.md`.

- **2026-12-13 — 的地得分篮子 after her first try.** She was guessing:
  the 📦🏃📏 pictures didn't stick, and her high scores were gone after
  the round. Your call: go with the recommendations.
  1. **The picture lives in the character:** 白勺「的」🥄 (a spoon is a
     thing), 土也「地」🏃 (running on the ground), 双人「得」🏁 (after the
     run, say how it went). The part is coloured in the character
     wherever it's drawn; 🥄🏃🏁 replace 📦🏃📏 everywhere.
  2. **A 📖 lesson before each level** (and before 得 first comes at
     P3): a card per basket with 2 examples close to that level, then
     3 untimed practice phrases with the deciding word lit. 📖
     复习三个篮子 replays it from home.
  3. **A wrong basket gets the same short card every time,**
     「爬」= 🏃 动作 → 土也「地」, with the clock paused; only the right
     basket stays open, glowing, and she taps it herself.
  4. **🏆 我的纪录** on the home screen and report card: per level the
     fastest time, most right first time, rounds played, a chart and a
     list of recent rounds (the last 60 kept). The report card says
     "比上次快 X 秒 · 离最快还差 Y 秒".

- **2026-12-02 — New game: 的地得分篮子 (的/地/得 practice).** Designed
  in chat; your call: go with the recommendations.
  1. **A separate page,** `de-di-de.html` (code in `src/de-di-de/`),
     built on 火眼金睛's patterns (rounds, stamps, report card, levels).
     Working name 的地得分篮子; she can pick another name.
  2. **One rule, shown as pictures:** 的 + a thing 📦, 地 + an action
     🏃, an action + 得 + how it went 📏. Every hint points at the word
     next to the gap that decides it.
  3. **No handwriting at all:** every answer is a tap on 的 / 地 / 得.
     The gap's pinyin and 🔊 are always "de", so they can't give the
     answer away.
  4. **⚡ 分篮子 is the main course:** short phrases against the clock,
     with a combo streak and a 🏆 fastest time per level. A wrong basket
     only brings the phrase back at the end of the round (no time
     penalty).
  5. **Short sessions from the start** (learned from 火眼金睛's
     2026-11-30 change): ⚡ 📝 🏅, with 再来一轮 ⚡ on the report card.
     团团's 作文 (find his wrong 的/地/得, count not told, red ink) is a
     📒 challenge on the home screen after 3 sessions.
  6. **Report card split by 的 / 地 / 得,** and the weakest one comes up
     more often next session.
  7. **Pictures on the baskets at P3; from P4 the baskets show only the
     character,** and the last hint step brings the picture back.
  8. **Levels P3–P5:** P3 的/地 first, then simple 得; P4 all three with
     longer descriptions and two gaps in a sentence; P5 得 after
     feelings, 的 at the end of a sentence, three or more gaps.
  9. **Hand-written content only,** about 40 phrases, 8 notes and 2
     作文 per level. Gaps that could take two answers (认真的/地学习)
     are left out; tests check every gap's deciding word is next to it.
  10. **Her own story-builder sentences come later,** not in the first
     version: they may have gaps with two possible answers.
  Plan in `BACKLOG.md`'s 的地得分篮子 section.

- **2026-12-13 — 心情星际巡逻队: stronger 美食 / 动物 words.** You
  found the mission trivial next to 心情 vs 景色. Claude's call, easy to
  undo: 12 of the 24 words swapped for 成语 and 好词 that need their
  meaning understood, and **美食词 now also covers how people eat**
  (狼吞虎咽, 津津有味, 垂涎三尺), as composition vocabulary about food
  does. A couple of words look like the other side (狼吞虎咽, 油光水滑),
  the way 心花怒放 looks like a scenery word; the mistake note now says
  "看意思，别只看字". Word list in `BACKLOG.md`.

- **2026-11-30 — 心情星际巡逻队: second mission, 美食 vs 动物.** Your
  calls:
  1. **Pick a mission on the intro:** 心情 vs 景色 or 美食 vs 动物. Each
     mission keeps its own progress and best score; the last one picked
     is remembered. The 心情 mission keeps its old save.
  2. **Catch food, dodge animals** ("飞船肚子饿了").
  3. **Claude drafts the words, you review them:** 12 food words and 12
     animal words, chosen to describe only one or the other (not words
     like 胖乎乎 that fit both). Two are borderline and worth a look:
     威风凛凛 and 憨态可掬 can also describe people.
  Same shape as the first mission: 13 cards (7 to catch, 6 to dodge),
  pictures, pinyin, 意思, 好句 and English for every word.

- **2026-11-30 — 心情星际巡逻队: every battle word is taught first.**
  You noticed words in the battle that weren't on the cards: the battle
  added 3 random extra scenery words to dodge. Those are now dealt as
  cards too, so a session is **13 cards (7 feeling + 6 scenery)**
  instead of ten, and the battle uses only today's cards. This replaces
  "Ten words per session" (2026-11-29, point 1). The first session adds
  万里无云, 繁星点点 and 春暖花开.

- **2026-11-30 — 心情星际巡逻队: three follow-up questions.** Your call,
  on the recommendations:
  1. **一 and 不 keep their original tones** (yī, bù) in the pinyin over
     the 意思 and 好句, matching the term cards and the dictionary. The
     one exception: if the child's 华文 textbook prints the changed tones
     (yí, bú), switch to match it (the 一/不 rules in
     `scripts/gen-feelings-pinyin.mjs`, then `npm run
     gen:feelings-pinyin`, plus the `py` of 闷闷不乐 and 忐忑不安).
  2. **English sentences stay simple.** The idiom's picture stays in the
     Meaning line only; literal images in the sentences would read as odd
     English the child might copy.
  3. **No link from the site for now.** Open `/feelings-star.html` from
     a home-screen icon or bookmark. A 游戏目录 page listing all the games
     is a possible later step, and would need its own decision since it
     touches what the site root shows.

- **2026-11-30 — 火眼金睛: shorter sessions.** Your call: too many
  stages, she lost patience before the end. This replaces the session
  shape of 2026-11-26 (📝 ⚡ 📝 ⚡ 📒):
  1. **A session is 📝 ⚡ 🏅** (about 4–5 minutes), ending on ⚡, her
     favourite part.
  2. **No stops between stages:** the stamp shows, 团团 says what's
     next, and it starts by itself. All stamps are on the 🏅 card.
  3. **再来一轮 ⚡** on the 🏅 card, for when she wants more.
  4. **团团's 作文 moved to the home screen** as a 📒 challenge, opened
     after 3 sessions.
  5. **默写 only on the home screen**, not on the end or report cards.
  6. **The funny reveal is 团团's line**, with the choices right under
     it (no separate reveal box or "应该写成哪一个字？" label).

- **2026-11-29 — New game: 心情星际巡逻队 (feelings-star.html).** Your
  calls while trying the prototype:
  1. **Chinese 好词好句, not English words:** feeling words to catch
     (乐陶陶, 悲伤, 七窍生烟…), scenery words to dodge. Ten words per
     session, with pictures that act them out.
  2. **No practice step** between learning and the battle.
  3. **Battle with power-ups and bombs**, first faster, then slowed down
     so words and power-ups can be read (power-ups fall slower than words).
  4. **Pinyin over the 意思 and 好句** too, not just the term.
  5. **English on request:** a 看英文 button per card, hidden by default.
  6. 波光粼粼 and 白雪皑皑 stay in the first session (fine for P5 as
     words to recognise, not to write).
  7. **Remember progress on the device** (merged as PR #115): words
     dealt, plays, best score, per-word mistakes; tricky words come back
     once all 25 are seen; 清除记录 asks before erasing.

- **2026-11-28 — 火眼金睛: much less writing.** Your call after trying
  it: simple characters like 场 were asked to be written too often,
  writing on a screen is fiddly, and the timed 快手改 was the most fun.
  This replaces "write every fixed character" (2026-11-25, point 2):
  only harder characters (9+ strokes: 晴, 馆, 漂, 戴…) are ever
  written, at most twice each: once right after she first fixes it
  (团团 shows the strokes, then she writes it alone), and once more in
  a 默写 at least 3 minutes later. Simple characters are only picked.
  The rules are in `src/sharp-eyes/writing.ts`.

- **2026-11-25 — New game: 火眼金睛 (spot 团团's 错别字).** Your call:
  1. **团团 makes the mistakes, the child marks them** with a red pen
     (she's the teacher, as in 教团团写字). A detective framing sounds
     fun too and stays in the backlog as a later variant.
  2. **More writing practice:** every fixed character is written by
     hand (watch and trace the first time, then alone), and each
     session ends with a short 默写 of the characters she fixed.
  3. **Levels P3 to P5,** unlocked in turn (a grown-up can pick any).
  4. **No 的/地/得 here:** it gets its own game later (noted in
     `BACKLOG.md`).
  5. **Help to get started:** 团团 asks for help, the first note is
     easy and free, hints never cost ink, every find is celebrated,
     and the home screen asks for just one note.
  Suggested defaults, not yet confirmed by you (change any time):
  6. **Fixing:** pick the right character from 3–4 of its family,
     then write it.
  7. **Size:** about 18 families and 30 notes, about 10 per level.
  8. **Wrong taps:** 3 drops of red ink per note; running out ends the
     note with a lower stamp, never a game over.
  9. **Her own slips** from the story builder come back in 团团's notes
     from day one.
  10. **Hand-written content, no AI** in the first version, so a
     correct word is never flagged by mistake.
  Plan in `BACKLOG.md`'s 火眼金睛 section.

- **2026-11-21 — Story builder: fix 错别字 during the story, harder
  writing practice, Singapore everyday-life stories.** Your call, after
  the child wrote 芭莎 for 巴刹 and nothing corrected it:
  1. **错别字 are corrected during the turn.** This changes the
     2026-11-17 call ("团团 never corrects the child during the turns")
     for wrong characters only: when a sentence has a word written with
     the wrong character, 团团 shows it (芭莎 → 巴刹, with what the right
     word means) and the child fixes the sentence before it goes into
     the story (帮我改 fills it in if they're stuck). Grammar is still
     left alone (the grammar-tip item stays blocked). The fixed words
     show on the 好词卡 and their characters come first in 教团团写字.
  2. **Harder characters to practise:** many-stroke characters beat
     simple ones, and the AI suggests three P3–P4 characters per story.
  3. **Everyday Singapore life, not fairy tales:** the ready-made
     stories are now 组屋楼下, 小息 in the 食堂, the 巴刹 and 东海岸公园
     (the kitten and magic-box stories are gone); the AI keeps stories in
     that world unless the child's own idea is imaginative, and each of
     团团's lines teaches one 📗 新词.

- **2026-11-21 — New game: 句子长大了 (grow a sentence one sense at a
  time).** Your calls (you said go with the suggested defaults):
  1. **A separate page** (`sentence-grower.html`), not a mode inside the
     story builder. It shares the story builder's code and 我的故事书.
  2. **The child picks the sense** from six cards (used ones greyed
     out), instead of spinning the wheel: choosing which sense fits is
     the skill this game practises.
  3. **3 senses per sentence**, then a 读一读 step, so sentences get
     richer without turning into word piles.
  4. **Seeds:** pre-written picture cards first, plus short sentences
     from the child's own 我的故事书.
  As in the story builder, nothing is ever inserted into the child's
  text: 💡 words and examples are inspiration only. Plan in
  `BACKLOG.md`'s Sentence grower section.

- **2026-11-17 — Story builder: vocabulary feedback after each story.**
  Your calls, made against the saved story 我养宠物的天:
  1. **When:** one 好词卡 (good-words card) on the end-of-story screen.
     团团 still never corrects the child during the turns.
  2. **The suggestion:** 2 stars (words the child used well, quoted,
     with why they work) and 1 wish (one sentence to make richer). The
     child rewrites that sentence themselves with 💡 word chips, like a
     mission, and earns a ⭐.
  3. **Pinyin:** none on the card at first; the child taps a word to
     see that word's pinyin. 🔊 read-aloud on each line. Separate from
     the page's 拼音 toggle.
  4. **Source:** the AI writes the feedback in the same call as the
     story's ending (no extra call or cost). Without AI, the card shows
     what each mission added and any word used twice. Feedback is
     saved with the story and shown again in the library.
  Feedback is vocabulary only for now: no grammar tips (e.g. 想一会儿 →
  想了一会儿). Follow-ups are in `BACKLOG.md`'s Story builder section.

- **2026-11-15 — Story builder may use a paid AI partner (Claude Haiku 5.5).**
  Your call: try the Anthropic API for 团团 in `story-builder.html`,
  funded with prepaid credits under a Console spend limit you set
  (estimated under a cent per story). No free Claude API tier exists, so
  the page works fully without a key (pre-written stories, self-checked
  missions) and switches to AI when `ANTHROPIC_API_KEY` is set. Requests
  are capped per IP and in total per day via the existing Upstash
  database; the spend limit is the hard ceiling. Also decided: missions
  come from a spinner the child spins, stories are 3 turns for now
  (`TURNS` in `src/story-builder/flow.ts`), and the story ends with
  handwriting practice of characters from the child's own sentences.

- **2026-10-21 — Science Snake moved to its own repo.** Your call
  (2026-10-07): the idiom game and the science games are different
  subjects and shared almost nothing. Code, tests and history now live in
  `deatheroai/science-snake` (live at `science-snake.vercel.app`, sharing
  this project's Upstash database so existing cloud codes keep working).
  Removed from this repo entirely, per your call: no redirect pages
  (old `chengyu-dao` Science Snake links now 404), and the cloud-save
  endpoint/client dropped their Science Snake support. Its saves stay in
  the shared database under the same keys, served by the new repo.

- **2026-10-20 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. Same state as 2026-10-18:
  `BACKLOG.md`'s only `todo` item (example-sentence review) is current
  with nothing new to review, Science Snake's "Content bank" item still
  waits on a human review round before batch 7, and the `blocked`
  "Later" items stay deferred. `src/` changes since 2026-10-18 came only
  from interactive-session PRs.

- **2026-10-18 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. Same state as 2026-10-16:
  `BACKLOG.md`'s only `todo` item (example-sentence review) is current
  with nothing new to review, Science Snake's "Content bank" item still
  waits on a human review round before batch 7, and the `blocked`
  "Later" items stay deferred. No `src/` changes since 2026-10-04.

- **2026-10-16 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. Same state as 2026-10-15:
  `BACKLOG.md`'s only `todo` item (example-sentence review) is current,
  Science Snake's "Content bank" item still waits on a human review round
  before batch 7, and the `blocked` "Later" items stay deferred. No
  `src/` changes since the 2026-10-11 check-in.

- **2026-10-15 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. Same state as 2026-10-14:
  `BACKLOG.md`'s only `todo` item (example-sentence review) is current
  with nothing new to review, Science Snake's "Content bank" item still
  waits on a human review round before batch 7, and the `blocked`
  "Later" items stay deferred. No `src/` changes since 2026-10-04.

- **2026-10-14 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. Same state as 2026-10-11:
  `BACKLOG.md`'s only `todo` item (example-sentence review) is current
  with nothing new to review, Science Snake's "Content bank" item still
  waits on a human review round before batch 7, and the three `blocked`
  "Later" items stay deferred. No `src/` changes since 2026-10-04.

- **2026-10-11 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. Same state as 2026-10-08:
  `BACKLOG.md`'s only `todo` item (example-sentence review) is current,
  Science Snake's "Content bank" item still waits on a human review round
  before batch 7, and the `blocked` "Later" items stay deferred. No
  `src/` changes since the 2026-10-08 check-in.

- **2026-10-08 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. `BACKLOG.md`'s only `todo` item
  (example-sentence review) is current; Science Snake's "Content bank"
  item still needs a human review round before batch 7 is authored
  (2026-09-16 decision), and the three `blocked` "Later" items stay
  deferred. No `src/` changes since the 2026-10-04 check-in beyond
  interactive-session PRs.

- **2026-10-07 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. `BACKLOG.md`'s only `todo`
  item (example-sentence review) is a standing track with nothing new to
  review since the 2026-09-19 pass; Science Snake's "Content bank" item
  still needs a human review round before the next batch is authored
  (2026-09-16 decision). The three `blocked` "Later" items stay deferred.
  No `src/` changes.

- **2026-10-04 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. Three open PRs from interactive
  sessions (#68, #70 Science Snake e2e suites; #71 a draft answer-room
  PR) were left alone — not this cycle's to land. `BACKLOG.md`'s only
  `todo` item (example-sentence review) is current, and Science Snake's
  "Content bank" item still needs a human review round before batch 7 is
  authored (2026-09-16 decision). The three `blocked` "Later" items stay
  deferred. `main` (`2646ed1`) typechecks and passes the unit suite
  (511 tests). No `src/` changes.

- **2026-09-29/30 — Science Snake: question apples, ANSWER door +
  answer room, golden typing challenge instead of typing every answer.**
  Raised because the child found the long question and full typed answer
  too disruptive on a phone. Resolved in conversation: framing a
  complete sentence is the goal, typing isn't required; the full
  authored questions stay (revealed in three parts by eating ①②③ on the
  main board, read aloud); an A-N-S-W-E-R door on the main board leads
  to a small answer room where the child eats symbol apples, matched to
  phrases in a mixed-up key, in sentence order; a wrong apple throws the
  snake back out doubled in length and ugly muddy brown/grey (sentence
  progress kept); a QUESTION door returns to reread without penalty.
  Golden apples above/below the ANSWER door offer typing the full answer
  for 150 points (vs 30 via the room, 5 just for trying) and a golden
  shimmer. Voice timing and how long the ugly/golden looks last were
  left to the session's judgement. Supersedes the same conversation's
  earlier versions. Full design in `BACKLOG.md`'s Science Snake section.
  As built (2026-10-01 to 10-04, refined by playtests): the question is
  eaten phrase by phrase on labelled apples instead of ①②③; the room is
  eaten word by word with one blue A/B science choice (hold to move),
  a wrong choice kills the snake and the sentence is practised again
  from the first word; a ladder exits; the Q door shows only at the A/B
  choice. Now the default game; the typed two-try overlay is retired.

- **2026-09-28 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. No open PRs. `BACKLOG.md`'s
  only `todo` item is the standing example-sentence-review track, and
  it's fully current: the idiom pool reached its ~100 target on
  2026-09-18 and every idiom in it (1-15 via PR #44, landed 2026-09-21;
  16-100 via the 2026-09-19 cycle's own full read-through) has already
  been reviewed against this same "does the example actually demonstrate
  the idiom's meaning" bar — no new idioms have landed since to re-check.
  Science Snake's "Content bank" item is still `in-progress` but, per
  the 2026-09-16 decision on how that content gets vetted, needs a
  human review round for its next batch of 5 questions before more can
  be authored — not something an unattended cycle can do, same reasoning
  every prior cycle has left it alone for. The three `blocked` "Later"
  items (multiplayer, monetization, Upper Primary tier) remain
  deliberately deferred, not waiting on a decision to raise. Sanity
  grep for stray TODO/FIXME in `src/` found none (the two hits are
  false positives from `...PositionsToDom`/`...FastForwardToDoor`
  identifiers, same as prior check-ins' own finding). CI on `main`
  (`716b50e`) is green. Per `AUTONOMY.md`'s "don't manufacture busywork"
  guidance, this cycle makes no `src/` changes and ends here.
- **2026-09-27 — Daily cycle: merged PR #65 (Science Snake safer cloud
  sync, joystick, self-collision fix), closed stale PR #64, and
  root-caused/fixed a real e2e bug PR #65 didn't touch.** Pending
  Decisions was empty. Two open PRs existed: #64 (yesterday's daily
  cycle, docs-only, its own `test` CI check red) and #65 (an interactive
  session's Science Snake follow-up — safer per-game cloud-sync
  namespacing/merge rules replacing PR #63's version, a joystick
  replacing the 4-button D-pad plus a real quick-turn self-collision fix
  it found along the way, and an e2e steering rework fixing the
  multi-hour CI timeouts that had been sinking PR #64 and #65 alike).
  #65's own actual GitHub Actions run was green and its description
  didn't ask for a human playtest, so this cycle re-validated it fresh
  (checked out its branch, confirmed it was already based on current
  `main`, re-ran `typecheck`/`test` (511 passed)/`build` locally) and
  merged it (`a250d3e`) under the standing 2026-08-26 auto-land policy,
  same as this repo's past practice of adopting an already-ready PR from
  another session once its own gate is genuinely green and nothing in it
  is waiting on a subjective read. Closed #64 as superseded (its own red
  check was exactly the bug #65's e2e rework fixed) with a comment
  explaining why.
  **Found a second, real bug while re-validating #65 locally**: the full
  `test:e2e` suite (run fresh, since #65 doesn't touch anything in
  `idiom-door`) failed on `idiom-door.spec.ts:431`'s "each jump costs
  HP..." test — reproduced identically 2/3 in isolation, and identically
  on a clean, unmodified `origin/main` checkout too, confirming it
  wasn't caused by anything in #65. Root-caused with real position data
  (a throwaway probe script dumping today's date-seeded level's own tile
  layout), not guessed: today's session draws 扶老携幼 as its first
  idiom, and that idiom's freshly-generated level happens to place 扶's
  own first tile and 老's very next tile only ~167px apart — inside one
  jump's real flight footprint (~168px). Catching character 0 legitimately
  chain-catches character 1 in the same arc (the same intended,
  already-documented chain-catch behavior this exact test's own comments
  describe) — but the test's `catchCharacter` helper only checks
  `nextIndex > 0` for success, so it accepted the double-catch as fine,
  while the rest of the test still assumed exactly one character had
  advanced (hardcoding `nextChar = hanzi[1]` and asserting
  `nextIndex === "1"` afterward). Fixed by reading the real
  `nextIndex` after the first catch instead — same "read the real value
  back" principle this test already applies to HP just above it — so the
  test holds regardless of how many characters one arc happens to catch.
  Verified: 6/6 clean repeats (3× desktop, 3× mobile) of the
  previously-failing test after the fix, reproduced failing before it on
  both the `pr65-verify` checkout and unmodified `main`. Pushed as this
  cycle's own commit on `claude/daily-2026-09-27`; landing it is this
  entry's own PR (see `BACKLOG.md`'s idiom-pool-growth section for
  where this bug class's history lives).
  All gates green on top of both changes together:
  `typecheck`/`test` (511 passed)/`build`, plus the full `test:e2e`
  suite (93 passed, 3 skipped — the mobile-only real-touch-event
  joystick test and 2 others already marked skip, unrelated to this
  cycle — 26.1 minutes, no flakes).
- **2026-09-26 — Cloud saves are namespaced per game; Science Snake's
  scores merge rather than overwrite.** You asked to build Science
  Snake's cloud sync (2026-09-24), and a daily cycle landed its own
  version on `main` the next day (PR #63, entry below) — this one
  replaces it, since that version pushed without merging first and
  stored snake scores in idiom-door's server namespace. Saves made by it
  in between are read from the old location and moved over. Since both games share an origin and the backend
  stored one blob per code, `api/cloud-save.ts` now takes an optional
  `game` and stores each game under its own key — idiom-door keeps its
  original key and unchanged requests, so no existing save moves.
  Science Snake keeps its own code rather than sharing idiom-door's, in
  line with the 2026-09-16 "completely independent game" decision (easy
  to change to one shared code later if a single code for both games
  turns out simpler for you). Its sync pulls and merges before pushing
  (higher high score, most recent last run), so two devices can't
  overwrite each other. See `BACKLOG.md`'s Science Snake section.
- **2026-09-25 — Daily cycle: closed stale duplicate PR #59; landed
  Science Snake cloud-sync for the high score / last-run record.**
  Pending Decisions was empty. One open PR existed, #59 ("Science Snake:
  e2e test suite"), opened by a prior cycle for the exact same scope
  PR #60 had already landed to `main` the same day (`e2e/science-snake.spec.ts`,
  `src/science-snake/snakeStatus.ts` both already present on `main`,
  confirmed via `git ls-tree` before touching it) — closed as superseded
  with a comment explaining why, same as this file's own #40/#57
  precedent, rather than leaving a stale duplicate open indefinitely.
  `BACKLOG.md`'s only other unblocked `todo` item was Science Snake's
  cloud-sync entry (its "Content bank" item is still `in-progress` but
  needs a human review round per the 2026-09-16 decision on how that
  content gets vetted, same reasoning every prior cycle has left it
  alone for) — picked that up. See `BACKLOG.md`'s own updated entry for
  the full build detail (the `cloudSync.ts` `storageKey` generalization,
  the merge rules, the new e2e coverage). All gates green: `npm run
  typecheck`/`test` (482 passed)/`build`, plus the full `test:e2e` suite
  (85 passed, 1 flaky-then-passed-on-retry — the pre-existing
  self-collision/suffocation race already documented in this file's
  2026-09-24 entry and `BACKLOG.md`'s e2e-suite entry, unrelated to this
  change). Landed per the standing 2026-08-26 auto-land policy.
- **2026-09-24 — PR #60 (Science Snake e2e suite + PR #56/#40 content)
  merged after two real CI-red rounds — the win-condition test's own
  timing needed real fixes, not just a bigger number.** Continuing the
  2026-09-23/24 cycle below: after opening PR #60, its actual GitHub
  Actions run failed twice before going green, each time investigated
  and fixed rather than just re-padding a timeout:
  1. **First failure**: both attempts hit the full 40-minute budget
     without winning — the whole e2e suite contending for the runner's
     CPU the entire time (`73 passed (1.6h)` total vs. this project's
     normal ~25 minutes). Tried a real speed-up first: an aggressive
     item-hunting strategy (chase and eat everything, not just what the
     safe cycle sweep passively crosses). Verified against the real game
     logic in a throwaway simulation before trusting it, and it
     self-collided in the large majority of runs once body length grew
     past roughly 20-30 — a flood-fill "how much room is left" check only
     catches immediately-bad moves, not a snake walking itself into a
     shrinking pocket a few moves ahead. Reverted rather than ship a
     collision risk; this is exactly why real "solved snake" strategies
     commit to one fixed Hamiltonian cycle for the whole run. Widened the
     timeout to 90 minutes instead (this repo's own `GRID_WIDTH`/
     `GRID_HEIGHT` doc comment already says the board is sized "to
     sustain a 10-15 min session" — a full win taking a while is by
     design, not a testing inconvenience; the repo being public means
     Actions minutes aren't a quota concern, just a slower feedback loop).
  2. **Second failure**: a different bug — `answerCurrentQuestionCorrectly`
     still had the strict "overlay must close" assertion an earlier fix
     had already removed from the wrong-answer path, for the same reason
     (resuming can immediately land on a *different* active science item,
     reopening the overlay before the assertion ever observes a closed
     moment). The run's retry then genuinely used its full 89-minute
     budget with zero visibility into whether it was progressing or
     stuck — added periodic progress logging (length + elapsed time)
     rather than guessing again.
  3. **Third run: green** — `test` check passed in ~26 minutes (an early
     poison-apple hit, per the new logging's own purpose). Re-verified
     `mergeable_state: "clean"` (rebased cleanly onto PR #61, an
     interactive session's Science Snake content-bank batch 4 that landed
     while this was in flight — no conflicts) before merging via a real
     merge commit (`ef70680`). Unsubscribed from PR #60's activity
     afterward.
  Also closed PR #40 and PR #57 as superseded partway through this same
  cycle — see the entry below for detail (written before this PR's own
  CI rounds played out).
- **2026-09-23 — Science Snake round-over-round scoring (PR #58) merged
  into `main`.** You asked to continue building the game with "a scoring
  system so the player knows if he has improved each round"; built it,
  then you said "let me test it first" — opened PR #58 (off the same
  branch, restarted from `main` per this file's 2026-09-22 entry since
  PR #51 had already merged) to get a Vercel preview and CI. You
  playtested the preview ("I think it looks ok to me"), then explicitly
  confirmed the merge when asked ("Yes, merge it") — same
  confirm-before-merging-to-`main` rule as PR #51. Re-verified immediately
  before merging: `mergeable_state: "clean"`, head unchanged at
  `1e6764d`, CI (`test`) green. Merged via a real merge commit
  (`9f88008`). Unsubscribed from PR #58's activity afterward — see
  `BACKLOG.md`'s "Science Snake Game" section for the landed state.
- **2026-09-23/24 — Daily cycle: GitHub Actions infra break resolved (repo
  made public); merged PR #56; built the Science Snake e2e suite,
  closing that mechanic's last open `BACKLOG.md` item; closed PRs #40
  and #57 as superseded.** Pending Decisions was empty. This cycle ran
  alongside an interactive session that landed PR #58 (round-over-round
  scoring, its own entry directly above) partway through — merged `main`
  into this cycle's own branch afterward to pick that up before opening
  its PR, resolving `BACKLOG.md`/`DECISIONS.md`'s own bookkeeping
  conflicts by keeping both sessions' entries, in the order they actually
  happened.
  **Confirmed the CI infra break (logged 2026-09-22 by PR #57, not yet
  merged) is resolved**: you made `chengyu-dao` public, lifting the
  private-repo Actions-minutes cap that had rejected every job since
  2026-09-20 (0 billable minutes, no runner ever assigned) — verified by
  both PR #56's and PR #57's own actual GitHub Actions runs going green
  that same afternoon. PR #57 itself is stale now (its `BACKLOG.md` note
  still describes #56 as unmerged, and its `DECISIONS.md` addition would
  conflict with #56's own bookkeeping) — closed it rather than force a
  conflicting merge, after confirming its actual diagnostic substance
  (the root cause and the fix) is preserved here instead of lost.
  **Merged PR #56** (yesterday's cycle's port of PR #44's 15
  example-sentence fixes) after re-validating it fresh on top of current
  `main`: `typecheck`/`test` (461 passed)/`build`/`test:e2e` (70 passed,
  mobile+desktop, ~25 min) all green on a real local run, matching its
  own already-green GitHub Actions run from the previous evening.
  **Picked up `BACKLOG.md`'s only other real unblocked item**: Science
  Snake's `E2E test suite` `todo` (its `Content bank` item is still
  `in-progress` but needs a human review round for new question batches,
  per the 2026-09-16 decision on how that content gets vetted — not
  something an unattended cycle can do, so left alone rather than
  guessed). Also ported PR #40's still-real, still-unapplied 同甘共苦
  example-sentence fix onto current `main` while in the area — that PR's
  own original e2e finding was a different, unrelated bug already
  root-caused and fixed on 2026-09-16, so nothing else from it needed
  porting. See `BACKLOG.md`'s own updated entry for the e2e suite's full
  build detail (the Hamiltonian-cycle win sweep, the confinement-safe
  suffocation chase, and the five real bugs found and fixed along the
  way — two picker bugs, a `pointerdown`-vs-`click` mismatch, a missed-
  waypoint collision, and a DOM-churn tab stall).
  **Closed PR #40** (superseded — its content fix is ported above, and
  its own e2e finding is long since fixed) and **PR #57** (superseded,
  per above) rather than leaving stale PRs open indefinitely.
  **Left `claude/daily-2026-09-23` pushed with a PR open, not yet
  merged**: the new e2e tests' own timing is genuinely wide (RNG-driven
  growth speed, confirmed by a live simulation and repeated real runs)
  and this sandbox showed real contention pushing both slow new tests
  well past a first, more conservative timeout when racing another slow
  test — timeouts were widened to the real worst case observed (40/20
  minutes) plus this repo's own `retries: 1`, but whether that's enough
  on the actual (likely less contended, but unconfirmed) GitHub Actions
  runner is exactly what this PR's own real CI run will show. Per
  `AUTONOMY.md`'s own standing lesson (PR #49's 2026-09-14 history): the
  real CI run is the actual gate, not how many local repros pass —
  checking that run's result, and merging only if it's actually green,
  is this cycle's own next step once it lands.
- **2026-09-21 — Daily cycle: landed PR #44, closing the standing
  example-sentence-review track's last gap (original 15-idiom pool).**
  Pending Decisions was empty. Same three open PRs as the last several
  check-ins: #51 ("Science Snake", a separate P4-Science quiz game
  outside this repo's scope, its own description asking for a human
  playtest — left untouched, same rule as always), and #40 (a single
  example-sentence fix, unmerged since 2026-09-11, left alone — no
  overlap with today's scope, still someone else's open PR to pick up).
  `BACKLOG.md`'s only open `todo` item was this standing track, and its
  last remaining piece was the original-15 pool's fix sitting in PR #44,
  unmerged since 2026-09-12.
  Investigated why #44 had never landed rather than repeating the
  "not created by this session" pass-over every prior check-in gave it:
  its own actual GitHub Actions run had failed, on both mobile and
  desktop, on `idiom-door.spec.ts:683`'s "solving all 3 levels..." test.
  That's the same `doorJump.ts` chain-catch timing-margin bug class
  documented at length in `BACKLOG.md`'s idiom-pool-growth entry
  (PR #40/#47/#49's history) — #44's branch was cut from `main` on
  2026-09-11, before the 2026-09-16 daily cycle root-caused and fixed
  that exact bug, so its CI run hit a bug unrelated to its own content,
  not a real objection to the sentence fixes themselves.
  Created this session's branch off latest `main`, merged PR #44's
  branch onto it: `idioms.ts`'s content changes applied clean (no
  conflicts); `BACKLOG.md`/`DECISIONS.md` needed manual conflict
  resolution (both files' own bookkeeping entries), resolved by keeping
  every entry, in chronological order, same approach as the 2026-09-14
  daily cycle's own rebase-conflict precedent. Re-ran the full gate on
  top of the current, already-fixed `doorJump.ts` to confirm the theory
  rather than assume it: `npm run typecheck`/`test` (367 passed,
  unchanged — content-integrity suite validates structure, not
  wording)/`build` all green, then the full `test:e2e` suite (70 passed,
  mobile+desktop, run with `CI=true` to match the actual PR gate) —
  including the exact test that failed on #44's own original CI run,
  now passing clean. Confirms the original failure really was the
  pre-existing bug, not a problem with PR #44's content.
  The original 30-idiom pool (idioms 1-15's `exampleSentence` fixes from
  this PR, plus idioms 16-30's own earlier #33/#37 fixes) is now fully
  covered end to end, on `main`, for real — see `BACKLOG.md`'s own
  updated entry. PR #44 is superseded by this session's PR and closed.
  Landed per the standing 2026-08-26 auto-land policy.
- **2026-09-22 — GitHub Actions infra break root-caused and fixed: the
  repo was private and had exhausted its free 2,000 min/month Actions
  quota.** You made `chengyu-dao` public (after a full history scan
  found no secrets ever committed), which lifts the private-repo minute
  cap entirely. Verified by re-running the exact runs that had been
  failing instantly with no runner assigned (PR #57's run 35682030368
  and this PR's run 35557478869): both now get a real runner and run
  every step (typecheck/test/build/Playwright install/e2e) to a green
  `success` conclusion.
- **2026-09-22 — Science Snake (PR #51) merged into `main`.** You
  confirmed the Vercel preview playtest passed ("Ok tested ok"), then
  explicitly confirmed the merge itself when asked ("Yes, merge it") —
  merging goes straight to `main`, which Vercel deploys live, so that
  confirmation was sought before acting, per `AUTONOMY.md`'s "a
  session's own PR needs an explicit ask before merging" rule.
  Re-verified immediately before merging: `mergeable_state: "clean"`,
  head unchanged at `39c913a`, base unchanged at `42957dc1` (no new
  commits landed on `main` in the few days since the last confirmed-green
  check), both CI checks (`test`, `Vercel Preview Comments`) still
  green. Merged via a real merge commit (`f226609`), not squash/rebase,
  matching this repo's own merge-commit convention for its automated
  daily-cycle PRs. Unsubscribed from PR #51's activity afterward — see
  `BACKLOG.md`'s "Science Snake Game" section for the landed state.
- **2026-09-20 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. `BACKLOG.md`'s only open `todo`
  item is the standing example-sentence-review track, and it's fully
  current: the 2026-09-19 cycle already read all 100 `meaning`/
  `exampleSentence` pairs on `main` end to end and found nothing new to
  fix (idioms 16-100 all hold up; the original 15's own remaining gap is
  PR #44's to land, not this session's to duplicate). The idiom-pool-
  growth item reached its ~100 target back on 2026-09-18 and is `done`.
  The only other `BACKLOG.md` entries are the three `blocked` "Later /
  explicitly out of scope for now" items (multiplayer, monetization,
  Upper Primary tier) — still deliberately deferred, not waiting on a
  decision to raise.
  Same three open PRs as yesterday's check-in, all unchanged (same head
  SHAs as recorded in the 2026-09-19 entry): #51 ("Science Snake", a
  separate P4-Science quiz game outside this repo's idiom-game scope,
  its own description asking for a human playtest — left untouched,
  same rule as always), and #40/#44 (the standing example-sentence-
  review track, pushed by other sessions, unmerged since
  2026-09-11/12 — left alone again, same reasoning as every prior
  check-in). CI on `main` (`7a4bcd3`) is green. Ran a sanity grep for
  stray TODO/FIXME markers in `src/` before concluding there was
  nothing to build — none found (the matches are false positives from
  `...PositionsToDom`/`...FastForwardToDoor` identifiers, same as the
  2026-09-08 check-in's own finding). Per `AUTONOMY.md`'s "don't
  manufacture busywork" guidance, this cycle made no `src/` changes and
  ends here rather than re-running yesterday's already-completed
  full-pool review pass against unchanged content.
- **2026-09-19 — Daily cycle: no new content to build; corrected stale
  `BACKLOG.md` bookkeeping and ran a full-pool example-sentence review
  pass.** Pending Decisions was empty. Three other open PRs existed: #51
  ("Science Snake", a separate P4-Science quiz game outside this repo's
  idiom-game scope, its own description asking for a human playtest —
  left untouched, same rule as always), and #40/#44 (the standing
  example-sentence-review track for the original 15-idiom pool, both
  pushed by other sessions and unmerged since 2026-09-11/12 — left alone
  again, same reasoning as every prior check-in: not created by this
  session, and duplicating already-completed, human-reviewed work sitting
  in someone else's open PR would be wasted effort, not new value).
  `BACKLOG.md`'s idiom-pool-growth item is `done` as of yesterday's batch
  6 (100/100), so unlike every recent cycle there was no "grow the pool"
  item left to pick up by default — went looking for the actual next
  unblocked item instead of assuming one existed.
  Found two things worth fixing instead of manufacturing busywork:
  1. **`BACKLOG.md`'s writing/tracing-stage and HP-economy `todo` items
     were stale.** Both describe work that was actually built and shipped
     to `main` by an interactive session across 2026-09-09 to 2026-09-12
     (`be5fd14`..`d3dd868`) — `src/idiom-door/writingStage.ts`,
     `writingScore.ts`, `doorHp.ts`, `doorHpStatus.ts`, full
     `e2e/writing-stage.spec.ts` coverage, all still live in `main.ts`'s
     boot flow today. Nobody flipped their checkboxes at the time (not a
     daily-cycle commit, so it fell outside this file's own normal
     landing ritual). Verified line-by-line against the entries' own
     acceptance criteria (HP constants, restart-routes-to-retrace
     behaviour, the low-HP UI) before marking them `done` — see
     `BACKLOG.md`'s own updated entries for the specifics.
  2. **Ran the standing example-sentence-review pass against the full
     current 100-idiom pool**, not just the original 15 that PR #44
     already covers. Read all 100 `meaning`/`exampleSentence` pairs on
     `main` end to end. Idioms 16-100 (batches 2-6) all held up — every
     example actually demonstrates its idiom's real meaning, not just
     correct character usage — because those batches were authored
     *after* the original 15's own review already surfaced this failure
     mode, so later authoring sessions had already learned the lesson.
     No new fixes needed there. The original 15's own remaining gap is
     unchanged: PR #44's fixes for it are real and already
     human-reviewed (via `deatheroai/chengyu-battle`'s cross-project
     pass) but still unmerged, so `main` itself still carries the
     pre-fix sentences — left for whoever picks up #44, not duplicated
     here.
  Both changes are `BACKLOG.md`-only (no `src/` diff). All gates green:
  `npm run typecheck`/`test` (367 passed, unchanged)/`build`, plus the
  full `test:e2e` suite (mobile+desktop, run with `CI=true` to match the
  actual PR gate). PR opened and merged per the standing 2026-08-26
  auto-land policy.
- **2026-09-18 — Daily cycle: idiom pool batch 6 (90 → 100), reaching
  this backlog item's ~100 target.** Pending Decisions was empty. Three
  other open PRs existed: #51 ("Science Snake", a wholly separate
  P4-Science quiz game, not part of this repo's idiom-game scope or
  `BACKLOG.md`, and its own description asks for a human playtest on
  its Vercel preview before being judged — left untouched, same rule as
  always), and #40/#44 (the standing example-sentence-review track,
  unchanged since prior check-ins, no overlap with this cycle's scope).
  Continued the idiom-pool-growth item since it was the highest-priority
  genuinely unblocked backlog item, same pattern as the last several
  batches — this batch's own 10 idioms bring the pool to exactly 100,
  the item's own stated target, so it's now marked `done` in
  `BACKLOG.md` rather than left open for a further batch.
  Added 10 new idioms (see `BACKLOG.md`'s own batch-6 entry for the
  full list and sourcing detail) — verified via WebSearch against
  zdic.net-indexed pages and Baidu Baike, same as batch 5 (zdic.net
  itself is still directly network-blocked from this sandbox).
  Pre-checked every new candidate's first-two/last-two character halves
  against the full 90-idiom pool before authoring, and against each
  other within the batch — no collisions, no swaps needed. Regenerated
  `writingStrokeData.ts` against the full current 100-idiom set (283
  distinct characters, 27 new). Used two temporary, not-saved npm
  packages (`pinyin-pro`, `hanzi-writer-data@2.0.1`) as local drafting
  aids for this session only — neither is a project dependency, and
  every character they produced was hand-verified against this file's
  own existing conventions before being treated as vetted (see
  `BACKLOG.md`'s entry for the specific corrections this caught). All
  gates green: typecheck/test (367 passed)/build/e2e (70 passed,
  mobile+desktop, run with `CI=true` to match the actual PR gate). PR
  opened and merged per the standing 2026-08-26 auto-land policy.
- **2026-09-17 — Daily cycle: idiom pool batch 5 (75 → 90).** Pending
  Decisions was empty. Three other open PRs existed: #40 and #44 on the
  standing example-sentence-review track (unchanged since prior
  check-ins, no overlap with this cycle's scope, left alone as usual),
  and a new one from an interactive session earlier the same day, #51
  ("Science Snake", a wholly separate P4-Science quiz game, not part of
  this repo's idiom-game scope or `BACKLOG.md`) — its own description
  explicitly asks for a human playtest on its Vercel preview before
  being judged, so left untouched, same "PR asking for a subjective
  human read never gets auto-landed" rule as everything else on that
  track. Continued the idiom-pool-growth item since it was the
  highest-priority genuinely unblocked backlog item, same pattern as
  the last several batches.
  Added 15 new idioms (see `BACKLOG.md`'s own batch-5 entry for the
  full list and sourcing detail) — verification went through WebSearch
  rather than a direct zdic.net fetch, since zdic.net itself turned out
  to be blocked by this sandbox's egress proxy (first time that's come
  up; prior batches' own notes say "zdic.net" but don't record how they
  reached it, so this may not be new — noting it here in case a future
  session hits the same block and wonders why a direct fetch fails).
  Pre-checked every new candidate's first-two/last-two character halves
  against the full 75-idiom pool before authoring (the batch-4 lesson),
  and against each other within the batch — no collisions, no swaps
  needed. Regenerated `writingStrokeData.ts` against the full current
  90-idiom set (256 distinct characters, 40 new). All gates green:
  typecheck/test (367 passed)/build/e2e (70 passed, mobile+desktop, run
  with `CI=true` to match the actual PR gate). PR opened and merged per
  the standing 2026-08-26 auto-land policy.
- **2026-09-16 — Science Snake: completely independent game, not
  wired into `idiom-door`'s navigation at all.** Resolves the
  site-entry-point question raised earlier today: no picker, no shared
  entry point, no eventual replacement — its own page/URL
  (`science-snake.html`), entirely separate from `idiom-door`. Nothing
  in either game's navigation needs to change for the other.
- **2026-09-16 — Science Snake: author content directly, reviewed in
  batches of five before landing.** Resolves the P4-content-sourcing
  question raised earlier today: rather than sourcing an official
  syllabus document first, questions are drafted here and shown five at
  a time for direct review/correction before being committed to
  `scienceQuestions.ts` — review-before-landing standing in for the
  idiom pool's dictionary-verification step, adapted to content this
  session can't independently verify against a primary source.
- **2026-09-16 — Daily cycle: root-caused and fixed the `doorJump.ts`
  e2e bug that had blocked PR #40 (09-11)/#47 (09-13)/#49 (09-14) from
  landing, then landed idiom-pool batch 4 (60 → 75) on top of it.**
  Pending Decisions was empty. Two PRs open on the standing
  example-sentence-review track (#40, #44) — left both alone, same
  reasoning as prior cycles, since this cycle's own scope (the e2e fix
  + idiom-pool growth) doesn't overlap their content changes; #40's
  own e2e failure is now fixed as a side effect (its content fix still
  needs manually re-porting onto current `idioms.ts` by whoever picks
  it up, since its branch predates 3 rounds of idiom-pool growth and no
  longer applies cleanly).
  Rather than re-authoring a fresh batch 5 (duplicating #47/#49's
  already-verified content) or leaving #49 to rot a third day, picked
  up its own continuation. #49's own PR description already pointed at
  the real next step ("the `doorJump.ts` margin constants... are the
  next place to look") — investigated that directly rather than
  re-attempting the same rebase-and-hope #47→#49 already tried twice.
  Root cause: `jumpForFirstReachableWrongTile`'s chain-catch safety
  filter used one flat 60px back-margin for every candidate tile,
  regardless of height, when the real danger zone (a jump's actual
  takeoff-to-landing arc) sits further behind a taller tile's own x
  than a shorter one's — confirmed by hand against both of #49's actual
  CI failures (a real chain-catch on one, total candidate starvation on
  the other, both on the same 明察秋毫 level, both explained by the same
  flat-margin gap in opposite directions) before writing a fix, and
  again quantitatively against the whole 75-idiom pool's real generated
  levels afterward (37 missed chain-catch risks, 158 needless
  exclusions under the old filter, both resolved by the new one). Full
  detail in `BACKLOG.md`'s entry. All gates green: typecheck/test (367
  passed)/build/e2e (70 passed, mobile+desktop, plus 12/12 on top for
  the two specific tests that had failed on PR #49's own CI run — this
  exact bug had already produced one false-clean local run before, so a
  single pass wasn't enough to trust here). PR opened and merged per
  the standing 2026-08-26 auto-land policy; #47 and #49 closed as
  superseded.
- **2026-09-14 — Daily cycle: rebased PR #47 (idiom pool batch 4, 60 →
  75) onto latest main and re-validated, but it's still not merged — a
  real GitHub Actions run caught a chain-catch every local run
  missed.** Pending Decisions was empty. Two other open PRs on the
  standing example-sentence-review track (#40, #44) — left both alone,
  same reasoning as the last several cycles. Rather than authoring a
  fresh batch 5 (which would duplicate #47's already-verified content)
  or leaving #47 to rot, picked up its own continuation: merged latest
  `main` (which had picked up the milestone-only-matching change, PR
  #48, since #47 opened) onto a fresh `claude/daily-2026-09-14`
  branch. Only `DECISIONS.md` conflicted (both branches had appended
  an entry) — resolved by keeping both, in date order;
  `idioms.ts`/`writingStrokeData.ts`/`BACKLOG.md` merged clean.
  `typecheck`/`test` (367 passed)/`build` all green throughout.
  `test:e2e` failed locally on the first full run — a genuine thrown
  error this time (not a timeout like #47's own), from the "running out
  of HP..." test's `jumpForFirstReachableWrongTile` helper, for a real
  reason: unlike #47's own date, *today's* date seed draws 明察秋毫 (one
  of this batch's new idioms) as the session's first level, so this
  batch's new content is actually exercised today. Investigated
  properly: hand-computed the level's real candidate-tile set (32 safe
  "wrong catch" tiles across the track, several times more than the ~7
  a full HP drain needs), then reproduced the specific test 3/3 clean
  in isolation. Checked what the *real* PR gate actually requires:
  `game-ci.yml` runs `test:e2e` with `CI: true`, which
  `playwright.config.ts` gives a real retry (`retries: 1`) that my
  first two local full-suite runs (no `CI` set) didn't have — re-ran
  locally with `CI=true` to match, and all 70 passed. Opened PR #49 on
  that basis.
  **PR #49's own actual GitHub Actions run then failed anyway**, on a
  *different* test — "each jump costs HP..." (`idiom-door.spec.ts:431`)
  got `nextIndex` `"2"` instead of `"1"` on both its original attempt
  and its automatic retry: the deliberately-aimed "wrong" jump
  chain-caught the real next character too, for 明察秋毫's level again.
  Never reproduced locally (3/3 isolated, and a full local `CI=true`
  run including this exact test all green) — this looks like the same
  pre-existing `doorJump.ts` timing-margin fragility
  (`JUMP_FOOTPRINT_X`/`WRONG_TILE_BACK_MARGIN_X`, tuned repeatedly
  before, see their own doc comments and the 2026-08-30/08-31/09-11
  entries above) surfaced by which idiom this batch's growth put in
  front of the door stage today, not a regression in anything this PR
  actually touches (the catch/margin/level-generation code is
  unmodified here). But `AUTONOMY.md`'s auto-land gate is the *actual*
  CI run, not however many local repros pass — so PR #49 (superseding
  #47; both left open, neither merged) stays **pushed but not merged**,
  for a human look or a future session, same as #40 and #47's own
  precedent. Full detail in `BACKLOG.md`'s own entry.
- **2026-09-13 — Daily cycle: idiom pool batch 4 (60 → 75); pushed but
  not merged since e2e hit a pre-existing timeout issue, confirmed
  unrelated to this batch.** Pending Decisions was empty. Two other
  PRs were already open on the standing example-sentence-review track
  (#40, #44) — left both alone, same reasoning as the 2026-09-12 cycle
  (neither created by this session, no overlap with this cycle's
  scope). Picked the next idiom-pool-growth batch, continuing the same
  pattern as the last three cycles.
  Added 15 new idioms (脚踏实地/坚持不懈/一鼓作气 focus, 拾金不昧/一言为定/
  言出必行/说一不二 honesty, 推己及人/守望相助/有求必应/一视同仁 kindness,
  画蛇添足/塞翁失马/对症下药/循序渐进 wisdom), each verified via zdic.net/
  Baidu Baike before authoring, same as batches 1-3. New this batch:
  checked every candidate's first-two/last-two character halves
  against the *entire* existing pool for `matchLevelContent.ts`'s
  no-collision guard *before* authoring rather than after — caught
  that 光明磊落 would have collided with the already-shipped 光明正大,
  swapped for 言出必行 instead. Regenerated `writingStrokeData.ts`
  against the full current 75-idiom set (216 distinct characters) per
  the 2026-09-12 batch's own lesson about partial regenerations —
  confirmed 0 missing characters.
  `typecheck`/`test` (343 passed)/`build` all green, but `test:e2e`
  failed: 6-8 desktop tests plus 1 mobile, all timeouts inside the
  writing-stage/jump-position e2e helpers, never a content or game-logic
  assertion. Investigated rather than assumed unrelated (same bar as PR
  #40's precedent): today's date-seeded session doesn't even draw any
  of this batch's new idioms; the stroke data for the characters it
  *does* use is byte-identical to the pre-batch file; and the same
  failing tests reproduce identically against an unmodified `origin/main`
  worktree. This points to this session's sandboxed headless Chromium
  being too slow for the writing-stage's simulated mouse tracing under
  load — a session-environment issue, not a regression from this
  change — but `AUTONOMY.md`'s auto-land policy blocks merging on any
  e2e failure regardless of suspected cause. Pushed to
  `claude/daily-2026-09-13`, opened PR #47, **left unmerged** for a
  human look or a future session with a less-loaded runner. Full detail
  in `BACKLOG.md`'s entry and PR #47's description.
- **2026-09-12 — Shipped BACKLOG.md's "milestone-only matching" entry
  (per your direct request, not the daily cycle).** Removed the
  per-session match warm-up from `main.ts`'s boot flow entirely — a
  session now goes straight from the resurface card (if any) into the
  first idiom's own intro. In its place, the idiom-halves matching
  mechanic now runs only as a milestone finale: every time the
  cumulative discovered-idiom count crosses a fresh multiple of 15
  (`shared/matchMilestoneHistory.ts`), that batch's matching finale runs
  at the very end of whichever session crosses it — split into 3
  sub-rounds of 5, a running HP score carried across all 3
  (`matchHp.ts`), a "progress after each stage" card between sub-rounds,
  and a final card showing that milestone's HP against past ones (a
  personal-best line and a round-over-round trend, both skipped on the
  very first milestone). Full detail, including the e2e-suite rework
  this needed, is in `BACKLOG.md`'s own entry. All gates green
  (typecheck/`test` 367 passed/`build`, plus the full mobile+desktop e2e
  suite).
- **2026-09-12 — Daily cycle: idiom pool batch 3 (45 → 60), plus a
  pre-existing writing-stage stroke-data gap found and fixed.** Pending
  Decisions was empty. Two other open PRs existed (#40: one
  example-sentence fix, pushed but not merged since its own e2e run hit
  an unrelated pre-existing flake; #44: porting 15 example-sentence
  fixes from a fork's review pass) — left both alone rather than
  merging or duplicating their work, since neither was created by this
  session and this cycle's own scope (`BACKLOG.md`'s idiom-pool-growth
  item) didn't overlap their content. Picked idiom-pool growth over the
  standing example-sentence review track specifically because two
  sessions were already actively working that track; growing the pool
  was the highest-priority *unclaimed* unblocked item.
  Added 15 new idioms (锲而不舍/废寝忘食/孜孜不倦/专心致志, 一诺千金/童叟无欺/
  襟怀坦白/大公无私, 舍己为人/扶危济困/慷慨解囊/古道热肠, 触类旁通/见微知著/
  前车之鉴), each verified via zdic.net/Baidu Baike/Taiwan MOE 成語典
  before authoring, same as batches 1-2 — full detail in `BACKLOG.md`.
  While validating, the full e2e suite failed everywhere past the
  resurface tests on the first run — root-caused (not guessed) to
  `writingStrokeData.ts` having silently missed the *previous* batch's
  characters too: the 2026-09-10 stroke-data regeneration only covered
  the 15→30 growth its own PR was against, and the 30→45 batch (PR #39,
  same day) never got a matching regeneration. 82 of 180 distinct
  characters were missing, not just this batch's own share. Regenerated
  against the full current 60-idiom set and re-ran the full suite clean
  before landing anything. All gates green (typecheck/test 336/build/
  e2e 84 passed, mobile+desktop); PR opened and merged per the standing
  2026-08-26 auto-land policy.
- **2026-09-11 — Ported 15 improved example sentences from
  `deatheroai/chengyu-battle`'s own content review.** That sibling
  project forked this repo's 30-idiom pool, then went through every
  single example sentence with you in batches of 5 — the standing
  "review example sentences against their idiom's actual meaning, not
  just correct idiom usage" track this repo's own `BACKLOG.md` already
  flags. 15 of the 30 came back changed there; ported the same
  `exampleSentence` (hanzi/pinyin/english/charPinyin) and, for the 2
  where the underlying scenario changed, the matching `dailyLifeScenario`
  too, into this repo's `idioms.ts`. `sourceNotes` left untouched (pure
  provenance here, not a changelog) — this entry is the record instead.

  Idioms touched: `you-shi-you-zhong`, `ban-tu-er-fei`,
  `shu-neng-sheng-qiao`, `mo-chu-cheng-zhen`, `ba-miao-zhu-zhang`,
  `chi-zhi-yi-heng`, `yi-si-bu-gou`, `jing-yi-qiu-jing`,
  `zhi-cuo-jiu-gai`, `shi-shi-qiu-shi`, `guang-ming-zheng-da`,
  `shou-zhu-dai-tu`, `jing-di-zhi-wa`, `ju-yi-fan-san`,
  `rong-hui-guan-tong`. Representative fixes: sentences that stated an
  idiom's moral without showing it happen (`ban-tu-er-fei`,
  `shou-zhu-dai-tu`); two pairs that read as near-duplicates of each
  other even though the idioms aren't interchangeable
  (`shu-neng-sheng-qiao`/`mo-chu-cheng-zhen`,
  `zhi-cuo-jiu-gai`/`shi-shi-qiu-shi`); a usage that was flatly wrong
  for how the idiom is actually used (`ju-yi-fan-san`'s
  character-radical framing replaced with "one learned technique
  applied to new tasks," via paper-folding).

  5 of these 15 (`mo-chu-cheng-zhen`, `ba-miao-zhu-zhang`,
  `yi-si-bu-gou`, `ju-yi-fan-san`, `rong-hui-guan-tong`) overlap with
  this repo's own two earlier independent fix rounds (#33, #37) — in
  each case the version here is a further refinement on top of what
  those PRs already improved, not a reversal of them; the other 10 are
  net-new fixes this repo's own review passes hadn't reached yet.

  `npm run typecheck`, `npm test` (336 tests, unchanged pass count —
  content-integrity suite validates structure, not wording), and
  `npm run build` all green. Pushed directly to
  `claude/chinese-idiom-battle-5ao9dc` (the branch this session was
  given for chengyu-battle-related work) rather than opening a PR,
  since none was requested — flag if you'd rather this go through the
  usual PR review instead. (Note added by the 2026-09-21 daily cycle:
  this was pushed to a repo-local branch that later became PR #44 — see
  that entry below for how it eventually landed.)

- **2026-09-10 — Daily cycle: shipped the door-stage burning-tile fix.**
  Pending Decisions was empty. No open GitHub issues or PRs to check in on
  first. `BACKLOG.md`'s unblocked `todo` items (writing/tracing stage + its
  HP gate, door-stage burning tile, standing example-sentence review track,
  milestone-only matching, growing the idiom pool toward 100) were all
  genuinely buildable — none needed a decision — so picked the smallest,
  self-contained one that was pure implementation rather than a fresh
  content-authoring/sourcing pass or a scope decision of its own: a wrong
  catch in the door stage now scorches that specific tile and marks it
  inert, so one lingering "touch-and-go" jump near a tile can't register
  several repeat wrong catches on the same tile. Checked first that this
  can't soft-lock a level — `levelContent.ts` already generates 5-9 tiles
  per character specifically for this kind of redundancy — before landing
  it; see `BACKLOG.md`'s entry for the full detail. All gates green
  (typecheck/test/build/e2e); PR opened and merged per the standing
  2026-08-26 auto-land policy. The writing/tracing stage (new mechanic +
  bundled HanziWriter data), its HP-gate follow-up, milestone-only
  matching, and the next idiom-pool batch are left for future sessions —
  each is its own real scope, not a fit alongside this one.
- **2026-09-09 — Daily cycle: shipped the door-stage glyph-matching fix,
  unblocking the last 3 idioms.** Pending Decisions was empty. No open
  GitHub issues or PRs to check in on first. `BACKLOG.md`'s unblocked
  `todo` items (writing/tracing stage + its HP gate, door-stage burning
  tile, this glyph-matching fix, milestone-only matching, growing the
  idiom pool) were all genuinely buildable — none needed a decision — so
  picked the smallest, most self-contained one for one focused session:
  door stage's catch check now matches a caught tile's actual glyph
  against the next-needed character instead of a pre-baked position
  index, which is what let 一心一意/有始有终/相亲相爱 (the 3 idioms that
  repeat a character) join the eligible pool — see `BACKLOG.md`'s entry
  for the full detail. All gates green (typecheck/test/build/e2e); PR
  opened and merged per the standing 2026-08-26 auto-land policy. The
  larger items (the writing/tracing stage + HP economy, burning tiles,
  milestone-only matching, growing the idiom pool toward 100) are left
  for future sessions — each is its own real scope, not a fit alongside
  this one.
- **2026-09-08 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. `BACKLOG.md`'s active sections
  (Chinese Idiom Discovery Game, Platform/infra) are all `done`; the only
  remaining entries are the three `blocked` "Later / explicitly out of
  scope for now" items (multiplayer, monetization, Upper Primary tier) —
  still deliberately deferred per `AUTONOMY.md`, not waiting on a decision
  to raise. No open GitHub issues or PRs. Checked `src/` for stray
  TODO/FIXME markers as a sanity check before concluding there was nothing
  to build — none found (the two case-insensitive grep hits were false
  positives from `...PositionsToDom`/`...positionsToDom` identifiers, not
  actual TODOs). CI on `main` (`cd5d7f4`) is green. Per `AUTONOMY.md`'s
  "don't manufacture busywork" guidance, this cycle made no code changes
  and ends here.
- **2026-09-07 — PR #17 (door-stage fall-speed tuning) merged by you;
  found and fixed the actual gap behind "why isn't automation telling
  you to merge?".** You merged #17 yourself; CI on `main` at the merge
  commit (`7aff858`) is green. The automation not offering to merge was
  working as designed — its own description asked for your subjective
  playtest read before judging it, same as #14/#16 before it, so no
  session should merge it unattended. But you flagged you could
  "only test on Vercel live" — i.e. only on the production URL, which
  only reflects `main`, so a not-yet-merged PR was untestable to you.
  That's a real gap: Vercel already posts a per-PR preview deployment
  (`vercel[bot]`'s comment on #17 linked
  `chengyu-dao-git-claude-door-fast-fall-dai-fd9e.vercel.app`, live
  since the PR opened) that lets a PR be played *before* merging — it
  just wasn't being surfaced. Fixed by adding a "Playtest PRs before
  merging" convention to `AUTONOMY.md` requiring every PR description
  that asks for a human playtest to link its Vercel preview URL
  explicitly, instead of a vague "try it once deployed" that reads as
  post-merge.
- **2026-09-07 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. `BACKLOG.md`'s active sections
  (Chinese Idiom Discovery Game, Platform/infra) are all `done`; the only
  remaining entries are the three `blocked` "Later / explicitly out of
  scope for now" items (multiplayer, monetization, Upper Primary tier) —
  still deliberately deferred per `AUTONOMY.md`, not waiting on a decision
  to raise. No open GitHub issues. PR #17 (door-stage fall-speed tuning)
  is still the only open PR — unchanged since the 2026-09-06 check-in,
  still explicitly waiting on your own playtest before it's judged, so
  left unmerged again rather than auto-landed; still logged above under
  "Needs Your Action". CI on `main` (`25feb7a`) is green. Per
  `AUTONOMY.md`'s "don't manufacture busywork" guidance, this cycle made
  no code changes and ends here.
- **2026-09-06 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. `BACKLOG.md`'s active sections
  (Chinese Idiom Discovery Game, Platform/infra) are all `done`; the only
  remaining entries are the three `blocked` "Later / explicitly out of
  scope for now" items (multiplayer, monetization, Upper Primary tier) —
  still deliberately deferred per `AUTONOMY.md`, not waiting on a decision
  to raise. No open GitHub issues. PR #17 (door-stage fall-speed tuning)
  is still the only open PR — unchanged since the 2026-09-05 check-in,
  still explicitly waiting on your own playtest before it's judged, so
  left unmerged again rather than auto-landed; still logged above under
  "Needs Your Action". CI on `main` (`6d42cbf`) is green. Per
  `AUTONOMY.md`'s "don't manufacture busywork" guidance, this cycle made
  no code changes and ends here.
- **2026-09-05 — Daily cycle check-in: nothing unblocked, no code
  changes.** Pending Decisions was empty. `BACKLOG.md`'s active sections
  (Chinese Idiom Discovery Game, Platform/infra) are all `done`; the only
  remaining entries are the three `blocked` "Later / explicitly out of
  scope for now" items (multiplayer, monetization, Upper Primary tier) —
  deliberately deferred per `AUTONOMY.md`, not waiting on a decision to
  raise. No open GitHub issues. One open PR, #17 (door-stage fall-speed
  tuning from an interactive session, all gates green, mergeable) — left
  unmerged rather than auto-landed since it's explicitly waiting on your
  own playtest, not this cycle's own work; logged above under "Needs
  Your Action" instead. CI on `main` (`3e9d15c`) is green. Per
  `AUTONOMY.md`'s "don't manufacture busywork" guidance, this cycle made
  no code changes and ends here.
- **2026-09-04 — Daily cycle check-in: nothing unblocked, no action taken.**
  Pending Decisions was empty. `BACKLOG.md`'s active sections (Chinese
  Idiom Discovery Game, Platform/infra) are all `done`; the only
  remaining entries are the three `blocked` "Later / explicitly out of
  scope for now" items (multiplayer, monetization, Upper Primary
  tier) — none of which are waiting on a decision to raise, they're
  deliberately deferred per `AUTONOMY.md` until explicitly asked for.
  No open GitHub issues or PRs either. CI on `main`
  (`b859eeb`) is green. Per `AUTONOMY.md`'s "don't manufacture busywork"
  guidance, this cycle made no code changes and ends here rather than
  inventing scope (e.g. expanding the curated 15-idiom set) that wasn't
  actually asked for.
- **2026-08-30 — Upstash Redis integration installed and connected.**
  The one human step `BACKLOG.md`'s cloud-saves entry needed — done;
  `/api/cloud-save` now has real `KV_REST_API_URL`/`KV_REST_API_TOKEN`
  (or `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`) to read, so
  the cloud-save panel should show "Saved to the cloud ✓" instead of
  "isn't set up yet" on the next deploy. Worth a quick manual check on
  the live site to confirm.
- **2026-08-30 — Build cloud saves now, Vercel-native backend, free
  tier only.** Asked directly (irreversible/costly-commitment call per
  `AUTONOMY.md`): yes, build it now — the original consolidation
  blocker resolved back on 2026-08-26. Backend is **Vercel-native**
  (Vercel Postgres/Neon or Vercel KV, decided at implementation time by
  whichever fits the save-data shape better) rather than adding a
  separate vendor like Firebase or Supabase, since the site is already
  fully committed to Vercel for hosting. **Free tier only for now** —
  no paid tier authorized. Sync should use a device link-code flow
  (type a short code from one device into another) rather than any
  account/auth system, since the audience is children and this avoids
  collecting personal information entirely. `BACKLOG.md`'s cloud-saves
  item is unblocked to reflect this.
- **2026-08-26 — `idiom-door` is the real root-URL game; the other five
  prototypes are archived.** Asked directly (this scope/direction call
  isn't guessable per `AUTONOMY.md`): `idiom-door` becomes the core
  mechanic (by far the most developed at the time, ~3065 lines vs.
  330-700 for the others, and already `index.html`'s redirect target).
  The losing prototypes (`idiom-reveal`, `meaning-check`, `catch-meaning`,
  `platform-catch`, `session`) are archived/deleted rather than kept
  around, per your answer — their still-useful pieces
  (`applicationCheck.ts`'s distractor-sentence builder,
  `positionStatus.ts`'s DOM-position test hook, `sessionHistory.ts`'s
  resurfacing logic) were moved into `src/shared/` since `idiom-door`
  already depended on (or, for `sessionHistory`, now newly uses) them —
  see this cycle's commit for the full file-by-file move/delete list.
  You also confirmed the architecture stays modular (mechanic-per-module,
  same as today) so a level's mechanic can still be swapped later without
  a rewrite — nothing about this consolidation forecloses that.
  `idiom-door`'s own content is still the fixed 3-idiom set it always
  had; drawing dynamically from the full 15-idiom pool is follow-up work,
  logged in `BACKLOG.md` rather than attempted in the same sitting, to
  avoid destabilizing its already-large, carefully-tuned e2e suite.
- **2026-08-25 — Split from the `TestAI` monorepo, brought `AUTONOMY.md`
  over.** `chengyu-dao` is now the game's standalone home (repo root *is*
  the game, no `game/` subdirectory). Ported and adapted the parent repo's
  autonomous-working-mode doc, plus this file and `BACKLOG.md`, so future
  sessions here follow the same decision-check-in/backlog-driven process
  instead of starting from scratch. Full history before the split lives in
  `TestAI`; see `README.md`'s History section for the condensed version.
- **2026-08-25 — Removed the old castle escape-room prototype.** The
  pre-pivot castle game (rooms, dial puzzle, inventory/puzzle-overlay UI,
  Firebase-backed cloud saves) was still being served at the site root
  even though the project pivoted to the idiom-learning concept back on
  2026-08-06. Deleted it; `index.html` now redirects to `idiom-door.html`.
  Also dropped the unused `firebase` dependency and its README section
  since nothing wires cloud saves into the idiom games today.
