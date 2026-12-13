/**
 * 故事排排队: 团团 dropped his comic strip and the panels got mixed up.
 * A round is two 组句 warm-up sentences (drag the word chunks into
 * order), then a story strip (drag the panels into order). Either way,
 * tapping two pieces swaps them, and 检查 marks every neighbouring pair
 * ✓ or ✗. Rules live in order.ts / play.ts / session.ts, dragging in
 * drag.ts; this file is the DOM.
 *
 * `?story=<id>` opens one story directly, without the warm-up.
 */

import { $, readPinyinPref, ruby, savePinyinPref, speak, speakButton } from "../story-builder/ui";
import { enableDrag } from "./drag";
import { chunkSentenceText, stampFor, wrongLine, type GapState, type Stamp } from "./order";
import {
  check,
  checkChunks,
  chunksSolved,
  firstWrongPair,
  move,
  moveChunk,
  newChunkPlay,
  newPlay,
  rightCount,
  solved,
  tap,
  tapChunk,
  type ChunkPlay,
  type PlayState,
} from "./play";
import {
  MAX_STARS,
  compareLine,
  levelSummary,
  loadProgress,
  saveProgress,
  withRound,
  withStory,
  withWarmup,
  type RoundRecord,
} from "./progress";
import {
  LEVEL_NAMES,
  WARMUPS,
  levelCounts,
  pickStory,
  pickWarmups,
  readLevel,
  saveLevel,
} from "./session";
import {
  PANELS_PER_LEVEL,
  ROLE_LABELS,
  acceptedOrders,
  getStory,
  panelLine,
  type ChunkSentence,
  type Level,
  type OrderStory,
} from "./stories";

let level: Level = readLevel();
let progress = loadProgress();
let warmups: ChunkSentence[] = [];
let warmIndex = 0;
/** Warm-ups this round right on the first 检查. */
let warmupsFirstTry = 0;
let chunkPlay: ChunkPlay | null = null;
let chunkDone = false;
let state: PlayState | null = null;
/** True once the strip is right: no more moving. */
let finished = false;
/** Last shuffle of each story this visit, so a replay starts differently. */
const lastShuffle = new Map<string, number[]>();
let lastStoryId: string | undefined;
let recentWarmups: string[] = [];

// ---- pinyin toggle ----
let showPinyin = readPinyinPref();
function applyPinyin(): void {
  document.body.classList.toggle("no-pinyin", !showPinyin);
  $("btn-pinyin").setAttribute("aria-pressed", String(showPinyin));
}

// ---- views ----
type View = "home" | "warmup" | "play" | "records";
function show(view: View): void {
  $("view-home").hidden = view !== "home";
  $("view-records").hidden = view !== "records";
  $("view-warmup").hidden = view !== "warmup";
  $("view-play").hidden = view !== "play";
  $("btn-home").style.visibility = view === "home" ? "hidden" : "visible";
  window.scrollTo({ top: 0 });
}

/** The round's steps at the top: 热身 1 · 热身 2 · 故事. */
function renderStages(current: number): void {
  const el = $("stages");
  if (!warmups.length) {
    el.hidden = true;
    return;
  }
  const names = [...warmups.map((_, i) => `热身 ${i + 1}`), "故事"];
  el.replaceChildren(
    ...names.map((n, i) => {
      const li = document.createElement("li");
      li.textContent = (i < current ? "✓ " : "") + n;
      if (i === current) li.className = "now";
      else if (i < current) li.className = "done";
      return li;
    }),
  );
  el.hidden = false;
}

function renderLevelPick(): void {
  $("level-pick").replaceChildren(
    ...([1, 2, 3] as const).map((l) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "level-btn";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(l === level));
      b.dataset.level = String(l);
      b.textContent = LEVEL_NAMES[l];
      b.addEventListener("click", () => {
        level = l;
        saveLevel(l);
        renderLevelPick();
      });
      return b;
    }),
  );
  $("start-sub").textContent = `热身 ${WARMUPS} 句 · 故事 ${PANELS_PER_LEVEL[level]} 格`;
  const c = levelCounts(level, progress);
  const all = c.stories === c.storiesOf && c.sentences === c.sentencesOf;
  $("level-progress").textContent = all
    ? `${LEVEL_NAMES[level]}的故事和句子都排对过了！🎉${level < 3 ? `试试${LEVEL_NAMES[(level + 1) as Level]}吧！` : ""}`
    : `已经排对：故事 ${c.stories} / ${c.storiesOf} · 句子 ${c.sentences} / ${c.sentencesOf}`;
}

function goHome(): void {
  state = null;
  chunkPlay = null;
  warmups = [];
  $("stages").hidden = true;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  $("home-line").textContent = "糟糕！我的连环画掉在地上，顺序全乱了。先帮我排两个句子热热身，再帮我把连环画排回去，好吗？";
  renderLevelPick();
  show("home");
}

