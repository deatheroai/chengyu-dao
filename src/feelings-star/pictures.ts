/**
 * Animated pictures for 心情星际巡逻队's word cards: one round character
 * (face() with eyes/brows/mouth parts) acting out each feeling word, and a
 * small scene for each scenery word. Animations are CSS classes (a-*) in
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
};
