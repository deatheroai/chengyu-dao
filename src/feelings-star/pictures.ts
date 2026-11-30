/**
 * Animated pictures for 心情星际巡逻队's word cards: one round character
 * (face() with eyes/brows/mouth parts) acting out each feeling word, and a
 * small scene for each scenery word, a dish for each food word and an
 * animal for each animal word. Animations are CSS classes (a-*) in
 * style.css. Pure strings, no DOM, so words.test.ts can check every word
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
  meiwei: () => bg('mw', '#ffe0ef', '#ffb6d5') + plate(100, 124, 70) +
    `<path d="M58 84 L142 84 L142 122 L58 122Z" fill="#fff4dc"/><path d="M58 98 H142 V104 H58Z" fill="#ff8fb3"/><path d="M58 112 H142 V116 H58Z" fill="#ff8fb3"/>` +
    `<path d="M54 84 q8 -12 16 0 q8 -12 16 0 q8 -12 16 0 q8 -12 16 0 q8 -12 16 0 q8 -12 16 0z" fill="#fff"/>` +
    `<circle cx="100" cy="70" r="9" fill="#e53935"/><path d="M96 62 l4 -5 4 5" fill="#4caf50"/>` +
    `<rect x="76" y="58" width="5" height="22" rx="2" fill="#6fc3ff"/><path class="a-flicker" d="M78.5 58 c-6 -6 -2 -12 0 -16 c2 4 6 10 0 16z" fill="#ffb020"/>` +
    `<rect x="120" y="58" width="5" height="22" rx="2" fill="#ffd166"/><path class="a-flicker" ${delay(.1)} d="M122.5 58 c-6 -6 -2 -12 0 -16 c2 4 6 10 0 16z" fill="#ffb020"/>`,
  cuisheng: () => bg('cs', '#e8fbe0', '#b9ecaa') +
    `<g class="a-sway" ${vb(100, 90)}><rect x="40" y="70" width="120" height="34" rx="17" fill="#3d9a44" transform="rotate(-12 100 87)"/>` +
    [[60, 90], [80, 84], [100, 80], [120, 76], [140, 72], [70, 100], [112, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#cdeec3"/>`).join('') +
    `<path d="M150 64 q12 -10 18 -2" stroke="#2c7a33" stroke-width="3" fill="none"/></g>` +
    [[54, 60], [100, 56], [140, 110]].map(([x, y], i) => `<path class="a-drip" ${delay(i * .5)} d="M${x} ${y} q-4 7 0 9 q4 -2 0 -9z" fill="#7cc4ff"/>`).join('') +
    `<text class="a-twinkle" x="20" y="34" font-size="20" font-weight="700" fill="#2c7a33">咔嚓</text>`,
  tiansi: () => bg('ts', '#e4f7ff', '#bfe9ff') +
    `<g class="a-hover"><path d="M36 70 a64 64 0 0 0 128 0z" fill="#2f9e44"/><path d="M42 70 a58 58 0 0 0 116 0z" fill="#d3f9a0"/><path d="M48 70 a52 52 0 0 0 104 0z" fill="#ff5c6c"/>` +
    [[70, 80], [90, 92], [110, 92], [130, 80], [100, 106], [80, 104], [120, 104]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="4" fill="${INK}"/>`).join('') + `</g>` +
    heartAt(40, 40, .8, '#ff6f91', 'a-up') + `<g ${delay(.9)}>${heartAt(160, 36, .7, '#ff6f91', 'a-up')}</g>` + spark(100, 30, 8, '#fff', .3),
  waisu: () => bg('ws', '#fff4cf', '#ffd27a') + plate(100, 118, 74) +
    `<g class="a-hover"><rect x="124" y="74" width="34" height="9" rx="4.5" fill="#fff6e8" transform="rotate(-20 140 78)"/><circle cx="158" cy="66" r="7" fill="#fff6e8"/><circle cx="162" cy="74" r="6" fill="#fff6e8"/>` +
    `<ellipse cx="96" cy="94" rx="40" ry="26" fill="#e39a2d" transform="rotate(-14 96 94)"/>` +
    [[78, 84], [96, 78], [110, 92], [86, 102], [70, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#c97a17"/>`).join('') +
    `<circle cx="66" cy="86" r="16" fill="#ffe8de"/><circle cx="66" cy="86" r="16" fill="none" stroke="#f0b06a" stroke-width="4" stroke-dasharray="6 5"/></g>` +
    [[56, 120], [146, 122], [120, 128]].map(([x, y], i) => `<rect class="a-bounce" ${delay(i * .15)} x="${x}" y="${y}" width="5" height="5" rx="1" fill="#e39a2d"/>`).join(''),
  xianmei: () => bg('xm', '#e2f3ff', '#b6dcff') +
    steam(84, 68, 0) + steam(100, 64, .6) + steam(116, 68, 1.2) +
    `<ellipse cx="100" cy="84" rx="42" ry="12" fill="#fff8e6"/>` +
    `<g class="a-drift"><ellipse cx="98" cy="83" rx="20" ry="7" fill="#ffd9b8"/><path d="M118 83 l12 -7 v14z" fill="#ffd9b8"/><circle cx="84" cy="81" r="2" fill="${INK}"/></g>` +
    `<circle cx="72" cy="86" r="3" fill="#4caf50"/><circle cx="126" cy="82" r="3" fill="#4caf50"/><circle cx="112" cy="88" r="2.5" fill="#4caf50"/>` + bowl(100, 86, 100, '#3f8fd1'),
  xiannen: () => bg('xn', '#fff0f0', '#ffd0c4') +
    `<path d="M100 44 c-4 -14 10 -22 22 -20 c-4 10 -12 16 -22 20z" fill="#5cb85c"/>` +
    `<path d="M100 46 c-36 -12 -62 20 -50 52 c10 26 44 34 50 34 c6 0 40 -8 50 -34 c12 -32 -14 -64 -50 -52z" fill="#ffa28a"/>` +
    `<path d="M100 48 c-12 18 -12 56 0 82" stroke="#f07a62" stroke-width="3" fill="none"/><ellipse cx="74" cy="76" rx="10" ry="16" fill="#ffd0c0" opacity=".7"/>` +
    [[70, 118], [100, 130], [130, 118]].map(([x, y], i) => `<path class="a-drip" ${delay(i * .45)} d="M${x} ${y} q-4 7 0 9 q4 -2 0 -9z" fill="#ffb3a0"/>`).join('') +
    spark(160, 44, 9, '#fff', 0) + spark(40, 54, 7, '#fff', .6),
  jinhuang: () => bg('jh2', '#fff6c8', '#ffd85c') +
    [64, 74, 84, 94, 104, 114, 124, 134].map((x, i) => `<rect class="a-bounce" ${delay(i * .07)} x="${x}" y="${44 + (i % 3) * 8}" width="9" height="60" rx="2" fill="${i % 2 ? '#ffcc33' : '#f2b01e'}" stroke="#d69410" stroke-width="1"/>`).join('') +
    `<path d="M56 84 h88 l-10 56 h-68z" fill="#e53935"/><path d="M56 84 q44 18 88 0" fill="#c62828"/><circle cx="100" cy="114" r="10" fill="#ffd166"/>` +
    spark(36, 40, 9, '#fff', 0) + spark(166, 52, 10, '#fff', .5) + spark(160, 120, 7, '#fff', .9),
  youer: () => bg('ye', '#ffeedd', '#ffc9a6') + plate(100, 112, 80) +
    `<path d="M50 104 c0 -30 30 -44 60 -40 c26 4 42 20 40 40z" fill="#b5541c"/><path d="M60 100 c4 -20 26 -30 46 -28" stroke="#e98a4a" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>` +
    `<rect x="144" y="88" width="24" height="8" rx="4" fill="#fff6e8"/><circle cx="168" cy="88" r="6" fill="#fff6e8"/><circle cx="170" cy="96" r="5" fill="#fff6e8"/>` +
    spark(76, 76, 8, '#fff', 0) + spark(108, 70, 6, '#fff', .4) + spark(126, 86, 7, '#fff', .8) + `<path d="M120 112 q6 4 12 0" stroke="#89c76a" stroke-width="4" fill="none"/>`,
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
  yumao: () => bg('ym', '#eaf5ff', '#cfe3ff') +
    `<g class="a-fan" ${vb(100, 120)}>` +
    Array.from({ length: 11 }, (_, i) => { const a = (-170 + i * 16) * Math.PI / 180, x = 100 + Math.cos(a) * 66, y = 120 + Math.sin(a) * 66; return `<path d="M100 120 L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#2e8b57" stroke-width="3"/><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="10" ry="13" fill="#1f9e7a" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#ffd23f"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#1b3fa0"/>`; }).join('') + `</g>` +
    `<ellipse cx="100" cy="118" rx="12" ry="22" fill="#1b5fbf"/><path d="M100 98 q-4 -16 2 -28" stroke="#1b5fbf" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="102" cy="68" r="8" fill="#1b5fbf"/>` +
    `<circle cx="104" cy="66" r="2" fill="#fff"/><path d="M110 68 l6 2 -6 2z" fill="#ffc83d"/><path d="M100 60 l-2 -8 M103 60 l1 -9 M106 61 l4 -7" stroke="#1b5fbf" stroke-width="1.5"/>`,
  maose: () => bg('ms', '#fff1d0', '#ffd48a') + `<path d="M0 128 H200 V150 H0Z" fill="#9bc979"/>` +
    `<g class="a-hover"><rect x="62" y="96" width="10" height="34" rx="4" fill="#2b2230"/><rect x="80" y="98" width="10" height="32" rx="4" fill="#2b2230"/><rect x="118" y="98" width="10" height="32" rx="4" fill="#2b2230"/><rect x="134" y="96" width="10" height="34" rx="4" fill="#2b2230"/>` +
    `<ellipse cx="102" cy="90" rx="48" ry="22" fill="#2b2230"/><path d="M146 84 q20 4 18 30" stroke="#2b2230" stroke-width="8" fill="none" stroke-linecap="round"/>` +
    `<path d="M62 84 L48 50 L66 44 L78 78Z" fill="#2b2230"/><path d="M48 50 L30 58 L36 68 L54 62Z" fill="#2b2230"/><path d="M58 44 l2 -8 4 7" fill="#2b2230"/>` +
    `<path d="M64 46 q8 14 12 30" stroke="#4a3b55" stroke-width="5" fill="none"/>` + `<circle cx="52" cy="54" r="2.5" fill="#fff"/>` +
    `<path d="M76 80 q24 -12 56 -4" stroke="#8c7a9e" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>` +
    spark(86, 76, 9, '#fff', 0) + spark(120, 84, 7, '#fff', .5) + spark(56, 46, 6, '#fff', .9) + spark(160, 50, 8, '#fff', .3),
  linguang: () => bg('lg', '#9fdcff', '#2f8fe0') +
    [0, .6, 1.2].map((d, i) => `<circle class="a-up" ${delay(d)} cx="${150 + i * 8}" cy="${100 - i * 12}" r="${3 + i}" fill="none" stroke="#fff" stroke-width="1.5"/>`).join('') +
    `<g class="a-drift"><path d="M128 76 l26 -20 -6 20 6 20z" fill="#ff8c3a"/><ellipse cx="100" cy="76" rx="34" ry="22" fill="#ff7a1a"/>` +
    [[84, 70], [96, 66], [108, 70], [90, 80], [102, 78], [114, 80], [96, 88], [108, 88]].map(([x, y]) => `<path d="M${x - 5} ${y} a5 5 0 0 0 10 0" stroke="#ffd166" stroke-width="2" fill="none"/>`).join('') +
    `<path d="M96 56 l10 -12 8 14z" fill="#ff8c3a"/>` + eye(78, 72, 4) + `<path d="M68 82 q4 2 6 -1" stroke="${INK}" stroke-width="2" fill="none"/></g>` +
    [[86, 64], [108, 72], [100, 86], [70, 48], [130, 104]].map(([x, y], i) => spark(x, y, 5, '#fff8c4', i * .25)).join('') +
    `<path d="M20 150 q4 -30 -4 -50 M34 150 q-6 -24 4 -44" stroke="#2e9e5b" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  weiba: () => bg('wb', '#fff0d9', '#ffd6a6') + `<path d="M0 132 H200 V150 H0Z" fill="#a0784a"/>` +
    `<g class="a-sway" ${vb(118, 120)}>${fluff(140, 70, 26, 40, 10, '#c4672b', 16)}${fluff(140, 70, 14, 28, 5, '#e08a46', 10)}</g>` +
    `<ellipse cx="100" cy="108" rx="24" ry="26" fill="#d0763a"/><ellipse cx="96" cy="114" rx="13" ry="16" fill="#f3c69a"/>` +
    `<circle cx="88" cy="74" r="20" fill="#d0763a"/><path d="M74 60 l-2 -14 10 8z M96 56 l4 -14 6 12z" fill="#d0763a"/>` + eye(82, 72, 3.2) + eye(96, 72, 3.2) +
    `<circle cx="89" cy="82" r="2.5" fill="${INK}"/><ellipse cx="98" cy="96" rx="7" ry="6" fill="#8a5a2b"/><path d="M84 118 v14 M112 118 v14" stroke="#b05f2a" stroke-width="7" stroke-linecap="round"/>`,
  zhuazi: () => bg('zz', '#efe6ff', '#cdb8ff') +
    [[132, 30], [150, 34], [168, 40]].map(([x, y], i) => `<path class="a-twinkle" ${delay(i * .2)} d="M${x} ${y} L${x - 26} ${y + 90}" stroke="#7a5fd1" stroke-width="4" stroke-linecap="round"/>`).join('') +
    `<g class="a-bounce"><ellipse cx="70" cy="96" rx="36" ry="32" fill="#f2a65a"/><ellipse cx="70" cy="104" rx="16" ry="13" fill="#ffc6d3"/>` +
    [[46, 72], [62, 64], [80, 64], [96, 72]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="9" fill="#ffc6d3"/><path d="M${x - 3} ${y - 8} l3 -14 3 14z" fill="#fff" stroke="#c7c7d6" stroke-width="1"/>`).join('') + `</g>`,
  weifeng: () => bg('wf', '#ffd27a', '#ff9d3c') +
    `<g class="a-spin" ${vb(100, 64)}>${Array.from({ length: 12 }, (_, i) => `<rect x="98" y="0" width="4" height="22" rx="2" fill="#fff3c4" opacity=".7" transform="rotate(${i * 30} 100 64)"/>`).join('')}</g>` +
    `<path d="M20 150 L40 108 Q100 96 160 108 L180 150Z" fill="#8a6d55"/>` +
    `<g class="a-hover">${fluff(100, 66, 34, 32, 11, '#b35a12', 18)}<circle cx="100" cy="70" r="24" fill="#f2b04c"/>` +
    `<path d="M84 60 L96 64 M116 60 L104 64" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` + eye(90, 68) + eye(110, 68) +
    `<path d="M95 78 h10 l-5 6z" fill="${INK}"/><path d="M92 88 q8 6 16 0" stroke="${INK}" stroke-width="2.5" fill="none"/>` +
    `<rect x="78" y="94" width="44" height="18" rx="9" fill="#f2b04c"/></g>`,
};
