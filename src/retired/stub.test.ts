import { describe, expect, it } from "vitest";
import { destination, hasUnmovedProgress, NEW_SITE } from "./stub";

function store(data: Record<string, string>) {
  const keys = Object.keys(data);
  return { length: keys.length, key: (i: number) => keys[i] ?? null, getItem: (k: string) => data[k] ?? null };
}

describe("retired page stub", () => {
  it("sends a browser with unmoved writing-game progress to the move page", () => {
    expect(hasUnmovedProgress(store({ "chengyu-dao:de-di-de:progress:v1": "{}" }), false)).toBe(true);
    expect(hasUnmovedProgress(store({ "story-writer:v1:x": "{}" }), false)).toBe(true);
  });

  it("treats a confirmed move as done, whatever progress is still here", () => {
    const s = store({ "chengyu-dao:de-di-de:progress:v1": "{}", "chengyu-dao-move:done": "{}" });
    expect(hasUnmovedProgress(s, false)).toBe(false);
  });

  it("ignores the idiom game's keys and the move's bookkeeping", () => {
    expect(hasUnmovedProgress(store({ "idiom-session-history": "[]", "chengyu-dao-move:banner-hidden": "1" }), false)).toBe(false);
  });

  it("in test mode only looks at test copies and the test move", () => {
    expect(hasUnmovedProgress(store({ "chengyu-dao:de-di-de:progress:v1": "{}" }), true)).toBe(false);
    expect(hasUnmovedProgress(store({ "chengyu-dao:de-di-de:progress:v1:test": "{}" }), true)).toBe(true);
    expect(hasUnmovedProgress(store({ "chengyu-dao:de-di-de:progress:v1:test": "{}", "chengyu-dao-move:test:done": "{}" }), true)).toBe(false);
  });

  it("goes to the same game on the new site, keeping the query and hash", () => {
    expect(destination({ pathname: "/de-di-de.html", search: "?test", hash: "#x" }, false)).toBe(`${NEW_SITE}/de-di-de.html?test#x`);
    expect(destination({ pathname: "/story-builder.html", search: "", hash: "" }, true)).toBe("/move.html");
    expect(destination({ pathname: "/story-builder.html", search: "?test", hash: "" }, true)).toBe("/move.html?test");
  });
});
