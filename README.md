# chengyu-dao

An exploration-based game that helps primary school children learn Chinese
idioms (成语) — not through drills, but by discovering them in illustrated
scenes and seeing how they apply to everyday life.

## Stack

- Vite + TypeScript
- [Phaser](https://phaser.io/) for the explorable/game scenes
- Plain DOM/CSS for UI chrome
- Saves are `localStorage`-first; optional cloud sync via a Vercel
  serverless function backed by Upstash Redis (`api/cloud-save.ts`),
  device-code based — no accounts (2026-08-30, see `DECISIONS.md`)

## Develop

```bash
npm install
npm run dev
```

Open the printed local URL. Resize your browser or use device emulation to
test mobile viewports — the game is touch-first.

## Build & test

```bash
npm run build      # type-checks then builds to dist/
npm run preview    # serve the production build locally
npm run typecheck
npm run test        # unit tests (vitest)
npm run test:e2e    # end-to-end tests (playwright)
```

## Story writing practice (`story-writer.html`)

A separate, simple page for reading and writing practice (Primary 4
level): read a short story, practise its new characters in 田字格 boxes
(watch the stroke order, trace, then write alone), then a 默写 test
where she writes each character from memory into a blank in its
sentence from the story.

To change the story, edit `src/reading/stories.ts` (the text plus each
target character's pinyin, word and meaning), then run
`npm run gen:story-strokes` to bundle the new characters' stroke data.
`src/reading/stories.test.ts` catches a target missing from the text or
missing stroke data.

Under the story, 📚 故事目录 lists every story with its stars and best
默写 score; tapping one opens it (`?story=<id>`). Every three stories, in
the order they appear in `stories`, form a set with a 复习 button: one
默写 of all three stories' characters (18), each in its own sentence
(`?review=<n>`, `src/reading/library.ts`). Its summary links each
missed character to practice in its own story, and its best score is
saved separately from the stories'. A target character must not repeat
across stories (`src/reading/library.test.ts` checks this).

Practice earns up to three stars per character: ★ for tracing, ★★ for
writing it alone with at most one wrong stroke, ★★★ for writing it alone
with none within its target time (1.5 s per stroke, rounded up —
`SECONDS_PER_STROKE` in `src/reading/progress.ts`). Writing alone is
timed, and each flawless attempt can set a fastest time. Stars, fastest times and the best 默写 score are saved in
the browser's `localStorage` on that device only (`src/reading/progress.ts`),
and the "清除练习记录" link on the reading step clears them.

## Story builder (`story-builder.html`)

一起编故事: collaborative story writing for Mandarin practice. 团团 the
panda writes a line and asks a question, and the child writes the next
sentence. Then they spin the **mission wheel** (👀看到 / 👂听到 / 👃闻到 /
✋摸到 / 💭心情 / 🪄比喻) and improve their own sentence to match the
mission, typing it themselves. 💡提示 shows a few example words as
inspiration only; nothing is inserted into their text. Each finished
mission earns ⭐. After 3 turns (`TURNS` in `src/story-builder/flow.ts`)
the story ends, is saved to 我的故事书 (`localStorage`, this device only),
and 团团 asks the child to **teach him to write** three characters from
their own sentences (教团团写字, `src/story-builder/teach.ts`). The child
doesn't choose: 团团 picks words the 好词卡 starred or the child added in
a mission, skips everyday characters and ones he already learned, and
shows each in its sentence. Showing the stroke order, tracing, then
writing it alone with no wrong strokes means 团团 "learns" it and moves
on; the characters he has learned are kept on the device. Stroke data
comes from hanzi-writer-data on jsDelivr.

**AI partner (optional).** With `ANTHROPIC_API_KEY` set in Vercel,
`api/story-partner.ts` uses Claude Haiku 5.5 to judge each mission
(generously, accepting the child's own words), react to what they wrote,
continue the story from it, and start stories from the child's own idea.
Requests are capped per IP and per day when Upstash Redis is configured.
Without a key, or if a call fails, the page uses the pre-written stories
in `src/story-builder/adventures.ts` and the child confirms missions
themselves. The page/server contract is `src/story-builder/partnerApi.ts`.

To check whether a deployment has the key, open `/api/story-partner` on it:
`{"enabled":true}` means the AI partner is on. Vercel only passes
environment variables to deployments built after they were saved, so
redeploy after adding or changing the key (tick both Production and
Preview so branch previews get it too).

Cost: `/api/story-partner?stats` shows today's and the last 7 days' AI
calls, tokens and an estimated cost (at Haiku 5.5 prices) per day and
per finished story, from daily totals kept in Upstash Redis. Each call's
token counts are also logged (Vercel → Logs). Only numbers are stored,
never story text. The Claude Console bill is the official figure.

## Sentence grower (`sentence-grower.html`)

句子长大了: the child takes one plain sentence (小狗在跑。) and makes it
richer one sense at a time. They pick a sense card (👀看到 / 👂听到 /
👃闻到 / ✋摸到 / 💭心情 / 🪄比喻; used ones grey out), 团团 asks a question
about the picture, and the child taps a ＋ between the words and types
only the new words there. The ＋ where that sense usually goes in the
picture glows (`spots` in `seeds.ts`), and the sentence above updates in
the sense's colour as they type. ✏️ 整句改一改 lets them edit the whole
sentence instead, for bigger changes like 跑 → 跑来跑去.
If they're stuck, they can use 💡 hint words and 👀 an example on a
*different* sentence. Nothing is ever inserted into their text. What each
sense added shows in that sense's colour, and each finished sense earns
⭐. After 3 senses (`SENSES_PER_SENTENCE` in
`src/sentence-grower/grow.ts`) the end card shows before/after and what
each sense added. Then comes 读一读: 团团 asks whether it reads smoothly,
and the child can ✏️ 改一改. The sentence is saved to 我的好句子
(`localStorage`, this device only; `?test` uses a separate list), and
团团 asks to learn one character the child added (教团团写字).

Plain sentences come from the picture cards in `src/sentence-grower/seeds.ts`
(an emoji picture, a question and 3 hint words per sense), plus short
sentences the child wrote in the story builder's 我的故事书. With the AI
partner on, the `grow` action of `api/story-partner.ts` judges each
sense generously, reacts to what was added, nudges with a question when
it's missing, and suggests hint words for the next sense. It uses the
same limits and cost tracking as the story builder. Without AI, any newly
added characters count. The two pages link to each other and share
`src/story-builder/ui.ts` (pinyin, 🔊, 🎤).

## Spot the wrong characters (`sharp-eyes.html`)

火眼金睛: 团团 wrote notes, postcards and 作文 in everyday Singapore
settings and got some characters wrong. The child taps a character she
thinks is wrong; 团团 says the funny reveal of what he actually wrote
(游永 → 永远在游，停不下来！) and the right character's family is right
under it to pick from (晴/睛/清/情/请). A wrong tap uses one of 3 drops of red ink; running out
is never game over, 团团 just circles what's left. 🔍 提示 never costs
ink. Each note ends with a stamp (优 / 良 / 加油). The first note is
easy and uses no ink.

Fixing a mistake unlocks its family's 🃏 字族卡 (`cards.ts`); the home
screen shows the collection. Words 团团 corrected in her story-builder
sentences come back as ⚡ sentences, her own sentence with the old
mistake put back (`own.ts`): one opens the ⚡ round. Notes she
missed something in come back before new ones.

Writing is kept short (`src/sharp-eyes/writing.ts`): only harder
characters (9+ strokes) are ever written, at most twice. The first time
she fixes one, she teaches 团团 to write it (he watches the strokes,
then she writes it alone). It comes back once more in a ✍️ 默写 at least
3 minutes later, shown in its sentence with a blank and the pinyin
over it. 默写 is offered on the home screen when some are due. Simple characters like 场 are only picked.
Writing every character in a note with no wrong stroke earns a ✍️ 金笔.

A session (`src/sharp-eyes/session.ts`) is short, 📝 ⚡ 🏅 (about 4–5
minutes): a note where she's told how many mistakes there are, then a ⚡
快手改 round (four one-sentence fixes, 20 seconds each for ⚡; running
over only loses the ⚡), then the 🏅 report card. There is no button
between stages: the stamp shows, 团团 says what's next, and it starts.
The report card offers 再来一轮 ⚡ (four other sentences) for days she
wants more. Her fastest 快手改 sentence per level is kept as a 🏆
record to beat. 团团's 作文 (she isn't told how many mistakes) is a 📒
challenge on the home screen, opened after 3 sessions.
She plays at P3 until she has 优 on 60% of its notes, then P4,
then P5; the home screen shows how many more 优 she needs.
`?level=4` starts a P4 session.

Content is in `src/sharp-eyes/`: `families.ts` (28 families of
look-alike and sound-alike characters, P3–P5, each with meanings and a
clue) and `notes.ts` (each mistake written `{wrong|right}` in the text,
with one funny reveal per mistake). `content.test.ts` checks every note
automatically: each mistake swaps one character for another in the same
family, at or below the note's level, and every character has stroke
data. Progress (the best stamp per note) is kept on the device only;
`?test` keeps a separate copy. `?level=4` or `?note=p5-garden` opens a
level or a note directly.


## Sort 的/地/得 (`de-di-de.html`)

的地得分篮子: 团团's “de” are all mixed up and the child sorts them
into three baskets, using one rule: look at the word next to the gap.
Each character carries its own picture in the part that tells its job,
drawn in colour from its strokes (`glyph.ts`, data from
`scripts/gen-dedide-glyphs.mjs`): 白勺「的」+ a thing 🥄, 土也「地」+ an
action 🏃 (running on the ground), 双人「得」after an action (or feeling)
says how it went 🏁. There is no handwriting: every answer is a tap.
Every gap reads "de" in pinyin and 🔊, so neither gives the answer away.

Before the first round of each level (and 得's first round at P3) a 📖
lesson (`lesson.ts`) shows one card per basket with two examples close
to that level, then 3 untimed practice phrases with the deciding word
lit; 📖 复习三个篮子 on the home screen replays it.

A session (`src/de-di-de/session.ts`) is ⚡ 📝 🏅: a ⚡ 分篮子 round of 8
short phrases against the clock (🏆 fastest time per level; a wrong
basket pauses the clock and shows a small card in the same shape every
time, 「爬」= 🏃 动作 → 土也「地」, and only the right basket stays open,
glowing, for her to tap herself; the phrase comes back at the end, so
every round ends all right), then one 📝 diary note with every
“de” blank, then the 🏅 report card split by 的 / 地 / 得. Her weakest
kind and last round's misses come up more next round. The first round
is 4 untimed 的/地 phrases; P3 adds 得 after 2 rounds. 3 rounds with at
most one slip open the next level (P3 → P4 → P5); the baskets show
🥄🏃🏁 at P3 only, and 🔍 提示's last step brings them back. 🏆 我的纪录
(home screen and report card; `records.ts`) keeps the last 60 rounds:
per level the fastest time, the most right first time and rounds played,
a chart of her times (higher is faster) and a list of recent rounds; the
report card compares with last time and with her fastest. 团团's 📒
作文 (he filled the “de” and some are wrong; tap them, red ink for right
ones, 改好了 when done) opens on the home screen after 3 sessions.
`?level=4` plays P4; `?note=p4-hawker` opens one note.

Content is hand-written in `src/de-di-de/content.ts` (40 phrases, 8
diary notes and 2 作文 per level), with markup that records each gap's
deciding word (`{地:爬}`, `跑{得:跑}`, `{的:<我}`). `content.test.ts`
checks every deciding word is next to its gap, there's no other 的/地/得
in the text, and hint steps 1–2 never contain the answer.

## Feelings Star Patrol (`feelings-star.html`)

心情星际巡逻队: pick a mission on the intro, learn today's 好词, then
fly a ship that catches one kind of word and dodges the other:

- **心情 vs 景色:** catch words that describe feelings (乐陶陶,
  七窍生烟…), dodge words that describe scenery (波光粼粼…).
- **美食 vs 动物:** the ship is hungry: catch words that describe food
  and eating (香喷喷, 垂涎三尺…), dodge words that describe animals
  (张牙舞爪, 上蹿下跳…). Like 心花怒放 in the first mission, some words
  look like the other side: 狼吞虎咽 has a wolf and a tiger but is about
  eating, 油光水滑 has 油 but is about fur.
- **人物 vs 物品:** the ship is picking up an astronaut: catch words that
  describe how a person looks (高高瘦瘦, 身材魁梧, 白发苍苍…), dodge words
  that describe things (金光闪闪, 薄如蝉翼, 沉甸甸…). 骨瘦如柴 has 柴 but
  is about a person, 琳琅满目 has 目 (eye) but is about a shop's shelves, and some
  pairs only the meaning tells apart: 弱不禁风 (a frail person) vs
  薄如蝉翼 (fragile paper), 衣衫褴褛 (a person in rags) vs 破破烂烂 (a
  tattered umbrella).

Missions are set up in `MISSIONS` in `src/feelings-star/words.ts`. The
chosen mission is remembered; `?mission=food` or `?mission=people` opens
one directly.

- **Learn:** one card per word, with an animated picture acting it out,
  pinyin over the term, its 意思 and a 好句 (pinyin over every
  character), 🔊 read-aloud, and an optional 「看英文 English」 box that
  stays hidden until the child taps it. Each session is 13 cards: 7
  words to catch and 6 to dodge, interleaved; the first session of each
  mission is fixed (its `firstSet`), and 换一组新词 deals words not yet
  seen. The battle uses only today's cards.
- **Battle (60 s):** catch the words to catch (+10, combo ×2 after 5, ×3
  after 10), dodge the other words and 💣 bombs (3 hearts). Power-ups:
  护盾 shield, 磁铁 magnet, 双倍 double points, 激光 laser, 慢动作
  slow-mo, 加命 extra heart, 冲击波 clears the screen; 星星币 coins are
  +5. A rules screen shows every icon before launch. The results list
  the words caught, the words to dodge hit (with why), and those missed.

To add or change words, edit `src/feelings-star/words.ts`: the word
(`BANK`), its per-character pinyin for 意思 and 好句 (`PY`, `|`
between characters: run `npm run gen:feelings-pinyin`, then read its
printed output for 地/得, 多音字 and neutral tones and add any fix to
`scripts/gen-feelings-pinyin.mjs`) and its English (`EN`). Each word needs a
picture in `src/feelings-star/pictures.ts`. `words.test.ts` catches a
word missing any of these, or pinyin that doesn't line up.

Progress is saved in this browser's `localStorage` only, separately
for each mission (`src/feelings-star/progress.ts`; `?test` keeps a
separate save): the
words dealt so far, games played, the best score (新纪录！ when beaten),
and per word how often it was caught, missed or flown into by mistake.
A returning child is dealt unseen words first; once all of a mission's words are seen,
the ones they found tricky come back first. The intro shows 已认识 /
玩了 / 最高分 with a two-step 清除记录.

## Put the story back in order (`story-order.html`)

故事排排队: 团团 dropped his comic strip and the panels got mixed up.
On the home screen the child picks a level (小三 / 小四 / 小五, kept on
the device; 小四 to start). A round is two 组句 warm-up sentences at
that level (word chunks to drag into order; one is a
时间–人物–地点–事情 sentence where the level has them, and a wrong
order gets the "先说什么时候…" tip), then a story strip: 4 panels at
小三, 5 at 小四, 6 at 小五 (`session.ts` picks them). What she has got
right is kept on the device (`progress.ts`; `?test` keeps a separate
copy), so 再来一轮 picks what she hasn't got right yet, then what she
needed a few tries for, then the oldest of what she got right first
time; nothing repeats within a round. The home screen counts what
she has done at the chosen level. Each round also earns up to 5 ⭐ (one per
warm-up right on the first 检查, plus 3 / 2 / 1 for 优 / 良 / 加油),
shown at the end with a comparison to her last round and her best at
that level; 🏆 我的纪录 on the home screen lists each level's rounds,
best stars and 优 count, and her last 10 rounds (the last 60 are kept).

In the strip, every panel starts jumbled in the strip (at most one pair already
right). The child drags a panel up or down and the others slide aside
(`drag.ts`, pointer events, so touch works), or taps one panel and then
another to swap them. 检查 marks every
neighbouring pair ✓ or ✗, so a nearly-right strip gets credit, and
团团 reads the first wrong pair in her order and says what's odd about
it (the story's own `wrongReadings` line, else a generic nudge). Once
it's right, the strip plays while 团团 reads it aloud, with a stamp:
优 (first 检查), 良 (2–3), 加油 (more). `?story=<id>` opens one story, without the warm-up.

From 小四 up, most strips are dialogues (each card has a `speaker`
name tag; 团团 points out the same person talking twice) or
explanatory paragraphs (topic, cause and effect, example, conclusion),
so the order comes from meaning rather than time words. Stories marked
`retired` are no longer dealt but stay so saved records find them.

Stories and the 组句 warm-up sentences are in
`src/story-order/stories.ts`; `stories.test.ts` checks the data, not
that a story has only one sensible order, so read a new one aloud in a
few wrong orders. The rules are in `order.ts` (shuffle, per-pair check,
stamp) and `play.ts` (one play's state: drag, swap, 检查); `main.ts` is the page. Build
stages and what's next are in `BACKLOG.md`.

## Project structure

`index.html` (the site root) is a static redirect to `idiom-door.html`, the
real game (2026-08-26 consolidation — see `DECISIONS.md`): a warm-up match
stage, then each idiom's door-chase and balloon-catch stages in sequence,
opening with a resurfacing callback on a return visit.

```
idiom-door.html   # the game
api/              # Vercel serverless functions (cloud-save.ts)

src/
  idioms/      # idiom content data + types
  reading/     # story-writer.html: read, practise and 默写 characters
  story-builder/ # story-builder.html: collaborative story writing
  sentence-grower/ # sentence-grower.html: grow a sentence one sense at a time
  feelings-star/ # feelings-star.html: learn 好词 (心情/景色, 美食/动物), then sort them in a space battle
  idiom-door/  # match/door/balloon scenes, level content, session flow
  shared/      # shared helpers: ruby text (pinyin), player-position DOM
               # hook, application-check distractor builder, session
               # history/resurfacing, cloud-save sync + code validation
```

Five earlier standalone mechanic prototypes (`idiom-reveal`,
`meaning-check`, `catch-meaning`, `platform-catch`, `session`) were
archived/deleted on 2026-08-26 once `idiom-door` absorbed or superseded
each of them — see `DECISIONS.md`'s 2026-08-26 entry and `BACKLOG.md` for
what came from where.

## Deploy

Any static host that can serve a Vite build works (Vercel, GitHub Pages,
etc.). `vercel.json` is included for a Vercel deploy:

1. Import this repo in Vercel.
2. Set **Root Directory** to the repo root (this repo *is* the game, unlike
   its original home as a subdirectory of a larger monorepo).
3. Deploy — `vercel.json` configures the build/output.

Cloud save (optional — the game works fully `localStorage`-only without
it) needs an Upstash Redis integration installed from the Vercel
Marketplace and connected to this project, so that either
`KV_REST_API_URL`/`KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_URL`/
`UPSTASH_REDIS_REST_TOKEN` are set as environment variables — see
`api/cloud-save.ts`. Without those set, `/api/cloud-save` returns 501 and
the cloud-save panel shows "Cloud save isn't set up for this game yet"
rather than failing silently or breaking anything else.

## History

This game started as a castle escape-room prototype inside a larger
monorepo (`TestAI`), then pivoted (2026-08-06) to the Chinese idiom
learning concept described above. This repo carries the code and its git
history from that point forward; the pre-pivot castle prototype itself was
removed on 2026-08-25 (see `DECISIONS.md`).

`TestAI`'s own design docs (`GAME_DESIGN.md`, `SNIPPET_PLANS.md`,
`CATCH_MECHANIC_PLAN.md`) and its full decision/backlog history aren't
included here. This repo has its own `AUTONOMY.md` / `DECISIONS.md` /
`BACKLOG.md`, adapted from `TestAI`'s to this repo's standalone structure,
starting fresh from the split rather than carrying the monorepo's full
history over.
