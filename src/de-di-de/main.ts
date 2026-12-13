import { isTestMode } from "../story-builder/library";
import { $, readPinyinPref, savePinyinPref, speak, speakButton } from "../story-builder/ui";
import { answer, current, isDone, newBasket, nextHint, type BasketItem, type BasketState } from "./basket";
import { DES, LEVELS, NOTES, PHRASES, type De, type Level, type Note, type Phrase } from "./content";
import { glyph } from "./glyph";
import { lessonDue, lessonsFor, withLesson, type Lesson, type LessonCard } from "./lesson";
import {
  basketOpenLine,
  comboLine,
  foundLine,
  homeLine,
  noteOpenLine,
  noteStampLine,
  oopsLine,
  practiceLine,
  praise,
  reportLine,
  rightTapLine,
} from "./lines";
import {
  INK,
  checkStamp,
  fill,
  fillDone,
  fillHint,
  fillStamp,
  finish,
  fix,
  missed,
  newCheck,
  newFill,
  parseNote,
  tap,
  type CheckState,
  type FillState,
  type ParsedNote,
  type Stamp,
} from "./note";
import { cellPinyin, correctText, parse, speechText, type Parsed } from "./parse";
import { loadProgress, saveProgress, withStamp, type Progress } from "./progress";
import { BASKET, MNEMONIC, PART, PICTURE, explain, hintFor, whyLine } from "./rules";
import { bestFirstTry, compareLine, dayLabel, roundsAt, timedAt } from "./records";
import {
  ESSAY_AFTER,
  afterRound,
  currentLevel,
  essayOpen,
  isStarter,
  kindsFor,
  levelFromQuery,
  pickNote,
  planRound,
  reportRows,
  roundSeconds,
  toNextLevel,
  unlocked,
  weakestThisRound,
} from "./session";

// ---------- pinyin + views ----------

let showPinyin = readPinyinPref();
function applyPinyin(): void {
  document.body.classList.toggle("no-pinyin", !showPinyin);
  $("btn-pinyin").setAttribute("aria-pressed", String(showPinyin));
}

type View = "home" | "basket" | "note" | "report" | "lesson" | "records";
function show(view: View): void {
  for (const v of ["home", "basket", "note", "report", "lesson", "records"] as View[]) $(`view-${v}`).hidden = v !== view;
  $("btn-home").style.visibility = view === "home" ? "hidden" : "visible";
  window.scrollTo({ top: 0 });
}

let progress: Progress = loadProgress();
const save = () => saveProgress(progress);

let toastTimer: ReturnType<typeof setTimeout> | undefined;
function toast(text: string): void {
  const t = $("toast");
  t.textContent = text;
  t.hidden = false;
  t.classList.remove("in");
  void t.offsetWidth;
  t.classList.add("in");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2600);
}

function bounce(face: string): void {
  const f = $(face);
  f.classList.remove("bounce");
  void f.offsetWidth;
  f.classList.add("bounce");
}

// ---------- the run: (📖) ⚡ → 📝 → 🏅 ----------

/** "session": ⚡ 📝 🏅. "more": 再来一轮 ⚡ 🏅. "essay": 团团's 作文 on its own. */
interface Run {
  kind: "session" | "more" | "essay";
  level: Level;
  /** Levels open when the run started, to cheer a new one. */
  openAtStart: number;
  basket?: { state: BasketState; seconds?: number; record: boolean; level: Level; fastestBefore?: number };
  stamp?: Stamp;
}
let run: Run | undefined;

const STAGES: Record<Run["kind"], string[]> = { session: ["⚡", "📝", "🏅"], more: ["⚡", "🏅"], essay: [] };

function renderStrip(id: string, at: number): void {
  const strip = $(id);
  const stages = run ? STAGES[run.kind] : [];
  strip.hidden = stages.length === 0 || at < 0;
  strip.replaceChildren(
    ...stages.map((icon, i) => Object.assign(document.createElement("li"), { textContent: icon, className: i < at ? "done" : i === at ? "now" : "" })),
  );
}

/** A grown-up's ?level=4, if it's set. */
const queryLevel = levelFromQuery(location.search);
const playLevel = (): Level => queryLevel ?? currentLevel(progress);

// ---------- home ----------

