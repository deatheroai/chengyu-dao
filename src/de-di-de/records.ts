import type { Level } from "./content";
import type { Progress, RoundRecord } from "./progress";

/**
 * 🏆 我的纪录: every round she plays is kept (the last `HISTORY_MAX`), so
 * she can look back and compare, not only see her time once on the
 * report card. No DOM, so it can be tested.
 */

export const HISTORY_MAX = 60;

export const roundsAt = (p: Progress, level: Level): RoundRecord[] => p.history.filter((r) => r.level === level);

export const timedAt = (p: Progress, level: Level): (RoundRecord & { seconds: number })[] =>
  roundsAt(p, level).filter((r): r is RoundRecord & { seconds: number } => r.seconds !== undefined);

/** Most right first try in one full round at a level. */
export function bestFirstTry(p: Progress, level: Level): RoundRecord | undefined {
  return roundsAt(p, level)
    .filter((r) => r.size >= 8)
    .reduce<RoundRecord | undefined>((best, r) => (!best || r.firstTry > best.firstTry ? r : best), undefined);
}

const s1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, "");

/**
 * The report card's comparison, for the round just played (the last in
 * history). `fastestBefore` is the record before this round.
 */
export function compareLine(p: Progress, level: Level, fastestBefore: number | undefined): string | undefined {
  const timed = timedAt(p, level);
  const now = timed.at(-1);
  if (!now) return undefined;
  const prev = timed.at(-2);
  if (!prev || fastestBefore === undefined) return `第一次计时：${s1(now.seconds)} 秒，下次来打破它！`;
  if (now.seconds < fastestBefore) return `🏆 新纪录！比以前最快的还快 ${s1(fastestBefore - now.seconds)} 秒！`;
  const diff = now.seconds - prev.seconds;
  const vsLast = Math.abs(diff) < 0.05 ? "和上次一样快" : diff < 0 ? `比上次快 ${s1(-diff)} 秒` : `比上次慢 ${s1(diff)} 秒`;
  const gap = now.seconds - fastestBefore;
  return gap < 0.05 ? `${vsLast} · 追平最快纪录！` : `${vsLast} · 离最快还差 ${s1(gap)} 秒`;
}

/** "12月13日" for a record's date. */
export const dayLabel = (at: number): string => {
  const d = new Date(at);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
};
