/**
 * Animated pictures for 心情星际巡逻队's word cards: one round character
 * (face() with eyes/brows/mouth parts) acting out each feeling word, and a
 * small scene for each scenery word, a dish for each food word, an
 * animal for each animal word, a person (person()) for each word about
 * how people look and an object for each word about how things look.
 * Animations are CSS classes (a-*) in style.css. Pure strings, no DOM, so words.test.ts can check every word
 * has a picture.
 */
export const INK = '#3b2a1d';
const L = `stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
export const HEART_D = 'M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2.1 0 3.7 1.2 4.6 2.7h2C13.9 6.2 15.5 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z';

/* ================= Pictures ================= */
type Dot = [x: number, y: number, color: string];
type Tree = [x: number, y: number, r: number, color: string];
function bg(id: string, a: string, b: string): string {
  return `<defs><linearGradient id="bg-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="150" fill="url(#bg-${id})"/>`;
}
const EYES: Record<string, string> = {
  dot: `<circle cx="86" cy="86" r="4.5" fill="${INK}"/><circle cx="114" cy="86" r="4.5" fill="${INK}"/>`,
  happy: `<path d="M80 88 Q86 80 92 88 M108 88 Q114 80 120 88" ${L}/>`,
  wide: `<circle cx="86" cy="86" r="9" fill="#fff"/><circle cx="114" cy="86" r="9" fill="#fff"/><circle cx="86" cy="87" r="3.5" fill="${INK}"/><circle cx="114" cy="87" r="3.5" fill="${INK}"/>`,
  down: `<circle cx="86" cy="91" r="4" fill="${INK}"/><circle cx="114" cy="91" r="4" fill="${INK}"/>`,
  half: `<path d="M80 85 Q86 91 92 85 M108 85 Q114 91 120 85" ${L}/>`,
  squeeze: `<path d="M80 81 L91 87 L80 92 M120 81 L109 87 L120 92" ${L}/>`,
};
const BROWS: Record<string, string> = {
  '': '',
  sad: `<path d="M78 75 L92 70 M108 70 L122 75" ${L}/>`,
  angry: `<path d="M78 70 L93 78 M107 78 L122 70" ${L}/>`,
  worried: `<path d="M79 76 Q86 69 93 73 M107 73 Q114 69 121 76" ${L}/>`,
  up: `<path d="M79 72 Q86 65 93 71 M107 71 Q114 65 121 72" ${L}/>`,
};
const MOUTHS: Record<string, string> = {
  smile: `<path d="M84 100 Q100 116 116 100" ${L}/>`,
  open: `<path d="M82 99 Q100 126 118 99 Z" fill="${INK}"/><path d="M92 112 Q100 106 108 112 Q100 118 92 112Z" fill="#ff8fa3"/>`,
  frown: `<path d="M86 113 Q100 101 114 113" ${L}/>`,
  flat: `<path d="M89 108 L111 108" ${L}/>`,
  wavy: `<path d="M84 108 q4 -5 8 0 t8 0 t8 0 t8 0" ${L}/>`,
  O: `<ellipse cx="100" cy="108" rx="6" ry="8" fill="${INK}"/>`,
  grit: `<rect x="86" y="101" width="28" height="12" rx="4" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M93 101v12M100 101v12M107 101v12" stroke="${INK}" stroke-width="2"/>`,
  cry: `<path d="M84 112 Q100 96 116 112 Z" fill="${INK}"/>`,
};
const SKINS: Record<string, [string, string]> = { sun: ['#ffd166', '#e9ae3c'], red: ['#ff7b6b', '#d9534a'], blue: ['#c9d6f0', '#9eadd0'], pale: ['#efe2b0', '#c9b880'], mint: ['#d9f2e6', '#a7cbb8'] };
interface FaceParts { skin?: string; eyes?: string; brows?: string; mouth?: string; blush?: boolean; feet?: boolean }
function face({ skin = 'sun', eyes = 'dot', brows = '', mouth = 'smile', blush = false, feet = true }: FaceParts = {}): string {
  const [s, sh] = SKINS[skin];
  return (feet ? `<ellipse cx="86" cy="132" rx="10" ry="5.5" fill="${sh}"/><ellipse cx="114" cy="132" rx="10" ry="5.5" fill="${sh}"/>` : '') +
    `<circle cx="100" cy="92" r="40" fill="${s}"/><path d="M68 108 Q100 136 132 108" stroke="${sh}" stroke-width="3" fill="none" opacity=".5"/>` +
    EYES[eyes] + BROWS[brows] + MOUTHS[mouth] +
    (blush ? `<ellipse cx="74" cy="101" rx="6" ry="4" fill="#ff8fa3" opacity=".7"/><ellipse cx="126" cy="101" rx="6" ry="4" fill="#ff8fa3" opacity=".7"/>` : '');
}
const vb = (x: number, y: number) => `style="transform-box:view-box;transform-origin:${x}px ${y}px"`;
const delay = (d: number, extra = '') => `style="animation-delay:${d}s;${extra}"`;
function note(x: number, y: number, d: number, c = '#c0573f', ch = '♪'): string { return `<text class="a-up" ${delay(d)} x="${x}" y="${y}" font-size="20" font-weight="700" fill="${c}">${ch}</text>`; }
function flower(cx: number, cy: number, r: number, col: string, cls = '', d = 0): string {
  let p = '';
  for (let i = 0; i < 5; i++) { const a = i * 72 * Math.PI / 180; p += `<circle cx="${(cx + Math.cos(a) * r * .9).toFixed(1)}" cy="${(cy + Math.sin(a) * r * .9).toFixed(1)}" r="${(r * .62).toFixed(1)}" fill="${col}"/>`; }
  return `<g class="${cls}" ${delay(d)}>${p}<circle cx="${cx}" cy="${cy}" r="${(r * .55).toFixed(1)}" fill="#ffd166"/></g>`;
}
function spark(x: number, y: number, r: number, col: string, d: number): string { return `<path class="a-twinkle" ${delay(d)} d="M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z" fill="${col}"/>`; }
function cloud(x: number, y: number, s: number, col: string): string { return `<g fill="${col}"><ellipse cx="${x}" cy="${y}" rx="${22 * s}" ry="${12 * s}"/><circle cx="${x - 10 * s}" cy="${y - 6 * s}" r="${11 * s}"/><circle cx="${x + 8 * s}" cy="${y - 9 * s}" r="${13 * s}"/></g>`; }
function heartAt(x: number, y: number, s: number, col: string, cls = ''): string { return `<path class="${cls}" transform="translate(${x - 12 * s} ${y - 12 * s}) scale(${s})" d="${HEART_D}" fill="${col}"/>`; }
/** A wisp of steam rising from (x, y). */
function steam(x: number, y: number, d: number, col = '#fff'): string { return `<path class="a-up" ${delay(d)} d="M${x} ${y} q-7 -8 0 -16 t0 -16" stroke="${col}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".85"/>`; }
/** A bowl whose rim is at y, `w` wide. */
function bowl(cx: number, y: number, w: number, col: string, rim = '#fff'): string {
  return `<path d="M${cx - w / 2} ${y} h${w} a${w / 2} ${w * .42} 0 0 1 ${-w} 0z" fill="${col}"/><ellipse cx="${cx}" cy="${y}" rx="${w / 2}" ry="5" fill="${rim}"/><rect x="${cx - w * .16}" y="${y + w * .4}" width="${w * .32}" height="6" rx="3" fill="${col}"/>`;
}
function plate(cx: number, cy: number, rx: number): string { return `<ellipse cx="${cx}" cy="${cy + 3}" rx="${rx}" ry="${rx * .26}" fill="#c9cfe0"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * .26}" fill="#fff"/><ellipse cx="${cx}" cy="${cy}" rx="${rx * .72}" ry="${rx * .17}" fill="none" stroke="#e3e7f2" stroke-width="2"/>`; }
const eye = (x: number, y: number, r = 3.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${r * .32}" fill="#fff"/>`;
/** A fluffy edge: circles around an ellipse. */
function fluff(cx: number, cy: number, rx: number, ry: number, r: number, col: string, n = 14): string {
  return Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return `<circle cx="${(cx + Math.cos(a) * rx).toFixed(1)}" cy="${(cy + Math.sin(a) * ry).toFixed(1)}" r="${r}" fill="${col}"/>`; }).join('') + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col}"/>`;
}