function renderHome(): void {
  stopClock();
  run = undefined;
  basket = undefined;
  note = undefined;
  lesson = undefined;
  const level = playLevel();
  $("home-line").textContent = homeLine(progress.rounds);
  $("start-sub").textContent = isStarter(progress) ? "先学三个篮子，再试四个" : `P${level} · 8 个，看你多快！`;
  $("home-level").textContent = levelLine(level);
  renderRuleStrip();
  const best = progress.fastest[level];
  $("home-count").hidden = progress.rounds === 0;
  $("home-count").textContent = `已经分了 ${progress.rounds} 篮` + (best ? ` · 🏆 P${level} 最快 ${best} 秒` : "");
  $("btn-home-records").hidden = progress.rounds === 0;
  const essayBtn = $<HTMLButtonElement>("btn-home-essay");
  const wait = Math.max(0, ESSAY_AFTER - progress.sessions);
  essayBtn.hidden = progress.rounds === 0;
  essayBtn.disabled = !essayOpen(progress);
  essayBtn.textContent = wait ? `📒 团团的作文（再玩 ${wait} 轮就打开）` : "📒 挑战团团的作文";
  show("home");
}

/** 的 🥄 + 东西 · 地 🏃 + 动作 · 动作 + 得 🏁, each character with its part lit. */
function renderRuleStrip(): void {
  $("rule-strip").replaceChildren(
    ...DES.map((d) => {
      const span = Object.assign(document.createElement("span"), { className: `rule-${d}` });
      const word = (t: string) => document.createTextNode(t);
      if (d === "得") span.append(word("动作 + "), glyph(d, 1.4), word(` ${PICTURE[d]}`));
      else span.append(glyph(d, 1.4), word(` ${PICTURE[d]} ${BASKET[d]}`));
      return span;
    }),
  );
}

function levelLine(level: Level): string {
  if (queryLevel) return `现在是 P${level}（大人选的）`;
  const more = toNextLevel(progress, level);
  return more ? `现在是 P${level} · 再全对 ${more} 篮就能升到 P${level + 1}` : `现在是 P${level} · 最高级了！`;
}

function startSession(kind: "session" | "more"): void {
  run = { kind, level: playLevel(), openAtStart: unlocked(progress).length };
  const due = lessonDue(progress, run.level, kindsFor(progress, run.level));
  if (due) startLesson([due], "session");
  else startBasket();
}

// ---------- 📖 the lesson before a level ----------

interface LessonPlay {
  lessons: Lesson[];
  cards: LessonCard[];
  at: number;
  /** "session": then practice and the round. "home": replayed from home. */
  then: "session" | "home";
}
let lesson: LessonPlay | undefined;

function startLesson(lessons: Lesson[], then: LessonPlay["then"]): void {
  lesson = { lessons, cards: lessons.flatMap((l) => l.cards), at: 0, then };
  renderLesson();
  show("lesson");
}

function renderLesson(): void {
  const l = lesson!;
  const card = l.cards[l.at];
  const level = l.lessons[0].level;
  $("lesson-step").textContent = `📖 P${level} 的三个篮子 · ${l.at + 1} / ${l.cards.length}`;
  $("lesson-line").textContent =
    l.at === 0 ? (l.then === "home" ? "我们再看一遍，记住每个字身上的小秘密！" : `开始 P${level} 以前，先认识篮子！每个字身上都有一个小秘密。`) : "看看这一个！";
  $("lesson-glyph").replaceChildren(glyph(card.de, undefined, `${card.de}，${PART[card.de]}`));
  $("lesson-card").className = `lesson-card lesson-${card.de}`;
  $("lesson-title").textContent = card.title ?? `${PICTURE[card.de]} ${MNEMONIC[card.de]}`;
  $("lesson-rule").textContent = card.line ?? "";
  $("lesson-rule").hidden = !card.line;
  $("lesson-examples").replaceChildren(
    ...card.examples.map((t) => {
      const li = document.createElement("li");
      const p = parse(t);
      const box = document.createElement("span");
      renderText(box, p, () => ({ text: p.gaps[0].answer, cls: `gap-right gap-${p.gaps[0].answer}` }), p.gaps[0].cueCells);
      const tag = Object.assign(document.createElement("small"), { className: "lesson-tag", textContent: explain(p.gaps[0]).tag });
      li.append(box, tag);
      return li;
    }),
  );
  $("lesson-speak").replaceChildren(speakButton(`${card.de}。${card.examples.map((t) => correctText(parse(t))).join("。")}`));
  $("btn-lesson-next").textContent = l.at < l.cards.length - 1 ? "下一个 →" : "我记住了，试一试！";
}

function onLessonNext(): void {
  const l = lesson;
  if (!l) return;
  if (l.at < l.cards.length - 1) {
    l.at++;
    return renderLesson();
  }
  for (const x of l.lessons) progress = withLesson(progress, x.id);
  save();
  lesson = undefined;
  // The very first round is already short, untimed and guided: it is the practice.
  if (l.then === "session" && isStarter(progress)) return startBasket();
  const texts = l.lessons.flatMap((x) => x.practice).slice(0, 3);
  startPractice(texts.map((t) => PHRASES.find((p) => p.text === t)!), l.then);
}

