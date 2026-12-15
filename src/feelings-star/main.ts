/**
 * 心情星际巡逻队 (feelings-star.html): pick a mission, learn today's 好词
 * on animated cards (pinyin, 意思, 好句, optional English), then fly a
 * ship that catches one kind of word (feeling / food / people words) and
 * dodges the other (scenery / animal / thing words) and bombs, with power-ups.
 * Word data and pure helpers live in words.ts; pictures in pictures.ts.
 */
import "./style.css";
import { EN, MISSIONS, PY, missionBank, pickSession, rubyText, termRuby, type Mission, type MissionId, type Word } from "./words";
import { HEART_D, PICS } from "./pictures";
import { clearProgress, emptyProgress, loadProgress, markSeen, mistakesOf, recordGame, saveProgress } from "./progress";

const $ = (id: string) => document.getElementById(id)!;

type Ctx = CanvasRenderingContext2D;
type FxKind = 'shield' | 'magnet' | 'double' | 'laser' | 'slow';
type PowerKind = FxKind | 'heart' | 'nova';
interface Power { name: string; color: string; dur: number; tip: string }
type ItemType = 'feel' | 'scene' | 'bomb' | 'power' | 'coin';
/** Anything falling down the battle screen. Words use w/h; round things also use r. */
interface Item { type: ItemType; wob: number; text: string; kind?: PowerKind; w: number; h: number; r: number; x: number; y: number; vy: number; lane: number }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; heart: boolean }
interface Floater { x: number; y: number; text: string; color: string; life: number; max: number }
interface Ring { x: number; y: number; r: number; life: number; color: string; big?: boolean }
interface Battle {
  running: boolean; score: number; lives: number; shownLives?: number; maxLives: number; time: number;
  items: Item[]; shots: { x: number; y: number }[]; parts: Particle[]; floats: Floater[]; rings: Ring[];
  fx: Record<FxKind, number>; combo: number; best: number; spawnT: number; shotT: number; shake: number; flash: number; flashCol: string;
  caught: string[]; oops: string[]; missed: string[]; bombs: number; powers: number; sx: number; sinceFeel: number; laneY: number[]; hudT: number;
}
const FX_KINDS: FxKind[] = ['shield', 'magnet', 'double', 'laser', 'slow'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= Missions ================= */
const MISSION_KEY = 'chengyu-dao:feelings-star:mission';
function startMission(): MissionId {
  const asked = new URLSearchParams(location.search).get('mission');
  if (asked && asked in MISSIONS) return asked as MissionId;
  try { const m = localStorage.getItem(MISSION_KEY); if (m && m in MISSIONS) return m as MissionId; } catch (e) {}
  return 'feelings';
}
let M: Mission = MISSIONS[startMission()];
/** Colour role of a word in the current mission: 'feel' = catch it (pink), 'scene' = dodge it (teal). */
const role = (w: Word) => (w.kind === M.catchKind ? 'feel' : 'scene');

let progress = loadProgress(M.id);
let SESSION: Word[] = [];
/** Deals 13 words (the first set on a first visit, unseen or tricky words after that) and remembers them. */
function makeSession(first: boolean) {
  SESSION = pickSession(M, first, new Set(progress.seen), Math.random, mistakesOf(progress));
  progress = markSeen(progress, SESSION.map(w => w.t));
  saveProgress(progress, M.id);
  $('todayChips').innerHTML = SESSION.map(w => `<span class="chip ${role(w)}">${w.t}</span>`).join('');
  renderRecord();
}
/** Switches mission: its own words, progress and intro text. */
function setMission(id: MissionId) {
  M = MISSIONS[id];
  try { localStorage.setItem(MISSION_KEY, id); } catch (e) {}
  document.querySelectorAll<HTMLButtonElement>('#missions button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === id)));
  $('lede').innerHTML = M.lede;
  $('game').setAttribute('aria-label', `战场：左右移动飞船，接住${M.catchName}，躲开${M.dodgeName}和炸弹。`);
  progress = loadProgress(M.id);
  makeSession(progress.seen.length === 0);
}
$('missions').innerHTML = Object.values(MISSIONS).map(m => `<button type="button" data-m="${m.id}" aria-pressed="false">${m.name}</button>`).join('');
document.querySelectorAll<HTMLButtonElement>('#missions button').forEach(b => { b.onclick = () => { if (b.dataset.m !== M.id) setMission(b.dataset.m as MissionId); }; });
/** The 已认识 / 最高分 line on the intro screen, with its two-step 清除记录. */
function renderRecord() {
  const box = $('record');
  box.hidden = progress.plays === 0 && progress.seen.length <= SESSION.length;
  $('recordText').textContent = `已认识 ${progress.seen.length} / ${missionBank(M).length} 个好词 · 玩了 ${progress.plays} 次 · 最高分 ${progress.best}`;
  $('clearAsk').hidden = false; $('clearConfirm').hidden = true;
}
$('clearAsk').onclick = () => { $('clearAsk').hidden = true; $('clearConfirm').hidden = false; };
$('clearNo').onclick = () => renderRecord();
$('clearYes').onclick = () => { clearProgress(M.id); progress = emptyProgress(); makeSession(true); };

/* ================= Sound & speech ================= */
let audio: AudioContext | null = null;
function initAudio() { if (!audio) { try { audio = new (window.AudioContext || (window as any).webkitAudioContext)(); } catch (e) { audio = null; } } }
function beep(freq: number, dur = 0.12, type: OscillatorType = 'sine', slide = 0, vol = 0.1) {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
}
const arp = (notes: number[], gap = 60, type: OscillatorType = 'triangle') => notes.forEach((n, i) => setTimeout(() => beep(n, 0.12, type), i * gap));
const canSpeak = 'speechSynthesis' in window;
function say(text: string) {
  if (!canSpeak) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN'; u.rate = 0.8; speechSynthesis.speak(u); } catch (e) {}
}

/* ================= Screens ================= */
const screens = ['intro', 'learn', 'battle', 'results'];
function show(id: string) { screens.forEach(s => $(s).hidden = s !== id); }

/* ================= Learn ================= */
let learnIdx = 0;

function renderLearn() {
  const w = SESSION[learnIdx];
  $('learnLabel').textContent = `今天的好词 ${learnIdx + 1} / ${SESSION.length}`;
  const card = $('learnCard');
  card.className = 'card ' + role(w);
  card.innerHTML =
    `<svg class="pic" viewBox="0 0 200 150" role="img" aria-label="${w.t}的图画">${PICS[w.pic]()}</svg>` +
    `<span class="chip ${role(w)}">${role(w) === 'feel' ? `${M.catchName} · 接住它` : `${M.dodgeName} · 躲开它`}</span>` +
    `<div class="head"><div class="term">${termRuby(w)}</div>` +
    (canSpeak ? `<button class="say" id="sayBtn" aria-label="听一听"><svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>` : '') +
    `</div>` +
    `<p class="meaning"><b>意思</b>${rubyText(w.mean, PY[w.t].m)}</p>` +
    `<p class="goodline"><b>好句</b>${rubyText(w.line, PY[w.t].l)}</p>` +
    `<button class="enbtn" id="enBtn" aria-expanded="false" aria-controls="enBox">看英文 English</button>` +
    `<div class="enbox" id="enBox" hidden><p><b>Meaning</b>${EN[w.t][0]}</p><p><b>Sentence</b>${EN[w.t][1]}</p></div>`;
  $('enBtn').onclick = () => {
    const box = $('enBox'), open = box.hidden;
    box.hidden = !open;
    $('enBtn').textContent = open ? '收起英文 Hide English' : '看英文 English';
    $('enBtn').setAttribute('aria-expanded', String(open));
  };
  if (canSpeak) $('sayBtn').onclick = () => say(w.t + '。' + w.line.replace(/<[^>]+>/g, ''));
  $('learnDots').innerHTML = SESSION.map((d, i) => `<i class="${role(d)}${i < learnIdx ? ' done' : ''}${i === learnIdx ? ' on' : ''}"></i>`).join('');
  $('learnBack').style.visibility = learnIdx === 0 ? 'hidden' : 'visible';
  $('learnNext').textContent = learnIdx === SESSION.length - 1 ? '进入战场！' : '下一个';
}
$('startLearn').onclick = () => { initAudio(); learnIdx = 0; renderLearn(); show('learn'); };
$('learnBack').onclick = () => { if (learnIdx > 0) { learnIdx--; renderLearn(); } };
$('learnNext').onclick = () => {
  beep(660, 0.08);
  if (learnIdx < SESSION.length - 1) { learnIdx++; renderLearn(); }
  else goBattle();
};
$('skipToBattle').onclick = () => { initAudio(); goBattle(); };

/* ================= Icons (shared by battle + legend) ================= */
const POWERS: Record<PowerKind, Power> = {
  shield: { name: '护盾', color: '#5ec8ff', dur: 8, tip: '挡住一次攻击' },
  magnet: { name: '磁铁', color: '#ff6b6b', dur: 7, tip: '把心情词吸过来' },
  double: { name: '双倍', color: '#ffd166', dur: 8, tip: '分数翻倍' },
  laser: { name: '激光', color: '#c38bff', dur: 6, tip: '自动射掉景色词和炸弹' },
  slow: { name: '慢动作', color: '#7ee0a1', dur: 6, tip: '所有东西变慢' },
  heart: { name: '加命', color: '#ff8fa3', dur: 0, tip: '多一颗心' },
  nova: { name: '冲击波', color: '#ffffff', dur: 0, tip: '炸掉全屏景色词和炸弹' },
};
const POWER_WEIGHTS: [PowerKind, number][] = [['shield', 2], ['magnet', 2], ['double', 2], ['laser', 2], ['slow', 1.4], ['heart', 1], ['nova', 1.1]];
const heartPath = new Path2D(HEART_D);
function glyph(c: Ctx, kind: PowerKind, x: number, y: number, r: number, t: number) {
  c.save();
  switch (kind) {
    case 'shield':
      c.beginPath(); c.moveTo(x, y - r * .6); c.lineTo(x + r * .48, y - r * .38); c.lineTo(x + r * .42, y + r * .12);
      c.quadraticCurveTo(x + r * .3, y + r * .48, x, y + r * .64); c.quadraticCurveTo(x - r * .3, y + r * .48, x - r * .42, y + r * .12);
      c.lineTo(x - r * .48, y - r * .38); c.closePath(); c.fillStyle = '#5ec8ff'; c.fill();
      c.beginPath(); c.moveTo(x, y - r * .4); c.lineTo(x, y + r * .44); c.strokeStyle = '#dff4ff'; c.lineWidth = r * .1; c.stroke(); break;
    case 'magnet':
      c.lineWidth = r * .26; c.lineCap = 'butt'; c.strokeStyle = '#ff5a5a';
      c.beginPath(); c.moveTo(x - r * .34, y - r * .5); c.lineTo(x - r * .34, y); c.arc(x, y, r * .34, Math.PI, 0, true); c.lineTo(x + r * .34, y - r * .5); c.stroke();
      c.fillStyle = '#f4f1ff'; c.fillRect(x - r * .47, y - r * .62, r * .26, r * .2); c.fillRect(x + r * .21, y - r * .62, r * .26, r * .2); break;
    case 'double':
      c.fillStyle = '#ffd166'; c.font = `800 ${r * .95}px "Baloo 2", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('×2', x, y + r * .06); break;
    case 'laser':
      c.beginPath(); c.moveTo(x + r * .12, y - r * .62); c.lineTo(x - r * .36, y + r * .08); c.lineTo(x - r * .02, y + r * .08);
      c.lineTo(x - r * .14, y + r * .62); c.lineTo(x + r * .38, y - r * .12); c.lineTo(x + r * .04, y - r * .12); c.closePath();
      c.fillStyle = '#e2ccff'; c.fill(); break;
    case 'slow':
      c.beginPath(); c.moveTo(x - r * .36, y - r * .52); c.lineTo(x + r * .36, y - r * .52); c.lineTo(x, y); c.lineTo(x + r * .36, y + r * .52); c.lineTo(x - r * .36, y + r * .52); c.lineTo(x, y); c.closePath();
      c.fillStyle = '#7ee0a1'; c.fill(); c.fillStyle = '#f4f1ff'; c.fillRect(x - r * .44, y - r * .6, r * .88, r * .1); c.fillRect(x - r * .44, y + r * .5, r * .88, r * .1); break;
    case 'heart':
      c.translate(x - r * .6, y - r * .62); c.scale(r * .05, r * .05); c.fillStyle = '#ff8fa3'; c.fill(heartPath); break;
    case 'nova':
      ['#ff8fa3', '#ffd166', '#63d3bf', '#c38bff'].forEach((col, i) => {
        c.beginPath(); c.arc(x, y, r * (.16 + i * .14), t * 3 + i, t * 3 + i + Math.PI * 1.5); c.strokeStyle = col; c.lineWidth = r * .09; c.stroke();
      }); break;
  }
  c.restore();
}
function drawOrb(c: Ctx, kind: PowerKind, x: number, y: number, r: number, t: number, label: boolean) {
  const col = POWERS[kind].color, pulse = 1 + Math.sin(t * 6) * 0.06;
  c.save();
  c.shadowColor = col; c.shadowBlur = 18;
  c.beginPath(); c.arc(x, y, r * pulse, 0, Math.PI * 2); c.fillStyle = 'rgba(28,34,88,.92)'; c.fill();
  c.shadowBlur = 0; c.lineWidth = 2.5; c.strokeStyle = col; c.stroke();
  c.restore();
  glyph(c, kind, x, y, r, t);
  if (label) {
    c.font = `18px ${ZH_FONT}`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = col;
    c.fillText(POWERS[kind].name, x, y + r + 4);
  }
}
function drawBomb(c: Ctx, x: number, y: number, r: number, t: number) {
  const p = 0.5 + 0.5 * Math.sin(t * 10);
  c.save();
  c.beginPath(); c.arc(x, y, r * (1 + p * .08), 0, Math.PI * 2); c.strokeStyle = `rgba(255,93,108,${0.45 + p * 0.5})`; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.arc(x, y + r * .1, r * .66, 0, Math.PI * 2); c.fillStyle = '#2a2d3e'; c.fill();
  c.beginPath(); c.arc(x - r * .22, y - r * .1, r * .18, Math.PI * 1.1, Math.PI * 1.7); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = '#4a4e66'; c.fillRect(x - r * .16, y - r * .66, r * .32, r * .18);
  c.beginPath(); c.moveTo(x, y - r * .66); c.quadraticCurveTo(x + r * .1, y - r * .95, x + r * .38, y - r * .88); c.strokeStyle = '#c8a27a'; c.lineWidth = 2.5; c.stroke();
  const sx = x + r * .42, sy = y - r * .9, sr = r * (.22 + p * .14);
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + t * 8, rr = i % 2 ? sr * .4 : sr; c.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = p > .5 ? '#ffd166' : '#ff8a3d'; c.fill();
  c.restore();
}
function drawCoin(c: Ctx, x: number, y: number, r: number, t: number) {
  const sx = Math.max(0.15, Math.abs(Math.cos(t * 4)));
  c.save(); c.translate(x, y); c.scale(sx, 1);
  c.shadowColor = '#ffd166'; c.shadowBlur = 14;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = '#ffc93c'; c.fill();
  c.shadowBlur = 0; c.lineWidth = 2.5; c.strokeStyle = '#fff1b8'; c.stroke();
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .26 : r * .6; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = '#fff6d6'; c.fill();
  c.restore();
}
const ZH_FONT = '"ZCOOL KuaiLe", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif';

/* ================= Starfield ================= */
const sc = $('stars') as HTMLCanvasElement, sx = sc.getContext('2d')!;
let stars: { x: number; y: number; z: number }[] = [], starBoost = 1;
function sizeStars() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  sc.width = sc.clientWidth * dpr; sc.height = sc.clientHeight * dpr;
  sx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.round(sc.clientWidth * sc.clientHeight / 4500);
  stars = Array.from({ length: n }, () => ({ x: Math.random() * sc.clientWidth, y: Math.random() * sc.clientHeight, z: Math.random() * 0.8 + 0.2 }));
}
function drawStars(dt: number) {
  const w = sc.clientWidth, h = sc.clientHeight;
  sx.clearRect(0, 0, w, h);
  for (const s of stars) {
    s.y += s.z * (reduceMotion ? 6 : 24) * starBoost * dt;
    if (s.y > h) { s.y = -2; s.x = Math.random() * w; }
    sx.fillStyle = `rgba(244,241,255,${0.25 + s.z * 0.6})`;
    sx.fillRect(s.x, s.y, s.z * 2, s.z * 2 * (starBoost > 2 ? 3 : 1));
  }
}

/* ================= Battle ================= */
const gc = $('game') as HTMLCanvasElement, g = gc.getContext('2d')!;
let W = 0, H = 0;
function sizeGame() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  W = gc.clientWidth; H = gc.clientHeight;
  gc.width = W * dpr; gc.height = H * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
}
const GAME_TIME = 60;
let B: Battle = newBattle();
const keys = { left: false, right: false };
let dragX: number | null = null;
let FEEL_POOL: string[] = [], SCENE_POOL: string[] = [];

function buildLegend() {
  const rows: [cls: string, kind: string, name: string, tip: string][] = [
    ['catch', 'feel', M.catchName, '接住！+10 分'],
    ['avoid', 'scene', M.dodgeName, '躲开！会被击中'],
    ['avoid', 'bomb', '炸弹', '躲开！会爆炸'],
    ['catch', 'coin', '星星币', '+5 分'],
    ...(Object.keys(POWERS) as PowerKind[]).map((k): [string, string, string, string] => ['power', k, POWERS[k].name, POWERS[k].tip.replace('心情词', M.catchName).replace('景色词', M.dodgeName)]),
  ];
  $('legend').innerHTML = rows.map(([cls, kind, name, tip], i) => `<div class="${cls}"><canvas data-i="${i}" width="80" height="80"></canvas><p><b${kind in POWERS ? ` style="color:${POWERS[kind as PowerKind].color}"` : ''}>${name}</b><span>${tip}</span></p></div>`).join('');
  $('legend').querySelectorAll('canvas').forEach(cv => {
    const c = cv.getContext('2d')!; c.scale(2, 2);
    const kind = rows[Number(cv.dataset.i)][1];
    if (kind === 'feel' || kind === 'scene') {
      c.beginPath(); c.roundRect ? c.roundRect(2, 10, 36, 20, 10) : c.rect(2, 10, 36, 20);
      c.fillStyle = '#1c2258'; c.fill(); c.strokeStyle = '#ffd166'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = kind === 'feel' ? '#ff8fa3' : '#63d3bf'; c.font = `11px ${ZH_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(kind === 'feel' ? M.sample[0] : M.sample[1], 20, 20.5);
    } else if (kind === 'bomb') drawBomb(c, 20, 21, 15, 0.3);
    else if (kind === 'coin') drawCoin(c, 20, 20, 14, 0);
    else drawOrb(c, kind as PowerKind, 20, 20, 15, 0, false);
  });
}

function goBattle() {
  show('battle');
  // only words taught on today's cards fall in the battle
  FEEL_POOL = SESSION.filter(w => w.kind === M.catchKind).map(w => w.t);
  SCENE_POOL = SESSION.filter(w => w.kind === M.dodgeKind).map(w => w.t);
  prepBattle();
  // make sure the Chinese display font is ready for the canvas
  if (document.fonts && document.fonts.load) {
    const txt = [...FEEL_POOL, ...SCENE_POOL, ...Object.values(POWERS).map(p => p.name), '这是炸弹护盾挡住了连击超级心情爆棚' + M.catchName + M.dodgeName + M.sample.join('')].join('');
    document.fonts.load(`20px "ZCOOL KuaiLe"`, txt).catch(() => {});
  }
}
function prepBattle() {
  sizeGame();
  B = newBattle();
  renderHud(true);
  $('countdown').hidden = false; $('briefing').hidden = false; $('countNum').hidden = true;
  buildLegend();
}
function newBattle(): Battle {
  return {
    running: false, score: 0, lives: 3, maxLives: 5, time: GAME_TIME, items: [], shots: [], parts: [], floats: [], rings: [],
    fx: { shield: 0, magnet: 0, double: 0, laser: 0, slow: 0 }, combo: 0, best: 0, spawnT: 0.3, shotT: 0, shake: 0, flash: 0, flashCol: '255,93,108',
    caught: [], oops: [], missed: [], bombs: 0, powers: 0, sx: W / 2, sinceFeel: 0, laneY: [], hudT: 0,
  };
}
$('launch').onclick = () => {
  initAudio();
  $('briefing').hidden = true;
  const num = $('countNum'); num.hidden = false;
  let n = 3; num.textContent = String(n); beep(520, 0.12);
  const iv = setInterval(() => {
    n--;
    if (n > 0) { num.textContent = String(n); beep(520, 0.12); }
    else { clearInterval(iv); arp([523, 784, 1046]); $('countdown').hidden = true; B.running = true; }
  }, 600);
};

function mult() { return B.combo >= 10 ? 3 : B.combo >= 5 ? 2 : 1; }
function renderHud(full = false) {
  $('hudScore').textContent = String(B.score);
  $('hudTime').style.width = `${Math.max(0, B.time / GAME_TIME * 100)}%`;
  if (full || B.shownLives !== B.lives) {
    B.shownLives = B.lives;
    $('hudLives').innerHTML = Array.from({ length: Math.max(3, B.lives) }, (_, i) =>
      `<svg viewBox="0 0 24 24"><path d="${HEART_D}" fill="${i < B.lives ? '#ff8fa3' : '#2e3680'}"/></svg>`).join('');
  }
  let sub = '';
  if (mult() > 1) sub += `<span class="combo">连击 ×${mult()}</span>`;
  for (const k of FX_KINDS) if (B.fx[k] > 0) sub += `<span class="pill" style="--c:${POWERS[k].color}">${POWERS[k].name} ${Math.ceil(B.fx[k])}</span>`;
  $('hudSub').innerHTML = sub;
}

function podFont() { return W < 440 ? 19 : 22; }
function shipGeom() { const w = Math.max(64, Math.min(92, W * 0.17)); return { w, h: w * 0.9, y: H - w * 0.9 - 104 }; }
function weighted(list: [PowerKind, number][]): PowerKind { const tot = list.reduce((a, [, w]) => a + w, 0); let r = Math.random() * tot; for (const [k, w] of list) { if ((r -= w) <= 0) return k; } return list[0][0]; }

function spawn() {
  const elapsed = GAME_TIME - B.time;
  let type: ItemType;
  const r = Math.random();
  const bombP = elapsed < 6 ? 0.03 : 0.12, powP = 0.1, coinP = 0.07, sceneP = 0.3;
  if (B.sinceFeel >= 2) type = 'feel';
  else if (r < bombP) type = 'bomb';
  else if (r < bombP + powP) type = 'power';
  else if (r < bombP + powP + coinP) type = 'coin';
  else if (r < bombP + powP + coinP + sceneP) type = 'scene';
  else type = 'feel';
  B.sinceFeel = type === 'feel' ? 0 : B.sinceFeel + 1;

  const it: Item = { type, wob: Math.random() * 6, text: '', w: 0, h: 0, r: 0, x: 0, y: 0, vy: 0, lane: 0 };
  if (type === 'feel' || type === 'scene') {
    it.text = pick(type === 'feel' ? FEEL_POOL : SCENE_POOL);
    g.font = `${podFont()}px ${ZH_FONT}`;
    it.w = g.measureText(it.text).width + 40; it.h = podFont() * 2.1;
  } else {
    it.r = type === 'coin' ? 16 : 27; it.w = it.h = it.r * 2;
    if (type === 'power') {
      let k = weighted(POWER_WEIGHTS);
      if (k === 'heart' && B.lives >= B.maxLives) k = 'shield';
      it.kind = k;
    }
  }
  // lanes keep things from stacking on top of each other
  const lanes = Math.max(3, Math.floor(W / 130));
  const laneW = W / lanes;
  if (B.laneY.length !== lanes) B.laneY = Array(lanes).fill(-1e9);
  const free = [];
  for (let i = 0; i < lanes; i++) if (B.laneY[i] < -1e8 || !B.items.some(o => o.lane === i && o.y < o.h * 1.4)) free.push(i);
  if (!free.length) { B.spawnT = 0.08; return false; }
  const lane = pick(free);
  it.lane = lane; B.laneY[lane] = 0;
  const cx = laneW * (lane + 0.5) + (Math.random() - 0.5) * Math.max(0, laneW - it.w) * 0.8;
  it.x = Math.max(6, Math.min(W - it.w - 6, cx - it.w / 2));
  it.y = -it.h;
  // words take ~4.5s to cross the screen at the start and ~2.7s by the end; power-ups and coins drift slower so they can be spotted
  const typeSpeed = type === 'power' ? 0.75 : type === 'coin' ? 0.85 : type === 'bomb' ? 1.05 : 1;
  it.vy = H * (0.2 + elapsed * 0.0028) * (0.9 + Math.random() * 0.2) * typeSpeed;
  B.items.push(it);
  return true;
}

function burst(x: number, y: number, color: string, n: number, heart: boolean, speed = 1) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = (80 + Math.random() * 240) * speed;
    B.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.7 + Math.random() * 0.4, color, heart });
  }
}
function floatText(x: number, y: number, text: string, color: string, life = 1) { B.floats.push({ x, y, text, color, life, max: life }); }

