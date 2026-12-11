import { describe, expect, it } from "vitest";
import { cellPinyin, correctText, parse, speechText, wrongGaps, writtenText } from "./parse";

describe("parse", () => {
  it("finds the gap and its deciding word after it (的/地)", () => {
    const p = parse("慢慢{地:爬}上树");
    expect(correctText(p)).toBe("慢慢地爬上树");
    expect(p.gaps).toEqual([{ cell: 2, answer: "地", written: "地", cue: "爬", cueSide: "after", cueCells: [3] }]);
  });

  it("looks before the gap for 得, and for 的 with <", () => {
    expect(parse("打扫{得:打扫}一干二净").gaps[0]).toMatchObject({ cell: 2, cueSide: "before", cueCells: [0, 1] });
    expect(parse("这是我{的:<我}。").gaps[0]).toMatchObject({ cell: 3, cueSide: "before", cueCells: [2] });
  });

  it("handles two gaps side by side", () => {
    const p = parse("把牙刷{得:刷}亮晶晶{的:<亮晶晶}。");
    expect(p.gaps.map((g) => g.cueCells)).toEqual([[2], [4, 5, 6]]);
  });

  it("keeps what 团团 wrote in a 作文", () => {
    const p = parse("甜甜{的:竹子:地}，慢慢{地:走}");
    expect(writtenText(p)).toBe("甜甜地竹子，慢慢地走");
    expect(correctText(p)).toBe("甜甜的竹子，慢慢地走");
    expect(wrongGaps(p)).toEqual([0]);
  });

  it("throws when the deciding word before a gap isn't there", () => {
    expect(() => parse("跑{得:跳}很快")).toThrow();
    expect(() => parse("这是我{的:<你}。")).toThrow();
  });

  it("throws on bad markup", () => {
    expect(() => parse("慢慢{了:爬}爬")).toThrow();
    expect(() => parse("慢慢{地}爬")).toThrow();
    expect(() => parse("慢慢{地:<慢慢}爬")).toThrow();
    expect(() => parse("这是我{的:<我}竹子")).toThrow();
    expect(() => parse("慢慢地:爬")).toThrow();
  });

  it("reads every gap as \"de\" even where pinyin tools say dì or dé", () => {
    const p = parse("吃{得:吃}很饱，开心{地:唱}着歌");
    const py = cellPinyin(p);
    expect(py[1]).toBe("de");
    expect(py[7]).toBe("de");
    expect(py[0]).toBe("chī");
    expect(speechText(p)).toBe("吃的很饱，开心的唱着歌");
  });
});
