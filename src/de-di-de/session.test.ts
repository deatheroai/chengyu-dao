import { describe, expect, it } from "vitest";
import { answer, answerOf, newBasket, toItem } from "./basket";
import { NOTES, PHRASES, STARTER, notesFor, type De } from "./content";
import { emptyProgress, readProgress, withStamp, type Progress } from "./progress";
import {
  ROUND_SIZE,
  afterRound,
  currentLevel,
  essayOpen,
  kindsFor,
  levelFromQuery,
  pickNote,
  planRound,
  toNextLevel,
  unlocked,
  weakest,
  weakestThisRound,
} from "./session";

const played = (over: Partial<Progress> = {}): Progress => ({ ...emptyProgress(), rounds: 5, ...over });
const kind = (t: string): De => answerOf(toItem(PHRASES.find((p) => p.text === t)!));

/** Plays a whole round, answering wrong first on the given phrases. */
function playRound(texts: string[], wrongOn: string[] = []) {
  let s = newBasket(texts.map((t) => PHRASES.find((p) => p.text === t)!));
  const tried = new Set<string>();
  while (s.queue.length) {
    const it = s.items[s.queue[0]];
    const right = answerOf(it);
    const t = it.phrase.text;
    const pick: De = wrongOn.includes(t) && !tried.has(t) ? (right === "的" ? "地" : "的") : right;
    tried.add(t);
    s = answer(s, pick)!.state;
  }
  return s;
}

describe("planRound", () => {
  it("starts with the tiny starter", () => {
    expect(planRound(emptyProgress(), 3, "x").map((p) => p.text)).toEqual([...STARTER]);
  });

  it("gives 8 phrases of the level, all different, with every kind", () => {
    const round = planRound(played(), 4, "x");
    expect(round.length).toBe(ROUND_SIZE);
    expect(new Set(round).size).toBe(ROUND_SIZE);
    for (const p of round) expect(p.level).toBe(4);
    expect(new Set(round.map((p) => kind(p.text))).size).toBe(3);
  });

  it("keeps 得 out of P3 for the first rounds", () => {
    expect(kindsFor(played({ rounds: 1 }), 3)).toEqual(["的", "地"]);
    for (const p of planRound(played({ rounds: 1 }), 3, "y")) expect(kind(p.text)).not.toBe("得");
    expect(kindsFor(played({ rounds: 2 }), 3)).toContain("得");
    expect(kindsFor(played({ rounds: 0 }), 4)).toContain("得");
  });

  it("brings last time's misses back first, and more of her weakest kind", () => {
    const again = ["跑{得:跑}满头大汗", "邻居家{的:小狗}"];
    const recent = { 的: [true, true, true, true], 地: [false, false, true, false], 得: [true, true, true, true] };
    const round = planRound(played({ again, recent }), 4, "z");
    for (const t of again) expect(round.map((p) => p.text)).toContain(t);
    expect(round.filter((p) => kind(p.text) === "地").length).toBeGreaterThanOrEqual(3);
  });

  it("is the same for the same seed", () => {
    expect(planRound(played(), 5, "s")).toEqual(planRound(played(), 5, "s"));
  });
});

describe("weakest", () => {
  it("needs at least 4 answers and a clear lowest", () => {
    expect(weakest(emptyProgress())).toBeUndefined();
    const p = played({ recent: { 的: [true, true, true, true], 地: [true, false, true, true], 得: [true, true, true] } });
    expect(weakest(p)).toBe("地");
    expect(weakest(played({ recent: { 的: [true, false, true, true], 地: [true, false, true, true], 得: [] } }))).toBeUndefined();
    expect(weakest(played({ recent: { 的: [true, true, true, true], 地: [true, true, true, true], 得: [] } }))).toBeUndefined();
  });
});