function hurt(x: number, y: number, msg: string, isBomb: boolean) {
  if (B.fx.shield > 0) {
    B.fx.shield = 0;
    B.rings.push({ x: B.sx, y: shipGeom().y + shipGeom().h / 2, r: 30, life: 0.5, color: '#5ec8ff' });
    floatText(x, y - 10, '护盾挡住了！', '#5ec8ff');
    arp([700, 500], 70, 'square');
    return;
  }
  B.lives--; B.combo = 0;
  B.shake = reduceMotion ? 0 : (isBomb ? 0.5 : 0.35); B.flash = 0.35; B.flashCol = '255,93,108';
  burst(x, y, isBomb ? '#ffb347' : '#ff5d6c', isBomb ? 40 : 24, false, isBomb ? 1.4 : 1);
  if (isBomb) B.rings.push({ x, y, r: 10, life: 0.5, color: '#ffb347' });
  floatText(x, y - 10, msg, '#ff5d6c', 1.3);
  beep(isBomb ? 120 : 180, 0.4, 'sawtooth', -90, 0.13);
}
function blowUp(it: Item, pts: number) {
  const cx = it.x + it.w / 2, cy = it.y + it.h / 2;
  burst(cx, cy, it.type === 'bomb' ? '#ffb347' : '#63d3bf', 14, false);
  B.score += pts; floatText(cx, cy, `+${pts}`, '#c38bff', 0.7);
}

