import { describe, expect, it } from "vitest";
import { DES, LEVELS, NOTES, PHRASES, STARTER, notesFor, phrasesFor, type De } from "./content";
import { cellPinyin, correctText, parse, speechText, wrongGaps, writtenText } from "./parse";
import { hintFor } from "./rules";

const all = [...PHRASES.map((p) => p.text), ...NOTES.map((n) => n.text)];

/**
 * Verb-like words that can also be a thing (认真的学习 / 认真地学习 both
 * work), so a 地 gap in front of them could take two answers.
 */
const TWO_WAY = ["学习", "练习", "工作", "生活", "帮助", "表演", "比赛", "研究", "回答", "选择", "训练", "笑", "哭", "叫"];

describe("的地得 content", () => {
  it("all parses: every gap's deciding word is right next to it", () => {
    for (const t of all) expect(() => parse(t), t).not.toThrow();
  });

  it("has no 的/地/得 outside the gaps, so she's only asked about gaps", () => {
    for (const t of all) {
      const p = parse(t);
      p.cells.forEach((c, i) => {
        if (c.gap === undefined) expect(DES.includes(c.char as De), `${t} @${i}`).toBe(false);
      });
    }
  });

  it("reads every gap as \"de\", in pinyin and in 🔊", () => {
    for (const t of all) {
      const p = parse(t);
      const py = cellPinyin(p);
      for (const g of p.gaps) expect(py[g.cell], t).toBe("de");
      expect(speechText(p).replace(/[地得]/g, "")).toBe(speechText(p));
    }
  });

  it("never puts 地 in front of a word that could also be a thing", () => {
    for (const t of all) {
      for (const g of parse(t).gaps) {
        if (g.answer === "地") expect(TWO_WAY.includes(g.cue), `${t}: 地 + ${g.cue}`).toBe(false);
      }
    }
  });

  it("has about 40 unique phrases per level, one gap each, with all three answers", () => {
    expect(new Set(PHRASES.map((p) => p.text)).size).toBe(PHRASES.length);
    for (const level of LEVELS) {
      const list = phrasesFor(level);
      expect(list.length, `P${level}`).toBeGreaterThanOrEqual(36);
      const count = (d: De) => list.filter((p) => parse(p.text).gaps[0]?.answer === d).length;
      for (const d of DES) expect(count(d), `P${level} ${d}`).toBeGreaterThanOrEqual(8);
      for (const p of list) expect(parse(p.text).gaps.length, p.text).toBe(1);
    }
  });

  it("only uses funny lines for picks that are wrong, and they don't contradict the answer", () => {
    for (const p of PHRASES) {
      const answer = parse(p.text).gaps[0].answer;
      for (const d of Object.keys(p.oops ?? {})) expect(d, p.text).not.toBe(answer);
    }
  });

  it("keeps 的 at the end of a sentence for P5", () => {
    for (const t of [...PHRASES.filter((p) => p.level < 5).map((p) => p.text), ...NOTES.filter((n) => n.level < 5).map((n) => n.text)]) {
      for (const g of parse(t).gaps) expect(g.cueSide === "before" && g.answer === "的", t).toBe(false);
    }
  });

  it("starts with a tiny P3 round of 的 and 地 only", () => {
    expect(STARTER.length).toBe(4);
    for (const t of STARTER) {
      const p = PHRASES.find((x) => x.text === t);
      expect(p?.level, t).toBe(3);
      expect(parse(t).gaps[0].answer, t).not.toBe("得");
    }
  });

  it("has 8 diary notes and 2 作文 per level, with unique ids", () => {
    expect(new Set(NOTES.map((n) => n.id)).size).toBe(NOTES.length);
    for (const level of LEVELS) {
      expect(notesFor(level, "diary").length, `P${level}`).toBe(8);
      expect(notesFor(level, "essay").length, `P${level}`).toBe(2);
    }
  });

  it("gives diary notes more gaps as the level goes up, and no wrong ones", () => {
    const min = { 3: 3, 4: 4, 5: 5 } as const;
    for (const n of NOTES.filter((n) => n.kind === "diary")) {
      const p = parse(n.text);
      expect(p.gaps.length, n.id).toBeGreaterThanOrEqual(min[n.level]);
      expect(p.gaps.length, n.id).toBeLessThanOrEqual(7);
      expect(wrongGaps(p), n.id).toEqual([]);
    }
  });

  it("gives every 作文 some wrong gaps and some right ones", () => {
    for (const n of NOTES.filter((n) => n.kind === "essay")) {
      const p = parse(n.text);
      const wrong = wrongGaps(p).length;
      expect(wrong, n.id).toBeGreaterThanOrEqual(3);
      expect(p.gaps.length - wrong, n.id).toBeGreaterThanOrEqual(3);
      expect(writtenText(p), n.id).not.toBe(correctText(p));
    }
  });

  it("never gives the answer away in hint steps 1 and 2", () => {
    for (const t of all) {
      for (const g of parse(t).gaps) {
        for (const step of [1, 2] as const) {
          const line = hintFor(g, step).line.replaceAll(g.cue, "");
          expect(line.includes(g.answer), `${t} step ${step}: ${line}`).toBe(false);
        }
      }
    }
  });
});
