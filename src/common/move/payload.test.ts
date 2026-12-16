// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  applyImport,
  checkReceipt,
  collectEntries,
  decodeJson,
  encodeJson,
  makePayload,
  planImport,
  readHash,
  readPayload,
  sha256Hex,
  type KeyValueStore,
  type MovePayload,
} from "./payload";
import { doneKey, isMovedKey, isSelected } from "./keys";
import { summarize, summaryText } from "./summary";

function memoryStore(init: Record<string, string> = {}): KeyValueStore & { data: Map<string, string> } {
  const data = new Map(Object.entries(init));
  return {
    data,
    get length() {
      return data.size;
    },
    key: (i) => [...data.keys()][i] ?? null,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, String(v)),
  };
}

const LIBRARY = JSON.stringify([
  { id: "a", title: "小猫去公园", lines: [{ by: "child", text: "小猫高高兴兴地去公园。" }] },
  { id: "b", title: "下雨天", lines: [] },
]);

const OLD_SITE = {
  "chengyu-dao:story-builder:library:v1": LIBRARY,
  "chengyu-dao:story-builder:library:v1:test": "[]",
  "chengyu-dao:sharp-eyes:progress:v1": '{"level":3}',
  "story-writer:v1:strawberry-farm": '{"stars":{"莓":3}}',
  // The idiom game's own keys: must never move.
  "idiom-session-history": "[1,2]",
  "idiom-cloud-code": "ABCD-1234",
  "chengyu-dao-dev-idiom-seed-override": "42",
  "chengyu-dao-move:done": "{}",
};

const NEW_SITE = "https://xiaozuojia.vercel.app";

async function roundTrip(payload: MovePayload, testMode = false) {
  const read = await readPayload(await encodeJson(payload), testMode);
  if (!read.ok) throw new Error(read.reason);
  return read.value;
}

describe("key rule", () => {
  it("moves the writing games' keys and nothing of the idiom game's", () => {
    expect(isMovedKey("chengyu-dao:story-builder:library:v1")).toBe(true);
    expect(isMovedKey("story-writer:v1:x")).toBe(true);
    expect(isMovedKey("idiom-session-history")).toBe(false);
    expect(isMovedKey("idiom-cloud-code")).toBe(false);
    expect(isMovedKey("chengyu-dao-dev-idiom-seed-override")).toBe(false);
    expect(isMovedKey(doneKey(false))).toBe(false);
    expect(isMovedKey("chengyu-dao:")).toBe(false);
  });

  it("test mode picks only the :test copies, normal mode never does", () => {
    expect(isSelected("chengyu-dao:sharp-eyes:progress:v1:test", true)).toBe(true);
    expect(isSelected("chengyu-dao:sharp-eyes:progress:v1", true)).toBe(false);
    expect(isSelected("chengyu-dao:sharp-eyes:progress:v1:test", false)).toBe(false);
  });
});

describe("encoding", () => {
  it("round-trips Chinese text through the compressed form", async () => {
    const value = { s: "小猫高高兴兴地去公园。".repeat(200) };
    const text = await encodeJson(value);
    expect(text[0]).toBe("z");
    expect(text).toMatch(/^z[A-Za-z0-9_-]+$/);
    expect(await decodeJson(text)).toEqual(value);
  });

  it("reads the plain form too", async () => {
    const utf8 = String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ a: "的地得" })));
    const plain = "j" + btoa(utf8).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    expect(await decodeJson(plain)).toEqual({ a: "的地得" });
  });

  it("survives a trip through the address bar", async () => {
    const text = await encodeJson({ a: 1 });
    expect(readHash(`#data=${text}`).data).toBe(text);
    expect(readHash(`#receipt=${text}`).receipt).toBe(text);
    expect(readHash("").data).toBeUndefined();
  });
});

describe("making a payload", () => {
  it("collects only moved keys, sorted, with checksums", async () => {
    const p = await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false });
    expect(p.entries.map((e) => e.key)).toEqual([
      "chengyu-dao:sharp-eyes:progress:v1",
      "chengyu-dao:story-builder:library:v1",
      "story-writer:v1:strawberry-farm",
    ]);
    for (const e of p.entries) expect(e.sha256).toBe(await sha256Hex(e.value));
  });

  it("in test mode collects only the test copies", () => {
    expect(collectEntries(memoryStore(OLD_SITE), true).map((e) => e.key)).toEqual([
      "chengyu-dao:story-builder:library:v1:test",
    ]);
  });
});

describe("checking a payload", () => {
  it("accepts an intact payload", async () => {
    const p = await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false });
    expect((await roundTrip(p)).entries).toEqual(p.entries);
  });

  it("rejects a value that doesn't match its checksum", async () => {
    const p = await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false });
    p.entries[0].value += "x";
    const r = await readPayload(await encodeJson(p), false);
    expect(r).toEqual({ ok: false, reason: "checksum mismatch: chengyu-dao:sharp-eyes:progress:v1" });
  });

  it("rejects a key outside the rule, even with a correct checksum", async () => {
    const p = await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false });
    p.entries.push({ key: "idiom-cloud-code", value: "X", sha256: await sha256Hex("X") });
    expect(await readPayload(await encodeJson(p), false)).toEqual({ ok: false, reason: "key not allowed: idiom-cloud-code" });
  });

  it("rejects duplicates, damage, wrong kind, version and mode", async () => {
    const p = await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false });
    expect((await readPayload(await encodeJson({ ...p, entries: [p.entries[0], p.entries[0]] }), false)).ok).toBe(false);
    expect((await readPayload("zAAAA", false)).ok).toBe(false);
    expect((await readPayload("q" + (await encodeJson(p)).slice(1), false)).ok).toBe(false);
    expect((await readPayload(await encodeJson({ ...p, kind: "other" }), false)).ok).toBe(false);
    expect((await readPayload(await encodeJson({ ...p, v: 2 }), false)).ok).toBe(false);
    expect((await readPayload(await encodeJson(p), true)).ok).toBe(false);
    expect((await readPayload("", false)).ok).toBe(false);
  });
});