function applyPower(kind: PowerKind, x: number, y: number) {
  B.powers++;
  const P = POWERS[kind];
  if (P.dur) B.fx[kind as FxKind] = P.dur;
  if (kind === 'heart') B.lives = Math.min(B.maxLives, B.lives + 1);
  if (kind === 'nova') {
    B.rings.push({ x: B.sx, y: shipGeom().y, r: 20, life: 0.7, color: '#ffffff', big: true });
    B.flash = 0.25; B.flashCol = '255,255,255';
    for (let i = B.items.length - 1; i >= 0; i--) {
      const it = B.items[i];
      if (it.type === 'scene' || it.type === 'bomb') { blowUp(it, 3); B.items.splice(i, 1); }
    }
  }
  floatText(x, y - 10, `${P.name}！`, P.color, 1.1);
  arp([660, 880, 1175, 1568], 50);
}

function update(dt: number) {
  if (!B || !B.running) return;
  const sg = shipGeom();
  const ts = B.fx.slow > 0 ? 0.5 : 1;
  const speed = W * 1.7;
  if (dragX !== null) B.sx += (dragX - B.sx) * Math.min(1, dt * 18);
  if (keys.left) B.sx -= speed * dt;
  if (keys.right) B.sx += speed * dt;
  B.sx = Math.max(sg.w / 2 + 6, Math.min(W - sg.w / 2 - 6, B.sx));

  B.time -= dt;
  for (const k of FX_KINDS) B.fx[k] = Math.max(0, B.fx[k] - dt);
  const elapsed = GAME_TIME - B.time;
  B.spawnT -= dt * ts;
  if (B.spawnT <= 0) { if (spawn()) B.spawnT = Math.max(0.65, 1.15 - elapsed * 0.009); }

  // laser
  if (B.fx.laser > 0) {
    B.shotT -= dt;
    if (B.shotT <= 0) { B.shotT = 0.14; B.shots.push({ x: B.sx - sg.w * 0.3, y: sg.y + sg.h * 0.4 }, { x: B.sx + sg.w * 0.3, y: sg.y + sg.h * 0.4 }); beep(1400, 0.04, 'square', -600, 0.03); }
  }
  for (let i = B.shots.length - 1; i >= 0; i--) {
    const s = B.shots[i]; s.y -= 950 * dt;
    let hitIdx = B.items.findIndex(it => (it.type === 'scene' || it.type === 'bomb') && s.x > it.x && s.x < it.x + it.w && s.y > it.y && s.y < it.y + it.h);
    if (hitIdx >= 0) { blowUp(B.items[hitIdx], 3); B.items.splice(hitIdx, 1); B.shots.splice(i, 1); beep(300, 0.08, 'square', -150, 0.06); continue; }
    if (s.y < -20) B.shots.splice(i, 1);
  }

  const shipL = B.sx - sg.w * 0.44, shipR = B.sx + sg.w * 0.44, shipT = sg.y + sg.h * 0.05, shipB = sg.y + sg.h * 0.85;
  for (let i = B.items.length - 1; i >= 0; i--) {
    const it = B.items[i];
    it.y += it.vy * dt * ts;
    if (B.fx.magnet > 0 && (it.type === 'feel' || it.type === 'coin') && it.y < shipB && it.y > -it.h) {
      const dx = B.sx - (it.x + it.w / 2);
      it.x += Math.sign(dx) * Math.min(Math.abs(dx), 420 * dt);
    }
    const hit = it.x < shipR && it.x + it.w > shipL && it.y + it.h > shipT && it.y < shipB;
    if (hit) {
      B.items.splice(i, 1);
      const cx = Math.max(shipL, Math.min(shipR, it.x + it.w / 2));
      if (it.type === 'feel') {
        B.combo++; B.best = Math.max(B.best, B.combo);
        const pts = 10 * mult() * (B.fx.double > 0 ? 2 : 1);
        B.score += pts; B.caught.push(it.text);
        burst(cx, shipT, '#ff8fa3', 16, true);
        floatText(cx, shipT - 14, `${it.text} +${pts}`, '#ffd166');
        if (B.combo === 5 || B.combo === 10) { floatText(W / 2, H * 0.4, `连击 ×${mult()}！`, '#ffd166', 1.4); arp([784, 988, 1175, 1568], 60); }
        else { beep(784, 0.08, 'triangle'); setTimeout(() => beep(1046, 0.1, 'triangle'), 60); }
      } else if (it.type === 'scene') {
        B.oops.push(it.text); hurt(cx, shipT, `这是${M.dodgeName}！`, false);
      } else if (it.type === 'bomb') {
        B.bombs++; hurt(cx, shipT, '炸弹！', true);
      } else if (it.type === 'coin') {
        const pts = 5 * (B.fx.double > 0 ? 2 : 1);
        B.score += pts; burst(cx, shipT, '#ffd166', 10, false); floatText(cx, shipT - 10, `+${pts}`, '#ffd166', 0.8); beep(1320, 0.08, 'triangle');
      } else if (it.type === 'power') {
        applyPower(it.kind!, cx, shipT);
      }
      continue;
    }
    if (it.y > H) {
      B.items.splice(i, 1);
      if (it.type === 'feel') { B.missed.push(it.text); B.combo = 0; }
    }
  }
  for (let i = B.parts.length - 1; i >= 0; i--) {
    const q = B.parts[i]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 320 * dt;
    if (q.life <= 0) B.parts.splice(i, 1);
  }
  for (let i = B.floats.length - 1; i >= 0; i--) { const f = B.floats[i]; f.life -= dt; f.y -= 46 * dt; if (f.life <= 0) B.floats.splice(i, 1); }
  for (let i = B.rings.length - 1; i >= 0; i--) { const r = B.rings[i]; r.life -= dt; r.r += (r.big ? Math.max(W, H) * 2.2 : 260) * dt; if (r.life <= 0) B.rings.splice(i, 1); }
  B.shake = Math.max(0, B.shake - dt); B.flash = Math.max(0, B.flash - dt);
  B.hudT -= dt;
  if (B.hudT <= 0) { B.hudT = 0.1; renderHud(); }
  if (B.time <= 0 || B.lives <= 0) endBattle();
}

