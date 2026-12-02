import { isTestMode } from "../story-builder/library";
import { $, readPinyinPref, savePinyinPref, speak, speakButton } from "../story-builder/ui";
import { answer, current, isDone, newBasket, nextHint, type BasketState } from "./basket";
import { DES, NOTES, type De, type Level, type Note } from "./content";
import {
  basketOpenLine,
  comboLine,
  foundLine,
  homeLine,
  noteOpenLine,
  noteStampLine,
  praise,
  reportLine,
  rightTapLine,
  wrongLine,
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
import { cellPinyin, speechText, type Parsed } from "./parse";
import { loadProgress, saveProgress, withStamp, type Progress } from "./progress";
import { BASKET, PICTURE, hintFor, whyLine } from "./rules";
import {
  ESSAY_AFTER,
  afterRound,
  currentLevel,
  essayOpen,
  isStarter,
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

type View = "home" | "basket" | "note" | "report";
function show(view: View): void {
  for (const v of ["home", "basket", "note", "report"] as View[]) $(`view-${v}`).hidden = v !== view;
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

// ---------- the run: ⚡ → 📝 → 🏅 ----------

/** "session": ⚡ 📝 🏅. "more": 再来一轮 ⚡ 🏅. "essay": 团团's 作文 on its own. */
interface Run {
  kind: "session" | "more" | "essay";
  level: Level;
  /** Levels open when the run started, to cheer a new one. */
  openAtStart: number;
  basket?: { state: BasketState; seconds?: number; record: boolean; level: Level };
  stamp?: Stamp;
}
let run: Run | undefined;

const STAGES: Record<Run["kind"], string[]> = { session: ["⚡", "📝", "🏅"], more: ["⚡", "🏅"], essay: [] };

function renderStrip(id: string, at: number): void {
  const strip = $(id);
  const stages = run ? STAGES[run.kind] : [];
  strip.hidden = stages.length === 0;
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
  const level = playLevel();
  $("home-line").textContent = homeLine(progress.rounds);
  $("start-sub").textContent = isStarter(progress) ? "先试四个，不计时" : `P${level} · 8 个，看你多快！`;
  $("home-level").textContent = levelLine(level);
  const best = progress.fastest[level];
  $("home-count").hidden = progress.rounds === 0;
  $("home-count").textContent = `已经分了 ${progress.rounds} 篮` + (best ? ` · 🏆 P${level} 最快 ${best} 秒` : "");
  const essayBtn = $<HTMLButtonElement>("btn-home-essay");
  const wait = Math.max(0, ESSAY_AFTER - progress.sessions);
  essayBtn.hidden = progress.rounds === 0;
  essayBtn.disabled = !essayOpen(progress);
  essayBtn.textContent = wait ? `📒 团团的作文（再玩 ${wait} 轮就打开）` : "📒 挑战团团的作文";
  show("home");
}

function levelLine(level: Level): string {
  if (queryLevel) return `现在是 P${level}（大人选的）`;
  const more = toNextLevel(progress, level);
  return more ? `现在是 P${level} · 再全对 ${more} 篮就能升到 P${level + 1}` : `现在是 P${level} · 最高级了！`;
}

function startSession(kind: "session" | "more"): void {
  run = { kind, level: playLevel(), openAtStart: unlocked(progress).length };
  startBasket();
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
  /** Showing why a wrong basket was wrong; waits for 知道了. */
  explaining?: De;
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
  basket = { s: newBasket(phrases), level: r.level, timed: !starter, rights: 0 };
  $("basket-line").textContent = basketOpenLine(starter, basket.timed);
  const best = progress.fastest[r.level];
  $("basket-best").textContent = basket.timed && best ? `🏆 ${best} 秒` : "";
  renderStrip("stage-strip", 0);
  renderBasket();
  show("basket");
  if (basket.timed) startClock();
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
  $("basket-count").textContent = `${Math.min(done + 1, b.s.items.length)} / ${b.s.items.length}`;
  $("combo").textContent = b.s.combo >= 2 ? `🔥 连对 ${b.s.combo}` : "";
  if (!it) return;
  const g = it.parsed.gaps[0];
  renderText($("phrase-text"), it.parsed, () =>
    b.explaining
      ? { text: b.explaining, cls: "gap-wrong" }
      : b.showing
        ? { text: b.showing, cls: "gap-right" }
        : { text: BLANK, cls: "gap-now" },
  lit.length ? lit : b.explaining ? g.cueCells : []);
  $("phrase-speak").replaceChildren(speakButton(speechText(it.parsed)));
  const pictures = b.level === 3 || b.s.hintStep >= 3;
  renderBaskets($("baskets"), (d) => onBasket(d), pictures, b.explaining !== undefined || b.showing !== undefined);
  $("btn-basket-go").hidden = b.explaining === undefined;
  $("btn-basket-hint").hidden = b.explaining !== undefined;
}

function renderBaskets(box: HTMLElement, pick: (d: De) => void, pictures: boolean, disabled: boolean, only?: De[]): void {
  box.replaceChildren(
    ...DES.filter((d) => !only || only.includes(d)).map((d) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `basket basket-${d}`;
      btn.disabled = disabled;
      btn.dataset.de = d;
      btn.setAttribute("aria-label", d);
      const pic = Object.assign(document.createElement("span"), { className: "basket-pic", textContent: PICTURE[d] });
      const ch = Object.assign(document.createElement("span"), { className: "basket-char", textContent: d });
      const label = Object.assign(document.createElement("small"), { className: "basket-label", textContent: BASKET[d] });
      pic.hidden = label.hidden = !pictures;
      btn.append(pic, ch, label);
      btn.addEventListener("click", () => pick(d));
      return btn;
    }),
  );
}

function onBasket(d: De): void {
  const b = basket;
  if (!b || b.explaining || b.showing) return;
  const r = answer(b.s, d);
  if (!r) return;
  b.s = r.state;
  const gap = r.result.item.parsed.gaps[0];
  if (r.result.right) {
    b.rights++;
    $("basket-line").textContent = comboLine(b.s.combo) ?? praise(b.rights);
    bounce("basket-face");
    // Show the answer in the gap for a moment, on the phrase just done.
    b.showing = d;
    const doneItem = r.result.item;
    renderText($("phrase-text"), doneItem.parsed, () => ({ text: d, cls: "gap-right" }));
    renderBaskets($("baskets"), () => {}, b.level === 3, true);
    $("combo").textContent = b.s.combo >= 2 ? `🔥 连对 ${b.s.combo}` : "";
    setTimeout(() => {
      if (basket !== b) return;
      b.showing = undefined;
      if (isDone(b.s)) endBasket();
      else renderBasket();
    }, 450);
    return;
  }
  // Wrong: the clock stops while 团团 explains, so it never costs time.
  pauseClock();
  b.explaining = d;
  $("basket-line").textContent = wrongLine(r.result.item.phrase, gap, d);
  // Render the phrase that was wrong (it has gone to the back of the line).
  renderText($("phrase-text"), r.result.item.parsed, () => ({ text: d, cls: "gap-wrong" }), gap.cueCells);
  renderBaskets($("baskets"), () => {}, b.level === 3, true);
  $("combo").textContent = "";
  $("btn-basket-go").hidden = false;
  $("btn-basket-hint").hidden = true;
}

function onBasketGo(): void {
  const b = basket;
  if (!b || !b.explaining) return;
  b.explaining = undefined;
  $("basket-line").textContent = "这一个等一下还会回来哦！";
  if (b.timed) resumeClock();
  renderBasket();
}

function onBasketHint(): void {
  const b = basket;
  if (!b || b.explaining || b.showing) return;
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
  const seconds = b.timed ? elapsed() : undefined;
  stopClock();
  const out = afterRound(progress, b.level, b.s, seconds);
  progress = out.progress;
  save();
  run!.basket = { state: b.s, seconds: seconds === undefined ? undefined : roundSeconds(seconds), record: out.record, level: b.level };
  if (out.record) toast(`🏆 新纪录！${roundSeconds(seconds!)} 秒！`);
  basket = undefined;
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
    renderBaskets($("note-baskets"), onFill, pl.p.note.level === 3, pl.done);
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
  if (fixing !== undefined) renderBaskets($("note-baskets"), (d) => onFix(fixing, d), pl.p.note.level === 3, false);
}

function onFill(d: De): void {
  const pl = note;
  if (!pl?.fill || pl.done) return;
  const gap = pl.p.parsed.gaps[pl.fill.filled];
  const r = fill(pl.p, pl.fill, d);
  if (!r) return;
  pl.fill = r.state;
  if (r.right) {
    bounce("note-face");
    $("note-line").textContent = praise(pl.fill.filled);
    if (fillDone(pl.p, pl.fill)) return endNote(fillStamp(pl.p, pl.fill));
    renderNote();
  } else {
    $("note-line").textContent = wrongLine(undefined, gap, d);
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
    $("note-line").textContent = `对了！${whyLine(pl.p.parsed.gaps[gap])}`;
    renderNote();
  } else {
    $("note-line").textContent = `不是「${d}」哦～${whyLine(pl.p.parsed.gaps[gap])}`;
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
  $("report-line").textContent = reportLine(b ? weakestThisRound(b.state) : undefined);
  const now = unlocked(progress);
  $("report-level").textContent =
    !queryLevel && now.length > r.openAtStart ? `🎉 升级了！现在可以玩 P${now.at(-1)} 了！` : levelLine(playLevel());
  show("report");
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
  $("btn-basket-go").addEventListener("click", onBasketGo);
  $("btn-basket-hint").addEventListener("click", onBasketHint);
  $("btn-note-hint").addEventListener("click", onNoteHint);
  $("btn-finish").addEventListener("click", onFinish);
  $("btn-end-home").addEventListener("click", renderHome);
  $("btn-end-next").addEventListener("click", showReport);
  $("btn-report-home").addEventListener("click", renderHome);
  $("btn-report-more").addEventListener("click", () => startSession("more"));
  $("btn-home-essay").addEventListener("click", () => {
    if (!essayOpen(progress)) return;
    run = { kind: "essay", level: playLevel(), openAtStart: unlocked(progress).length };
    startNote(pickNote(progress, run.level, "essay"));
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

// Tiny helper so 🔊 on the phrase isn't the only way to hear it: tapping 团团 reads it too.
$("basket-face").addEventListener("click", () => {
  const it = basket && current(basket.s);
  if (it) speak(speechText(it.parsed));
});

init();