describe("afterRound", () => {
  const texts = planRound(played(), 3, "r").map((p) => p.text);

  it("counts a good round, keeps a new fastest time, and remembers misses", () => {
    const s = playRound(texts, [texts[0]]);
    const first = afterRound(played(), 3, s, 30.04);
    expect(first.progress.rounds).toBe(6);
    expect(first.progress.good[3]).toBe(1);
    expect(first.progress.fastest[3]).toBe(30);
    expect(first.record).toBe(false); // the first time isn't a "new record"
    expect(first.progress.again).toEqual([texts[0]]);
    expect(first.firstTry).toBe(7);
    expect(first.progress.history).toEqual([{ at: expect.any(Number), level: 3, seconds: 30, firstTry: 7, size: 8 }]);
    const faster = afterRound(first.progress, 3, playRound(texts), 25);
    expect(faster.record).toBe(true);
    expect(faster.progress.fastest[3]).toBe(25);
    expect(faster.progress.again).toEqual([]);
    expect(afterRound(faster.progress, 3, playRound(texts), 40).progress.fastest[3]).toBe(25);
  });

  it("doesn't count two misses as good, or time an untimed round", () => {
    const s = playRound(texts, [texts[0], texts[1]]);
    const out = afterRound(played(), 3, s, undefined);
    expect(out.progress.good[3]).toBeUndefined();
    expect(out.progress.fastest[3]).toBeUndefined();
    expect(out.progress.history[0].seconds).toBeUndefined();
  });

  it("never counts the starter towards a level", () => {
    const s = playRound([...STARTER]);
    const out = afterRound(emptyProgress(), 3, s, 5);
    expect(out.progress.good[3]).toBeUndefined();
    expect(out.progress.fastest[3]).toBeUndefined();
    expect(out.progress.rounds).toBe(1);
  });

  it("keeps the last answers per kind", () => {
    const s = playRound(texts, [texts[0]]);
    const out = afterRound(played(), 3, s, 30);
    const total = out.progress.recent.的.length + out.progress.recent.地.length + out.progress.recent.得.length;
    expect(total).toBe(8);
    expect(out.progress.recent[kind(texts[0])]).toContain(false);
  });

  it("names the weakest kind of the round when one stands out", () => {
    expect(weakestThisRound(playRound(texts))).toBeUndefined();
    expect(weakestThisRound(playRound(texts, [texts[0]]))).toBe(kind(texts[0]));
  });
});

describe("levels", () => {
  it("open one at a time after 3 good rounds", () => {
    expect(unlocked(emptyProgress())).toEqual([3]);
    expect(currentLevel(played({ good: { 3: 2 } }))).toBe(3);
    expect(toNextLevel(played({ good: { 3: 2 } }), 3)).toBe(1);
    expect(unlocked(played({ good: { 3: 3 } }))).toEqual([3, 4]);
    expect(unlocked(played({ good: { 3: 3, 4: 3 } }))).toEqual([3, 4, 5]);
    expect(unlocked(played({ good: { 4: 5 } }))).toEqual([3]);
    expect(toNextLevel(played(), 5)).toBe(0);
  });

  it("can be picked by a grown-up with ?level=", () => {
    expect(levelFromQuery("?level=4")).toBe(4);
    expect(levelFromQuery("?level=7")).toBeUndefined();
    expect(levelFromQuery("")).toBeUndefined();
  });
});

describe("notes", () => {
  it("picks a note never done first, then the lowest stamp", () => {
    const diaries = notesFor(3, "diary");
    expect(pickNote(emptyProgress(), 3, "diary").id).toBe(diaries[0].id);
    let p = emptyProgress();
    for (const n of diaries) p = withStamp(p, n.id, "优");
    p = withStamp(withStamp(p, diaries[2].id, "加油"), diaries[2].id, "加油");
    expect(pickNote(p, 3, "diary").id).toBe(diaries[0].id); // all 优 still (a stamp never goes down)
    const q = { ...p, stamps: { ...p.stamps, [diaries[5].id]: "良" as const } };
    expect(pickNote(q, 3, "diary").id).toBe(diaries[5].id);
  });

  it("open 团团's 作文 after 3 sessions", () => {
    expect(essayOpen(played({ sessions: 2 }))).toBe(false);
    expect(essayOpen(played({ sessions: 3 }))).toBe(true);
  });
});

describe("progress", () => {
  it("reads back what it saved, and drops anything it doesn't know", () => {
    const p = withStamp({ ...played({ sessions: 2, good: { 3: 1 }, fastest: { 3: 21.5 }, again: [PHRASES[0].text] }) }, NOTES[0].id, "良");
    expect(readProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
    const junk = readProgress({ rounds: -1, stamps: { nope: "优", [NOTES[0].id]: "?" }, again: ["not a phrase"], recent: { 的: [1, true] }, fastest: { 3: -2 } });
    expect(junk).toEqual({ ...emptyProgress(), recent: { 的: [true], 地: [], 得: [] } });
    expect(readProgress(null)).toEqual(emptyProgress());
  });
});