/* ---- people: a head, and a whole standing figure ---- */
interface HeadParts { skin?: string; hair?: string; style?: 'short' | 'bun' | 'long' | 'sides' | 'none'; eyes?: 'dot' | 'big' | 'kind'; brows?: '' | 'thin' | 'thick' | 'kind'; browCls?: string; mouth?: 'smile' | 'flat' | 'open' | 'small'; blush?: boolean; beard?: string }
function head(x: number, y: number, r: number, { skin = '#f6c9a0', hair = INK, style = 'short', eyes = 'dot', brows = 'thin', browCls = '', mouth = 'smile', blush = false, beard = '' }: HeadParts = {}): string {
  const sw = Math.max(1.6, r * .09);
  const ln = (w: number) => `stroke="${INK}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" fill="none"`;
  const ey = y + r * .08, ex = r * .38;
  let s = style === 'long' ? `<path d="M${x - r * 1.05} ${y} V${y + r * 1.4} H${x + r * 1.05} V${y}Z" fill="${hair}"/>` : '';
  s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${skin}"/>`;
  if (style !== 'none' && style !== 'sides') s += `<path d="M${x - r} ${y - r * .05} A${r} ${r} 0 0 1 ${x + r} ${y - r * .05} Q${x + r * .2} ${y - r * .55} ${x - r} ${y - r * .05}Z" fill="${hair}"/>`;
  if (style === 'bun') s += `<circle cx="${x}" cy="${y - r * 1.05}" r="${r * .42}" fill="${hair}"/>`;
  if (style === 'sides') s += [-1, 1].map(d => `<circle cx="${x + d * r * .88}" cy="${y - r * .2}" r="${r * .32}" fill="${hair}"/><circle cx="${x + d * r * .7}" cy="${y - r * .55}" r="${r * .26}" fill="${hair}"/>`).join('');
  if (eyes === 'dot') s += [-1, 1].map(d => `<circle cx="${x + d * ex}" cy="${ey}" r="${(r * .1).toFixed(1)}" fill="${INK}"/>`).join('');
  if (eyes === 'big') s += [-1, 1].map(d => `<circle cx="${x + d * ex}" cy="${ey}" r="${(r * .2).toFixed(1)}" fill="#fff"/>` + eye(x + d * ex, ey + r * .02, r * .12)).join('');
  if (eyes === 'kind') s += [-1, 1].map(d => `<path d="M${x + d * ex - r * .14} ${ey} Q${x + d * ex} ${ey - r * .16} ${x + d * ex + r * .14} ${ey}" ${ln(sw)}/>`).join('');
  const by = ey - r * .3;
  if (brows === 'thin') s += `<g class="${browCls}">${[-1, 1].map(d => `<path d="M${x + d * ex - r * .16} ${by + 1} Q${x + d * ex} ${by - r * .08} ${x + d * ex + r * .16} ${by + 1}" ${ln(sw * .75)}/>`).join('')}</g>`;
  if (brows === 'thick') s += `<g class="${browCls}">${[-1, 1].map(d => `<path d="M${x + d * ex - r * .2} ${by} L${x + d * ex + r * .2} ${by - d * 0}" ${ln(r * .14)}/>`).join('')}</g>`;
  if (brows === 'kind') s += `<g class="${browCls}">${[-1, 1].map(d => `<path d="M${x + d * (ex - r * .16)} ${by - r * .04} Q${x + d * ex} ${by - r * .1} ${x + d * (ex + r * .18)} ${by + r * .08}" ${ln(sw)}/>`).join('')}</g>`;
  if (beard) s += `<path d="M${x - r * .75} ${y + r * .35} Q${x} ${y + r * 1.7} ${x + r * .75} ${y + r * .35} Q${x} ${y + r * .8} ${x - r * .75} ${y + r * .35}Z" fill="${beard}"/>`;
  const my = y + r * .48;
  if (mouth === 'smile') s += `<path d="M${x - r * .26} ${my} Q${x} ${my + r * .26} ${x + r * .26} ${my}" ${ln(sw)}/>`;
  if (mouth === 'small') s += `<path d="M${x - r * .14} ${my} Q${x} ${my + r * .14} ${x + r * .14} ${my}" ${ln(sw)}/>`;
  if (mouth === 'flat') s += `<path d="M${x - r * .16} ${my + r * .06} H${x + r * .16}" ${ln(sw)}/>`;
  if (mouth === 'open') s += `<path d="M${x - r * .26} ${my - r * .04} Q${x} ${my + r * .44} ${x + r * .26} ${my - r * .04}Z" fill="${INK}"/>`;
  if (blush) s += [-1, 1].map(d => `<ellipse cx="${x + d * r * .6}" cy="${y + r * .35}" rx="${r * .17}" ry="${r * .1}" fill="#ff8fa3" opacity=".7"/>`).join('');
  return s;
}
interface PersonParts extends HeadParts { x?: number; foot?: number; h?: number; w?: number; r?: number; shirt?: string; pants?: string; arms?: 'down' | 'up' | 'out' | 'hips'; belly?: number; ragged?: boolean; dress?: boolean }
/** A standing person, feet at `foot`, `h` tall in all, torso `w` wide. */
function person({ x = 100, foot = 134, h = 96, w = 28, r = 14, shirt = '#4f8ef7', pants = '#3d4a6b', arms = 'down', belly = 0, ragged = false, dress = false, ...hp }: PersonParts = {}): string {
  const legL = (h - 2 * r) * .48, torsoH = (h - 2 * r) * .52;
  const hip = foot - legL, sh = hip - torsoH, hy = sh - r + 2;
  const lw = Math.max(5, w * .3), aw = Math.max(4.5, w * .2);
  const skin = hp.skin ?? '#f6c9a0';
  let s = [-1, 1].map(d => `<rect x="${x + d * w * .24 - lw / 2}" y="${hip - 4}" width="${lw}" height="${legL + 2}" rx="${lw / 2}" fill="${dress ? skin : pants}"/><ellipse cx="${x + d * w * .24 + d * 2}" cy="${foot}" rx="${lw * .75}" ry="3.5" fill="${INK}"/>`).join('');
  const end = (d: number): [number, number] => arms === 'up' ? [x + d * (w / 2 + 8), sh - torsoH * .75] : arms === 'out' ? [x + d * (w / 2 + torsoH * .85), sh + 4] : arms === 'hips' ? [x + d * (w / 2 + 2), hip - 6] : [x + d * (w / 2 + 3), sh + torsoH * .92];
  s += [-1, 1].map(d => { const [ax, ay] = end(d); const mid = arms === 'hips' ? ` Q${x + d * (w / 2 + 12)} ${sh + torsoH * .4} ` : ' L'; return `<path d="M${x + d * (w / 2 - aw / 2)} ${sh + aw / 2}${mid}${ax} ${ay}" stroke="${shirt}" stroke-width="${aw}" stroke-linecap="round" fill="none"/><circle cx="${ax}" cy="${ay}" r="${aw * .55}" fill="${skin}"/>`; }).join('');
  const bottom = dress ? hip + legL * .35 : hip;
  s += `<path d="M${x - w / 2} ${sh + 6} q0 -6 6 -6 h${w - 12} q6 0 6 6 V${bottom} H${x - w / 2}Z" fill="${shirt}"/>`;
  if (ragged) s += `<path d="M${x - w / 2} ${bottom - 1} ${Array.from({ length: 6 }, (_, i) => `l${(w / 6).toFixed(1)} ${i % 2 ? -7 : 7}`).join(' ')} V${bottom - 1}Z" fill="${shirt}"/>`;
  if (dress) s += `<path d="M${x - w / 2} ${hip - torsoH * .3} L${x - w / 2 - 8} ${bottom} H${x + w / 2 + 8} L${x + w / 2} ${hip - torsoH * .3}Z" fill="${shirt}"/>`;
  if (belly) s += `<ellipse cx="${x + 2}" cy="${sh + torsoH * .62}" rx="${w / 2 + belly}" ry="${torsoH * .5}" fill="${shirt}"/>`;
  return s + `<rect x="${x - r * .28}" y="${sh - 5}" width="${r * .56}" height="7" fill="${skin}"/>` + head(x, hy, r, hp);
}

