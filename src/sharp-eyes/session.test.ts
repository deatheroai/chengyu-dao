import { describe, expect, it } from "vitest";
import { NOTES, starterNote } from "./notes";
import type { Progress } from "./progress";
import {
  ESSAY_AFTER,
  QUICK_COUNT,
  currentLevel,
  essayIn,
  essayStage,
  fastest,
  isFast,
  withTime,
  levelProgress,
  nextStageLine,
  pickNotes,
  planSession,
  quickRound,
  report,
  toNextLevel,
} from "./session";

const none: Progress = { stamps: {} };
const allBest = (level: number, share = 1): Progress => {
  const notes = NOTES.filter((n) => n.level === level);
  const stamps: Progress["stamps"] = {};
  notes.slice(0, Math.ceil(notes.length * share)).forEach((n) => (stamps[n.id] = "优"));
  return { stamps };
};

describe("levels", () => {
  it("start at P3 and open the next level at 60% 优", () => {
    expect(currentLevel(none)).toBe(3);
    const p3 = levelProgress(none, 3);
    expect(p3.needed).toBe(Math.ceil(p3.total * 0.6));
    expect(toNextLevel(none, 3)).toBe(p3.needed);
    expect(currentLevel(allBest(3, 0.5))).toBe(3);
    expect(currentLevel(allBest(3, 0.6))).toBe(4);
    const both = { stamps: { ...allBest(3).stamps, ...allBest(4).stamps } };
    expect(currentLevel(both)).toBe(5);
    expect(toNextLevel(both, 5)).toBe(0);
  });

  it("don't count 良 or 加油 towards the next level", () => {
    const p: Progress = { stamps: Object.fromEntries(NOTES.filter((n) => n.level === 3).map((n) => [n.id, "良"])) };
    expect(currentLevel(p)).toBe(3);
  });
});

describe("planning a session", () => {
  it("is short: the starter, then one ⚡ round, the first time", () => {
    const plan = planSession(none);
    expect(plan.map((s) => s.kind)).toEqual(["find", "quick"]);
    expect(plan[0].notes[0].id).toBe(starterNote().id);
    expect(plan[1].notes).toHaveLength(QUICK_COUNT);
    expect(plan.flatMap((s) => s.notes).every((n) => n.level === 3)).toBe(true);
  });

  it("then one new note and one ⚡ round at her level; never an essay", () => {
    const p: Progress = { stamps: { [starterNote().id]: "优", "p3-lift": "优" } };
    const plan = planSession(p);
    expect(plan.map((s) => s.kind)).toEqual(["find", "quick"]);
    expect(plan[0].notes[0].id).not.toBe("p3-lift");
    expect(plan[0].notes[0].starter).toBeFalsy();
    const p4 = planSession(p, 4);
    expect(p4.flatMap((s) => s.notes).every((n) => n.level === 4)).toBe(true);
  });

  it("再来一轮 ⚡ plays other sentences than the ones just played", () => {
    const first = planSession(none)[1].notes.map((n) => n.id);
    const more = quickRound(none, 3, first);
    expect(more).toHaveLength(1);
    expect(more[0].kind).toBe("quick");
    expect(more[0].notes.length).toBeGreaterThanOrEqual(2);
    expect(more[0].notes.some((n) => first.includes(n.id))).toBe(false);
  });

  it("opens 团团's 作文 after a few sessions, as a challenge of its own", () => {
    expect(essayIn(none)).toBe(ESSAY_AFTER);
    expect(essayIn({ stamps: {}, sessions: ESSAY_AFTER - 1 })).toBe(1);
    expect(essayIn({ stamps: {}, sessions: ESSAY_AFTER })).toBe(0);
    const essay = essayStage(none, 4);
    expect(essay.map((s) => s.kind)).toEqual(["essay"]);
    expect(essay[0].notes[0].level).toBe(4);
  });

  it("brings back missed notes first, then new ones, then ones already 优, never the same note twice", () => {
    const quick = NOTES.filter((n) => n.level === 3 && n.kind === "quick");
    const p: Progress = { stamps: { [quick[0].id]: "优", [quick[1].id]: "加油", [quick[5].id]: "良" } };
    const picked = pickNotes(p, 3, "quick", quick.length);
    expect(picked.slice(0, 2).map((n) => n.id)).toEqual([quick[1].id, quick[5].id]);
    expect(picked.at(-1)!.id).toBe(quick[0].id);
    expect(pickNotes(p, 3, "quick", 3, [quick[2].id]).map((n) => n.id)).not.toContain(quick[2].id);
    expect(new Set(picked.map((n) => n.id)).size).toBe(picked.length);
  });
});

describe("快手改 and the report card", () => {
  it("keeps her fastest time per level, and says when she beats it", () => {
    let r = withTime(none, 3, 12.34);
    expect(r.record).toBe(false); // the first time isn't a "new" record
    expect(fastest(r.progress, 3)).toBe(12.3);
    r = withTime(r.progress, 3, 13);
    expect(r.record).toBe(false);
    r = withTime(r.progress, 3, 9.01);
    expect(r.record).toBe(true);
    expect(fastest(r.progress, 3)).toBe(9);
    expect(fastest(r.progress, 4)).toBeUndefined();
  });

  it("gives ⚡ within the time", () => {
    expect(isFast(3, 20)).toBe(true);
    expect(isFast(3, 21)).toBe(false);
    expect(isFast(5, 24)).toBe(true);
  });

  it("counts 优, ⚡ and 金笔, and notices a new best", () => {
    const r = report(
      [
        { kind: "find", stamps: ["优"], pen: true },
        { kind: "find", stamps: ["良"] },
        { kind: "quick", stamps: ["优", "优", "加油"], fast: 2 },
        { kind: "essay", stamps: ["优"], pen: true },
      ],
      3,
    );
    expect(r).toMatchObject({ best: 4, total: 6, fast: 2, pens: 2, beatBest: true });
    expect(r.line).toContain("最好");
    expect(report([{ kind: "find", stamps: ["优"] }], 0).line).toContain("全部");
    expect(report([{ kind: "find", stamps: ["加油"] }], 2).line).toContain("幸好有你");
  });

  it("团团 says what's next between stages", () => {
    expect(nextStageLine({ kind: "quick", notes: [] })).toContain("快手改");
    expect(nextStageLine({ kind: "essay", notes: [] })).toContain("作文");
  });
});