function replayLesson(): void {
  const level = playLevel();
  run = undefined;
  startLesson(lessonsFor(level, kindsFor(progress, level)), "home");
}

// ---------- the ⚡ clock (paused while a wrong answer is explained: no time penalty) ----------

let clockTimer: ReturnType<typeof setInterval> | undefined;
let clockRun = 0;
let clockFrom: number | undefined;
const elapsed = () => (clockRun + (clockFrom !== undefined ? performance.now() - clockFrom : 0)) / 1000;

function startClock(): void {
  stopClock();
  clockRun = 0;
  resumeClock();
  clockTimer = setInterval(drawClock, 100);
}
function pauseClock(): void {
  if (clockFrom !== undefined) clockRun += performance.now() - clockFrom;
  clockFrom = undefined;
}
function resumeClock(): void {
  if (clockFrom === undefined) clockFrom = performance.now();
}
function stopClock(): void {
  pauseClock();
  clearInterval(clockTimer);
  clockTimer = undefined;
}
function drawClock(): void {
  $("basket-clock").textContent = basket?.timed ? `⏱️ ${elapsed().toFixed(1)} 秒` : "";
}

// ---------- ⚡ 分篮子 ----------

interface Basket {
  s: BasketState;
  level: Level;
  timed: boolean;
  /** Pictures on and the deciding word glowing before she answers (lesson practice, the starter). */
  guided: boolean;
  /** Lesson practice: not counted anywhere; `then` says what comes after. */
  practice?: LessonPlay["then"];
  /** A wrong basket: the right one, which she now taps herself. */
  fixing?: { item: BasketItem; picked: De };
  /** Right answers so far, for the praise. */
  rights: number;
  /** Just answered right: the gap shows the answer for a moment. */
  showing?: De;
}
let basket: Basket | undefined;

function startBasket(): void {
  const r = run!;
  const starter = isStarter(progress);
  const phrases = planRound(progress, r.level, `${progress.rounds}:${Date.now()}`);
  basket = { s: newBasket(phrases), level: r.level, timed: !starter, guided: starter, rights: 0 };
  $("basket-line").textContent = basketOpenLine(starter, basket.timed);
  const best = progress.fastest[r.level];
  $("basket-best").textContent = basket.timed && best ? `🏆 ${best} 秒` : "";
  renderStrip("stage-strip", 0);
  renderBasket();
  show("basket");
  if (basket.timed) startClock();
  drawClock();
}

function startPractice(phrases: Phrase[], then: LessonPlay["then"]): void {
  stopClock();
  const level = phrases[0]?.level ?? playLevel();
  basket = { s: newBasket(phrases), level, timed: false, guided: true, practice: then, rights: 0 };
  $("basket-line").textContent = practiceLine;
  $("basket-best").textContent = "";
  renderStrip("stage-strip", -1);
  renderBasket();
  show("basket");
  drawClock();
}

/** The phrase or note text: each gap a box with "de" over it. */
function renderText(
  box: HTMLElement,
  parsed: Parsed,
  gapView: (gap: number) => { text: string; cls: string; tap?: () => void },
  lit: number[] = [],
): void {
  const py = cellPinyin(parsed);
  box.replaceChildren(
    ...parsed.cells.map((c, i) => {
      if (c.gap === undefined) {
        if (!py[i]) return Object.assign(document.createElement("span"), { className: "cell-punct", textContent: c.char });
        const span = document.createElement("span");
        span.className = "plain" + (lit.includes(i) ? " lit" : "");
        span.append(rubyOf(c.char, py[i]));
        return span;
      }
      const v = gapView(c.gap);
      const el = v.tap ? Object.assign(document.createElement("button"), { type: "button" }) : document.createElement("span");
      el.className = `gap ${v.cls}`;
      el.append(rubyOf(v.text, "de"));
      if (v.tap) el.addEventListener("click", v.tap);
      return el;
    }),
  );
}

function rubyOf(char: string, py: string): HTMLElement {
  const r = document.createElement("ruby");
  r.append(char);
  const rt = document.createElement("rt");
  rt.textContent = py;
  r.append(rt);
  return r;
}

const BLANK = "　";

