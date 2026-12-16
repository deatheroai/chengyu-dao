# Split plan: writing games move to their own repo

Status (2026-12-16): **Phases 0–3 done, and the main move is done**:
her progress in Chrome on `chengyu-dao.vercel.app` was copied to
`xiaozuojia.vercel.app` and confirmed. **One piece is still waiting**:
her 的地得分篮子 progress is on an old preview address, not on
`chengyu-dao.vercel.app`, and is not moved yet (by choice, see Phase 4's
log). Next after that: Phase 5. Each phase below is its own PR (or its
own manual step) and is only started once the previous one is checked.

## Goal

`chengyu-dao` ends up holding only the idiom game (`idiom-door.html`),
which is what the name means. The 团团 writing games move to a new repo,
`deatheroai/xiaozuojia`, and a new Vercel site, **without losing any
saved progress on any device**.

| Stays here (idiom game) | Moves (writing games) |
|---|---|
| `idiom-door.html`, `index.html` | `story-builder.html`, `story-writer.html`, `sentence-grower.html`, `sharp-eyes.html`, `feelings-star.html`, `story-order.html`, `de-di-de.html` |
| `src/idiom-door`, `src/idioms`, `src/shared` | `src/story-builder`, `src/reading`, `src/sentence-grower`, `src/sharp-eyes`, `src/feelings-star`, `src/story-order`, `src/de-di-de` |
| `api/cloud-save.ts` | `api/story-partner.ts` |

There are no links between the two groups' pages, and each group owns
its own API endpoint.

## Why the order matters

The writing games keep all progress in the browser's `localStorage`,
which belongs to one site address (origin). A new site starts empty, and
copying the code doesn't copy the saves. So:

1. The old site keeps working, untouched, until every device's progress
   has been copied to the new site **and checked**.
2. Nothing ever deletes saved progress. Neither site removes a key as
   part of the move.
3. Every phase can be undone with a `git revert`, or by simply going on
   using the old site.

## What gets moved: the storage keys

Every key the writing games use (checked 2026-12-15):

- `chengyu-dao:story-builder:library:v1` (her stories: the important one)
- `chengyu-dao:story-builder:taught:v1`, `chengyu-dao:story-builder:pinyin`
- `chengyu-dao:sentence-grower:garden:v1`
- `chengyu-dao:sharp-eyes:progress:v1`
- `chengyu-dao:feelings-star:v1`, `chengyu-dao:feelings-star:food:v1`,
  `chengyu-dao:feelings-star:mission`
- `chengyu-dao:story-order:progress:v1`, `chengyu-dao:story-order:level:v1`
- `chengyu-dao:de-di-de:progress:v1`
- `story-writer:v1:<storyId>` (note: **no** `chengyu-dao:` prefix)
- the `:test` copies of any of these (`?test` mode)

**Rule:** move every key that starts with `chengyu-dao:` or
`story-writer:`. The idiom game's keys (`idiom-session-history`,
`idiom-match-milestone-history`, `idiom-cloud-code`,
`chengyu-dao-dev-idiom-seed-override`) match neither, so they stay. A
unit test pins this rule against a list of every key in the code, so a
new game added before the move can't be left behind silently.

Key names stay exactly the same on the new site, so the games read the
moved data with no changes.

## How the move works (one device at a time)

The data goes **directly from one tab to the other in the address bar**,
never through a server:

1. On the old site, `/move.html` reads the keys above and shows what it
   found ("5 stories, 火眼金睛 level 3, …"). Tapping **搬家** opens
   `https://<new-site>/move.html#data=<payload>`. Text after `#` is
   never sent to Vercel or logged.
2. The payload carries a format version, the key/value pairs, and a
   SHA-256 checksum per value. The new site rejects anything malformed,
   too large, or with a mismatched checksum, and writes nothing.
3. The new site shows the same summary and waits for **确认**:
   - a key it doesn't have yet → written;
   - a key it already has with the same value → skipped;
   - a key it has with a **different** value → shown as a conflict.
     Nothing is overwritten unless confirmed, and the old value is kept
     first under `chengyu-dao-move:backup:<time>:<key>`.
4. It removes the `#data=…` from the address bar and history
   (`history.replaceState`), then sends a receipt (the checksums it
   stored) back to the old site's `/move.html#receipt=…`.
5. The old site checks the receipt against what it sent. Only if they
   match does it record `chengyu-dao-move:done` (a timestamp; it deletes
   nothing). From then on its writing pages show "已经搬到新网站" with a
   link.