function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function drawShip(x: number, y: number, w: number, h: number, t: number) {
  const fl = h * (0.3 + Math.sin(t * 34) * 0.08);
  g.beginPath(); g.moveTo(x - w * 0.14, y + h * 0.82); g.lineTo(x, y + h * 0.82 + fl); g.lineTo(x + w * 0.14, y + h * 0.82); g.closePath();
  g.fillStyle = B.fx.slow > 0 ? '#7ee0a1' : '#ffd166'; g.fill();
  g.beginPath(); g.moveTo(x - w * 0.5, y + h * 0.86); g.lineTo(x - w * 0.18, y + h * 0.4); g.lineTo(x - w * 0.18, y + h * 0.86); g.closePath();
  g.moveTo(x + w * 0.5, y + h * 0.86); g.lineTo(x + w * 0.18, y + h * 0.4); g.lineTo(x + w * 0.18, y + h * 0.86); g.closePath();
  g.fillStyle = B.fx.laser > 0 ? '#c38bff' : '#ff8fa3'; g.fill();
  if (B.fx.double > 0) { g.shadowColor = '#ffd166'; g.shadowBlur = 22; }
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * 0.3, y + h * 0.35, x + w * 0.22, y + h * 0.86);
  g.lineTo(x - w * 0.22, y + h * 0.86); g.quadraticCurveTo(x - w * 0.3, y + h * 0.35, x, y); g.closePath();
  g.fillStyle = '#f4f1ff'; g.fill(); g.shadowBlur = 0;
  g.save(); g.translate(x - w * 0.13, y + h * 0.31); g.scale(w * 0.011, w * 0.011); g.fillStyle = '#ff5d7a'; g.fill(heartPath); g.restore();
  if (B.fx.magnet > 0) {
    g.save(); g.strokeStyle = 'rgba(255,107,107,.5)'; g.lineWidth = 2;
    for (let i = 0; i < 3; i++) { const k = ((t * 1.5 + i / 3) % 1); g.globalAlpha = 1 - k; g.beginPath(); g.arc(x, y + h * 0.4, w * (0.6 + k * 1.2), Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    g.restore();
  }
  if (B.fx.shield > 0) {
    g.save(); g.globalAlpha = 0.35 + Math.sin(t * 8) * 0.15 + (B.fx.shield < 2 ? Math.sin(t * 30) * 0.2 : 0);
    g.beginPath(); g.arc(x, y + h * 0.5, w * 0.72, 0, Math.PI * 2); g.fillStyle = 'rgba(94,200,255,.25)'; g.fill();
    g.lineWidth = 3; g.strokeStyle = '#5ec8ff'; g.stroke(); g.restore();
  }
}

function draw(t: number) {
  g.clearRect(0, 0, W, H);
  if (!B) return;
  g.save();
  if (B.shake > 0) g.translate((Math.random() - 0.5) * 16 * B.shake / 0.4, (Math.random() - 0.5) * 12 * B.shake / 0.4);
  if (B.fx.slow > 0) { g.fillStyle = 'rgba(126,224,161,.06)'; g.fillRect(0, 0, W, H); }
  const fs = podFont();
  for (const it of B.items) {
    const x = it.x + Math.sin(t * 3 + it.wob) * 2.5;
    if (it.type === 'feel' || it.type === 'scene') {
      g.save(); g.shadowColor = 'rgba(255,209,102,.45)'; g.shadowBlur = 14;
      rr(g, x, it.y, it.w, it.h, it.h / 2); g.fillStyle = '#1c2258'; g.fill(); g.restore();
      g.lineWidth = 2; g.strokeStyle = '#ffd166'; g.stroke();
      const cy = it.y + it.h / 2;
      g.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r2 = i % 2 ? 2.6 : 6.5; g.lineTo(x + 15 + Math.cos(a) * r2, cy + Math.sin(a) * r2); }
      g.closePath(); g.fillStyle = '#ffd166'; g.fill();
      g.font = `${fs}px ${ZH_FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#f4f1ff';
      g.fillText(it.text, x + 27, cy + 1);
    } else if (it.type === 'bomb') drawBomb(g, x + it.r, it.y + it.r, it.r, t);
    else if (it.type === 'coin') drawCoin(g, x + it.r, it.y + it.r, it.r, t);
    else drawOrb(g, it.kind!, x + it.r, it.y + it.r, it.r, t, true);
  }
  g.fillStyle = '#e2ccff';
  for (const s of B.shots) { g.fillRect(s.x - 2, s.y - 14, 4, 16); }
  const sg = shipGeom();
  drawShip(B.sx, sg.y, sg.w, sg.h, t);
  for (const r of B.rings) {
    g.save(); g.globalAlpha = Math.max(0, r.life / (r.big ? 0.7 : 0.5)); g.lineWidth = r.big ? 8 : 4; g.strokeStyle = r.color;
    g.beginPath(); g.arc(r.x, r.y, r.r, 0, Math.PI * 2); g.stroke(); g.restore();
  }
  for (const q of B.parts) {
    g.globalAlpha = Math.max(0, Math.min(1, q.life));
    if (q.heart) { g.save(); g.translate(q.x - 6, q.y - 6); g.scale(0.5, 0.5); g.fillStyle = q.color; g.fill(heartPath); g.restore(); }
    else { g.fillStyle = q.color; g.fillRect(q.x - 3, q.y - 3, 6, 6); }
  }
  g.globalAlpha = 1;
  g.font = `${fs + 2}px ${ZH_FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  for (const f of B.floats) {
    g.globalAlpha = Math.max(0, Math.min(1, f.life / Math.min(0.5, f.max)));
    g.fillStyle = f.color;
    const half = g.measureText(f.text).width / 2 + 8;
    g.fillText(f.text, Math.max(half, Math.min(W - half, f.x)), f.y);
  }
  g.globalAlpha = 1;
  g.restore();
  if (B.flash > 0) { g.fillStyle = `rgba(${B.flashCol},${B.flash * 0.6})`; g.fillRect(0, 0, W, H); }
}

function endBattle() {
  B.running = false;
  keys.left = keys.right = false; dragX = null;
  const good = B.caught.length, bad = B.oops.length;
  const acc = good + bad ? good / (good + bad) : 0;
  const nStars = B.lives <= 0 ? 1 : acc >= 0.85 && bad <= 1 ? 3 : 2;
  const saved = recordGame(progress, { score: B.score, caught: B.caught, missed: B.missed, oops: B.oops });
  progress = saved.progress;
  saveProgress(progress, M.id);
  $('resTitle').textContent = saved.newBest ? '新纪录！' : B.lives <= 0 ? '护盾用完了！再接再厉' : '任务完成！';
  $('resStars').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 24 24"><path d="m12 2 3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z" fill="${i < nStars ? '#ffd166' : '#2e3680'}"/></svg>`).join('');
  $('resScore').textContent = String(B.score);
  $('resStat').textContent = `最高分 ${progress.best} · 最高连击 ${B.best} · 道具 ${B.powers} 个 · 撞到炸弹 ${B.bombs} 次`;
  const count = (a: string[]) => { const m = new Map<string, number>(); a.forEach(x => m.set(x, (m.get(x) || 0) + 1)); return [...m]; };
  const chips = (a: string[], cls: string) => count(a).map(([x, n]) => `<span class="chip ${cls}">${x}${n > 1 ? ` ×${n}` : ''}</span>`).join('');
  let html = '';
  if (B.caught.length) html += `<div><h3 style="color:var(--feel)">接住的${M.catchName}（${B.caught.length}）</h3><div class="chips">${chips(B.caught, 'feel')}</div></div>`;
  if (B.oops.length) html += `<div><h3 style="color:var(--scene)">哎呀，这些是${M.dodgeName}</h3><div class="chips">${chips(B.oops, 'scene')}</div><p class="why">${M.why}</p></div>`;
  if (B.missed.length) html += `<div><h3>溜走的${M.catchName}</h3><div class="chips">${chips(B.missed, 'feel')}</div></div>`;
  $('resList').innerHTML = html;
  arp([660, 880, 1320], 120);
  setTimeout(() => show('results'), 500);
}
$('again').onclick = () => goBattle();
$('newSet').onclick = () => { makeSession(false); show('intro'); };
$('relearn').onclick = () => { learnIdx = 0; renderLearn(); show('learn'); };

/* ================= Controls ================= */
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.left = true; e.preventDefault(); }
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = true; e.preventDefault(); }
});
addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});
function holdPad(el: HTMLElement, dir: 'left' | 'right') {
  const on = (e: PointerEvent) => { e.preventDefault(); keys[dir] = true; el.classList.add('held'); };
  const off = () => { keys[dir] = false; el.classList.remove('held'); };
  el.addEventListener('pointerdown', on);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => el.addEventListener(ev, off));
}
holdPad($('padLeft'), 'left'); holdPad($('padRight'), 'right');
gc.addEventListener('pointerdown', (e) => { dragX = e.offsetX; try { gc.setPointerCapture(e.pointerId); } catch (_) {} });
gc.addEventListener('pointermove', (e) => { if (dragX !== null) dragX = e.offsetX; });
['pointerup', 'pointercancel'].forEach(ev => gc.addEventListener(ev, () => { dragX = null; }));

/* ================= Helpers & loop ================= */
function pick<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }

addEventListener('resize', () => { sizeStars(); if (!$('battle').hidden) sizeGame(); });
// a returning child gets new (or tricky) words straight away
setMission(M.id);
sizeStars();
let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  starBoost = B && B.running ? 5 : 1;
  drawStars(dt);
  if (!$('battle').hidden) { update(dt); draw(now / 1000); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