function renderBasket(lit: number[] = []): void {
  const b = basket!;
  const it = current(b.s);
  const done = b.s.items.length - b.s.queue.length;
  $("basket-count").textContent = `${b.practice ? "练习 " : ""}${Math.min(done + 1, b.s.items.length)} / ${b.s.items.length}`;
  $("combo").textContent = b.s.combo >= 2 ? `🔥 连对 ${b.s.combo}` : "";
  $("why").hidden = true;
  if (!it) return;
  const cue = b.guided ? it.parsed.gaps[0].cueCells : [];
  renderText($("phrase-text"), it.parsed, () => ({ text: BLANK, cls: "gap-now" }), lit.length ? lit : cue);
  $("phrase-speak").replaceChildren(speakButton(speechText(it.parsed)));
  renderBaskets($("baskets"), onBasket, { pictures: showPictures(b), disabled: false });
  $("btn-basket-hint").hidden = false;
}

const showPictures = (b: Basket): boolean => b.guided || b.level === 3 || b.s.hintStep >= 3;

/** The three baskets: each character drawn with its part lit (勺 土 彳). */
function renderBaskets(box: HTMLElement, pick: (d: De) => void, opts: { pictures: boolean; disabled: boolean; only?: De }): void {
  box.replaceChildren(
    ...DES.map((d) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `basket basket-${d}` + (opts.only === d ? " basket-glow" : "");
      btn.disabled = opts.disabled || (opts.only !== undefined && opts.only !== d);
      btn.dataset.de = d;
      btn.setAttribute("aria-label", d);
      const pic = Object.assign(document.createElement("span"), { className: "basket-pic", textContent: PICTURE[d] });
      const ch = Object.assign(document.createElement("span"), { className: "basket-char" });
      ch.append(glyph(d));
      const label = Object.assign(document.createElement("small"), { className: "basket-label", textContent: BASKET[d] });
      pic.hidden = label.hidden = !opts.pictures;
      btn.append(pic, ch, label);
      btn.addEventListener("click", () => pick(d));
      return btn;
    }),
  );
}

function onBasket(d: De): void {
  const b = basket;
  if (!b || b.showing) return;
  if (b.fixing) return onBasketFix(d);
  const r = answer(b.s, d);
  if (!r) return;
  b.s = r.state;
  if (r.result.right) return showRight(b, r.result.item, comboLine(b.s.combo) ?? praise(++b.rights));
  // Wrong: the clock stops; the same short card every time; then she taps the right one herself.
  pauseClock();
  b.fixing = { item: r.result.item, picked: d };
  const gap = r.result.item.parsed.gaps[0];
  $("basket-line").textContent = oopsLine(r.result.item.phrase, d);
  renderText($("phrase-text"), r.result.item.parsed, () => ({ text: d, cls: "gap-wrong" }), gap.cueCells);
  const e = explain(gap);
  $("why-glyph").replaceChildren(glyph(gap.answer));
  $("why-cue").textContent = `「${e.cue}」`;
  $("why-tag").textContent = e.tag;
  $("why-rule").textContent = e.rule;
  $("why").className = `why-card why-${gap.answer}`;
  $("why").hidden = false;
  renderBaskets($("baskets"), onBasket, { pictures: true, disabled: false, only: gap.answer });
  $("combo").textContent = "";
  $("btn-basket-hint").hidden = true;
}

function onBasketFix(d: De): void {
  const b = basket!;
  const f = b.fixing!;
  if (d !== f.item.parsed.gaps[0].answer) return;
  b.fixing = undefined;
  if (b.timed) resumeClock();
  $("why").hidden = true;
  showRight(b, f.item, `对！${f.item.parsed.gaps[0].answer === "的" ? "白勺「的」" : f.item.parsed.gaps[0].answer === "地" ? "土也「地」" : "双人「得」"}，等一下它还会回来哦！`);
}

/** Shows the answer in the gap for a moment, then the next phrase (or the end). */
function showRight(b: Basket, item: BasketItem, line: string): void {
  $("basket-line").textContent = line;
  bounce("basket-face");
  const d = item.parsed.gaps[0].answer;
  b.showing = d;
  renderText($("phrase-text"), item.parsed, () => ({ text: d, cls: `gap-right gap-${d}` }), item.parsed.gaps[0].cueCells);
  renderBaskets($("baskets"), () => {}, { pictures: showPictures(b), disabled: true });
  $("combo").textContent = b.s.combo >= 2 ? `🔥 连对 ${b.s.combo}` : "";
  setTimeout(() => {
    if (basket !== b) return;
    b.showing = undefined;
    if (isDone(b.s)) endBasket();
    else renderBasket();
  }, b.guided ? 900 : 450);
}