**Backup file, as a fallback.** The old site also offers **下载备份**,
which saves the same payload as a `.json` file. The new site's
`/move.html` can import that file through the same checks. This covers
very large libraries and cases where the link hop doesn't work.

**Both directions.** The same `move.html` ships on both sites, so
progress can be moved back if we ever undo the split.

**Size.** Stories are short text, so a library should be tens of KB.
Address bars take much more, but if the payload goes over 500 KB the
page offers only the backup file.

## Phases

Each phase lists what changes, how it's checked, and how to undo it.

### Phase 0: prepare inside this repo (no visible change) — built 2026-12-16

- `src/common/` holds what both repos keep a copy of. Nothing in it
  imports either side.
  - `seededRandom.ts`, moved from `idiom-door/` (used by the idiom
    game, 火眼金睛 and 的地得);
  - `strokeData.ts`, the stroke-data type, which `src/reading` used to
    import from the idiom game;
  - `hanziStrokeData.LICENSE.txt`, the Arphic license for the
    stroke-order data. It used to sit in `idiom-door/writingData/`,
    but four writing-game files depend on it, so it would have been
    deleted from the new repo along with the idiom game.
- `src/splitBoundary.test.ts`. It fails if:
  - a folder or file isn't assigned to a side;
  - either side imports the other;
  - a writing-game storage key isn't listed, or isn't carried by the
    move;
  - an idiom-game key would be carried by the move.
- `src/common/move/`: the move code, with unit tests. It covers:
  - the payload format (gzip + base64url), checksums and the key rule;
  - conflict handling with backups;
  - the receipt;
  - a readable summary.
  It isn't wired to any page yet. In `?test` mode only the games' `:test`
  copies move, so a dry run never touches real progress on either
  site. A crafted link can only ever write writing-game keys, and only
  after the person confirms on the page.
- `package.json` is named `chengyu-dao` instead of `game`.
- Archiving the old `BACKLOG.md`/`DECISIONS.md` history moved to Phase 1:
  the two repos split those files anyway, so it's done once, there.

Check: typecheck, unit tests, e2e and build all pass, and the live site
looks the same. Undo: revert the PR.

### Phase 1: create the new repo as a full copy (old site untouched)

- **You:** create the empty private repo `xiaozuojia`, or approve me
  creating it.
- **Me:** push this repo's full history into it, then trim the copy in
  one commit: delete the idiom game, `api/cloud-save.ts`, Phaser and the
  idiom-only docs; add a simple home page listing the writing games.
- **Me:** split `BACKLOG.md`/`DECISIONS.md`. Each repo keeps the
  sections for its own games, and the finished history goes to
  `docs/archive/` in each.
- **You:** create its Vercel project. Then:
  - add `ANTHROPIC_API_KEY`;
  - connect the **same** Upstash database (so the story partner's daily
    cost cap and usage totals stay one shared total while both sites
    are up).
