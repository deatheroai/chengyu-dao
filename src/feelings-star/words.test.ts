import { describe, expect, it } from "vitest";
import { BANK, EN, MISSIONS, PY, SESSION_CATCH, SESSION_DODGE, missionBank, pickSession, rubyText, termRuby } from "./words";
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
  it.each(Object.values(MISSIONS).map((m) => [m.name, m] as const))("%s has enough words to catch and dodge for a session", (_, m) => {
    expect(BANK.filter((w) => w.kind === m.catchKind).length).toBeGreaterThanOrEqual(SESSION_CATCH);
    expect(BANK.filter((w) => w.kind === m.dodgeKind).length).toBeGreaterThanOrEqual(SESSION_DODGE);
  });

  it("uses every word in some mission", () => {
    const kinds = new Set(Object.values(MISSIONS).flatMap((m) => [m.catchKind, m.dodgeKind]));
    expect(BANK.filter((w) => !kinds.has(w.kind)).map((w) => w.t)).toEqual([]);
  });

  it("has no duplicate words", () => {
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

describe.each(Object.values(MISSIONS).map((m) => [m.name, m] as const))("pickSession (%s)", (_, m) => {
  const shape = (ws: { kind: string }[]) => ws.map((w) => (w.kind === m.catchKind ? "C" : "D")).join("");

  it("starts with the first set, words to catch and dodge interleaved", () => {
    expect(m.firstSet.every((t) => missionBank(m).some((w) => w.t === t)), "first set uses the mission's own words").toBe(true);
    const s = pickSession(m, true, new Set());
    expect(s.map((w) => w.t).sort()).toEqual([...m.firstSet].sort());
    expect(shape(s)).toBe("CDCDCCDCDCDCD");
  });

  it("deals 7 words to catch and 6 to dodge, unseen ones first", () => {
    const seen = new Set(m.firstSet);
    const s = pickSession(m, false, seen, rng(7));
    expect(shape(s)).toBe("CDCDCCDCDCDCD");
    for (const kind of [m.catchKind, m.dodgeKind]) {
      const unseen = BANK.filter((w) => w.kind === kind && !seen.has(w.t)).map((w) => w.t);
      const dealt = s.filter((w) => w.kind === kind).map((w) => w.t);
      // every unseen word is dealt before any seen one
      if (unseen.length >= dealt.length) expect(dealt.every((t) => !seen.has(t))).toBe(true);
      else expect(dealt).toEqual(expect.arrayContaining(unseen));
    }
  });

  it("falls back to seen words once every word has been seen", () => {
    const s = pickSession(m, false, new Set(BANK.map((w) => w.t)), rng(3));
    expect(s).toHaveLength(SESSION_CATCH + SESSION_DODGE);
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