function startRound(): void {
  warmups = pickWarmups(level, { progress, recent: recentWarmups });
  recentWarmups = warmups.map((s) => s.id);
  warmIndex = 0;
  warmupsFirstTry = 0;
  startWarmup();
}

// ---- 组句 warm-up ----
function startWarmup(): void {
  const s = warmups[warmIndex];
  chunkPlay = newChunkPlay(s);
  chunkDone = false;
  $("chunk-pic").textContent = s.picture;
  $("chunks").dataset.sentence = s.id;
  $("chunk-count").textContent = `${warmIndex + 1} / ${warmups.length}`;
  $("chunk-hint").hidden = false;
  ($("btn-chunk-check") as HTMLButtonElement).hidden = false;
  $("btn-chunk-next").hidden = true;
  $("warm-line").textContent =
    warmIndex === 0 ? "先来热热身！这些词语乱了，排成一个通顺的句子吧。" : "再来一句！";
  renderStages(warmIndex);
  renderChunks();
  show("warmup");
}

function chunkEl(p: ChunkPlay, slot: number): HTMLElement {
  const i = p.slots[slot];
  const el = document.createElement("div");
  el.className = "chunk";
  if (p.selected === slot) el.classList.add("selected");
  el.dataset.slot = String(slot);
  el.dataset.chunk = String(i);
  el.tabIndex = 0;
  el.setAttribute("role", "button");
  el.setAttribute("aria-pressed", String(p.selected === slot));
  el.setAttribute("aria-label", p.sentence.chunks[i]);
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onChunkTap(slot);
    }
  });
  el.append(ruby(p.sentence.chunks[i]));
  return el;
}

function markEl(g: GapState | undefined): HTMLElement | null {
  if (g !== "right" && g !== "wrong") return null;
  const m = document.createElement("span");
  m.className = `chunk-mark ${g}`;
  m.setAttribute("aria-hidden", "true");
  m.textContent = g === "right" ? "✓" : "✗";
  return m;
}

function renderChunks(): void {
  const p = chunkPlay;
  if (!p) return;
  const box = $("chunks");
  box.replaceChildren();
  p.slots.forEach((_, slot) => {
    if (slot > 0) {
      const m = markEl(p.gaps?.[slot - 1]);
      if (m) box.append(m);
    }
    box.append(chunkEl(p, slot));
  });
  const preview = $("chunk-preview");
  const text = chunkSentenceText(p.sentence, p.slots);
  preview.replaceChildren(ruby(text), speakButton(text));
  box.classList.toggle("done", chunkDone);
}

function updateChunks(next: ChunkPlay): void {
  if (chunkDone || next === chunkPlay) return;
  chunkPlay = next;
  renderChunks();
}

function onChunkTap(slot: number): void {
  if (chunkPlay) updateChunks(tapChunk(chunkPlay, slot));
}

/** After a right answer that isn't the main one: the main one too,
 * so she always sees the time-first version. */
function alsoSay(p: ChunkPlay): string {
  const main = acceptedOrders(p.sentence)[0];
  if (p.slots.every((x, i) => x === main[i])) return "";
  const mainText = chunkSentenceText(p.sentence, main);
  const timeLast = p.sentence.roles && p.sentence.roles[p.slots[0]] !== "when";
  return timeLast ? `也可以把时间放在最前面：“${mainText}”` : `也可以说：“${mainText}”`;
}

function patternTip(s: ChunkSentence): string {
  if (!s.roles) return "";
  const order = s.roles.filter((r) => r !== "how").map((r) => ROLE_LABELS[r]);
  return `提示：先说${order[0]}，再说${order.slice(1).join("、")}。`;
}

function onChunkCheck(): void {
  if (!chunkPlay || chunkDone) return;
  chunkPlay = checkChunks(chunkPlay);
  const text = chunkSentenceText(chunkPlay.sentence, chunkPlay.slots);
  if (chunksSolved(chunkPlay)) {
    chunkDone = true;
    progress = withWarmup(progress, chunkPlay.sentence.id, chunkPlay.checks);
    if (chunkPlay.checks === 1) warmupsFirstTry++;
    saveProgress(progress);
    renderChunks();
    const also = alsoSay(chunkPlay);
    $("warm-line").textContent = `对了！⭐ “${text}”${also}`;
    speak(text + also);
    $("chunk-hint").hidden = true;
    ($("btn-chunk-check") as HTMLButtonElement).hidden = true;
    const next = $("btn-chunk-next");
    next.textContent = warmIndex + 1 < warmups.length ? "下一句 →" : "去排连环画 →";
    next.hidden = false;
    return;
  }
  renderChunks();
  const tip = patternTip(chunkPlay.sentence);
  $("warm-line").textContent = `我读一读：“${text}”……好像不太通顺，再排一排吧！${tip}`;
  speak(`${text}……好像不太通顺。${tip}`);
}

