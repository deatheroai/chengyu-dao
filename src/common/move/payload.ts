/**
 * Moving saved progress from one site to another (SPLIT-PLAN.md).
 *
 * localStorage belongs to one site address, so the old site packs the
 * moved keys into a payload that travels in the new site's address
 * after `#` (never sent to any server), or in a downloaded backup file.
 * The new site checks the payload, shows what it would change, writes
 * only after a tap, and answers with a receipt the old site checks
 * before it records the move as done.
 *
 * Nothing here ever deletes a saved key. A value the new site already
 * had is copied to a backup key before it is replaced, and only when
 * the person chose to replace it.
 *
 * Everything takes a Storage-like object so it can be tested without a
 * browser.
 */
import { backupKey, isSelected } from "./keys";

export type KeyValueStore = Pick<Storage, "getItem" | "setItem" | "key" | "length">;

export const PAYLOAD_KIND = "xiaozuojia-move";
export const RECEIPT_KIND = "xiaozuojia-move-receipt";
export const FORMAT_VERSION = 1;

/** Longest encoded payload we put in a link. Above this the page only
 * offers the backup file. */
export const MAX_LINK_CHARS = 400_000;
/** Longest payload accepted at all (link or file). */
export const MAX_PAYLOAD_CHARS = 5_000_000;

export interface MoveEntry {
  key: string;
  value: string;
  sha256: string;
}

export interface MovePayload {
  kind: typeof PAYLOAD_KIND;
  v: typeof FORMAT_VERSION;
  /** Site the payload was made on, e.g. https://chengyu-dao.vercel.app */
  from: string;
  /** ISO time it was made. */
  at: string;
  testMode: boolean;
  entries: MoveEntry[];
}

export interface MoveReceipt {
  kind: typeof RECEIPT_KIND;
  v: typeof FORMAT_VERSION;
  /** Site the receipt was made on (the one that received the data). */
  from: string;
  at: string;
  /** What the receiving site now holds for every key in the payload. */
  entries: { key: string; sha256: string | null }[];
  /** Conflicting keys where the person chose to keep the receiving
   * site's own value. */
  kept: string[];
}

