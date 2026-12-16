// Regenerates PY in src/feelings-star/words.ts: pinyin over every character
// of each word's 意思 (mean) and 好句 (line), "|"-separated, "" for
// punctuation. Run after adding or changing a word:
//
//   npm run gen:feelings-pinyin
//
// pinyin-pro gets most characters right; the fixes below cover what it got
// wrong for these sentences. Always read the printed result for new
// sentences and add a fix here if a 多音字 or neutral tone is off —
// words.test.ts only checks the pinyin lines up, not that it's right.
import { readFileSync, writeFileSync } from "node:fs";
import { pinyin } from "pinyin-pro";

const FILE = new URL("../src/feelings-star/words.ts", import.meta.url);
const src = readFileSync(FILE, "utf8");

// BANK is plain object literals, so it can be read without compiling TS.
const bankSrc = src.match(/export const BANK: Word\[\] = (\[[\s\S]*?\n\]);/)?.[1];
if (!bankSrc) throw new Error("BANK not found in words.ts");
const BANK = new Function(`return ${bankSrc};`)();

// Two-character words whose reading pinyin-pro gets wrong: [first, second], null = keep.
const WORD_FIXES = {
  眼睛: [null, "jing"],
  时候: [null, "hou"],
  朋友: [null, "you"],
  精神: [null, "shen"],
  欺负: [null, "fu"],
  长得: ["zhǎng", null],
  花儿: [null, "er"],
  鸟儿: [null, "er"],
  舒服: [null, "fu"],
  饺子: [null, "zi"],
  热闹: [null, "nao"],
  叽叽: [null, "jī"],
  下子: [null, "zi"],
  肚子: [null, "zi"],
  箱子: [null, "zi"],
  甸甸: ["diān", "diān"],
  干净: [null, "jing"],
};

function convert(html) {
  const chars = [...html.replace(/<[^>]+>/g, "")];
  const py = pinyin(chars.join(""), { type: "all" }).map((p) => (p.isZh ? p.pinyin : ""));
  chars.forEach((c, i) => {
    if (c === "地" && chars[i - 1] !== "草" && !"板方".includes(chars[i + 1])) py[i] = "de"; // particle 地, except 草地, 地板, 地方
    if (c === "得") py[i] = "de"; // complement 得 in every sentence so far
    if (c === "一") py[i] = "yī"; // original tones, to match the term cards
    if (c === "不") py[i] = "bù"; //   (see DECISIONS.md: pending 一/不 question)
    const fix = WORD_FIXES[c + (chars[i + 1] ?? "")];
    if (fix) {
      if (fix[0]) py[i] = fix[0];
      if (fix[1]) py[i + 1] = fix[1];
    }
  });
  return { chars, py };
}

const PY = {};
for (const w of BANK) {
  const m = convert(w.mean);
  const l = convert(w.line);
  PY[w.t] = { m: m.py.join("|"), l: l.py.join("|") };
  const show = ({ chars, py }) => chars.map((c, i) => (py[i] ? `${c}${py[i]}` : c)).join(" ");
  console.log(`${w.t}\n  ${show(m)}\n  ${show(l)}`);
}

const out = src.replace(/^(export const PY: Record<string, \{ m: string; l: string \}> = ).*;$/m, (_, head) => `${head}${JSON.stringify(PY)};`);
if (out === src && !src.includes(JSON.stringify(PY))) throw new Error("PY line not found in words.ts");
writeFileSync(FILE, out);
console.log(`\nWrote PY for ${BANK.length} words.`);