function onChunkNext(): void {
  if (warmIndex + 1 < warmups.length) {
    warmIndex++;
    startWarmup();
  } else {
    start(pickStory(level, { progress, lastId: lastStoryId }));
  }
}

// ---- the story strip ----
function say(line: string, aloud = line): void {
  $("tuan-line").textContent = line;
  speak(aloud);
}

function start(story: OrderStory): void {
  finished = false;
  lastStoryId = story.id;
  $("strip").classList.remove("done");
  state = newPlay(story, { previous: lastShuffle.get(story.id) });
  lastShuffle.set(story.id, state.shuffle);
  $("story-title").textContent = story.title;
  $("end").hidden = true;
  $("play-actions").hidden = false;
  $("strip-hint").hidden = false;
  const intro = `${story.intro ?? ""}可是图的顺序全乱了，帮我排一排！`;
  say(intro);
  renderStages(warmups.length);
  render();
  show("play");
}

const STRIP_GAP = 30;

function panelEl(s: PlayState, slot: number): HTMLElement {
  const p = s.story.panels[s.slots[slot]];
  const el = document.createElement("div");
  el.className = "panel";
  if (s.selected === slot) el.classList.add("selected");
  el.dataset.panel = String(s.slots[slot]);
  el.tabIndex = 0;
  el.setAttribute("role", "button");
  el.setAttribute("aria-pressed", String(s.selected === slot));
  el.setAttribute("aria-label", `第 ${slot + 1} 格：${panelLine(p)}`);
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onTap(slot);
    }
  });
  const pic = document.createElement("span");
  pic.className = "panel-pic";
  pic.setAttribute("aria-hidden", "true");
  pic.textContent = p.picture;
  const body = document.createElement("span");
  body.className = "panel-body";
  if (p.speaker) {
    const who = document.createElement("span");
    who.className = "panel-speaker";
    who.textContent = p.speaker;
    body.append(who);
  }
  body.append(ruby(p.text, "panel-text"));
  if (p.speaker) el.classList.add("speech");
  el.append(pic, body, speakButton(p.speaker ? `${p.speaker}说：${p.text}` : p.text));
  return el;
}

function render(): void {
  const s = state;
  if (!s) return;
  $("strip").replaceChildren(
    ...s.slots.map((_, slot) => {
      const li = document.createElement("li");
      li.className = "slot";
      li.dataset.slot = String(slot);
      const mark = slot > 0 ? s.gaps?.[slot - 1] : undefined;
      if (mark === "right" || mark === "wrong") {
        const m = document.createElement("span");
        m.className = `gap-mark ${mark}`;
        m.setAttribute("aria-hidden", "true");
        m.textContent = mark === "right" ? "✓" : "✗";
        li.append(m);
      }
      const num = document.createElement("span");
      num.className = "slot-num";
      num.textContent = String(slot + 1);
      li.append(num, panelEl(s, slot));
      return li;
    }),
  );
  $("check-count").textContent = s.checks > 0 ? `检查了 ${s.checks} 次` : "";
}

function update(next: PlayState): void {
  if (next === state) return;
  state = next;
  render();
}

function onTap(slot: number): void {
  if (state && !finished) update(tap(state, slot));
}

const STAMP_CLASS: Record<Stamp, string> = { 优: "stamp-best", 良: "stamp-good", 加油: "stamp-try" };
const STAMP_LINE: Record<Stamp, string> = {
  优: "一次就排对了！你是排序小高手！",
  良: "排对了！你找到线索了，谢谢你！",
  加油: "排好了！下次先找找时间词和关联词，会更快哦！",
};

function storyText(story: OrderStory): string {
  return story.panels.map((p) => (p.speaker ? `${p.speaker}说：${p.text}` : p.text)).join("");
}

function onCheck(): void {
  if (!state || finished) return;
  state = check(state);
  render();
  if (solved(state)) return finish(state);
  const pair = firstWrongPair(state);
  const right = rightCount(state);
  const praise = right > 0 ? `有 ${right} 个地方排对了（✓）。` : "";
  if (pair) {
    const [a, b] = pair;
    const line = wrongLine(state.story, a, b);
    const pa = panelLine(state.story.panels[a]);
    const pb = panelLine(state.story.panels[b]);
    say(`${praise}我按你的顺序读一读：“${pa}”“${pb}”……${line}`, `${pa}${pb}${line}`);
  }
}

