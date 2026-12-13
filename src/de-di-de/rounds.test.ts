import { describe, expect, it } from "vitest";
import { answer, current, isDone, newBasket, nextHint, shuffled, tallies } from "./basket";
import { NOTES, type Phrase } from "./content";
import { checkStamp, fill, fillDone, fillHint, fillStamp, finish, fix, missed, newCheck, newFill, parseNote, tap } from "./note";
import { explain, hintFor, whyLine } from "./rules";
import { comboLine, oopsLine, praise } from "./lines";
import { parse } from "./parse";

const ph = (text: string): Phrase => ({ level: 3, text });

describe("⚡ 分篮子", () => {
  const phrases = [ph("团团{的:竹子}"), ph("慢慢{地:爬}上树"), ph("跑{得:跑}很快")];

  it("moves on after a right basket and counts the combo", () => {
    let s = newBasket(phrases);
    s = answer(s, "的")!.state;
    s = answer(s, "地")!.state;
    expect(s.combo).toBe(2);
    expect(current(s)?.phrase.text).toBe("跑{得:跑}很快");
  });

  it("sends a wrong one to the back, resets the combo, and the round still ends all right", () => {
    let s = newBasket(phrases);
    s = answer(s, "的")!.state;
    const r = answer(s, "的")!;
    expect(r.result.right).toBe(false);
    s = r.state;
    expect(s.combo).toBe(0);
    expect(s.bestCombo).toBe(1);
    expect(current(s)?.phrase.text).toBe("跑{得:跑}很快");
    s = answer(s, "得")!.state;
    expect(current(s)?.phrase.text).toBe("慢慢{地:爬}上树");
    s = answer(s, "地")!.state;
    expect(isDone(s)).toBe(true);
    expect(answer(s, "的")).toBeNull();
    expect(tallies(s)).toEqual({ 的: { total: 1, firstTry: 1 }, 地: { total: 1, firstTry: 0 }, 得: { total: 1, firstTry: 1 } });
  });

  it("gives hints step by step, then stays on the rule card; a new phrase starts over", () => {
    let s = newBasket(phrases);
    const steps: number[] = [];
    for (let i = 0; i < 4; i++) {
      const h = nextHint(s)!;
      steps.push(h.step);
      s = h.state;
    }
    expect(steps).toEqual([1, 2, 3, 3]);
    s = answer(s, "的")!.state;
    expect(nextHint(s)!.step).toBe(1);
  });

  it("shuffles the same way for the same seed", () => {
    expect(shuffled([1, 2, 3, 4, 5], "a")).toEqual(shuffled([1, 2, 3, 4, 5], "a"));
    expect([...shuffled([1, 2, 3, 4, 5], "a")].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("📝 diary", () => {
  const p = parseNote(NOTES.find((n) => n.id === "p3-breakfast")!);

  it("fills gaps in order; a wrong pick waits for the right one", () => {
    let s = newFill();
    expect(fill(p, s, "地")!.right).toBe(false);
    s = fill(p, s, "地")!.state;
    expect(s.filled).toBe(0);
    s = fill(p, s, "的")!.state;
    s = fill(p, s, "地")!.state;
    s = fill(p, s, "得")!.state;
    expect(fillDone(p, s)).toBe(true);
    expect(fill(p, s, "的")).toBeNull();
    expect(fillStamp(p, s)).toBe("优");
  });

  it("stamps 良 for a few slips and 加油 for many; hints don't count", () => {
    let s = newFill();
    s = fillHint(p, s)!.state;
    s = fill(p, s, "地")!.state;
    s = fill(p, s, "得")!.state;
    expect(fillStamp(p, s)).toBe("良");
    s = fill(p, s, "的")!.state;
    s = fill(p, s, "的")!.state;
    expect(fillStamp(p, s)).toBe("良");
    s = fill(p, s, "地")!.state;
    s = fill(p, s, "的")!.state;
    expect(fillStamp(p, s)).toBe("加油");
    expect(s.hints).toBe(1);
  });
});

describe("📒 作文", () => {
  const p = parseNote(NOTES.find((n) => n.id === "p3-essay-market")!);
  const cellOf = (gap: number) => p.parsed.gaps[gap].cell;

  it("finds a wrong gap, ignores other characters, and costs ink for a right one", () => {
    let s = newCheck();
    expect(tap(p, s, 0).result.kind).toBe("nothing");
    const found = tap(p, s, cellOf(0));
    expect(found.result).toEqual({ kind: "found", gap: 0 });
    s = found.state;
    expect(fix(p, s, 0, "地").right).toBe(false);
    s = fix(p, s, 0, "的").state;
    expect(s.fixed).toEqual([0]);
    s = tap(p, s, cellOf(1)).state;
    expect(s.ink).toBe(2);
    expect(tap(p, s, cellOf(1)).result.kind).toBe("nothing");
  });

  it("ends on 改好了 or out of ink, and stamps by what was missed", () => {
    let s = newCheck();
    s = finish(s);
    expect(missed(p, s).length).toBe(3);
    expect(checkStamp(p, s)).toBe("加油");
    let t = newCheck();
    for (const g of [1, 2, 5]) t = tap(p, t, cellOf(g)).state;
    expect(t.ended).toBe("ink");
    expect(tap(p, t, cellOf(0)).result.kind).toBe("nothing");
    let u = newCheck();
    for (const g of [0, 3, 1]) u = tap(p, u, cellOf(g)).state;
    expect(checkStamp(p, u)).toBe("加油");
    u = tap(p, u, cellOf(4)).state;
    expect(checkStamp(p, u)).toBe("优");
    u = tap(p, u, cellOf(2)).state;
    expect(checkStamp(p, u)).toBe("良");
  });
});

describe("rules and lines", () => {
  it("explain with the deciding word and the character's part, the same shape every time", () => {
    expect(whyLine(parse("慢慢{地:爬}上树").gaps[0])).toBe("「爬」= 🏃 动作 → 土也「地」");
    expect(whyLine(parse("团团{的:竹子}").gaps[0])).toBe("「竹子」= 🥄 东西 → 白勺「的」");
    expect(whyLine(parse("跑{得:跑}很快").gaps[0])).toBe("「跑」= 🏁 后面说怎么样 → 双人「得」");
    expect(whyLine(parse("这是我{的:<我}。").gaps[0])).toContain("后面没有词了");
    expect(explain(parse("急{得:急}团团转").gaps[0]).rule).toBe("→ 双人「得」");
    expect(hintFor(parse("跑{得:跑}很快").gaps[0], 1).line).toContain("前面");
  });

  it("use a phrase's funny line when it has one for that pick", () => {
    const phrase: Phrase = { level: 3, text: "跳{得:跳}很高", oops: { 地: "跳到地上去了吗？" } };
    expect(oopsLine(phrase, "地")).toBe("跳到地上去了吗？");
    expect(oopsLine(phrase, "的")).toContain("差一点");
  });

  it("vary the praise and cheer combos", () => {
    expect(praise(1)).not.toBe(praise(2));
    expect(comboLine(5)).toBeDefined();
    expect(comboLine(4)).toBeUndefined();
    expect(comboLine(15)).toContain("15");
  });
});
