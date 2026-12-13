import { describe, expect, it } from "vitest";
import { emptyProgress, readProgress, type Progress, type RoundRecord } from "./progress";
import { HISTORY_MAX, bestFirstTry, compareLine, dayLabel, roundsAt, timedAt } from "./records";

const rec = (seconds: number | undefined, firstTry = 8, level: 3 | 4 | 5 = 3, at = 0): RoundRecord =>
  seconds === undefined ? { at, level, firstTry, size: 8 } : { at, level, seconds, firstTry, size: 8 };
const withHistory = (history: RoundRecord[]): Progress => ({ ...emptyProgress(), history });

describe("🏆 records", () => {
  it("pick a level's rounds, timed rounds and best score", () => {
    const p = withHistory([rec(30, 6), rec(undefined, 4), rec(25, 7, 4), rec(28, 8)]);
    expect(roundsAt(p, 3).length).toBe(3);
    expect(timedAt(p, 3).map((r) => r.seconds)).toEqual([30, 28]);
    expect(bestFirstTry(p, 3)?.firstTry).toBe(8);
    expect(bestFirstTry(p, 5)).toBeUndefined();
  });

  it("compare the round just played with the last one and the record", () => {
    expect(compareLine(withHistory([rec(30)]), 3, undefined)).toContain("第一次计时");
    expect(compareLine(withHistory([rec(30), rec(27.5)]), 3, 30)).toBe("🏆 新纪录！比以前最快的还快 2.5 秒！");
    expect(compareLine(withHistory([rec(25), rec(30), rec(28)]), 3, 25)).toBe("比上次快 2 秒 · 离最快还差 3 秒");
    expect(compareLine(withHistory([rec(25), rec(26), rec(27.3)]), 3, 25)).toBe("比上次慢 1.3 秒 · 离最快还差 2.3 秒");
    expect(compareLine(withHistory([rec(25), rec(25)]), 3, 25)).toBe("和上次一样快 · 追平最快纪录！");
    expect(compareLine(withHistory([rec(undefined)]), 3, undefined)).toBeUndefined();
  });

  it("are saved and read back, dropping anything broken, and old saves get an empty history", () => {
    const history = [rec(30, 6, 3, 1), rec(undefined, 4, 4, 2)];
    expect(readProgress(JSON.parse(JSON.stringify(withHistory(history)))).history).toEqual(history);
    expect(readProgress({ history: [{ at: 1, level: 7, firstTry: 1, size: 8 }, { at: 1, level: 3, firstTry: 9, size: 8 }, null] }).history).toEqual([]);
    expect(readProgress({ rounds: 4, fastest: { 3: 20 } })).toMatchObject({ history: [], lessons: [], fastest: { 3: 20 } });
    expect(readProgress({ history: Array.from({ length: HISTORY_MAX + 5 }, (_, i) => rec(20 + i)) }).history.length).toBe(HISTORY_MAX);
  });

  it("label a day in Chinese", () => {
    expect(dayLabel(new Date(2026, 11, 13).getTime())).toBe("12月13日");
  });
});