function onBasketHint(): void {
  const b = basket;
  if (!b || b.fixing || b.showing) return;
  const h = nextHint(b.s);
  const it = current(b.s);
  if (!h || !it) return;
  b.s = h.state;
  const hint = hintFor(it.parsed.gaps[0], h.step);
  $("basket-line").textContent = hint.line;
  renderBasket(hint.cells);
}

function endBasket(): void {
  const b = basket!;
  basket = undefined;
  if (b.practice) {
    if (b.practice === "home") {
      toast("复习完了！🎉");
      return renderHome();
    }
    toast("练好了！现在开始 ⚡");
    return startBasket();
  }
  const seconds = b.timed ? elapsed() : undefined;
  stopClock();
  const fastestBefore = progress.fastest[b.level];
  const out = afterRound(progress, b.level, b.s, seconds);
  progress = out.progress;
  save();
  run!.basket = {
    state: b.s,
    seconds: seconds === undefined ? undefined : roundSeconds(seconds),
    record: out.record,
    level: b.level,
    fastestBefore,
  };
  if (out.record) toast(`🏆 新纪录！${roundSeconds(seconds!)} 秒！`);
  if (run!.kind === "session") startNote(pickNote(progress, run!.level, "diary"));
  else showReport();
}

// ---------- 📝 diary / 📒 essay ----------

interface NotePlay {
  p: ParsedNote;
  fill?: FillState;
  check?: CheckState;
  /** 作文: the found gap waiting for its fix. */
  fixing?: number;
  /** 作文 🔍: 1 shows the sentence, 2 the “de” itself. */
  hintStep: number;
  done: boolean;
  /** After a wrong pick, the right basket glows and is the only one to tap. */
  glow?: De;
}
let note: NotePlay | undefined;

function startNote(n: Note): void {
  const p = parseNote(n);
  note = n.kind === "essay" ? { p, check: newCheck(), hintStep: 0, done: false } : { p, fill: newFill(), hintStep: 0, done: false };
  $("note-emoji").textContent = n.emoji;
  $("note-title").textContent = n.title;
  $("note-line").textContent = noteOpenLine(n.kind);
  $("note-speak").replaceChildren(speakButton(speechText(p.parsed)));
  $("note-end").hidden = true;
  $("note-actions").hidden = false;
  $("btn-finish").hidden = n.kind !== "essay";
  renderStrip("note-strip", 1);
  renderNote();
  show("note");
}

function renderNote(lit: number[] = []): void {
  const pl = note!;
  const { parsed } = pl.p;
  if (pl.fill) {
    const f = pl.fill;
    renderText($("note-text"), parsed, (i) =>
      i < f.filled ? { text: parsed.gaps[i].answer, cls: "gap-right" } : { text: BLANK, cls: i === f.filled ? "gap-now" : "gap-later" },
    lit);
    renderBaskets($("note-baskets"), onFill, { pictures: pl.p.note.level === 3, disabled: pl.done, only: pl.glow });
    $("note-baskets").hidden = pl.done;
    $("ink").textContent = "";
    return;
  }
  const c = pl.check!;
  const missedNow = pl.done ? missed(pl.p, c) : [];
  renderText($("note-text"), parsed, (i) => {
    const g = parsed.gaps[i];
    if (c.fixed.includes(i)) return { text: g.answer, cls: "gap-fixed" };
    if (c.found.includes(i)) return { text: g.written, cls: "gap-found" };
    if (missedNow.includes(i)) return { text: g.answer, cls: "gap-missed" };
    if (c.wrongTaps.includes(i)) return { text: g.written, cls: "gap-ok" };
    const tapFn = pl.done || pl.fixing !== undefined ? undefined : () => onEssayTap(g.cell);
    return { text: g.written, cls: "gap-essay" + (lit.includes(g.cell) ? " lit" : ""), tap: tapFn };
  }, lit);
  $("ink").replaceChildren(
    ...Array.from({ length: INK }, (_, i) => Object.assign(document.createElement("span"), { className: `drop${i < c.ink ? "" : " empty"}`, textContent: "💧" })),
  );
  const fixing = pl.fixing;
  $("note-baskets").hidden = fixing === undefined;
  if (fixing !== undefined) renderBaskets($("note-baskets"), (d) => onFix(fixing, d), { pictures: pl.p.note.level === 3, disabled: false, only: pl.glow });
}