function finish(s: PlayState): void {
  finished = true;
  $("strip").classList.add("done");
  const stamp = stampFor(s.checks);
  progress = withStory(progress, s.story.id, stamp);
  progress = withRound(progress, {
    level: s.story.level,
    warmups: warmups.length,
    warmupsFirstTry,
    storyId: s.story.id,
    stamp,
  });
  saveProgress(progress);
  showRoundScore(progress.history.at(-1)!);
  const el = $("stamp");
  el.className = `stamp ${STAMP_CLASS[stamp]}`;
  el.textContent = stamp;
  $("end-line").textContent = STAMP_LINE[stamp];
  $("end").hidden = false;
  $("play-actions").hidden = true;
  $("strip-hint").hidden = true;
  $("tuan-line").textContent = "我的连环画又完整了！我们一起从头读一遍吧。";
  renderStages(warmups.length + 1);
  playStrip(s.story);
}

function starsText(n: number): string {
  return "⭐".repeat(n) + "☆".repeat(Math.max(0, MAX_STARS - n));
}

/** Stars for the round just finished (only for a round with warm-ups). */
function showRoundScore(r: RoundRecord): void {
  const box = $("round-score");
  box.hidden = r.warmups === 0;
  if (box.hidden) return;
  $("round-stars").textContent = starsText(r.stars);
  $("round-stars").setAttribute("aria-label", `${r.stars} 颗星，满分 ${MAX_STARS} 颗`);
  $("round-detail").textContent = `热身一次就对 ${r.warmupsFirstTry} / ${r.warmups} 句 · 故事“${r.stamp}”`;
  $("round-compare").textContent = compareLine(progress);
}

// ---- 🏆 我的纪录 ----
function dateText(at: number): string {
  const d = new Date(at);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

function showRecords(): void {
  $("record-levels").replaceChildren(
    ...([1, 2, 3] as const).map((l) => {
      const sum = levelSummary(progress, l);
      const li = document.createElement("li");
      const name = document.createElement("strong");
      name.textContent = LEVEL_NAMES[l];
      const text = document.createElement("span");
      text.textContent = sum.rounds
        ? `玩了 ${sum.rounds} 轮 · 最多 ${sum.bestStars} ⭐ · 得“优” ${sum.best} 次`
        : "还没玩过";
      li.append(name, text);
      return li;
    }),
  );
  const recent = progress.history.filter((r) => r.warmups > 0).slice(-10).reverse();
  $("record-list").replaceChildren(
    ...recent.map((r) => {
      const li = document.createElement("li");
      const title = getStory(r.storyId)?.title ?? "";
      li.textContent = `${dateText(r.at)} · ${LEVEL_NAMES[r.level]} · ${starsText(r.stars)} · ${title}“${r.stamp}”`;
      return li;
    }),
  );
  $("record-empty").hidden = recent.length > 0;
  show("records");
}

/** The strip "plays": each panel lights up in turn while 团团 reads. */
function playStrip(story: OrderStory): void {
  speak(storyText(story));
  const slots = [...document.querySelectorAll<HTMLElement>("#strip .slot")];
  slots.forEach((li, i) => {
    li.classList.remove("playing");
    setTimeout(() => li.classList.add("playing"), i * 700);
  });
}

// ---- wiring ----
function init(): void {
  applyPinyin();
  $("btn-pinyin").addEventListener("click", () => {
    showPinyin = !showPinyin;
    savePinyinPref(showPinyin);
    applyPinyin();
  });
  $("btn-home").addEventListener("click", goHome);
  $("btn-end-home").addEventListener("click", goHome);
  $("btn-start").addEventListener("click", startRound);
  $("btn-records").addEventListener("click", showRecords);
  $("btn-next").addEventListener("click", startRound);
  $("btn-check").addEventListener("click", onCheck);
  $("btn-chunk-check").addEventListener("click", onChunkCheck);
  $("btn-chunk-next").addEventListener("click", onChunkNext);
  $("btn-read").addEventListener("click", () => state && playStrip(state.story));
  enableDrag($("strip"), {
    items: () => [...$("strip").querySelectorAll<HTMLElement>(":scope > .slot")],
    gap: STRIP_GAP,
    onMove: (from, to) => {
      if (state && !finished) update(move(state, from, to));
    },
    onTap,
  });
  enableDrag($("chunks"), {
    axis: "xy",
    items: () => [...$("chunks").querySelectorAll<HTMLElement>(":scope > .chunk")],
    gap: 0,
    onMove: (from, to) => {
      if (chunkPlay) updateChunks(moveChunk(chunkPlay, from, to));
    },
    onTap: onChunkTap,
  });

  const id = new URLSearchParams(location.search).get("story");
  const direct = id ? getStory(id) : undefined;
  if (direct) {
    level = direct.level;
    warmups = [];
    start(direct);
  } else goHome();
}

init();