// ---------- hashing and encoding ----------

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(text: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error("not base64url");
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pipe(bytes: Uint8Array, stream: GenericTransformStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

const canCompress = () =>
  typeof CompressionStream === "function" && typeof DecompressionStream === "function";

/**
 * JSON, gzip-compressed where the browser can, as base64url. The first
 * character says which: "z" compressed, "j" plain.
 */
export async function encodeJson(value: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  if (canCompress()) return "z" + bytesToBase64Url(await pipe(bytes, new CompressionStream("gzip")));
  return "j" + bytesToBase64Url(bytes);
}

export async function decodeJson(text: string): Promise<unknown> {
  const tag = text[0];
  let bytes = base64UrlToBytes(text.slice(1));
  if (tag === "z") {
    if (!canCompress()) throw new Error("this browser can't unpack it");
    bytes = await pipe(bytes, new DecompressionStream("gzip"));
  } else if (tag !== "j") {
    throw new Error("unknown encoding");
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

// ---------- making a payload (old site) ----------

/** Every moved key in this storage, sorted, with its value. */
export function collectEntries(store: KeyValueStore, testMode: boolean): { key: string; value: string }[] {
  const out: { key: string; value: string }[] = [];
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i);
    if (key === null || !isSelected(key, testMode)) continue;
    const value = store.getItem(key);
    if (value !== null) out.push({ key, value });
  }
  return out.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

export async function makePayload(
  store: KeyValueStore,
  opts: { from: string; testMode: boolean; now?: Date },
): Promise<MovePayload> {
  const entries: MoveEntry[] = [];
  for (const e of collectEntries(store, opts.testMode)) {
    entries.push({ ...e, sha256: await sha256Hex(e.value) });
  }
  return {
    kind: PAYLOAD_KIND,
    v: FORMAT_VERSION,
    from: opts.from,
    at: (opts.now ?? new Date()).toISOString(),
    testMode: opts.testMode,
    entries,
  };
}

// ---------- checking a payload (new site) ----------

export type Checked<T> = { ok: true; value: T } | { ok: false; reason: string };

const isObj = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);

/**
 * Decode and check a payload. Anything wrong (a damaged link, a key
 * outside the move rule, a checksum that doesn't match its value, a
 * test payload opened in normal mode or the other way round) rejects
 * the whole payload, so a bad link writes nothing.
 */
export async function readPayload(text: string, testMode: boolean): Promise<Checked<MovePayload>> {
  if (text.length === 0) return { ok: false, reason: "empty" };
  if (text.length > MAX_PAYLOAD_CHARS) return { ok: false, reason: "too large" };
  let raw: unknown;
  try {
    raw = await decodeJson(text);
  } catch (err) {
    return { ok: false, reason: `damaged (${(err as Error).message})` };
  }
  if (!isObj(raw) || raw.kind !== PAYLOAD_KIND) return { ok: false, reason: "not a move payload" };
  if (raw.v !== FORMAT_VERSION) return { ok: false, reason: `unknown version ${String(raw.v)}` };
  if (typeof raw.from !== "string" || typeof raw.at !== "string" || typeof raw.testMode !== "boolean") {
    return { ok: false, reason: "missing fields" };
  }
  if (raw.testMode !== testMode) {
    return { ok: false, reason: raw.testMode ? "test payload outside test mode" : "real payload in test mode" };
  }
  if (!Array.isArray(raw.entries)) return { ok: false, reason: "missing entries" };
  const seen = new Set<string>();
  const entries: MoveEntry[] = [];
  for (const e of raw.entries) {
    if (!isObj(e) || typeof e.key !== "string" || typeof e.value !== "string" || typeof e.sha256 !== "string") {
      return { ok: false, reason: "malformed entry" };
    }
    if (!isSelected(e.key, testMode)) return { ok: false, reason: `key not allowed: ${e.key}` };
    if (seen.has(e.key)) return { ok: false, reason: `duplicate key: ${e.key}` };
    seen.add(e.key);
    if ((await sha256Hex(e.value)) !== e.sha256) return { ok: false, reason: `checksum mismatch: ${e.key}` };
    entries.push({ key: e.key, value: e.value, sha256: e.sha256 });
  }
  return {
    ok: true,
    value: { kind: PAYLOAD_KIND, v: FORMAT_VERSION, from: raw.from, at: raw.at, testMode, entries },
  };
}

export interface ImportPlan {
  /** Keys this site doesn't have yet: written on confirm. */
  add: MoveEntry[];
  /** Keys this site already has with exactly the same value. */
  same: MoveEntry[];
  /** Keys this site has with a different value. Only replaced if the
   * person picks them, and backed up first. */
  conflicts: { entry: MoveEntry; existing: string }[];
}

export function planImport(payload: MovePayload, store: KeyValueStore): ImportPlan {
  const plan: ImportPlan = { add: [], same: [], conflicts: [] };
  for (const entry of payload.entries) {
    const existing = store.getItem(entry.key);
    if (existing === null) plan.add.push(entry);
    else if (existing === entry.value) plan.same.push(entry);
    else plan.conflicts.push({ entry, existing });
  }
  return plan;
}

export interface ImportResult {
  written: string[];
  backedUp: { key: string; backup: string }[];
  kept: string[];
  receipt: MoveReceipt;
}

/**
 * Write the plan. `replace` names the conflicting keys the person chose
 * to replace; every other conflict keeps this site's value. If a write
 * fails (storage full), it stops and throws: what was already written
 * stays, and nothing was removed, so running the move again is safe.
 */
export async function applyImport(
  payload: MovePayload,
  plan: ImportPlan,
  store: KeyValueStore,
  opts: { replace: ReadonlySet<string>; from: string; now?: Date },
): Promise<ImportResult> {
  const at = (opts.now ?? new Date()).toISOString();
  const written: string[] = [];
  const backedUp: { key: string; backup: string }[] = [];
  const kept: string[] = [];
  for (const { entry, existing } of plan.conflicts) {
    if (!opts.replace.has(entry.key)) {
      kept.push(entry.key);
      continue;
    }
    const backup = backupKey(at, entry.key);
    store.setItem(backup, existing);
    if (store.getItem(backup) !== existing) throw new Error(`backup failed for ${entry.key}`);
    backedUp.push({ key: entry.key, backup });
    store.setItem(entry.key, entry.value);
    written.push(entry.key);
  }
  for (const entry of plan.add) {
    store.setItem(entry.key, entry.value);
    written.push(entry.key);
  }
  return { written, backedUp, kept, receipt: await makeReceipt(payload, store, kept, opts.from, at) };
}

/** What this site now holds for every key in the payload, read back
 * from storage rather than assumed. */
export async function makeReceipt(
  payload: MovePayload,
  store: KeyValueStore,
  kept: string[],
  from: string,
  at: string,
): Promise<MoveReceipt> {
  const entries: MoveReceipt["entries"] = [];
  for (const { key } of payload.entries) {
    const v = store.getItem(key);
    entries.push({ key, sha256: v === null ? null : await sha256Hex(v) });
  }
  return { kind: RECEIPT_KIND, v: FORMAT_VERSION, from, at, entries, kept };
}

// ---------- checking the receipt (old site) ----------

export interface ReceiptCheck {
  /** Every key arrived intact, or was deliberately kept. */
  complete: boolean;
  missing: string[];
  kept: string[];
}

/**
 * Compare a receipt against the payload this site sent. The old site
 * records the move as done only when `complete` is true.
 */
export function checkReceipt(sent: MovePayload, receipt: unknown): Checked<ReceiptCheck> {
  if (!isObj(receipt) || receipt.kind !== RECEIPT_KIND || receipt.v !== FORMAT_VERSION) {
    return { ok: false, reason: "not a receipt" };
  }
  if (!Array.isArray(receipt.entries) || !Array.isArray(receipt.kept)) {
    return { ok: false, reason: "malformed receipt" };
  }
  const got = new Map<string, unknown>();
  for (const e of receipt.entries) if (isObj(e) && typeof e.key === "string") got.set(e.key, e.sha256);
  const keptSet = new Set(receipt.kept.filter((k): k is string => typeof k === "string"));
  const missing: string[] = [];
  const kept: string[] = [];
  for (const e of sent.entries) {
    if (got.get(e.key) === e.sha256) continue;
    if (keptSet.has(e.key) && got.has(e.key)) kept.push(e.key);
    else missing.push(e.key);
  }
  return { ok: true, value: { complete: missing.length === 0, missing, kept } };
}

// ---------- the address-bar hop ----------

/** `#data=…` or `#receipt=…` from a location hash. */
export function readHash(hash: string): { data?: string; receipt?: string } {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  return {
    data: params.get("data") ?? undefined,
    receipt: params.get("receipt") ?? undefined,
  };
}