function onFill(d: De): void {
  const pl = note;
  if (!pl?.fill || pl.done) return;
  const gap = pl.p.parsed.gaps[pl.fill.filled];
  const r = fill(pl.p, pl.fill, d);
  if (!r) return;
  pl.fill = r.state;
  if (r.right) {
    pl.glow = undefined;
    bounce("note-face");
    $("note-line").textContent = praise(pl.fill.filled);
    if (fillDone(pl.p, pl.fill)) return endNote(fillStamp(pl.p, pl.fill));
    renderNote();
  } else {
    $("note-line").textContent = `差一点！${whyLine(gap)}`;
    pl.glow = gap.answer;
    renderNote(gap.cueCells);
  }
}

function onEssayTap(cell: number): void {
  const pl = note;
  if (!pl?.check || pl.done || pl.fixing !== undefined) return;
  const r = tap(pl.p, pl.check, cell);
  pl.check = r.state;
  if (r.result.kind === "found") {
    pl.fixing = r.result.gap;
    pl.hintStep = 0;
    bounce("note-face");
    $("note-line").textContent = foundLine;
  } else if (r.result.kind === "wrong") {
    $("note-line").textContent = rightTapLine(pl.check.ink);
    if (r.result.out) return endNote(checkStamp(pl.p, pl.check));
  }
  renderNote();
}

function onFix(gap: number, d: De): void {
  const pl = note;
  if (!pl?.check || pl.fixing !== gap) return;
  const r = fix(pl.p, pl.check, gap, d);
  pl.check = r.state;
  if (r.right) {
    pl.fixing = undefined;
    pl.glow = undefined;
    $("note-line").textContent = `对了！${whyLine(pl.p.parsed.gaps[gap])}`;
    renderNote();
  } else {
    $("note-line").textContent = `差一点！${whyLine(pl.p.parsed.gaps[gap])}`;
    pl.glow = pl.p.parsed.gaps[gap].answer;
    renderNote(pl.p.parsed.gaps[gap].cueCells);
  }
}

function onNoteHint(): void {
  const pl = note;
  if (!pl || pl.done) return;
  if (pl.fill) {
    const h = fillHint(pl.p, pl.fill);
    if (!h) return;
    pl.fill = h.state;
    const hint = hintFor(pl.p.parsed.gaps[h.gap], h.step);
    $("note-line").textContent = hint.line;
    renderNote(hint.cells);
    return;
  }
  if (pl.fixing !== undefined) {
    const hint = hintFor(pl.p.parsed.gaps[pl.fixing], 3);
    $("note-line").textContent = hint.line;
    return renderNote(hint.cells);
  }
  // 作文: first the sentence that still has a wrong “de”, then the “de” itself.
  const next = missed(pl.p, pl.check!)[0];
  if (next === undefined) {
    $("note-line").textContent = "错的都被你找到了！按“改好了”吧。";
    return;
  }
  pl.hintStep = Math.min(2, pl.hintStep + 1);
  const cell = pl.p.parsed.gaps[next].cell;
  $("note-line").textContent = pl.hintStep === 1 ? "这一句里有一个“de”写错了。" : "就是这个“de”！看看它旁边的词。";
  renderNote(pl.hintStep === 1 ? sentenceOf(pl.p.parsed, cell) : [cell]);
}

/** The cells of the sentence (between 。！？) holding a cell. */
function sentenceOf(parsed: Parsed, cell: number): number[] {
  const stop = (i: number) => /[。！？]/.test(parsed.cells[i]?.char ?? "");
  let a = cell;
  let b = cell;
  while (a > 0 && !stop(a - 1)) a--;
  while (b < parsed.cells.length - 1 && !stop(b)) b++;
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}

function onFinish(): void {
  const pl = note;
  if (!pl?.check || pl.done || pl.fixing !== undefined) return;
  pl.check = finish(pl.check);
  endNote(checkStamp(pl.p, pl.check));
}

