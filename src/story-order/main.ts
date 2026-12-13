/**
 * 故事排排队: 团团 dropped his comic strip and the panels got mixed up.
 * The child taps the loose panels into the numbered slots, then 检查
 * marks every neighbouring pair ✓ or ✗ and 团团 reads a wrong pair in
 * her order. Rules live in order.ts / play.ts; this file is the DOM.
 *
 * `?story=<id>` opens one story directly.
 */

import { $, readPinyinPref, ruby, savePinyinPref, speak, speakButton } from "../story-builder/ui";
import { stampFor, wrongLine, type Stamp } from "./order";
import {
  canCheck,
  check,
  firstWrongPair,
  isLocked,
  newPlay,
  place,
  rightCount,
  solved,
  tapSlot,
  type PlayState,
} from "./play";
import { getStory, stories, type OrderStory } from "./stories";

let state: PlayState | null = null;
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
  state = newPlay(story, { previous: lastShuffle.get(story.id) });
  lastShuffle.set(story.id, state.shuffle);
  $("story-title").textContent = story.title;
  $("end").hidden = true;
  $("play-actions").hidden = false;
  $("tray-wrap").hidden = false;
  const intro = `${story.intro ?? ""}第一格我放好了，后面的帮我排一排！`;
  say(intro);
  render();
  show("play");
}

// ---- rendering ----
function panelEl(state: PlayState, panel: number, where: "slot" | "tray", slot = -1): HTMLElement {
  const p = state.story.panels[panel];
  const el = document.createElement("div");
  el.className = "panel";
  el.dataset.panel = String(panel);
  const locked = where === "slot" && isLocked(state, slot);
  if (locked) el.classList.add("locked");

  const main = document.createElement("button");
  main.type = "button";
  main.className = "panel-main";
  const pic = document.createElement("span");
  pic.className = "panel-pic";
  pic.setAttribute("aria-hidden", "true");
  pic.textContent = p.picture;
  main.append(pic, ruby(p.text, "panel-text"));
  if (locked) {
    main.disabled = true;
    main.setAttribute("aria-label", `第一格（放好了）：${p.text}`);
  } else if (where === "tray") {
    main.setAttribute("aria-label", `放进去：${p.text}`);
    main.addEventListener("click", () => update(place(state, panel)));
  } else {
    main.setAttribute("aria-label", `拿回来：${p.text}`);
    main.addEventListener("click", () => update(tapSlot(state, slot)));
  }
  el.append(main, speakButton(p.text));
  return el;
}

function gapEl(state: PlayState, i: number): HTMLElement {
  const g = document.createElement("li");
  g.className = "gap";
  g.setAttribute("aria-hidden", "true");
  const mark = state.gaps?.[i];
  if (mark === "right" || mark === "wrong") {
    g.classList.add(mark);
    const s = document.createElement("span");
    s.textContent = mark === "right" ? "✓" : "✗";
    g.append(s);
  }
  return g;
}

function render(): void {
  const s = state;
  if (!s) return;
  const strip = $("strip");
  strip.replaceChildren();
  s.slots.forEach((panel, slot) => {
    if (slot > 0) strip.append(gapEl(s, slot - 1));
    const li = document.createElement("li");
    li.className = "slot";
    li.dataset.slot = String(slot);
    const num = document.createElement("span");
    num.className = "slot-num";
    num.textContent = String(slot + 1);
    li.append(num);
    if (panel === null) {
      const box = document.createElement("button");
      box.type = "button";
      box.className = "slot-box";
      if (s.target === slot) box.classList.add("target");
      box.textContent = s.target === slot ? "放这里" : "";
      box.setAttribute("aria-label", `第 ${slot + 1} 格，空的`);
      box.addEventListener("click", () => update(tapSlot(s, slot)));
      li.append(box);
    } else {
      li.append(panelEl(s, panel, "slot", slot));
    }
    strip.append(li);
  });

  const tray = $("tray");
  tray.replaceChildren(...s.tray.map((p) => panelEl(s, p, "tray")));
  $("tray-hint").hidden = s.tray.length === 0;
  ($("btn-check") as HTMLButtonElement).disabled = !canCheck(s);
  $("check-count").textContent = s.checks > 0 ? `检查了 ${s.checks} 次` : "";
}

function update(next: PlayState): void {
  if (next === state) return;
  state = next;
  render();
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
  if (!state || !canCheck(state)) return;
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
  const stamp = stampFor(s.checks);
  const el = $("stamp");
  el.className = `stamp ${STAMP_CLASS[stamp]}`;
  el.textContent = stamp;
  $("end-line").textContent = STAMP_LINE[stamp];
  $("end").hidden = false;
  $("play-actions").hidden = true;
  $("tray-wrap").hidden = true;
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

  const direct = storyFromUrl();
  if (direct) {
    storyIndex = stories.indexOf(direct);
    start(direct);
  } else goHome();
}

init();