/** Animated SVG scene for each word, keyed by `Word.pic` (viewBox 0 0 200 150). */
export const PICS: Record<string, () => string> = {
  // ---- feelings ----
  letaotao: () => bg('ltt', '#ffeaa8', '#ffc76b') + `<circle cx="170" cy="26" r="15" fill="#fff6d0"/>` +
    `<g class="a-sway" ${vb(100, 136)}>${face({ eyes: 'happy', mouth: 'smile', blush: true })}</g>` +
    note(40, 70, 0) + note(150, 76, .9, '#d06b2e', '♫') + note(60, 46, 1.7, '#c0573f', '♫') + note(140, 50, 2.2),
  beishang: () => bg('bs', '#a9bcd8', '#6b7fa8') +
    [70, 85, 100, 115, 130].map((x, i) => `<path class="a-fall" ${delay(i * .27)} d="M${x} 34 l-3 9" stroke="#5aa0ff" stroke-width="3" stroke-linecap="round"/>`).join('') +
    cloud(100, 26, 1.6, '#7b88a3') +
    face({ skin: 'blue', eyes: 'down', brows: 'sad', mouth: 'frown' }) + `<path class="a-drip" d="M117 97 q-4 7 0 9 q4 -2 0 -9z" fill="#4da3ff"/>`,
  qiqiao: () => bg('qq', '#ffa07a', '#d83b3b') +
    `<g class="a-shake">${face({ skin: 'red', brows: 'angry', mouth: 'grit' })}</g>` +
    [[78, 56, -10], [100, 50, 0], [122, 56, 10], [89, 52, -4], [111, 52, 4], [60, 88, -22], [140, 88, 22]]
      .map(([x, y, dx], i) => `<circle class="a-smoke" style="--dx:${dx}px;animation-delay:${(i * .25).toFixed(2)}s" cx="${x}" cy="${y}" r="7" fill="#e9e6ef"/>`).join(''),
  xinhua: () => bg('xh', '#ffd6e5', '#ff9fc0') +
    ([[34, 36, '#ff6f91'], [166, 36, '#ff9f43'], [24, 104, '#c56cf0'], [176, 104, '#ff6f91'], [62, 16, '#ffb8d1'], [138, 16, '#7ed6df']] as Dot[])
      .map(([x, y, c], i) => flower(x, y, 11, c, 'a-bloom', i * .25)).join('') +
    face({ eyes: 'happy', mouth: 'open', blush: true }) + flower(100, 122, 6, '#ff6f91', 'a-bloom', .4),
  nufa: () => bg('nf', '#ff8a65', '#b71c1c') +
    `<path class="a-hair" d="M70 64 L76 36 L84 58 L92 28 L100 56 L108 28 L116 58 L124 36 L130 64Z" fill="${INK}"/>` +
    `<g class="a-shake">${face({ skin: 'red', brows: 'angry', mouth: 'grit' })}</g>` +
    `<path class="a-hat" d="M80 56 L84 40 L92 50 L100 36 L108 50 L116 40 L120 56Z" fill="#ffd166" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  tixin: () => bg('tx', '#cbbcff', '#7d6bd1') +
    `<g class="a-swing" ${vb(158, 0)}><path d="M158 0 V40" stroke="#fff" stroke-width="2"/>${heartAt(158, 52, 1.2, '#ff5d7a')}</g>` +
    face({ eyes: 'wide', brows: 'worried', mouth: 'wavy' }) + `<path class="a-drip" d="M66 70 q-5 8 0 10 q5 -2 0 -10z" fill="#7cc4ff"/>`,
  jinghuang: () => bg('jh', '#fff27a', '#ffad42') +
    `<text class="a-twinkle" x="26" y="48" font-size="34" font-weight="900" fill="#e53935">!</text><text class="a-twinkle" ${delay(.4)} x="164" y="44" font-size="34" font-weight="900" fill="#e53935">!</text>` +
    `<g class="a-shake"><path class="a-wave" ${vb(64, 96)} d="M64 96 L40 66" stroke="#e9ae3c" stroke-width="8" stroke-linecap="round"/><path class="a-wave" ${vb(136, 96)} style="animation-delay:.17s;transform-box:view-box;transform-origin:136px 96px" d="M136 96 L160 66" stroke="#e9ae3c" stroke-width="8" stroke-linecap="round"/>${face({ eyes: 'wide', brows: 'up', mouth: 'O' })}</g>`,
  menmen: () => bg('mm', '#d6dae2', '#99a3b2') +
    `<g class="a-bob">${cloud(100, 34, 1.3, '#6e7787')}<path d="M86 34 q4 -6 8 0 t8 0 t8 0" stroke="#d6dae2" stroke-width="2.5" fill="none"/></g>` +
    face({ skin: 'pale', eyes: 'half', mouth: 'flat' }),
  chuitou: () => bg('ct', '#bccbdc', '#7f93ad') +
    `<g class="a-droop" ${vb(100, 136)}>${face({ skin: 'blue', eyes: 'down', brows: 'sad', mouth: 'frown' })}</g>` +
    `<g class="a-droop" ${vb(166, 140)} style="animation-delay:.5s;transform-box:view-box;transform-origin:166px 140px"><path d="M166 140 Q170 104 156 96" stroke="#6b8f5a" stroke-width="3" fill="none"/>${flower(154, 100, 6, '#b59ac9')}</g>`,
  shouwu: () => bg('sw', '#d4f8b0', '#7fd36b') +
    `<g class="a-bounce"><path class="a-wave" ${vb(64, 90)} d="M64 90 L42 62" stroke="#e9ae3c" stroke-width="8" stroke-linecap="round"/><path class="a-wave" style="animation-delay:.17s;transform-box:view-box;transform-origin:136px 90px" d="M136 90 L158 62" stroke="#e9ae3c" stroke-width="8" stroke-linecap="round"/>${face({ eyes: 'happy', mouth: 'open', blush: true })}</g>` +
    note(30, 60, 0, '#2f7d32') + note(164, 84, .8, '#2f7d32', '♫') + note(150, 40, 1.6, '#2f7d32'),
  tante: () => bg('tt', '#e6dbff', '#a995e8') +
    `<g class="a-pace">${face({ eyes: 'dot', brows: 'worried', mouth: 'wavy' })}</g>` +
    `<text x="140" y="26" font-size="15" fill="#5b3fb0" font-weight="700" class="a-twinkle">扑通 扑通</text>` + heartAt(172, 44, 1.1, '#ff5d7a', 'a-beat'),
  huomao: () => bg('hm', '#ffd08a', '#ff6a3d') +
    [[100, 6, 1], [76, 22, .7], [124, 22, .7]].map(([x, top, s], i) => `<g class="a-flicker" ${delay(i * .1)}><path d="M${x} 60 C${x - 24 * s} 46 ${x - 10 * s} ${top + 20} ${x} ${top} C${x + 10 * s} ${top + 20} ${x + 24 * s} 46 ${x} 60Z" fill="#ff7a1a"/><path d="M${x} 60 C${x - 12 * s} 52 ${x - 5 * s} ${top + 30} ${x} ${top + 18} C${x + 5 * s} ${top + 30} ${x + 12 * s} 52 ${x} 60Z" fill="#ffd166"/></g>`).join('') +
    face({ skin: 'red', brows: 'angry', mouth: 'frown' }),
  leiliu: () => bg('ll', '#addcff', '#5b9bd5') +
    face({ skin: 'sun', eyes: 'squeeze', mouth: 'cry' }) +
    [0, .35, .7, 1.05].map(d => `<path class="a-fall" ${delay(d)} d="M78 92 q-4 7 0 9 q4 -2 0 -9z" fill="#3f9cff"/><path class="a-fall" ${delay(d + .17)} d="M122 92 q-4 7 0 9 q4 -2 0 -9z" fill="#3f9cff"/>`).join(''),
  meikai: () => bg('mk', '#fff3bf', '#ffcf5a') +
    face({ eyes: 'happy', mouth: 'open', blush: true }) + `<path class="a-brow" d="M79 72 Q86 65 93 71 M107 71 Q114 65 121 72" ${L}/>` +
    spark(36, 40, 9, '#fff', 0) + spark(164, 48, 11, '#fff', .5) + spark(150, 118, 7, '#fff', .9) + spark(44, 116, 8, '#fff', .3),
  danzhan: () => bg('dz', '#3a3f73', '#1d2048') +
    `<rect class="a-flash" width="200" height="150" fill="#fff"/>` +
    `<g class="a-bob"><path d="M142 124 V74 a22 22 0 0 1 44 0 V124 l-7 -6 -8 6 -7 -6 -8 6 -7 -6Z" fill="#f2f4ff"/><circle cx="156" cy="76" r="4" fill="${INK}"/><circle cx="172" cy="76" r="4" fill="${INK}"/><ellipse cx="164" cy="90" rx="5" ry="6" fill="${INK}"/></g>` +
    `<g class="a-tremble">${face({ skin: 'mint', eyes: 'wide', brows: 'worried', mouth: 'wavy' })}</g>`,
  // ---- scenery ----
  niaoyu: () => bg('ny', '#bfe9ff', '#eaf8ff') + `<path d="M0 110 Q100 94 200 110 V150 H0Z" fill="#7cc96b"/>` +
    ([[24, 120, '#ff6f91'], [58, 128, '#ffd166'], [96, 118, '#c56cf0'], [134, 128, '#ff9f43'], [172, 120, '#ff6f91']] as Dot[]).map(([x, y, c], i) => `<g class="a-sway" ${delay(i * .3, `transform-box:view-box;transform-origin:${x}px 150px`)}><path d="M${x} 150 V${y}" stroke="#3f8f3f" stroke-width="3"/>${flower(x, y, 7, c)}</g>`).join('') +
    [[0, 40], [1.6, 64], [3.4, 30]].map(([d, y]) => `<g class="a-fly" ${delay(-d * 2)}><g class="a-flap" ${delay(d)}><path d="M0 ${y} q6 -8 12 0 q6 -8 12 0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g></g>`).join('') +
    note(70, 60, 0, '#2a6fb0') + note(140, 52, 1.2, '#2a6fb0', '♫'),
  shanqing: () => bg('sq', '#d6f1ff', '#aee0ff') + `<circle cx="160" cy="30" r="13" fill="#fff3c4"/>` +
    `<path d="M0 112 L40 52 L80 100 L122 40 L172 106 L200 84 V150 H0Z" fill="#6cbf86"/><path d="M0 126 L30 92 L64 120 L104 80 L150 124 L200 100 V150 H0Z" fill="#3f9a63"/>` +
    `<path d="M70 150 C 84 136, 60 130, 92 122 S 140 116, 128 112 L 140 112 C 152 118, 110 128, 108 134 S 110 146, 102 150Z" fill="#4aa3e8"/>` +
    `<g class="a-bob"><path d="M112 124 h20 l-4 6 h-12z" fill="#8a5a3b"/><path d="M122 124 v-12 l8 10z" fill="#fff"/></g>`,
  boguang: () => bg('bg', '#ffd9a0', '#ffb3c7') + `<circle cx="100" cy="72" r="22" fill="#fff0c2"/><rect y="72" width="200" height="78" fill="#2f7fd1"/>` +
    [[100, 84, 30], [100, 96, 44], [100, 110, 60]].map(([x, y, w]) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="3" rx="1.5" fill="#ffe9a8" opacity=".8"/>`).join('') +
    [[30, 90], [60, 120], [150, 86], [170, 128], [124, 136], [40, 140], [84, 130], [180, 100]].map(([x, y], i) => spark(x, y, 6, '#fffbe0', i * .2)).join(''),
  fenghe: () => bg('fh', '#8fd6ff', '#dff4ff') +
    `<g class="a-spin" ${vb(46, 40)}>${Array.from({ length: 8 }, (_, i) => `<rect x="44" y="10" width="4" height="12" rx="2" fill="#ffc94a" transform="rotate(${i * 45} 46 40)"/>`).join('')}</g><circle cx="46" cy="40" r="15" fill="#ffd166"/>` +
    `<g class="a-drift">${[50, 72, 94].map((y, i) => `<path d="M${90 + i * 10} ${y} q12 -6 24 0 t24 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}</g>` +
    `<g class="a-sway" ${vb(160, 150)}><path d="M160 150 Q150 100 160 60" stroke="#fff" stroke-width="1.5" fill="none"/><path d="M160 34 l14 18 -14 18 -14 -18z" fill="#ff6f91"/><path d="M160 34 v36 M146 52 h28" stroke="#fff" stroke-width="1.5"/></g>` +
    `<path d="M0 128 Q100 116 200 128 V150 H0Z" fill="#7cc96b"/>`,
  wanli: () => bg('wl', '#2f8fe8', '#a6dcff') + `<circle cx="160" cy="34" r="16" fill="#ffe07a"/>` +
    `<g class="a-fly"><path d="M0 70 h-60" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M0 66 h18 l6 4 -6 4 h-18z M8 66 l-6 -8 h4 l8 8z M8 74 l-6 8 h4 l8 -8z" fill="#fff"/></g>` +
    `<path d="M0 132 Q60 120 120 130 T200 126 V150 H0Z" fill="#5cb85c"/>`,
  baixue: () => bg('bx', '#c6dcf2', '#eef6ff') +
    `<path d="M0 104 Q50 74 100 100 T200 92 V150 H0Z" fill="#ffffff"/><path d="M0 124 Q70 104 130 122 T200 118 V150 H0Z" fill="#e3eefa"/>` +
    [[40, 100], [150, 96], [170, 112]].map(([x, y]) => `<path d="M${x} ${y - 30} l12 24 h-24z" fill="#2f6b4f"/><path d="M${x} ${y - 30} l6 12 h-12z" fill="#fff"/><rect x="${x - 2}" y="${y - 6}" width="4" height="8" fill="#6b4a2f"/>`).join('') +
    Array.from({ length: 16 }, (_, i) => `<circle class="a-snow" ${delay((i * .27) % 4)} cx="${(i * 37) % 200 + 6}" cy="${(i * 23) % 70 + 6}" r="${2 + (i % 3)}" fill="#fff"/>`).join(''),
  fanxing: () => bg('fx', '#0e1440', '#2a3478') +
    `<path d="M156 20 a16 16 0 1 0 14 26 a13 13 0 1 1 -14 -26z" fill="#fff2b3"/>` +
    Array.from({ length: 18 }, (_, i) => spark((i * 47) % 190 + 6, (i * 29) % 90 + 8, 2.5 + (i % 3) * 1.5, '#fff8d6', (i * .17) % 1.3)).join('') +
    `<path d="M0 128 Q50 108 100 124 T200 116 V150 H0Z" fill="#141a45"/>`,
  yuyu: () => bg('yy', '#dcf6d2', '#a5dc94') +
    ([[20, 92, 26, '#2f8f4e'], [56, 84, 30, '#3aa35b'], [96, 90, 28, '#2a7f45'], [136, 82, 32, '#3aa35b'], [178, 92, 26, '#2f8f4e'], [36, 116, 24, '#4bb86a'], [116, 116, 26, '#4bb86a'], [160, 118, 22, '#2a7f45'], [76, 118, 22, '#2f8f4e']] as Tree[])
      .map(([x, y, r, c], i) => `<g class="a-sway" ${delay(i * .2, `transform-box:view-box;transform-origin:${x}px 150px`)}><rect x="${x - 3}" y="${y}" width="6" height="${150 - y}" fill="#7a5233"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .35}" cy="${y - r * .3}" r="${r * .35}" fill="#fff" opacity=".12"/></g>`).join(''),
  chunnuan: () => bg('cn', '#fff0f5', '#d7f5cc') + `<circle cx="34" cy="28" r="14" fill="#ffd166"/><path d="M0 112 Q100 100 200 112 V150 H0Z" fill="#8bd07a"/>` +
    ([[30, 120, '#ff6f91'], [70, 128, '#ffb8d1'], [110, 118, '#ff9f43'], [150, 128, '#c56cf0'], [184, 118, '#ff6f91'], [52, 140, '#ffd166'], [132, 142, '#ff6f91']] as Dot[]).map(([x, y, c], i) => flower(x, y, 8, c, 'a-bloom', i * .22)).join('') +
    `<g class="a-fly" style="animation-duration:9s"><g class="a-bob"><g class="a-flap"><ellipse cx="-8" cy="56" rx="8" ry="6" fill="#ff9f43"/><ellipse cx="8" cy="56" rx="8" ry="6" fill="#ffb86b"/></g><rect x="-1.5" y="50" width="3" height="12" rx="1.5" fill="${INK}"/></g></g>`,
  bibo: () => bg('bb', '#c4f2e8', '#86d8ca') +
    [[70, '#4cc3b0', .9], [92, '#2fa99a', .8], [114, '#1f8a80', .9]].map(([y, c], i) => `<g class="a-waves" ${delay(-i * .7)}><path d="M0 ${y} ${Array.from({ length: 7 }, () => 'q10 -8 20 0 t20 0').join(' ')} V150 H0Z" fill="${c}"/></g>`).join('') +
    `<g class="a-bob"><ellipse cx="140" cy="76" rx="12" ry="5" fill="#ff9fc0"/><path d="M134 74 l6 -10 6 10z" fill="#ff6f91"/></g>`,
  // ---- food ----
  xiangpen: () => bg('xp', '#fff1d6', '#ffd59a') +
    steam(86, 74, 0) + steam(100, 70, .6) + steam(114, 74, 1.2) +
    `<ellipse cx="100" cy="88" rx="38" ry="16" fill="#fffdf5"/>` +
    [[84, 82], [98, 80], [112, 82]].map(([x, y]) => `<path d="M${x - 9} ${y + 4} q9 -12 18 0z" fill="#f4c27a" stroke="#d99a4a" stroke-width="1.5"/>`).join('') +
    `<circle cx="124" cy="86" r="4" fill="#5cb85c"/><circle cx="76" cy="88" r="3.5" fill="#5cb85c"/>` + bowl(100, 92, 92, '#e95f5f') +
    heartAt(46, 52, .9, '#ff6f91', 'a-up') + `<g ${delay(1.1)}>${heartAt(156, 56, .8, '#ff9f43', 'a-up')}</g>`,
  reqi: () => bg('rq', '#ffe3c2', '#ffb784') +
    [[70, 70, -12], [86, 64, -4], [100, 60, 0], [114, 64, 4], [130, 70, 12], [92, 56, -2], [108, 56, 2]]
      .map(([x, y, dx], i) => `<circle class="a-smoke" style="--dx:${dx}px;animation-delay:${(i * .26).toFixed(2)}s" cx="${x}" cy="${y}" r="9" fill="#fff"/>`).join('') +
    `<ellipse cx="100" cy="86" rx="44" ry="12" fill="#f6c768"/>` +
    [76, 88, 100, 112, 124].map(x => `<path d="M${x - 8} 84 q4 6 8 0 t8 0" stroke="#fff2c4" stroke-width="3" fill="none"/>`).join('') +
    `<circle cx="84" cy="83" r="6" fill="#fff"/><circle cx="84" cy="83" r="3" fill="#ffc83d"/><path d="M110 80 h14 v5 h-14z" fill="#ff8c69"/>` +
    bowl(100, 88, 104, '#4f7cd6') + `<path d="M140 30 L106 84 M152 34 L114 86" stroke="#b07a46" stroke-width="5" stroke-linecap="round"/>`,
  suantian: () => bg('st', '#fffbd1', '#d9f7b0') +
    `<path d="M72 44 h56 l-8 92 h-40z" fill="#fff" opacity=".55"/><path d="M75 62 h50 l-6 72 h-38z" fill="#ffe14d"/>` +
    [0, .5, 1, 1.5, 2].map((d, i) => `<circle class="a-up" ${delay(d)} cx="${86 + i * 7}" cy="124" r="${2.5 + (i % 2)}" fill="#fff" opacity=".9"/>`).join('') +
    `<path d="M108 30 L98 120" stroke="#ff6f91" stroke-width="6" stroke-linecap="round"/>` +
    `<g class="a-hover"><circle cx="130" cy="48" r="17" fill="#ffd400" stroke="#e6b800" stroke-width="3"/>${[0, 60, 120].map(a => `<path d="M130 48 l${(Math.cos(a * Math.PI / 180) * 14).toFixed(1)} ${(Math.sin(a * Math.PI / 180) * 14).toFixed(1)} M130 48 l${(-Math.cos(a * Math.PI / 180) * 14).toFixed(1)} ${(-Math.sin(a * Math.PI / 180) * 14).toFixed(1)}" stroke="#fff6a8" stroke-width="2"/>`).join('')}</g>` +
    spark(46, 50, 8, '#fff', 0) + spark(160, 104, 7, '#fff', .6),
  sexiang: () => bg('sx', '#ffe9e0', '#ffc9b8') + plate(100, 96, 80) +
    `<ellipse cx="72" cy="90" rx="20" ry="9" fill="#4caf50"/><ellipse cx="66" cy="87" rx="7" ry="4" fill="#7ad67e"/>` +
    `<ellipse cx="102" cy="92" rx="18" ry="9" fill="#ffcf33"/><path d="M92 90 q10 -8 20 0" stroke="#ff9f1c" stroke-width="3" fill="none"/>` +
    `<circle cx="128" cy="88" r="8" fill="#e53935"/><circle cx="138" cy="94" r="7" fill="#e53935"/><circle cx="125" cy="85" r="2" fill="#ff8a80"/>` +
    steam(80, 76, 0) + steam(102, 74, .7) + steam(128, 76, 1.3) +
    spark(36, 40, 9, '#fff', 0) + spark(166, 44, 10, '#fff', .5) + spark(100, 30, 7, '#fff', .9),
  waisu: () => bg('ws', '#fff4cf', '#ffd27a') + plate(100, 118, 74) +
    `<g class="a-hover"><rect x="124" y="74" width="34" height="9" rx="4.5" fill="#fff6e8" transform="rotate(-20 140 78)"/><circle cx="158" cy="66" r="7" fill="#fff6e8"/><circle cx="162" cy="74" r="6" fill="#fff6e8"/>` +
    `<ellipse cx="96" cy="94" rx="40" ry="26" fill="#e39a2d" transform="rotate(-14 96 94)"/>` +
    [[78, 84], [96, 78], [110, 92], [86, 102], [70, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#c97a17"/>`).join('') +
    `<circle cx="66" cy="86" r="16" fill="#ffe8de"/><circle cx="66" cy="86" r="16" fill="none" stroke="#f0b06a" stroke-width="4" stroke-dasharray="6 5"/></g>` +
    [[56, 120], [146, 122], [120, 128]].map(([x, y], i) => `<rect class="a-bounce" ${delay(i * .15)} x="${x}" y="${y}" width="5" height="5" rx="1" fill="#e39a2d"/>`).join(''),
  langtun: () => bg('lt', '#ffe3b8', '#ffb46b') +
    `<g class="a-shake">${face({ eyes: 'squeeze', mouth: 'open', feet: false })}</g>` +
    [[84, 110], [98, 106], [112, 110], [92, 102], [106, 102]].map(([x, y], i) => `<ellipse class="a-bounce" ${delay(i * .09)} cx="${x}" cy="${y}" rx="3" ry="2" fill="#fff"/>`).join('') +
    `<ellipse cx="100" cy="116" rx="36" ry="7" fill="#fff8e6"/>` + bowl(100, 116, 78, '#e95f5f') +
    `<path d="M150 66 L116 112 M162 72 L124 114" stroke="#b07a46" stroke-width="5" stroke-linecap="round"/>` +
    `<text class="a-twinkle" x="16" y="40" font-size="20" font-weight="700" fill="#c0573f">呼噜</text>`,
  jinjin: () => bg('jj', '#fff0c9', '#ffd27f') +
    `<g transform="translate(-22 0)"><g class="a-sway" ${vb(100, 136)}>${face({ eyes: 'happy', mouth: 'smile', blush: true })}</g></g>` +
    steam(150, 96, 0) + steam(164, 98, .6) + `<ellipse cx="158" cy="110" rx="22" ry="5" fill="#fff2c4"/>` + bowl(158, 110, 50, '#3f8fd1') +
    [[150, 108], [158, 104], [166, 108]].map(([x, y]) => `<path d="M${x - 6} ${y} q6 -8 12 0z" fill="#f4c27a"/>`).join('') +
    `<path d="M128 52 L150 106 M140 48 L160 106" stroke="#b07a46" stroke-width="4" stroke-linecap="round"/>` +
    heartAt(150, 30, .8, '#ff6f91', 'a-up') + `<g ${delay(1.2)}>${heartAt(176, 46, .7, '#ff9f43', 'a-up')}</g>` +
    `<text class="a-twinkle" x="14" y="34" font-size="20" font-weight="700" fill="#c0573f">好吃</text>`,
  chuixian: () => bg('cx', '#ffe6f0', '#ffbfd8') +
    `<g transform="translate(-26 0)">${face({ eyes: 'wide', brows: 'up', mouth: 'O' })}` +
    [0, .55, 1.1].map(d => `<path class="a-drip" ${delay(d)} d="M104 114 q-4 7 0 9 q4 -2 0 -9z" fill="#7cc4ff"/>`).join('') + `</g>` +
    `<g class="a-hover">${plate(156, 108, 34)}<rect x="134" y="78" width="44" height="28" rx="3" fill="#fff4dc"/><rect x="134" y="88" width="44" height="6" fill="#ff8fb3"/>` +
    `<path d="M131 78 q6 -10 12 0 q6 -10 12 0 q6 -10 12 0 q6 -10 12 0z" fill="#fff"/><circle cx="156" cy="66" r="7" fill="#e53935"/></g>` +
    spark(132, 46, 8, '#fff', 0) + spark(184, 56, 7, '#fff', .5) + spark(160, 132, 6, '#fff', .9),
  huiwei: () => bg('hw', '#ece6ff', '#c9bdff') +
    `<g transform="translate(-26 6)">${face({ eyes: 'half', mouth: 'smile', blush: true })}</g>` +
    `<g class="a-hover"><circle cx="112" cy="58" r="4" fill="#fff"/><circle cx="124" cy="44" r="6.5" fill="#fff"/><ellipse cx="160" cy="34" rx="34" ry="24" fill="#fff"/>` +
    [['#2e9e5b', 22], ['#fff4dc', 30], ['#ff6f91', 38]].map(([c, y]) => `<rect x="140" y="${y}" width="40" height="8" fill="${c}"/>`).join('') + `</g>` +
    note(150, 92, 0, '#7a5fd1') + note(176, 112, 1.1, '#7a5fd1', '♫') + spark(30, 34, 7, '#fff', .4),
  rukou: () => bg('rk', '#fff0e0', '#ffc9a0') +
    `<path d="M30 132 L98 86" stroke="#b8c0d4" stroke-width="10" stroke-linecap="round"/><ellipse cx="120" cy="74" rx="34" ry="18" fill="#dfe4ef" transform="rotate(-30 120 74)" style="transform-box:view-box"/>` +
    `<g class="a-hover"><path d="M100 76 q2 -20 20 -20 q20 0 18 18 q-2 12 -19 12 q-16 0 -19 -10z" fill="#7b4a2a"/><path d="M108 66 q8 -6 18 -2" stroke="#a0683f" stroke-width="3" fill="none" stroke-linecap="round"/></g>` +
    [[108, 84, 0], [122, 86, .5], [134, 80, 1]].map(([x, y, d]) => `<path class="a-drip" ${delay(d)} d="M${x} ${y} q-4 7 0 9 q4 -2 0 -9z" fill="#7b4a2a"/>`).join('') +
    heartAt(50, 52, .9, '#ff6f91', 'a-up') + `<g ${delay(1)}>${heartAt(168, 34, .7, '#ff6f91', 'a-up')}</g>` + spark(164, 112, 8, '#fff', .3) + spark(40, 96, 6, '#fff', .8),
  xiangqi: () => bg('xq', '#fff3d1', '#ffd08a') +
    `<path d="M14 98 h60 v24 a10 10 0 0 1 -10 10 h-40 a10 10 0 0 1 -10 -10z" fill="#c0573f"/><rect x="6" y="96" width="76" height="7" rx="3.5" fill="#a3442f"/>` +
    `<g class="a-hover"><ellipse cx="42" cy="78" rx="32" ry="6" fill="#d9705a" transform="rotate(-16 42 78)"/><circle cx="40" cy="70" r="4.5" fill="#a3442f"/></g>` +
    [[90, 0], [82, .7], [98, 1.4]].map(([y, d]) => `<path class="a-drift" ${delay(d)} d="M66 ${y} q10 -10 20 0 t20 0 t20 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>`).join('') +
    `<g transform="translate(46 2)">${face({ eyes: 'half', mouth: 'smile', blush: true })}</g>` + spark(176, 30, 8, '#fff', 0) + spark(110, 36, 6, '#fff', .6),
  chunchi: () => bg('cc', '#ffe8de', '#ffbfa8') +
    face({ eyes: 'happy', mouth: 'smile', blush: true }) + `<ellipse class="a-wave" ${vb(112, 106)} cx="115" cy="109" rx="5" ry="7" fill="#ff6f91"/>` +
    ([[44, 80, 0], [150, 70, .8], [158, 118, 1.6], [34, 120, 2.2]] as const).map(([x, y, d]) => note(x, y, d, '#d0573f', '香')).join('') +
    spark(40, 34, 7, '#fff', .3) + spark(170, 30, 8, '#fff', 1),
  // ---- animals ----
  maorong: () => bg('mr', '#e4f6ff', '#c3e7ff') + `<path d="M0 126 Q100 112 200 126 V150 H0Z" fill="#8fd07e"/>` +
    `<g class="a-sway" ${vb(86, 74)}><ellipse cx="84" cy="44" rx="8" ry="24" fill="#fff"/><ellipse cx="84" cy="46" rx="4" ry="17" fill="#ffc6d3"/></g>` +
    `<g class="a-sway" ${delay(.3, 'transform-box:view-box;transform-origin:114px 74px')}><ellipse cx="114" cy="44" rx="8" ry="24" fill="#fff"/><ellipse cx="114" cy="46" rx="4" ry="17" fill="#ffc6d3"/></g>` +
    fluff(100, 112, 34, 22, 7, '#fff', 18) + fluff(100, 80, 24, 20, 6, '#fff', 14) +
    eye(91, 78) + eye(109, 78) + `<path d="M97 87 l3 3 3 -3z" fill="#ff8fa3"/><path d="M100 90 v4 m0 0 q-4 4 -7 1 m7 -1 q4 4 7 1" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="84" cy="88" rx="5" ry="3" fill="#ffc6d3"/><ellipse cx="116" cy="88" rx="5" ry="3" fill="#ffc6d3"/>`,
  yaotou: () => bg('yt', '#fff3d6', '#ffe0a3') + `<path d="M0 128 H200 V150 H0Z" fill="#d9b47a"/>` +
    `<path class="a-wave" ${vb(140, 100)} d="M140 100 q22 -10 24 -36" stroke="#c98a4b" stroke-width="10" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="112" cy="106" rx="34" ry="20" fill="#e0a465"/><rect x="88" y="112" width="10" height="20" rx="5" fill="#e0a465"/><rect x="124" y="112" width="10" height="20" rx="5" fill="#e0a465"/>` +
    `<g class="a-sway" ${vb(80, 100)}><circle cx="76" cy="78" r="24" fill="#e0a465"/><ellipse cx="56" cy="80" rx="9" ry="16" fill="#a8693a"/><ellipse cx="96" cy="80" rx="9" ry="16" fill="#a8693a"/>` +
    eye(68, 74) + eye(84, 74) + `<ellipse cx="76" cy="88" rx="10" ry="7" fill="#f6d2a8"/><ellipse cx="76" cy="84" rx="4" ry="3" fill="${INK}"/><path d="M72 92 q4 8 8 0" fill="#ff8fa3"/></g>`,
  zhangya: () => bg('zy', '#ffe6b8', '#ffb35c') +
    [[54, -1, 0], [146, 1, .17]].map(([x, dir, d]) => `<g class="a-wave" style="animation-delay:${d}s;transform-box:view-box;transform-origin:${x}px 120px"><path d="M${x} 120 L${x + dir * 16} 82" stroke="#f08c24" stroke-width="16" stroke-linecap="round"/>` +
      [-8, 0, 8].map(o => `<path d="M${x + dir * 16 + o - 2} 76 l2 -12 2 12z" fill="#fff"/>`).join('') + `</g>`).join('') +
    `<g class="a-shake"><circle cx="70" cy="50" r="12" fill="#f08c24"/><circle cx="130" cy="50" r="12" fill="#f08c24"/><circle cx="100" cy="86" r="42" fill="#f08c24"/>` +
    `<path d="M100 44 v12 M86 46 l4 10 M114 46 l-4 10 M60 78 h12 M58 92 h12 M140 78 h-12 M142 92 h-12" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M80 74 L94 80 M120 74 L106 80" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>` + eye(88, 84) + eye(112, 84) +
    `<path d="M80 100 Q100 128 120 100 Z" fill="#7a1f1f"/><path d="M84 100 l4 9 4 -9 M108 100 l4 9 4 -9" fill="#fff"/></g>`,
  zhanchi: () => bg('zc', '#6fc0ff', '#d6efff') + cloud(40, 120, 1.2, '#fff') + cloud(160, 128, 1, '#fff') +
    `<g class="a-hover"><g class="a-flap" ${vb(100, 70)}><path d="M100 70 C70 40 30 40 10 56 C34 58 56 66 100 78Z M100 70 C130 40 170 40 190 56 C166 58 144 66 100 78Z" fill="#6b4226"/>` +
    `<path d="M14 56 l10 6 M28 52 l8 8 M42 50 l6 9 M186 56 l-10 6 M172 52 l-8 8 M158 50 l-6 9" stroke="#3d2614" stroke-width="2.5"/></g>` +
    `<ellipse cx="100" cy="80" rx="12" ry="22" fill="#7a4e2d"/><path d="M92 100 l8 14 8 -14z" fill="#6b4226"/><circle cx="100" cy="58" r="11" fill="#fff"/><circle cx="103" cy="56" r="2.6" fill="${INK}"/><path d="M108 58 l8 3 -8 3z" fill="#ffc83d"/></g>`,
  hantai: () => bg('ht', '#e3f7d9', '#b5e3a3') +
    `<g class="a-sway" ${vb(100, 140)}><ellipse cx="100" cy="112" rx="38" ry="30" fill="#fff"/><ellipse cx="72" cy="128" rx="14" ry="10" fill="#2b2b2b"/><ellipse cx="128" cy="128" rx="14" ry="10" fill="#2b2b2b"/>` +
    `<path d="M128 28 L118 140" stroke="#5aa64a" stroke-width="7" stroke-linecap="round"/><path d="M126 50 q14 -8 24 -2 M122 80 q-16 -10 -26 -2" stroke="#5aa64a" stroke-width="4" fill="none"/><path d="M127 44 h6 M121 92 h6" stroke="#3f7f33" stroke-width="3"/>` +
    `<ellipse cx="118" cy="94" rx="10" ry="16" fill="#2b2b2b" transform="rotate(30 118 94)"/><ellipse cx="80" cy="100" rx="10" ry="16" fill="#2b2b2b" transform="rotate(-30 80 100)"/>` +
    `<circle cx="74" cy="44" r="11" fill="#2b2b2b"/><circle cx="118" cy="44" r="11" fill="#2b2b2b"/><circle cx="96" cy="64" r="28" fill="#fff"/>` +
    `<ellipse cx="86" cy="62" rx="7" ry="9" fill="#2b2b2b" transform="rotate(-20 86 62)"/><ellipse cx="106" cy="62" rx="7" ry="9" fill="#2b2b2b" transform="rotate(20 106 62)"/><circle cx="87" cy="61" r="2.5" fill="#fff"/><circle cx="105" cy="61" r="2.5" fill="#fff"/>` +
    `<ellipse cx="96" cy="74" rx="4" ry="3" fill="#2b2b2b"/><path d="M92 80 q4 4 8 0" stroke="${INK}" stroke-width="2" fill="none"/></g>`,
  biaofei: () => bg('bf', '#dff3ff', '#bde6ff') + `<path d="M0 118 Q100 104 200 118 V150 H0Z" fill="#7cc96b"/>` + cloud(150, 34, 1, '#fff') +
    `<g class="a-hover"><rect x="62" y="104" width="12" height="28" rx="5" fill="#fff"/><rect x="82" y="106" width="12" height="26" rx="5" fill="#fff"/><rect x="114" y="106" width="12" height="26" rx="5" fill="#fff"/><rect x="132" y="104" width="12" height="28" rx="5" fill="#fff"/>` +
    `<ellipse cx="104" cy="94" rx="52" ry="30" fill="#fff"/><ellipse cx="88" cy="86" rx="14" ry="10" fill="${INK}"/><ellipse cx="124" cy="100" rx="12" ry="9" fill="${INK}"/>` +
    `<ellipse cx="50" cy="80" rx="20" ry="17" fill="#fff"/><ellipse cx="44" cy="90" rx="14" ry="9" fill="#ffc6d3"/><circle cx="40" cy="90" r="2" fill="${INK}"/><circle cx="48" cy="90" r="2" fill="${INK}"/>` +
    `<path d="M40 64 q-6 -8 -12 -6 M60 64 q6 -8 12 -6" stroke="#d9c7a0" stroke-width="4" fill="none" stroke-linecap="round"/>` + eye(44, 76, 3) + eye(58, 76, 3) +
    `<path class="a-wave" ${vb(156, 90)} d="M156 90 q10 10 6 24" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`,
  youguang: () => bg('ms', '#fff1d0', '#ffd48a') + `<path d="M0 128 H200 V150 H0Z" fill="#9bc979"/>` +
    `<g class="a-hover"><rect x="62" y="96" width="10" height="34" rx="4" fill="#2b2230"/><rect x="80" y="98" width="10" height="32" rx="4" fill="#2b2230"/><rect x="118" y="98" width="10" height="32" rx="4" fill="#2b2230"/><rect x="134" y="96" width="10" height="34" rx="4" fill="#2b2230"/>` +
    `<ellipse cx="102" cy="90" rx="48" ry="22" fill="#2b2230"/><path d="M146 84 q20 4 18 30" stroke="#2b2230" stroke-width="8" fill="none" stroke-linecap="round"/>` +
    `<path d="M62 84 L48 50 L66 44 L78 78Z" fill="#2b2230"/><path d="M48 50 L30 58 L36 68 L54 62Z" fill="#2b2230"/><path d="M58 44 l2 -8 4 7" fill="#2b2230"/>` +
    `<path d="M64 46 q8 14 12 30" stroke="#4a3b55" stroke-width="5" fill="none"/>` + `<circle cx="52" cy="54" r="2.5" fill="#fff"/>` +
    `<path d="M76 80 q24 -12 56 -4" stroke="#8c7a9e" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>` +
    spark(86, 76, 9, '#fff', 0) + spark(120, 84, 7, '#fff', .5) + spark(56, 46, 6, '#fff', .9) + spark(160, 50, 8, '#fff', .3),
  weifeng: () => bg('wf', '#ffd27a', '#ff9d3c') +
    `<g class="a-spin" ${vb(100, 64)}>${Array.from({ length: 12 }, (_, i) => `<rect x="98" y="0" width="4" height="22" rx="2" fill="#fff3c4" opacity=".7" transform="rotate(${i * 30} 100 64)"/>`).join('')}</g>` +
    `<path d="M20 150 L40 108 Q100 96 160 108 L180 150Z" fill="#8a6d55"/>` +
    `<g class="a-hover">${fluff(100, 66, 34, 32, 11, '#b35a12', 18)}<circle cx="100" cy="70" r="24" fill="#f2b04c"/>` +
    `<path d="M84 60 L96 64 M116 60 L104 64" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` + eye(90, 68) + eye(110, 68) +
    `<path d="M95 78 h10 l-5 6z" fill="${INK}"/><path d="M92 88 q8 6 16 0" stroke="${INK}" stroke-width="2.5" fill="none"/>` +
    `<rect x="78" y="94" width="44" height="18" rx="9" fill="#f2b04c"/></g>`,
  huobeng: () => bg('hb', '#d9f1ff', '#9fd4ff') +
    `<g class="a-bounce"><g transform="translate(0 -14) rotate(-22 100 64)" style="transform-box:view-box"><path d="M126 64 l22 -16 -5 16 5 16z" fill="#ff8c3a"/><ellipse cx="100" cy="64" rx="30" ry="14" fill="#ff7a1a"/>` +
    [[92, 62], [104, 60], [100, 70]].map(([x, y]) => `<path d="M${x - 4} ${y} a4 4 0 0 0 8 0" stroke="#ffd166" stroke-width="2" fill="none"/>`).join('') + eye(80, 61, 3.4) + `</g></g>` +
    [[64, 92, 0], [136, 88, .4], [84, 84, .8]].map(([x, y, d]) => `<path class="a-drip" ${delay(d)} d="M${x} ${y} q-4 7 0 9 q4 -2 0 -9z" fill="#fff"/>`).join('') +
    `<path d="M54 100 h92 l-10 44 h-72z" fill="#8c9bb0"/><ellipse cx="100" cy="100" rx="46" ry="8" fill="#4a9be0"/><path d="M58 112 h84" stroke="#6f7f96" stroke-width="3"/>` +
    `<text class="a-twinkle" x="14" y="40" font-size="20" font-weight="700" fill="#1f6fb2">啪啪</text>`,
  shangcuan: () => bg('sc', '#e2f7d4', '#a9dd8d') +
    `<rect x="92" y="0" width="16" height="150" fill="#8a5a33"/>` + [[70, 14, 26], [130, 10, 28], [100, -4, 24]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4caf50"/>`).join('') +
    `<g class="a-climb"><path d="M114 96 q26 6 22 28 q-2 10 -10 6" stroke="#a0673a" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<path d="M88 80 L94 52 M112 80 L106 52 M90 104 L94 118 M110 104 L106 118" stroke="#a0673a" stroke-width="7" stroke-linecap="round"/>` +
    `<ellipse cx="100" cy="90" rx="15" ry="19" fill="#a0673a"/><ellipse cx="100" cy="94" rx="8" ry="11" fill="#f3c69a"/>` +
    `<circle cx="84" cy="64" r="6" fill="#f3c69a"/><circle cx="116" cy="64" r="6" fill="#f3c69a"/><circle cx="100" cy="64" r="15" fill="#a0673a"/><ellipse cx="100" cy="68" rx="11" ry="9" fill="#f3c69a"/>` +
    eye(95, 64, 2.6) + eye(105, 64, 2.6) + `<path d="M96 72 q4 4 8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/></g>` +
    [[40, 0], [160, .7]].map(([x, d]) => `<ellipse class="a-fall" ${delay(d)} cx="${x}" cy="50" rx="6" ry="3" fill="#4caf50"/>`).join(''),
  yiyao: () => bg('yy', '#eaf8ff', '#c8ecff') + `<path d="M0 124 H200 V150 H0Z" fill="#8fd07e"/><ellipse cx="178" cy="138" rx="44" ry="11" fill="#5aa9e6"/>` +
    `<g class="a-pace"><g class="a-sway" ${vb(92, 124)}>` +
    `<path d="M80 118 l-7 8 h14z M100 118 l-7 8 h14z" fill="#ff9f1c"/><path d="M84 112 v8 M100 112 v8" stroke="#ff9f1c" stroke-width="3"/>` +
    `<path d="M64 92 l-12 -8 4 16z" fill="#ffd93d"/><ellipse cx="90" cy="100" rx="30" ry="19" fill="#ffd93d"/><ellipse cx="86" cy="100" rx="14" ry="8" fill="#f5c400"/>` +
    `<circle cx="114" cy="74" r="15" fill="#ffd93d"/>` + eye(118, 70, 3) + `<path d="M127 76 l14 2 -14 6z" fill="#ff9f1c"/></g></g>`,
  jiji: () => bg('jz', '#fff6dc', '#ffe0a8') + `<circle cx="172" cy="28" r="14" fill="#ffd166"/>` +
    `<path d="M0 104 Q100 90 200 106" stroke="#8a5a33" stroke-width="8" fill="none" stroke-linecap="round"/>` +
    [[24, 100], [180, 102]].map(([x, y]) => `<ellipse cx="${x}" cy="${y - 8}" rx="9" ry="5" fill="#4caf50"/>`).join('') +
    ([[56, 82], [100, 78], [144, 82]] as const).map(([x, y], i) => `<g class="a-bounce" ${delay(i * .15)}>` +
      `<path d="M${x - 14} ${y + 2} l-10 6 10 2z" fill="#7a4e2d"/><ellipse cx="${x}" cy="${y}" rx="16" ry="12" fill="#a0673a"/><ellipse cx="${x + 2}" cy="${y + 4}" rx="9" ry="7" fill="#f3e0c4"/>` +
      `<circle cx="${x + 11}" cy="${y - 9}" r="9" fill="#a0673a"/>${eye(x + 13, y - 11, 2.4)}<path d="M${x + 19} ${y - 11} l8 -3 -6 4 6 3z" fill="#ffb020"/></g>`).join('') +
    note(40, 50, 0, '#c0573f', '叽') + note(96, 40, .8, '#d06b2e', '喳') + note(150, 52, 1.5, '#c0573f', '叽'),
  // ---- people (how a person looks) ----
  gaoshou: () => bg('gs', '#e8f4ff', '#c4e2ff') + `<path d="M0 134 H200 V150 H0Z" fill="#c9b48a"/>` +
    `<rect x="14" y="14" width="8" height="120" fill="#fff" stroke="#9fb6d1" stroke-width="2"/>` + [0, 1, 2, 3, 4, 5].map(i => `<path d="M14 ${20 + i * 20} h5" stroke="#6f86a6" stroke-width="2"/>`).join('') +
    `<g class="a-sway" ${vb(68, 134)}>${person({ x: 68, h: 118, w: 15, r: 10, shirt: '#4f8ef7', brows: 'thin', mouth: 'smile' })}</g>` +
    person({ x: 128, h: 62, w: 22, r: 12, shirt: '#ff8c5a', pants: '#5a6b8c', eyes: 'big', mouth: 'open', style: 'bun', hair: '#5b3a1e' }) +
    `<path d="M170 134 V10" stroke="#7cbf5a" stroke-width="7"/>` + [30, 62, 94].map(y => `<path d="M166 ${y} h8" stroke="#5a9a3c" stroke-width="3"/>`).join(''),
  kuiwu: () => bg('kw', '#ffe7d6', '#ffb99a') + `<path d="M0 134 H200 V150 H0Z" fill="#9aa3b5"/>` +
    `<g class="a-hover">${person({ x: 92, h: 112, w: 50, r: 15, shirt: '#e5483a', pants: '#2f3a52', arms: 'hips', brows: 'thick', mouth: 'smile' })}` +
    `<path d="M80 26 q12 -14 24 0 h6 v4 h-36 v-4z" fill="#ffc83d"/>` +
    `<path d="M70 52 h44" stroke="#ffd166" stroke-width="4"/><path d="M70 74 h44" stroke="#ffd166" stroke-width="4"/>` +
    `<circle cx="130" cy="56" r="20" fill="none" stroke="#6f7f96" stroke-width="8"/><circle cx="130" cy="56" r="11" fill="none" stroke="#8c9bb0" stroke-width="5"/></g>` +
    spark(166, 30, 8, '#fff', 0) + spark(30, 44, 6, '#fff', .6),
  hubei: () => bg('hb2', '#fff1d6', '#ffcf8a') + `<path d="M0 134 H200 V150 H0Z" fill="#b98a5a"/>` +
    `<g class="a-hover">${person({ x: 100, h: 98, w: 58, r: 14, shirt: '#f08c24', pants: '#3b2a1d', arms: 'up', brows: 'thick', mouth: 'flat' })}` +
    [[-18, 62], [0, 58], [18, 62]].map(([dx, y]) => `<path d="M${100 + dx - 6} ${y} l6 10 6 -10" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('') +
    `<path d="M30 24 H170" stroke="#5b6478" stroke-width="6" stroke-linecap="round"/>` +
    [24, 40, 160, 176].map(x => `<rect x="${x - 5}" y="${x < 100 ? 8 : 8}" width="10" height="32" rx="3" fill="#2b2b2b"/>`).join('') + `</g>` +
    `<text class="a-twinkle" x="10" y="132" font-size="18" font-weight="700" fill="#c0573f">嘿！</text>`,
  gushou: () => bg('gu', '#f1ecdf', '#d9cfb6') + `<path d="M0 134 H200 V150 H0Z" fill="#a8977a"/>` +
    `<g class="a-sway" ${vb(76, 134)}>${person({ x: 76, h: 104, w: 11, r: 11, shirt: '#9aa3b5', pants: '#6b7285', skin: '#efd2b0', eyes: 'dot', brows: '', mouth: 'flat' })}</g>` +
    `<text x="104" y="84" font-size="26" font-weight="900" fill="#7a5f3a">≈</text>` +
    `<path d="M150 134 L146 32" stroke="#8a5a33" stroke-width="10" stroke-linecap="round"/><path d="M147 70 l-10 -12 M149 96 l10 -10" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/>` +
    `<ellipse cx="146" cy="32" rx="5" ry="3" fill="#c79a6a"/><text x="160" y="56" font-size="20" font-weight="700" fill="#7a5f3a">柴</text>`,
  meiqing: () => bg('mq', '#e9f7ff', '#bfe4ff') + `<path d="M48 150 Q100 112 152 150Z" fill="#7fc8a9"/>` +
    head(100, 76, 40, { style: 'short', hair: '#2b2230', eyes: 'dot', brows: 'thin', mouth: 'small', blush: true }) +
    `<path d="M80 84 q4 3 8 0 M112 84 q4 3 8 0" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
    spark(34, 40, 8, '#fff', 0) + spark(168, 34, 7, '#fff', .5) + spark(164, 112, 6, '#fff', .9) + spark(36, 108, 5, '#fff', 1.3),
  nongmei: () => bg('nm', '#fff4d6', '#ffd99a') + `<path d="M44 150 Q100 108 156 150Z" fill="#4f8ef7"/>` +
    head(100, 76, 42, { style: 'short', hair: INK, eyes: 'big', brows: 'thick', browCls: 'a-brow', mouth: 'smile' }) +
    `<text class="a-twinkle" x="16" y="40" font-size="20" font-weight="700" fill="#c0573f">浓眉</text><text class="a-twinkle" ${delay(.6)} x="148" y="40" font-size="20" font-weight="700" fill="#c0573f">大眼</text>`,
  baifa: () => bg('bf2', '#e4f6e0', '#bfe3b0') + `<path d="M0 132 H200 V150 H0Z" fill="#8fc77e"/>` +
    `<rect x="164" y="60" width="10" height="72" fill="#8a5a33"/><circle cx="169" cy="50" r="26" fill="#5aa64a"/>` +
    `<g class="a-pace" style="animation-duration:3.2s">${person({ x: 92, h: 100, w: 30, r: 14, shirt: '#fff', pants: '#2f3a52', arms: 'out', style: 'sides', hair: '#f2f2f2', skin: '#f1c9a5', eyes: 'kind', brows: 'kind', mouth: 'smile', beard: '#f2f2f2' })}</g>` +
    `<path d="M82 22 q4 -4 8 0 M96 20 q4 -4 8 0" stroke="#d6d6d6" stroke-width="2" fill="none"/>`,
  hefa: () => bg('hf', '#d9f1ff', '#a6dcff') +
    `<g class="a-fly" style="animation-duration:9s"><path d="M10 30 q14 -14 28 0 q-14 -4 -28 0z M38 30 q14 -14 28 0 q-14 -4 -28 0z" fill="#fff"/><ellipse cx="38" cy="32" rx="10" ry="5" fill="#fff"/><path d="M48 31 l12 -2" stroke="#e53935" stroke-width="3" stroke-linecap="round"/><path d="M28 33 l-10 4" stroke="${INK}" stroke-width="2"/></g>` +
    person({ x: 100, foot: 150, h: 112, w: 40, r: 18, shirt: '#f1c9a5', pants: '#f1c9a5', arms: 'up', style: 'sides', hair: '#fff', skin: '#f1c9a5', eyes: 'kind', brows: 'kind', mouth: 'open', blush: true }) +
    `<rect y="104" width="200" height="46" fill="#3fa0e6" opacity=".85"/>` +
    `<g class="a-waves"><path d="M0 104 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#fff" stroke-width="3" fill="none"/></g>`,
  dafu: () => bg('df', '#ffe9e9', '#ffc2c2') + `<path d="M0 134 H200 V150 H0Z" fill="#fff"/>` +
    `<g class="a-beat" style="animation-duration:1.2s;transform-box:view-box;transform-origin:100px 100px">${person({ x: 100, h: 104, w: 40, r: 16, shirt: '#e53935', pants: '#b71c1c', arms: 'hips', belly: 18, style: 'none', eyes: 'kind', mouth: 'open', blush: true, beard: '#fff' })}</g>` +
    `<rect x="70" y="98" width="62" height="8" fill="#2b2b2b"/><rect x="94" y="96" width="12" height="12" fill="#ffc83d"/>` +
    `<path d="M84 34 Q100 6 122 20 L116 34Z" fill="#e53935"/><circle cx="124" cy="20" r="5" fill="#fff"/><rect x="82" y="32" width="36" height="7" rx="3.5" fill="#fff"/>` +
    `<text class="a-twinkle" x="20" y="44" font-size="20" font-weight="700" fill="#c0573f">哈哈</text>`,
  ruobu: () => bg('rb', '#eef3f8', '#c9d6e4') + `<path d="M0 134 H200 V150 H0Z" fill="#b5c4a3"/>` +
    [[24, 50, 0], [14, 80, .6], [30, 106, 1.2]].map(([x, y, d]) => `<path class="a-drift" ${delay(d)} d="M${x} ${y} q20 -8 40 0 t30 -4" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('') +
    `<g class="a-sway" style="animation-duration:1.6s;transform-box:view-box;transform-origin:122px 134px"><g transform="rotate(10 122 134)">${person({ x: 122, h: 100, w: 14, r: 12, shirt: '#c7b8ea', pants: '#8a7fb0', dress: true, style: 'long', hair: '#3b2a1d', skin: '#f3d6bf', eyes: 'dot', brows: 'thin', mouth: 'flat' })}</g></g>` +
    [[60, 30, 0], [96, 20, .7]].map(([x, y, d]) => `<ellipse class="a-fall" ${delay(d)} cx="${x}" cy="${y}" rx="6" ry="3" fill="#e0a465"/>`).join(''),
  cimei: () => bg('cm', '#fff0e6', '#ffd2b8') + `<path d="M46 150 Q100 110 154 150Z" fill="#9c6fc9"/>` +
    head(100, 78, 40, { style: 'bun', hair: '#c9c9cf', skin: '#f1c9a5', eyes: 'kind', brows: 'kind', mouth: 'smile', blush: true }) +
    `<g class="a-hover"><path d="M140 122 l-10 -6 v12z M172 122 l10 -6 v12z" fill="#ff6f91"/><rect x="140" y="114" width="32" height="16" rx="8" fill="#ffd166"/></g>` +
    heartAt(36, 60, .9, '#ff6f91', 'a-up') + `<g ${delay(1.1)}>${heartAt(166, 50, .7, '#ff9f43', 'a-up')}</g>`,
  yishan: () => bg('ys', '#efe6d6', '#d4c2a2') + `<path d="M0 134 H200 V150 H0Z" fill="#a8916a"/>` +
    `<path d="M130 134 L136 34" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/>` +
    `<g class="a-sway" style="animation-duration:3s;transform-box:view-box;transform-origin:100px 134px">${person({ x: 100, h: 104, w: 34, r: 14, shirt: '#9b7b55', pants: '#6e5a40', ragged: true, style: 'sides', hair: '#d6d6d6', skin: '#e9c39b', eyes: 'dot', brows: 'kind', mouth: 'smile', beard: '#e6e6e6' })}` +
    `<rect x="88" y="66" width="9" height="8" fill="#c7a77a" transform="rotate(-12 92 70)" style="transform-box:view-box"/><rect x="104" y="80" width="10" height="9" fill="#7a6248" transform="rotate(10 109 84)" style="transform-box:view-box"/>` +
    `<path d="M86 60 l4 6 M110 92 l-3 5" stroke="${INK}" stroke-width="1.6"/></g>` +
    spark(152, 30, 6, '#fff', 0) + spark(40, 46, 5, '#fff', .8),
  // ---- things (how a thing looks) ----
  jinguang: () => bg('jg', '#3a2a6b', '#6b4fb5') +
    `<g class="a-spin" ${vb(100, 66)}>${Array.from({ length: 12 }, (_, i) => `<rect x="97" y="0" width="6" height="30" rx="3" fill="#ffe27a" opacity=".55" transform="rotate(${i * 30} 100 66)"/>`).join('')}</g>` +
    `<path d="M70 34 h60 v12 a30 30 0 0 1 -60 0z" fill="#ffc83d"/><path d="M70 40 q-18 0 -16 16 q2 12 18 12 M130 40 q18 0 16 16 q-2 12 -18 12" stroke="#ffc83d" stroke-width="6" fill="none"/>` +
    `<rect x="94" y="74" width="12" height="20" fill="#e9a91f"/><rect x="78" y="94" width="44" height="10" rx="3" fill="#ffc83d"/><rect x="70" y="104" width="60" height="14" rx="3" fill="#e9a91f"/>` +
    `<path d="M82 40 q2 20 14 28" stroke="#fff3c4" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    spark(46, 30, 9, '#fff6c9', 0) + spark(156, 40, 8, '#fff6c9', .4) + spark(140, 116, 7, '#fff6c9', .8) + spark(54, 108, 6, '#fff6c9', 1.2) + spark(100, 20, 6, '#fff', .6),
  jingying: () => bg('jy', '#eaf7ff', '#c2e6ff') + `<path d="M0 128 H200 V150 H0Z" fill="#d9c7a8"/>` +
    `<g class="a-hover"><path d="M84 30 h32 v10 q-4 6 -2 12 q22 18 22 46 q0 30 -36 30 q-36 0 -36 -30 q0 -28 22 -46 q2 -6 -2 -12z" fill="#bfe8ff" opacity=".7" stroke="#fff" stroke-width="3"/>` +
    `<path d="M76 92 q0 -14 10 -24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M118 104 q4 8 0 16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>` +
    `<path d="M100 30 V8 M100 16 q-12 -8 -18 0" stroke="#5aa64a" stroke-width="3" fill="none"/>${flower(100, 8, 6, '#ff6f91')}</g>` +
    spark(48, 50, 8, '#fff', 0) + spark(150, 60, 9, '#fff', .5) + spark(140, 110, 6, '#fff', 1) + spark(56, 108, 6, '#fff', .3),
  guangke: () => bg('gk', '#fff7e6', '#ffe6bf') +
    `<path d="M0 90 H200 V150 H0Z" fill="#e7cfa4"/>` + [0, 40, 80, 120, 160, 200].map(x => `<path d="M${x} 90 L${x * 1.6 - 60} 150" stroke="#d1b585" stroke-width="2"/>`).join('') + `<path d="M0 116 H200" stroke="#d1b585" stroke-width="2"/>` +
    person({ x: 70, foot: 90, h: 64, w: 20, r: 11, shirt: '#ff8c5a', eyes: 'big', mouth: 'open' }) +
    `<g opacity=".32" transform="translate(0 180) scale(1 -1)">${person({ x: 70, foot: 90, h: 64, w: 20, r: 11, shirt: '#ff8c5a', eyes: 'big', mouth: 'open' })}</g>` +
    `<path d="M150 20 L132 112" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/><path d="M118 110 h28 l4 10 h-36z" fill="#5ec8ff"/>` +
    spark(110, 104, 9, '#fff', 0) + spark(170, 128, 7, '#fff', .5) + spark(30, 136, 6, '#fff', 1),
  xuxu: () => bg('xx', '#efe9df', '#d8ccb8') + `<rect x="40" y="118" width="120" height="16" fill="#8a7860"/><rect x="60" y="134" width="80" height="16" fill="#6e5f4b"/>` +
    `<rect x="122" y="122" width="30" height="9" rx="2" fill="#fff6dc"/>` +
    `<path d="M60 100 q-30 -2 -46 -20 q24 8 50 6z" fill="#5aa64a"/><ellipse cx="90" cy="96" rx="34" ry="20" fill="#5aa64a"/>` +
    [70, 84, 100, 112].map(x => `<rect x="${x - 5}" y="104" width="10" height="16" rx="4" fill="#4a8f3c"/>`).join('') +
    [72, 86, 100].map(x => `<path d="M${x - 5} 78 l5 -9 5 9z" fill="#ffc83d"/>`).join('') +
    `<g class="a-sway" ${vb(116, 88)}><path d="M112 88 q14 -14 18 -46" stroke="#5aa64a" stroke-width="14" fill="none" stroke-linecap="round"/><ellipse cx="138" cy="38" rx="16" ry="10" fill="#5aa64a"/>${eye(142, 34, 3)}<path d="M144 44 q6 1 9 -2" stroke="${INK}" stroke-width="2" fill="none"/></g>` +
    `<path d="M14 134 V96 M186 134 V96 M14 98 Q100 114 186 98" stroke="#b33a3a" stroke-width="3" fill="none"/>`,
  boru: () => bg('br', '#f4fbe9', '#d8efbf') +
    `<g transform="translate(18 18)"><ellipse cx="30" cy="30" rx="8" ry="16" fill="#6b5a3a"/><circle cx="30" cy="14" r="6" fill="#6b5a3a"/>` +
    `<path class="a-flap" ${vb(30, 26)} d="M30 26 q-30 -6 -28 18 q14 -2 28 -12z M30 26 q30 -6 28 18 q-14 -2 -28 -12z" fill="#e6f6ff" opacity=".75" stroke="#9fc3d6" stroke-width="1.4"/></g>` +
    `<text x="90" y="56" font-size="26" font-weight="900" fill="#6b8f5a">≈</text>` +
    `<g class="a-drift"><g class="a-hover"><path d="M120 50 L182 44 L186 112 L124 118Z" fill="#ffb3c7" opacity=".55" stroke="#fff" stroke-width="2"/><path d="M160 46 l-6 16 8 8 -6 14" stroke="#fff" stroke-width="2.5" fill="none"/></g></g>`,
  jiangu: () => bg('jgu', '#e6f2ff', '#bcd9ff') + `<path d="M0 134 H200 V150 H0Z" fill="#9fb3cc"/><ellipse cx="100" cy="134" rx="36" ry="5" fill="#7d90a8"/>` +
    `<g class="a-bounce"><path d="M84 30 q16 -18 32 0" stroke="#2c5fb8" stroke-width="7" fill="none"/><rect x="64" y="30" width="72" height="92" rx="16" fill="#3f7fe0"/>` +
    `<rect x="74" y="78" width="52" height="34" rx="8" fill="#2c5fb8"/><path d="M74 90 h52" stroke="#ffd166" stroke-width="3"/>` +
    `<rect x="69" y="35" width="62" height="82" rx="13" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" opacity=".8"/></g>` +
    `<g class="a-twinkle"><path d="M158 34 l16 6 v12 q0 12 -16 18 q-16 -6 -16 -18 v-12z" fill="#5ec8a0"/><path d="M151 50 l5 5 9 -10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
  fangfang: () => bg('ff', '#fff4e0', '#ffdcae') +
    `<g class="a-hover"><rect x="34" y="56" width="132" height="54" rx="4" fill="#4fb3a6"/><rect x="34" y="56" width="132" height="14" rx="4" fill="#3a978b"/>` +
    [[60, '#ffd166'], [82, '#ff6f91'], [104, '#7a5fd1']].map(([x, c]) => `<rect x="${x}" y="40" width="10" height="22" fill="${c}"/><path d="M${x} 40 l5 -9 5 9z" fill="#f3d9b0"/>`).join('') +
    `<path d="M34 44 v-10 h10 M166 44 v-10 h-10 M34 122 v10 h10 M166 122 v10 h-10" stroke="#c0573f" stroke-width="3" fill="none"/></g>`,
  chendian: () => bg('cd', '#fff6e0', '#ffe0a8') + `<path d="M0 134 H200 V150 H0Z" fill="#c9b48a"/>` +
    `<rect x="50" y="118" width="100" height="16" rx="3" fill="#8c9bb0"/><circle cx="100" cy="126" r="5" fill="#fff"/>` +
    `<g class="a-swing" ${vb(100, 126)}><path d="M100 126 L88 120" stroke="#e53935" stroke-width="2.5"/></g>` +
    `<path d="M62 118 Q56 70 76 52 L84 40 h32 l8 12 Q144 70 138 118Z" fill="#f3e3bf"/><path d="M84 40 l-4 -8 M116 40 l4 -8 M84 40 q16 8 32 0" stroke="#b08a5a" stroke-width="3" fill="none"/>` +
    `<text x="100" y="100" font-size="30" font-weight="900" fill="#c0573f" text-anchor="middle">米</text>` +
    [[36, 0], [164, .5]].map(([x, d]) => `<path class="a-fall" ${delay(d)} d="M${x} 50 v20 m-6 -6 l6 6 6 -6" stroke="#b08a5a" stroke-width="3" fill="none" stroke-linecap="round"/>`).join(''),
  yingbang: () => bg('yb', '#e6f7ff', '#b8e6ff') +
    `<rect x="54" y="52" width="76" height="76" rx="10" fill="#9fd8f5" opacity=".9"/><path d="M54 62 q0 -10 10 -10 h56 q10 0 10 10 v8 H54z" fill="#c9ecff"/>` +
    `<path d="M66 70 v34 M78 66 v12" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>` +
    `<g class="a-wave" ${vb(178, 30)}><path d="M178 30 L138 62" stroke="#b8c0d4" stroke-width="6" stroke-linecap="round"/><ellipse cx="136" cy="64" rx="9" ry="6" fill="#dfe4ef"/></g>` +
    `<text class="a-twinkle" x="140" y="110" font-size="20" font-weight="700" fill="#1f6fb2">咚咚</text>` + spark(40, 40, 7, '#fff', 0) + spark(30, 110, 6, '#fff', .6),
  polan: () => bg('pl', '#ece8e0', '#c9c2b4') +
    `<g class="a-sway" ${vb(100, 138)}><path d="M40 70 Q100 10 160 70 L148 64 L136 72 L124 62 L112 72 L100 62 L88 72 L76 62 L64 72 L52 64Z" fill="#6b7fa8"/>` +
    `<circle cx="80" cy="50" r="7" fill="#d9d3c6"/><circle cx="124" cy="42" r="5" fill="#d9d3c6"/><path d="M108 56 l8 -14 4 10z" fill="#d9d3c6"/>` +
    `<path d="M100 26 V128 q0 10 -10 10 q-8 0 -8 -8" stroke="#8a5a33" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M146 66 L172 88" stroke="#3d4a6b" stroke-width="3"/></g>` +
    `<path d="M0 0 L30 30 M0 18 Q14 14 18 0 M0 34 Q26 26 34 0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/>` +
    [[60, 0], [140, .8]].map(([x, d]) => `<circle class="a-fall" ${delay(d)} cx="${x}" cy="80" r="2.5" fill="#9a8f7a"/>`).join(''),
  guse: () => bg('gse', '#f6ead6', '#e2c9a0') + `<path d="M0 132 H200 V150 H0Z" fill="#a8835a"/>` +
    `<rect x="44" y="70" width="112" height="62" rx="4" fill="#8a4f2a"/><path d="M44 70 q0 -26 56 -26 q56 0 56 26z" fill="#a0603a"/>` +
    `<path d="M44 70 H156" stroke="#d9a441" stroke-width="5"/>` + [[44, 70], [156, 70], [44, 132], [156, 132]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#d9a441"/>`).join('') +
    `<rect x="92" y="74" width="16" height="20" rx="3" fill="#d9a441"/><circle cx="100" cy="82" r="3" fill="#5a3418"/>` +
    [62, 122].map(x => `<path d="M${x} 112 q8 -12 16 0 q-8 6 -8 -4" stroke="#c98a5a" stroke-width="3" fill="none"/>`).join('') +
    spark(150, 30, 8, '#fff', 0) + spark(40, 40, 6, '#fff', .7) + spark(120, 104, 5, '#fff6c9', 1.1),
  linlang: () => bg('lla', '#fff3f8', '#ffd2e4') +
    [40, 80, 120].map(y => `<rect x="14" y="${y}" width="172" height="6" fill="#b07a46"/>`).join('') +
    ([[24, 22, 14, 18, '#ff6f91'], [42, 18, 10, 22, '#ffd166'], [58, 24, 22, 16, '#4fb3a6'], [86, 20, 12, 20, '#7a5fd1'], [104, 26, 20, 14, '#ff9f43'], [130, 18, 14, 22, '#5ec8ff'], [150, 22, 26, 18, '#ff6f91'],
      [22, 62, 26, 18, '#5ec8ff'], [54, 58, 12, 22, '#ff9f43'], [72, 64, 18, 16, '#ffd166'], [96, 60, 14, 20, '#4fb3a6'], [116, 62, 24, 18, '#7a5fd1'], [146, 58, 12, 22, '#ff6f91'], [164, 64, 16, 16, '#ffd166'],
      [24, 102, 14, 18, '#7a5fd1'], [44, 98, 22, 22, '#ff6f91'], [72, 104, 16, 16, '#5ec8ff'], [94, 100, 12, 20, '#ffd166'], [112, 102, 26, 18, '#4fb3a6'], [144, 98, 16, 22, '#ff9f43'], [166, 104, 14, 16, '#5ec8ff']] as const)
      .map(([x, y, w, h, c], i) => `<rect class="a-bounce" style="animation-duration:.9s;animation-delay:${(i % 7) * .13}s" x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>`).join('') +
    `<path d="M0 126 H200 V150 H0Z" fill="#e7cfa4"/>` + spark(30, 138, 6, '#fff', 0) + spark(100, 140, 7, '#fff', .5) + spark(170, 136, 6, '#fff', 1),
};