function endNote(stamp: Stamp): void {
  const pl = note!;
  pl.done = true;
  pl.fixing = undefined;
  progress = withStamp(progress, pl.p.note.id, stamp);
  save();
  if (run) run.stamp = stamp;
  renderNote();
  $("note-actions").hidden = true;
  $("note-baskets").hidden = true;
  const s = $("stamp");
  s.textContent = stamp;
  s.className = `stamp ${stamp === "优" ? "stamp-best" : stamp === "良" ? "stamp-good" : "stamp-try"}`;
  $("end-line").textContent = noteStampLine(stamp, pl.p.note.kind);
  const toReport = run?.kind === "session";
  $("btn-end-next").hidden = !toReport;
  $("note-end").hidden = false;
  $("note-end").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------- 🏅 report ----------

function showReport(): void {
  const r = run!;
  progress = { ...progress, sessions: progress.sessions + 1 };
  save();
  const rows: HTMLElement[] = [];
  const row = (label: string, value: string, extra = "") => {
    const li = document.createElement("li");
    li.append(
      Object.assign(document.createElement("span"), { textContent: label }),
      Object.assign(document.createElement("span"), { textContent: value }),
      Object.assign(document.createElement("span"), { textContent: extra }),
    );
    rows.push(li);
  };
  const b = r.basket;
  if (b) {
    if (b.seconds !== undefined) {
      const best = progress.fastest[b.level];
      row("⚡ 用时", `${b.seconds} 秒`, b.record ? "🏆 新纪录！" : best ? `最快 ${best} 秒` : "");
    }
    for (const { de, tally } of reportRows(b.state)) {
      row(`${PICTURE[de]} ${de}`, `一次就对 ${tally.firstTry} / ${tally.total}`, tally.firstTry === tally.total ? "⭐" : "");
    }
  }
  if (r.stamp) row("📝 日记", r.stamp, "");
  $("report-rows").replaceChildren(...rows);
  const first = b ? b.state.items.length - b.state.missed.length : 0;
  $("report-sum").textContent = b ? `一次就分对 ${first} / ${b.state.items.length} 个` : "";
  const cmp = b && b.seconds !== undefined ? compareLine(progress, b.level, b.fastestBefore) : undefined;
  $("report-compare").hidden = !cmp;
  $("report-compare").textContent = cmp ?? "";
  $("report-line").textContent = reportLine(b ? weakestThisRound(b.state) : undefined);
  const now = unlocked(progress);
  $("report-level").textContent =
    !queryLevel && now.length > r.openAtStart ? `🎉 升级了！现在可以玩 P${now.at(-1)} 了！` : levelLine(playLevel());
  show("report");
}

// ---------- 🏆 我的纪录 ----------

function showRecords(level: Level = run?.basket?.level ?? playLevel()): void {
  const levels = LEVELS.filter((l) => unlocked(progress).includes(l) || roundsAt(progress, l).length > 0 || l === level);
  $("records-tabs").replaceChildren(
    ...levels.map((l) => {
      const t = Object.assign(document.createElement("button"), { type: "button", textContent: `P${l}`, className: "level-tab" });
      t.setAttribute("role", "tab");
      t.setAttribute("aria-selected", String(l === level));
      t.addEventListener("click", () => showRecords(l));
      return t;
    }),
  );
  const timed = timedAt(progress, level);
  const fastest = progress.fastest[level];
  const best = bestFirstTry(progress, level);
  const tile = (big: string, small: string) => {
    const d = Object.assign(document.createElement("div"), { className: "record-tile" });
    d.append(Object.assign(document.createElement("strong"), { textContent: big }), Object.assign(document.createElement("small"), { textContent: small }));
    return d;
  };
  $("record-tiles").replaceChildren(
    tile(fastest ? `${fastest} 秒` : "—", "🏆 最快"),
    tile(best ? `${best.firstTry} / ${best.size}` : "—", "⭐ 一次就对最多"),
    tile(String(roundsAt(progress, level).length), "🧺 玩了几篮"),
  );
  renderChart($("record-chart"), timed.slice(-15), fastest);
  const recent = roundsAt(progress, level).slice(-10).reverse();
  $("record-list").replaceChildren(
    ...recent.map((x) => {
      const li = document.createElement("li");
      const isBest = x.seconds !== undefined && x.seconds === fastest;
      li.className = isBest ? "is-best" : "";
      li.append(
        Object.assign(document.createElement("span"), { textContent: dayLabel(x.at) }),
        Object.assign(document.createElement("span"), { textContent: x.seconds !== undefined ? `⏱️ ${x.seconds} 秒` : "不计时" }),
        Object.assign(document.createElement("span"), { textContent: `一次就对 ${x.firstTry} / ${x.size}` }),
        Object.assign(document.createElement("span"), { textContent: isBest ? "🏆" : "" }),
      );
      return li;
    }),
  );
  $("record-empty").hidden = timed.length > 0;
  show("records");
}

const SVGNS = "http://www.w3.org/2000/svg";

/**
 * Her times at one level, oldest left: one series (no legend), a 2px
 * line, 8px dots, the fastest marked 🏆. Tap a dot to see its time; the
 * list underneath is the same data as a table.
 */
function renderChart(box: HTMLElement, rounds: { seconds: number; at: number }[], fastest: number | undefined): void {
  box.replaceChildren();
  box.hidden = rounds.length < 2;
  if (rounds.length < 2) return;
  const W = 320, H = 150, L = 34, R = 12, T = 16, B = 22;
  const ys = rounds.map((r) => r.seconds);
  const lo = Math.floor(Math.min(...ys) - 1), hi = Math.ceil(Math.max(...ys) + 1);
  const x = (i: number) => L + (i * (W - L - R)) / Math.max(1, rounds.length - 1);
  // Faster is better, so it goes up: the y axis counts down.
  const y = (s: number) => T + ((s - lo) / (hi - lo)) * (H - T - B);
  const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) => {
    const e = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    return e;
  };
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img", "aria-label": `最近 ${rounds.length} 篮的用时` });
  for (const s of [lo, hi]) {
    svg.append(el("line", { x1: L, x2: W - R, y1: y(s), y2: y(s), class: "chart-grid" }));
    const t = el("text", { x: L - 6, y: y(s) + 4, class: "chart-axis", "text-anchor": "end" });
    t.textContent = `${s}秒`;
    svg.append(t);
  }
  const cap = el("text", { x: L, y: H - 6, class: "chart-axis" });
  cap.textContent = "↑ 越高越快 · 从左到右是一篮一篮";
  svg.append(cap);
  svg.append(el("polyline", { points: rounds.map((r, i) => `${x(i)},${y(r.seconds)}`).join(" "), class: "chart-line" }));
  const tip = Object.assign(document.createElement("p"), { className: "chart-tip" });
  rounds.forEach((r, i) => {
    const best = r.seconds === fastest;
    const g = el("g", { class: "chart-dot" + (best ? " best" : ""), tabindex: 0 });
    g.append(el("circle", { cx: x(i), cy: y(r.seconds), r: 14, class: "chart-hit" }), el("circle", { cx: x(i), cy: y(r.seconds), r: 4.5 }));
    const say = () => (tip.textContent = `${dayLabel(r.at)} · ${r.seconds} 秒${best ? " 🏆 最快" : ""}`);
    g.addEventListener("click", say);
    g.addEventListener("mouseenter", say);
    g.addEventListener("focus", say);
    svg.append(g);
    if (best) {
      const t = el("text", { x: x(i), y: y(r.seconds) - 9, class: "chart-best", "text-anchor": "middle" });
      t.textContent = "🏆";
      svg.append(t);
    }
  });
  tip.textContent = "点一点圆点，看看那一篮用了几秒。";
  box.append(svg, tip);
}