- **Freeze:** from here, new writing-game work happens only in the new
  repo. The old copy only gets the move page and fixes to it. Open PRs
  that touch writing games (e.g. #126) are merged first or redone over
  there.

Check: the new repo's CI passes, the new site works, and the story
partner answers there. Undo: delete the new repo and Vercel project.
Nothing on the old site depends on them.

### Phase 2: move-in page on the new site

- `move.html` on the new site: import from a link or a backup file, with
  the checks above.
- e2e test with two local servers on different ports (that makes them
  different origins, like the real thing). It checks:
  - every key arrives intact;
  - conflicts are not overwritten without confirmation;
  - a tampered payload writes nothing;
  - the receipt round trip works.

Check: the e2e suite passes, plus a dry run on a real device in `?test`
mode. Undo: revert the PR. The page isn't linked from anywhere yet.

### Phase 3: move-out page on the old site — built 2026-12-16

- `move.html` on the old site, plus a small "我们要搬家啦" banner on the
  writing pages linking to it.
  - The page uses the same `src/common/move/page.ts` as xiaozuojia's,
    with its partner set to `https://xiaozuojia.vercel.app`.
  - The strip is `src/move-banner/banner.ts`. It's on 6 of the 7
    games, but not 心情星际巡逻队, whose battle fills the screen
    exactly.
  - ✕ hides the strip for that tab only.
  - Once this browser's move is confirmed, the strip says
    "已经搬到新网站" and links to the new site. This also covers the
    "moved" notice for her phone in Phase 5.
- **下载备份** button.
- No change to how the games save or read anything.

Check: the same cross-origin e2e, run in this repo. Undo: revert the PR.
The saved data was never touched.

### Phase 4: move each device (you) — main move done 2026-12-16

She plays only in **Chrome on one iPhone** (confirmed 2026-12-16), so
this is a single move. Do it in Chrome on that iPhone, not Safari: on
iPhone, Chrome and Safari keep separate storage.

1. In Chrome, open the old site's `/move.html`.
2. Tap **下载备份** first. On iPhone the file goes to Files (Chrome's
   downloads), where the new site's import can pick it up if needed.
3. Tap **搬家**. The new site opens in the same Chrome tab. Check its
   summary, then tap **确认**.
4. Wait for "已经搬到新网站" on the old site, then open a story and one
   game's progress on the new site to check.
5. Bookmark the new site in Chrome, replacing the old bookmarks.

Before the real move, the Phase 2 dry run uses this same iPhone's Chrome
in `?test` mode, so the real move is not the first time the flow runs
on her phone.

Undo: keep using the old site. It still has everything. If she has
already played on the new site, move back the same way.

**Log**

- **2026-12-16: main move done.** In Chrome on her iPhone, from
  `chengyu-dao.vercel.app/move.html`: 一起编故事 (3 stories),
  读一读 · 写一写 (5 records), 火眼金睛 (1) and 心情星际巡逻队 (3).
  Her stories were checked on the new site. 故事排排队 and 句子长大了 had
  no records on `chengyu-dao.vercel.app`.
- **2026-12-16: 的地得 progress found on a preview address, not moved
  yet.** She played 的地得分篮子 on
  `https://chengyu-dao-git-claude-de-di-de-game-design-07ziam-dai-fd9e.vercel.app/de-di-de.html`. That's the Vercel preview of the
  branch `claude/de-di-de-game-design-07ziam`, which has its own storage,
  so it wasn't in the main move. To make it movable:
  - that branch was fast-forwarded to `chengyu-dao`'s `main` (no history
    rewritten), so its preview has `move.html` and the latest 的地得;
  - xiaozuojia's `move.html` accepts links from that address
    (`<meta name="move-also-from">`, xiaozuojia PR #3).
  The move itself is deferred: she may simply play 的地得 again on the
  new site. Until it's moved or given up:
  - **don't delete that branch**: its preview address holds the
    progress;
  - **don't start Phase 6.**
  To move it, open `https://chengyu-dao-git-claude-de-di-de-game-design-07ziam-dai-fd9e.vercel.app/move.html` in Chrome on her
  iPhone. If the new site shows a conflict for 的地得分篮子, it was
  already played there: tick it to use the old progress (the new
  site's version is backed up first), or leave it unticked to keep the
  new one.
- 故事排排队 and 句子长大了 may be on preview addresses too, if she played
  them from preview links. Not checked yet.

### Phase 5: soft retirement (after every device is moved, and the 的地得 preview is moved or given up)

- The old writing pages show "已经搬到新网站" with a link for everyone,
  not only on moved devices. The game code is still there.
- The move page stays, for a device that was missed.

Check: you confirm that no device is still playing on the old site.
Undo: revert the PR.

### Phase 6: remove the writing games from this repo (after ~4 weeks quiet)

- Delete the writing-game code, `api/story-partner.ts` and its packages
  (`@anthropic-ai/sdk`, `pinyin-pro`).
- Each old writing page becomes a tiny stub that keeps old bookmarks
  working:
  - if this browser has unmoved writing data, it shows the move page;
  - otherwise it redirects to the same game on the new site.
  The stubs stay for good. They're a few lines each.
- Remove `ANTHROPIC_API_KEY` from this Vercel project.

Check: e2e covers both stub paths. Undo: revert the PR. Data was never
deleted, so restoring the code brings everything back.

### Phase 7: tidy up

- README, `AUTONOMY.md` and `BACKLOG.md` here describe only the idiom
  game. The new repo gets the writing games' backlog and decision
  history.
- Close the stale PRs from September/October (#68, #70, #76, #77, #79,
  #83, #85; #90 to check first).

## Open questions (needed before Phase 1)

1. ~~Name of the new repo~~: `xiaozuojia` (2026-12-16).
2. ~~Which devices and browsers~~: only Chrome on one iPhone
   (2026-12-16).
3. OK to **freeze writing-game work in this repo** from Phase 1 until
   the move is done?