describe("importing", () => {
  it("writes new keys, skips identical ones, and leaves conflicts alone unless chosen", async () => {
    const payload = await roundTrip(await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false }));
    const target = memoryStore({
      "chengyu-dao:sharp-eyes:progress:v1": '{"level":3}', // same
      "story-writer:v1:strawberry-farm": '{"stars":{"莓":1}}', // different
      "chengyu-dao:other:v1": "untouched",
    });
    const plan = planImport(payload, target);
    expect(plan.add.map((e) => e.key)).toEqual(["chengyu-dao:story-builder:library:v1"]);
    expect(plan.same.map((e) => e.key)).toEqual(["chengyu-dao:sharp-eyes:progress:v1"]);
    expect(plan.conflicts.map((c) => c.entry.key)).toEqual(["story-writer:v1:strawberry-farm"]);

    const result = await applyImport(payload, plan, target, { replace: new Set(), from: NEW_SITE });
    expect(result.written).toEqual(["chengyu-dao:story-builder:library:v1"]);
    expect(result.kept).toEqual(["story-writer:v1:strawberry-farm"]);
    expect(target.getItem("story-writer:v1:strawberry-farm")).toBe('{"stars":{"莓":1}}');
    expect(target.getItem("chengyu-dao:other:v1")).toBe("untouched");
    expect(target.getItem("chengyu-dao:story-builder:library:v1")).toBe(LIBRARY);

    const check = checkReceipt(payload, result.receipt);
    expect(check).toEqual({ ok: true, value: { complete: true, missing: [], kept: ["story-writer:v1:strawberry-farm"] } });
  });

  it("backs up a conflicting value before replacing it", async () => {
    const payload = await roundTrip(await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false }));
    const target = memoryStore({ "story-writer:v1:strawberry-farm": "mine" });
    const plan = planImport(payload, target);
    const now = new Date("2026-12-20T10:00:00.000Z");
    const result = await applyImport(payload, plan, target, {
      replace: new Set(["story-writer:v1:strawberry-farm"]),
      from: NEW_SITE,
      now,
    });
    const backup = "chengyu-dao-move:backup:2026-12-20T10:00:00.000Z:story-writer:v1:strawberry-farm";
    expect(result.backedUp).toEqual([{ key: "story-writer:v1:strawberry-farm", backup }]);
    expect(target.getItem(backup)).toBe("mine");
    expect(target.getItem("story-writer:v1:strawberry-farm")).toBe('{"stars":{"莓":3}}');
    expect(checkReceipt(payload, result.receipt)).toMatchObject({ ok: true, value: { complete: true, kept: [] } });
  });

  it("running the same move twice changes nothing the second time", async () => {
    const payload = await roundTrip(await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false }));
    const target = memoryStore();
    await applyImport(payload, planImport(payload, target), target, { replace: new Set(), from: NEW_SITE });
    const snapshot = new Map(target.data);
    const plan2 = planImport(payload, target);
    expect(plan2.add).toEqual([]);
    expect(plan2.conflicts).toEqual([]);
    await applyImport(payload, plan2, target, { replace: new Set(), from: NEW_SITE });
    expect(target.data).toEqual(snapshot);
  });

  it("stops on a failed write without removing anything", async () => {
    const payload = await roundTrip(await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false }));
    const target = memoryStore({ "chengyu-dao:other:v1": "keep" });
    const full: KeyValueStore = {
      ...target,
      get length() {
        return target.length;
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    await expect(applyImport(payload, planImport(payload, full), full, { replace: new Set(), from: NEW_SITE })).rejects.toThrow();
    expect(target.data).toEqual(new Map([["chengyu-dao:other:v1", "keep"]]));
  });
});

describe("receipt", () => {
  it("is incomplete when a key didn't arrive or arrived changed", async () => {
    const payload = await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false });
    const [a, b, c] = payload.entries;
    const receipt = {
      kind: "xiaozuojia-move-receipt",
      v: 1,
      from: NEW_SITE,
      at: "",
      entries: [
        { key: a.key, sha256: a.sha256 },
        { key: b.key, sha256: "0".repeat(64) },
        { key: c.key, sha256: null },
      ],
      kept: [],
    };
    expect(checkReceipt(payload, receipt)).toEqual({ ok: true, value: { complete: false, missing: [b.key, c.key], kept: [] } });
  });

  it("doesn't let a 'kept' claim cover a key the other site doesn't have", async () => {
    const payload = await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false });
    const receipt = { kind: "xiaozuojia-move-receipt", v: 1, from: NEW_SITE, at: "", entries: [], kept: payload.entries.map((e) => e.key) };
    const r = checkReceipt(payload, receipt);
    expect(r.ok && r.value.complete).toBe(false);
  });

  it("rejects something that isn't a receipt", async () => {
    const payload = await makePayload(memoryStore(OLD_SITE), { from: "https://old", testMode: false });
    expect(checkReceipt(payload, { kind: "xiaozuojia-move" }).ok).toBe(false);
    expect(checkReceipt(payload, null).ok).toBe(false);
  });
});

describe("summary", () => {
  it("names each game and counts her stories", () => {
    const lines = summarize(collectEntries(memoryStore(OLD_SITE), false));
    expect(summaryText(lines)).toEqual(["一起编故事：2 个故事", "读一读 · 写一写：1 项记录", "火眼金睛：1 项记录"]);
  });
});