// ---------- wiring ----------

function init(): void {
  applyPinyin();
  if (isTestMode()) {
    $("test-badge").hidden = false;
    document.title = `🧪 ${document.title}`;
    for (const a of document.querySelectorAll<HTMLAnchorElement>(".other-game a")) a.href += "?test";
  }
  $("btn-pinyin").addEventListener("click", () => {
    showPinyin = !showPinyin;
    savePinyinPref(showPinyin);
    applyPinyin();
  });
  $("btn-home").addEventListener("click", () => {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    renderHome();
  });
  $("btn-start").addEventListener("click", () => startSession("session"));
  $("btn-home-lesson").addEventListener("click", replayLesson);
  $("btn-home-records").addEventListener("click", () => showRecords(progress.history.at(-1)?.level ?? playLevel()));
  $("btn-lesson-next").addEventListener("click", onLessonNext);
  $("btn-basket-hint").addEventListener("click", onBasketHint);
  $("btn-note-hint").addEventListener("click", onNoteHint);
  $("btn-finish").addEventListener("click", onFinish);
  $("btn-end-home").addEventListener("click", renderHome);
  $("btn-end-next").addEventListener("click", showReport);
  $("btn-report-home").addEventListener("click", renderHome);
  $("btn-report-records").addEventListener("click", () => showRecords());
  $("btn-report-more").addEventListener("click", () => startSession("more"));
  $("btn-records-home").addEventListener("click", renderHome);
  $("btn-records-play").addEventListener("click", () => startSession("session"));
  $("btn-home-essay").addEventListener("click", () => {
    if (!essayOpen(progress)) return;
    run = { kind: "essay", level: playLevel(), openAtStart: unlocked(progress).length };
    startNote(pickNote(progress, run.level, "essay"));
  });
  // Tapping 团团 reads the phrase too.
  $("basket-face").addEventListener("click", () => {
    const it = basket && current(basket.s);
    if (it) speak(speechText(it.parsed));
  });
  // A grown-up can open one note directly: ?note=p4-hawker.
  const noteId = new URLSearchParams(location.search).get("note");
  renderHome();
  const jump = NOTES.find((n) => n.id === noteId);
  if (jump) {
    run = { kind: "essay", level: jump.level, openAtStart: unlocked(progress).length };
    startNote(jump);
  }
}

init();
