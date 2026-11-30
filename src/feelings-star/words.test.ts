import { describe, expect, it } from "vitest";
import { BANK, EN, FIRST_SET, PY, SESSION_FEEL, SESSION_SCENE, pickSession, rubyText, termRuby } from "./words";
import { PICS } from "./pictures";

const plain = (html: string) => html.replace(/<[^>]+>/g, "");
const isHan = (c: string) => /\p{Script=Han}/u.test(c);

/** Small seeded RNG so session picks are repeatable. */
function rng(seed: number): () => number {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2 ** 31;
    return seed / 2 ** 31;
  };
}

describe("word bank", () => {
  it("has enough feeling and scenery words for a session, with no duplicates", () => {
    const feel = BANK.filter((w) => w.kind === "feel");
    const scene = BANK.filter((w) => w.kind === "scene");
    expect(feel.length).toBeGreaterThanOrEqual(SESSION_FEEL);
    expect(scene.length).toBeGreaterThanOrEqual(SESSION_SCENE);
    expect(new Set(BANK.map((w) => w.t)).size).toBe(BANK.length);
  });

  it.each(BANK.map((w) => [w.t, w] as const))("%s has a picture, pinyin, English and its own sentence", (t, w) => {
    expect(PICS[w.pic], "picture").toBeTypeOf("function");
    expect(PICS[w.pic]()).toContain("<");
    expect(w.py.split(" "), "one syllable per character").toHaveLength([...t].length);
    expect(w.line, "the 好句 highlights the term").toContain(`<mark>${t}</mark>`);
    expect(EN[t], "English help").toHaveLength(2);
    expect(EN[t].every((s) => s.length > 0)).toBe(true);
  });

  it.each(BANK.map((w) => [w.t, w] as const))("%s's sentence pinyin lines up with its characters", (t, w) => {
    for (const [text, py] of [[w.mean, PY[t].m], [w.line, PY[t].l]] as const) {
      const chars = [...plain(text)];
      const syl = py.split("|");
      expect(syl).toHaveLength(chars.length);
      chars.forEach((c, i) => expect(Boolean(syl[i]), `${c} in ${text}`).toBe(isHan(c)));
    }
    // the term inside the sentence reads the same as on its card
    const chars = [...plain(w.line)];
    const at = chars.join("").indexOf(t);
    expect(PY[t].l.split("|").slice(at, at + [...t].length).join(" ")).toBe(w.py);
  });

  it("reads particles and polyphones the way the cards were checked", () => {
    const syl = (t: string, field: "m" | "l", ch: string, nth = 0) => {
      const w = BANK.find((x) => x.t === t)!;
      const chars = [...plain(field === "m" ? w.mean : w.line)];
      const idx = chars.map((c, i) => (c === ch ? i : -1)).filter((i) => i >= 0)[nth];
      return PY[t][field].split("|")[idx];
    };
    expect(syl("乐陶陶", "l", "地", 0)).toBe("de"); // 乐陶陶地
    expect(syl("乐陶陶", "l", "地", 1)).toBe("dì"); // 草地
    expect(syl("七窍生烟", "l", "得")).toBe("de");
    expect(syl("郁郁葱葱", "m", "长")).toBe("zhǎng");
    expect(syl("闷闷不乐", "l", "不")).toBe("bù");
  });
});

describe("pickSession", () => {
  it("starts with the first set, feeling and scenery words interleaved", () => {
    const s = pickSession(true, new Set());
    expect(s.map((w) => w.t).sort()).toEqual([...FIRST_SET].sort());
    expect(s.map((w) => (w.kind === "feel" ? "F" : "S")).join("")).toBe("FSFSFFSFSFSFS");
  });

  it("deals 7 feeling and 6 scenery words, unseen ones first", () => {
    const seen = new Set(FIRST_SET);
    const s = pickSession(false, seen, rng(7));
    expect(s.filter((w) => w.kind === "feel")).toHaveLength(SESSION_FEEL);
    expect(s.filter((w) => w.kind === "scene")).toHaveLength(SESSION_SCENE);
    expect(s.filter((w) => w.kind === "feel").some((w) => seen.has(w.t))).toBe(false);
    // every scenery word not yet seen is dealt before any seen one
    const unseenScene = BANK.filter((w) => w.kind === "scene" && !seen.has(w.t)).map((w) => w.t);
    const dealtScene = s.filter((w) => w.kind === "scene").map((w) => w.t);
    expect(dealtScene).toEqual(expect.arrayContaining(unseenScene));
  });

  it("falls back to seen words once every word has been seen", () => {
    const s = pickSession(false, new Set(BANK.map((w) => w.t)), rng(3));
    expect(s).toHaveLength(SESSION_FEEL + SESSION_SCENE);
  });
});

describe("ruby helpers", () => {
  it("puts pinyin over each character and keeps the highlight", () => {
    expect(rubyText("我<mark>悲伤</mark>。", "wǒ|bēi|shāng|")).toBe(
      "<ruby>我<rt>wǒ</rt></ruby><mark><ruby>悲<rt>bēi</rt></ruby><ruby>伤<rt>shāng</rt></ruby></mark>。",
    );
  });

  it("annotates the term from its own pinyin", () => {
    expect(termRuby(BANK.find((w) => w.t === "悲伤")!)).toBe("<ruby>悲<rt>bēi</rt></ruby><ruby>伤<rt>shāng</rt></ruby>");
  });
});
