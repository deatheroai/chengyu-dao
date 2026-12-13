/**
 * 故事排排队: 团团 dropped his comic strip and the panels got mixed up.
 * The child drags panels up and down the strip (or taps two to swap
 * them), then 检查 marks every neighbouring pair ✓ or ✗ and 团团 reads
 * a wrong pair in her order. Rules live in order.ts / play.ts, dragging
 * in drag.ts; this file is the DOM.
 *
 * `?story=<id>` opens one story directly.
 */

import { $, readPinyinPref, ruby, savePinyinPref, speak, speakButton } from "../story-builder/ui";
import { stampFor, wrongLine, type Stamp } from "./order";
import { enableDrag } from "./drag";
import {
  check,
  firstWrongPair,
  move,
  newPlay,
  rightCount,
  solved,
  tap,
  type PlayState,
} from "./play";
import { getStory, stories, type OrderStory } from "./stories";

let state: PlayState | null = null;
/** True once the strip is right: no more moving. */
let finished = false;
/** Last shuffle of each story this visit, so a replay starts differently. */
const lastShuffle = new Map<string, number[]>();
let storyIndex = Math.floor(Math.random() * stories.length);

// ---- pinyin toggle ----
let showPinyin = readPinyinPref();
function applyPinyin(): void {
  document.body.classList.toggle("no-pinyin", !showPinyin);
  $("btn-pinyin").setAttribute("aria-pressed", String(showPinyin));
}

// ---- views ----
function show(view: "home" | "play"): void {
  $("view-home").hidden = view !== "home";
  $("view-play").hidden = view !== "play";
  $("btn-home").style.visibility = view === "home" ? "hidden" : "visible";
  window.scrollTo({ top: 0 });
}

function say(line: string, aloud = line): void {
  $("tuan-line").textContent = line;
  speak(aloud);
}

function goHome(): void {
  state = null;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  $("home-line").textContent = "糟糕！我的连环画掉在地上，顺序全乱了。你能帮我排回去吗？";
  $("start-sub").textContent = `${stories.length} 个故事，每个 4 格`;
  show("home");
}

function start(story: OrderStory): void {
  finished = false;
  $("strip").classList.remove("done");
  state = newPlay(story, { previous: lastShuffle.get(story.id) });
  lastShuffle.set(story.id, state.shuffle);
  $("story-title").textContent = story.title;
  $("end").hidden = true;
  $("play-actions").hidden = false;
  $("strip-hint").hidden = false;
  const intro = `${story.intro ?? ""}可是图的顺序全乱了，帮我排一排！`;
  say(intro);
  render();
  show("play");
}

// ---- rendering ----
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
  el.setAttribute("aria-label", `第 ${slot + 1} 格：${p.text}`);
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
  el.append(pic, ruby(p.text, "panel-text"), speakButton(p.text));
  return el;
}

function render(): void {
  const s = state;
  if (!s) return;
  const strip = $("strip");
  strip.replaceChildren(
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

// ---- 检查 ----
const STAMP_CLASS: Record<Stamp, string> = { 优: "stamp-best", 良: "stamp-good", 加油: "stamp-try" };
const STAMP_LINE: Record<Stamp, string> = {
  优: "一次就排对了！你是排序小高手！",
  良: "排对了！你找到线索了，谢谢你！",
  加油: "排好了！下次先找找时间词和连接词，会更快哦！",
};

function storyText(story: OrderStory): string {
  return story.panels.map((p) => p.text).join("");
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
    const pa = state.story.panels[a].text;
    const pb = state.story.panels[b].text;
    say(`${praise}我按你的顺序读一读：“${pa}”“${pb}”……${line}`, `${pa}${pb}${line}`);
  }
}

function finish(s: PlayState): void {
  finished = true;
  $("strip").classList.add("done");
  const stamp = stampFor(s.checks);
  const el = $("stamp");
  el.className = `stamp ${STAMP_CLASS[stamp]}`;
  el.textContent = stamp;
  $("end-line").textContent = STAMP_LINE[stamp];
  $("end").hidden = false;
  $("play-actions").hidden = true;
  $("strip-hint").hidden = true;
  $("tuan-line").textContent = "我的连环画又完整了！我们一起从头读一遍吧。";
  playStrip(s.story);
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
function storyFromUrl(): OrderStory | undefined {
  const id = new URLSearchParams(location.search).get("story");
  return id ? getStory(id) : undefined;
}

function nextStory(): OrderStory {
  storyIndex = (storyIndex + 1) % stories.length;
  return stories[storyIndex];
}

function init(): void {
  applyPinyin();
  $("btn-pinyin").addEventListener("click", () => {
    showPinyin = !showPinyin;
    savePinyinPref(showPinyin);
    applyPinyin();
  });
  $("btn-home").addEventListener("click", goHome);
  $("btn-end-home").addEventListener("click", goHome);
  $("btn-start").addEventListener("click", () => start(stories[storyIndex]));
  $("btn-next").addEventListener("click", () => start(nextStory()));
  $("btn-check").addEventListener("click", onCheck);
  $("btn-read").addEventListener("click", () => state && playStrip(state.story));
  enableDrag($("strip"), {
    items: () => [...$("strip").querySelectorAll<HTMLElement>(":scope > .slot")],
    gap: STRIP_GAP,
    onMove: (from, to) => {
      if (state && !finished) update(move(state, from, to));
    },
    onTap,
  });

  const direct = storyFromUrl();
  if (direct) {
    storyIndex = stories.indexOf(direct);
    start(direct);
  } else goHome();
}

init();
