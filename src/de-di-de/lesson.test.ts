import { describe, expect, it } from "vitest";
import { PHRASES } from "./content";
import { GLYPH_STROKES } from "./glyphData";
import { LESSONS, lessonDue, lessonsFor, withLesson } from "./lesson";
import { parse } from "./parse";
import { emptyProgress } from "./progress";
import { PART_STROKES } from "./rules";

describe("📖 lessons", () => {
  it("have examples that parse and match their card's basket", () => {
    for (const l of LESSONS) {
      for (const c of l.cards) {
        expect(c.examples.length, l.id).toBe(2);
        for (const t of c.examples) expect(parse(t).gaps.map((g) => g.answer), t).toEqual([c.de]);
      }
    }
  });

  it("practise with 3 real phrases of the lesson's own level", () => {
    for (const l of LESSONS) {
      expect(l.practice.length, l.id).toBe(3);
      for (const t of l.practice) expect(PHRASES.find((p) => p.text === t)?.level, `${l.id}: ${t}`).toBe(l.level);
    }
  });

  it("only teach 得 at P3 once it has joined", () => {
    expect(LESSONS.find((l) => l.id === "p3")!.cards.map((c) => c.de)).toEqual(["的", "地"]);
    for (const t of LESSONS.find((l) => l.id === "p3")!.practice) expect(parse(t).gaps[0].answer).not.toBe("得");
    expect(lessonsFor(3, ["的", "地"]).map((l) => l.id)).toEqual(["p3"]);
    expect(lessonsFor(3, ["的", "地", "得"]).map((l) => l.id)).toEqual(["p3", "p3-de"]);
  });

  it("are due once per level, in order", () => {
    let p = emptyProgress();
    expect(lessonDue(p, 3, ["的", "地"])?.id).toBe("p3");
    p = withLesson(p, "p3");
    expect(lessonDue(p, 3, ["的", "地"])).toBeUndefined();
    expect(lessonDue(p, 3, ["的", "地", "得"])?.id).toBe("p3-de");
    expect(lessonDue(p, 4, ["的", "地", "得"])?.id).toBe("p4");
    expect(withLesson(withLesson(p, "p4"), "p4").lessons).toEqual(["p3", "p4"]);
  });
});

describe("glyphs", () => {
  it("colour a real part of each character: 勺 is the last 3 strokes of 的, 土 and 彳 the first 3", () => {
    expect(GLYPH_STROKES.的.length).toBe(8);
    expect(GLYPH_STROKES.地.length).toBe(6);
    expect(GLYPH_STROKES.得.length).toBe(11);
    for (const d of ["的", "地", "得"] as const) for (const i of PART_STROKES[d]) expect(GLYPH_STROKES[d][i]).toBeTruthy();
  });
});
