import { describe, expect, it } from "vitest";
import {
  activeStories,
  PANELS_PER_LEVEL,
  ROLE_ORDER,
  acceptedOrders,
  chunkSentences,
  stories,
} from "./stories";

describe("story-order stories", () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level} has at least 3 stories and 6 组句 sentences`, () => {
      expect(activeStories().filter((s) => s.level === level).length).toBeGreaterThanOrEqual(3);
      expect(chunkSentences.filter((s) => s.level === level).length).toBeGreaterThanOrEqual(6);
    });
  }

  it("have unique ids", () => {
    const ids = stories.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const story of stories) {
    describe(story.id, () => {
      it("has the panel count for its level", () => {
        expect(story.panels.length).toBe(PANELS_PER_LEVEL[story.level]);
      });

      it("has unique panel texts ending in 。！？", () => {
        const texts = story.panels.map((p) => p.text);
        expect(new Set(texts).size).toBe(texts.length);
        for (const t of texts) expect(t).toMatch(/[。！？”]$/);
      });

      it("names a speaker on every line of a dialogue, or on none", () => {
        const named = story.panels.filter((p) => p.speaker).length;
        expect([0, story.panels.length]).toContain(named);
        // A dialogue has at least two people talking.
        if (named) expect(new Set(story.panels.map((p) => p.speaker)).size).toBeGreaterThanOrEqual(2);
      });

      it("has a picture and at least one clue in every panel", () => {
        for (const p of story.panels) {
          expect(p.picture.trim().length).toBeGreaterThan(0);
          expect(p.clues.length).toBeGreaterThan(0);
        }
      });

      for (const [i, p] of story.panels.entries()) {
        it(`panel ${i}: every clue word is in its text`, () => {
          for (const c of p.clues) expect(p.text).toContain(c.word);
        });
      }

      it("has wrong readings only for real, wrong pairs, each once", () => {
        const n = story.panels.length;
        const keys = (story.wrongReadings ?? []).map((w) => {
          expect(w.first).toBeGreaterThanOrEqual(0);
          expect(w.first).toBeLessThan(n);
          expect(w.then).toBeGreaterThanOrEqual(0);
          expect(w.then).toBeLessThan(n);
          expect(w.first).not.toBe(w.then);
          expect(w.then).not.toBe(w.first + 1);
          expect(w.line.trim().length).toBeGreaterThan(0);
          return `${w.first}>${w.then}`;
        });
        expect(new Set(keys).size).toBe(keys.length);
      });
    });
  }
});

describe("story-order 组句 sentences", () => {
  it("have unique ids", () => {
    const ids = chunkSentences.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("have plenty of 时间–人物–地点–事情 practice", () => {
    expect(chunkSentences.filter((s) => s.roles).length).toBeGreaterThanOrEqual(6);
  });

  for (const s of chunkSentences) {
    describe(s.id, () => {
      it("has 3–5 chunks (6 at P5) and no punctuation", () => {
        expect(s.chunks.length).toBeGreaterThanOrEqual(3);
        expect(s.chunks.length).toBeLessThanOrEqual(s.level === 3 ? 6 : 5);
        for (const c of s.chunks) expect(c).not.toMatch(/[，。！？、]/);
        expect(new Set(s.chunks).size).toBe(s.chunks.length);
      });

      it("accepts only real orders, each using every chunk once", () => {
        const orders = acceptedOrders(s);
        const keys = orders.map((o) => {
          expect([...o].sort((a, b) => a - b)).toEqual([...s.chunks.keys()]);
          return o.join(",");
        });
        expect(new Set(keys).size).toBe(keys.length);
      });

      it("has a picture", () => {
        expect(s.picture.trim().length).toBeGreaterThan(0);
      });

      it("puts commas only after real chunks", () => {
        for (const i of s.commaAfter ?? []) {
          expect(i).toBeGreaterThanOrEqual(0);
          expect(i).toBeLessThan(s.chunks.length - 1);
        }
      });

      if (s.roles) {
        const roles = s.roles;
        it("follows 时间–人物–地点–事情 in every accepted order", () => {
          expect(roles.length).toBe(s.chunks.length);
          for (const order of acceptedOrders(s)) {
            const inOrder = order.map((i) => roles[i]);
            // Time first, or (where it's natural) who then time.
            const main = inOrder.filter((r) => r !== "how");
            expect([ROLE_ORDER, ["who", "when", "where", "what"]]).toContainEqual(main);
            expect(inOrder.slice(0, 2).sort()).toEqual(["when", "who"]);
          }
        });
        it("has the time first in the main answer, and at most one how chunk", () => {
          expect(roles[0]).toBe("when");
          expect(roles.filter((r) => r === "how").length).toBeLessThanOrEqual(1);
        });

        it("accepts the how chunk on both sides of the place", () => {
          if (!roles.includes("how")) return;
          const orders = acceptedOrders(s).map((o) => o.map((i) => roles[i]).join(","));
          expect(orders).toContain("when,who,how,where,what");
          expect(orders).toContain("when,who,where,how,what");
        });
      }
    });
  }
});
